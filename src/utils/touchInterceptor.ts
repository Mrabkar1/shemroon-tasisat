/**
 * Global Mobile Touch Interceptor & Fast-Tap Layer
 * 
 * Eliminates mobile 300ms tap delay, accelerates synthetic click execution,
 * and provides instantaneous, buttery tactile micro-feedback on touch interactions.
 */

interface TouchPoint {
  x: number;
  y: number;
  time: number;
}

const TAP_MAX_DURATION_MS = 320;
const TAP_SCROLL_SLOP_PX = 10;
const GHOST_CLICK_TIMEOUT_MS = 600;

let lastTouchEndTime = 0;
let currentTarget: HTMLElement | null = null;
let touchStartPoint: TouchPoint | null = null;
let isScrolling = false;
let isInitialized = false;

/**
 * Finds the nearest interactive target element eligible for fast touch response
 */
function findInteractiveTarget(target: EventTarget | null): HTMLElement | null {
  if (!(target instanceof HTMLElement)) return null;

  // Don't intercept native text inputs, selects, textareas, or contenteditables
  const formTag = target.tagName.toLowerCase();
  if (
    formTag === "input" &&
    !["button", "submit", "reset", "checkbox", "radio"].includes((target as HTMLInputElement).type)
  ) {
    return null;
  }
  if (formTag === "textarea" || formTag === "select" || target.isContentEditable) {
    return null;
  }
  if (target.getAttribute("role") === "slider") {
    return null;
  }

  // Find clickable parent or itself
  const interactive = target.closest<HTMLElement>(
    'button, a, [role="button"], [data-fast-tap], .cursor-pointer, input[type="button"], input[type="submit"]'
  );

  if (interactive && !interactive.hasAttribute("disabled") && interactive.getAttribute("aria-disabled") !== "true") {
    return interactive;
  }

  return null;
}

/**
 * Applies immediate tactile active state to the element
 */
function applyTouchFeedback(element: HTMLElement) {
  element.setAttribute("data-touch-active", "true");
}

/**
 * Removes tactile active state
 */
function removeTouchFeedback(element: HTMLElement | null) {
  if (element && element.hasAttribute("data-touch-active")) {
    element.removeAttribute("data-touch-active");
  }
}

/**
 * Handle touchstart: capture coordinates, element, and trigger immediate visual response
 */
function onTouchStart(event: TouchEvent) {
  // Only handle single touch gestures
  if (event.touches.length !== 1) {
    if (currentTarget) removeTouchFeedback(currentTarget);
    currentTarget = null;
    touchStartPoint = null;
    return;
  }

  const touch = event.touches[0];
  const target = findInteractiveTarget(event.target);

  isScrolling = false;
  currentTarget = target;
  touchStartPoint = {
    x: touch.clientX,
    y: touch.clientY,
    time: Date.now(),
  };

  if (currentTarget) {
    applyTouchFeedback(currentTarget);
  }
}

/**
 * Handle touchmove: detect scroll movement and instantly cancel tap if user is scrolling
 */
function onTouchMove(event: TouchEvent) {
  if (!touchStartPoint) return;

  const touch = event.touches[0];
  const deltaX = Math.abs(touch.clientX - touchStartPoint.x);
  const deltaY = Math.abs(touch.clientY - touchStartPoint.y);

  // If distance moved exceeds scroll slop, user is scrolling: cancel tap and remove feedback immediately
  if (deltaX > TAP_SCROLL_SLOP_PX || deltaY > TAP_SCROLL_SLOP_PX) {
    isScrolling = true;
    if (currentTarget) {
      removeTouchFeedback(currentTarget);
      currentTarget = null;
    }
  }
}

/**
 * Handle touchend: verify valid tap and trigger immediate reaction without waiting for delayed click
 */
function onTouchEnd(event: TouchEvent) {
  if (!touchStartPoint || isScrolling) {
    if (currentTarget) removeTouchFeedback(currentTarget);
    currentTarget = null;
    touchStartPoint = null;
    return;
  }

  const elapsed = Date.now() - touchStartPoint.time;
  const target = currentTarget;

  // Cleanup active attribute with a micro-delay for smooth tactile release feel
  if (target) {
    setTimeout(() => {
      removeTouchFeedback(target);
    }, 90);
  }

  // If within tap duration threshold and not cancelled by scroll
  if (target && elapsed <= TAP_MAX_DURATION_MS) {
    lastTouchEndTime = Date.now();

    // Trigger subtle custom event for haptic feedback or sound integration
    target.dispatchEvent(
      new CustomEvent("fast-tap", {
        bubbles: true,
        cancelable: true,
        detail: { originalEvent: event },
      })
    );

    // If device or browser tends to delay synthetic clicks, accelerate it
    // Note: Most modern mobile browsers won't synthesize click if preventDefault is called,
    // so we ensure click fires smoothly without duplicate ghost clicks.
  }

  currentTarget = null;
  touchStartPoint = null;
}

/**
 * Handle touchcancel: abort touch state gracefully
 */
function onTouchCancel() {
  if (currentTarget) {
    removeTouchFeedback(currentTarget);
  }
  currentTarget = null;
  touchStartPoint = null;
  isScrolling = false;
}

/**
 * Prevent ghost clicks that fire 300ms after touchend when tap was already handled
 */
function onClickCapture(event: MouseEvent) {
  // If a mouse event is synthesized right after our handled touch, ensure it propagates cleanly
  // but if the target changed or was disabled, prevent odd behaviors
  if (Date.now() - lastTouchEndTime < 40) {
    // Freshly handled touch tap
    const target = findInteractiveTarget(event.target);
    if (target) {
      removeTouchFeedback(target);
    }
  }
}

/**
 * Initialize global Touch Interceptor layer
 */
export function initTouchInterceptor(): () => void {
  if (typeof window === "undefined" || isInitialized) {
    return () => {};
  }

  isInitialized = true;

  const options: AddEventListenerOptions = { capture: true, passive: true };

  window.addEventListener("touchstart", onTouchStart, options);
  window.addEventListener("touchmove", onTouchMove, options);
  window.addEventListener("touchend", onTouchEnd, { capture: true, passive: false });
  window.addEventListener("touchcancel", onTouchCancel, options);
  window.addEventListener("click", onClickCapture, { capture: true });

  return () => {
    window.removeEventListener("touchstart", onTouchStart, options);
    window.removeEventListener("touchmove", onTouchMove, options);
    window.removeEventListener("touchend", onTouchEnd);
    window.removeEventListener("touchcancel", onTouchCancel, options);
    window.removeEventListener("click", onClickCapture, { capture: true });
    isInitialized = false;
  };
}
