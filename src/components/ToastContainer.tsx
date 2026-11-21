import React, { useEffect, useState } from "react";
import { CheckCircle2, AlertCircle, Info, X, ShoppingBag, ArrowLeft } from "lucide-react";

export interface ToastMessage {
  id: string;
  type: "success" | "info" | "error" | "cart";
  title?: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  duration?: number;
}

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export default function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      dir="rtl"
      className="fixed top-16 sm:top-20 right-3 left-3 sm:left-auto sm:right-6 z-[999] flex flex-col space-y-3 w-auto sm:w-full max-w-[calc(100vw-1.5rem)] sm:max-w-sm pointer-events-none text-right"
    >
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
    </div>
  );
}

interface ToastItemProps {
  key?: React.Key;
  toast: ToastMessage;
  onDismiss: (id: string) => void;
}

function ToastItem({ toast, onDismiss }: ToastItemProps) {
  const duration = toast.duration || 4500;
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, 100 - (elapsed / duration) * 100);
      setProgress(remaining);
      if (remaining <= 0) {
        clearInterval(interval);
      }
    }, 50);

    const timer = setTimeout(() => {
      onDismiss(toast.id);
    }, duration);

    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, [toast.id, duration, onDismiss]);

  const config = {
    cart: {
      border: "border-[#E0680E]/40 dark:border-[#E0680E]/50",
      iconBg: "bg-[#E0680E]/20 text-[#E0680E] border-[#E0680E]/30",
      progressBg: "bg-[#E0680E]",
      icon: ShoppingBag,
      defaultTitle: "سبد خرید",
    },
    success: {
      border: "border-emerald-500/40 dark:border-emerald-500/50",
      iconBg: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
      progressBg: "bg-emerald-500",
      icon: CheckCircle2,
      defaultTitle: "عملیات موفق",
    },
    info: {
      border: "border-sky-500/40 dark:border-sky-500/50",
      iconBg: "bg-sky-500/20 text-sky-400 border-sky-500/30",
      progressBg: "bg-sky-500",
      icon: Info,
      defaultTitle: "اطلاعیه سامانه",
    },
    error: {
      border: "border-rose-500/40 dark:border-rose-500/50",
      iconBg: "bg-rose-500/20 text-rose-400 border-rose-500/30",
      progressBg: "bg-rose-500",
      icon: AlertCircle,
      defaultTitle: "خطا در عملیات",
    },
  }[toast.type];

  const IconComponent = config.icon;

  return (
    <div
      dir="rtl"
      className={`pointer-events-auto relative overflow-hidden bg-slate-900/95 dark:bg-[#0c1822]/95 backdrop-blur-lg text-white border ${config.border} shadow-2xl rounded-2xl p-3.5 sm:p-4 flex items-start justify-between gap-3 animate-slide-up transition-all duration-300`}
    >
      <div className="flex items-start gap-3 flex-1 min-w-0">
        <div
          className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 ${config.iconBg}`}
        >
          <IconComponent className="w-5 h-5" />
        </div>

        <div className="space-y-0.5 flex-1 min-w-0">
          <p className="text-[11px] font-bold text-slate-300">
            {toast.title || config.defaultTitle}
          </p>
          <p className="text-xs font-semibold text-white leading-relaxed line-clamp-2">
            {toast.message}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0 mt-0.5">
        {toast.actionLabel && toast.onAction && (
          <button
            type="button"
            onClick={() => {
              toast.onAction?.();
              onDismiss(toast.id);
            }}
            className="px-2.5 py-1 bg-[#E0680E] hover:bg-[#c6580a] text-white rounded-lg text-[11px] font-bold transition-all shadow-sm flex items-center gap-1 cursor-pointer"
          >
            <span>{toast.actionLabel}</span>
            <ArrowLeft className="w-3 h-3" />
          </button>
        )}
        <button
          type="button"
          onClick={() => onDismiss(toast.id)}
          aria-label="بستن پیام"
          className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Auto-dismiss progress bar */}
      <div className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-slate-800">
        <div
          className={`h-full transition-all duration-75 ${config.progressBg}`}
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
