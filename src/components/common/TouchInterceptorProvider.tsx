import React, { useEffect, createContext, useContext, ReactNode } from "react";
import { initTouchInterceptor } from "../../utils/touchInterceptor";

interface TouchInterceptorContextValue {
  isTouchDevice: boolean;
}

const TouchInterceptorContext = createContext<TouchInterceptorContextValue>({
  isTouchDevice: false,
});

export const useTouchDevice = () => useContext(TouchInterceptorContext);

interface TouchInterceptorProviderProps {
  children: ReactNode;
}

export default function TouchInterceptorProvider({ children }: TouchInterceptorProviderProps) {
  const [isTouchDevice, setIsTouchDevice] = React.useState(false);

  useEffect(() => {
    // Detect touch capability
    const hasTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;
    setIsTouchDevice(hasTouch);

    // Initialize global capture layer
    const cleanup = initTouchInterceptor();
    return cleanup;
  }, []);

  return (
    <TouchInterceptorContext.Provider value={{ isTouchDevice }}>
      {children}
    </TouchInterceptorContext.Provider>
  );
}

/**
 * Custom React hook for elements needing dedicated instant-tap response
 */
export function useFastTap(onTap?: () => void) {
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (onTap) {
      e.stopPropagation();
      onTap();
    }
  };

  return {
    onTouchEnd: handleTouchEnd,
  };
}
