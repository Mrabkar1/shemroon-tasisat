/**
 * Global Persian HTML5 Form Validation Handler
 * Translates native browser validation bubbles (e.g., "Please fill out this field.")
 * into fluent Persian messages across all inputs, selects, and textareas.
 */

export function initPersianValidation() {
  if (typeof window === "undefined" || typeof document === "undefined") return;

  // Intercept the capture phase of the invalid event globally
  document.addEventListener(
    "invalid",
    (e) => {
      const target = e.target as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
      if (!target || !target.validity) return;

      // Extract meaningful label or placeholder if available
      let labelText = "";
      try {
        if (target.id) {
          const escapedId = typeof CSS !== "undefined" && typeof CSS.escape === "function"
            ? CSS.escape(target.id)
            : target.id.replace(/["\\]/g, "\\$&");
          const matchingLabel = document.querySelector(`label[for="${escapedId}"]`);
          if (matchingLabel) {
            labelText = matchingLabel.textContent || "";
          }
        }
        if (!labelText) {
          const parentContainer = target.closest(".space-y-1") || target.closest("div");
          const nearbyLabel = parentContainer?.querySelector("label");
          if (nearbyLabel) {
            labelText = nearbyLabel.textContent || "";
          }
        }
        if (!labelText && "placeholder" in target && target.placeholder) {
          labelText = target.placeholder;
        }
        labelText = labelText.replace(/[*:\n\r]/g, "").trim();
        if (labelText.startsWith("مثال:") || labelText.startsWith("نمونه:")) {
          labelText = "";
        }
      } catch {
        // Fallback gracefully
      }

      if (target.validity.valueMissing) {
        if (labelText && labelText.length < 30) {
          target.setCustomValidity(`لطفاً فیلد «${labelText}» را پر کنید.`);
        } else {
          target.setCustomValidity("لطفاً این فیلد را پر کنید.");
        }
      } else if (target.validity.typeMismatch) {
        if (target.type === "email") {
          target.setCustomValidity("لطفاً یک آدرس ایمیل معتبر وارد کنید (شامل @ و دامنه).");
        } else if (target.type === "url") {
          target.setCustomValidity("لطفاً یک نشانی وب‌سایت معتبر (URL) وارد کنید.");
        } else if (target.type === "tel") {
          target.setCustomValidity("لطفاً شماره تلفن معتبر وارد کنید.");
        } else {
          target.setCustomValidity("فرمت اطلاعات وارد شده صحیح نیست.");
        }
      } else if (target.validity.patternMismatch) {
        target.setCustomValidity("لطفاً اطلاعات را با فرمت و الگوی درخواستی وارد کنید.");
      } else if (target.validity.tooShort) {
        const minL = "minLength" in target ? target.minLength : 1;
        target.setCustomValidity(`طول متن باید حداقل ${minL} کاراکتر باشد.`);
      } else if (target.validity.tooLong) {
        const maxL = "maxLength" in target ? target.maxLength : 100;
        target.setCustomValidity(`طول متن می‌تواند حداکثر ${maxL} کاراکتر باشد.`);
      } else if (target.validity.rangeUnderflow) {
        const minVal = "min" in target ? target.min : "";
        target.setCustomValidity(minVal ? `مقدار باید حداقل ${minVal} باشد.` : "مقدار وارد شده کمتر از حداقل مجاز است.");
      } else if (target.validity.rangeOverflow) {
        const maxVal = "max" in target ? target.max : "";
        target.setCustomValidity(maxVal ? `مقدار باید حداکثر ${maxVal} باشد.` : "مقدار وارد شده بیشتر از حداکثر مجاز است.");
      } else if (target.validity.stepMismatch) {
        target.setCustomValidity("مقدار وارد شده با گام‌های مجاز همخوانی ندارد.");
      } else if (target.validity.badInput) {
        target.setCustomValidity("لطفاً مقدار عددی معتبری وارد نمایید.");
      }
    },
    true
  );

  // Clear custom validity on input and change so subsequent submits work properly
  const resetValidity = (e: Event) => {
    const target = e.target as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
    if (target && typeof target.setCustomValidity === "function") {
      target.setCustomValidity("");
    }
  };

  document.addEventListener("input", resetValidity, true);
  document.addEventListener("change", resetValidity, true);
}
