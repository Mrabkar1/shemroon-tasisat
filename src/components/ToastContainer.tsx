import React, { useEffect } from "react";
import { CheckCircle2, AlertCircle, Info, X, ShoppingBag, ArrowLeft } from "lucide-react";

export interface ToastMessage {
  id: string;
  type: "success" | "info" | "error" | "cart";
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export default function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-20 left-4 sm:left-6 z-50 flex flex-col space-y-3 max-w-md w-full pointer-events-none text-right">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
    </div>
  );
}

interface ToastItemProps {
  toast: ToastMessage;
  onDismiss: (id: string) => void;
  key?: string;
}

function ToastItem({ toast, onDismiss }: ToastItemProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss(toast.id);
    }, 4500);
    return () => clearTimeout(timer);
  }, [toast.id, onDismiss]);

  return (
    <div className="pointer-events-auto bg-slate-900/90 dark:bg-[#0e1e29]/95 backdrop-blur-md text-white border border-slate-700/50 dark:border-[#88A5B7]/30 shadow-2xl rounded-2xl p-4 flex items-center justify-between gap-3 animate-slide-up transition-all duration-300">
      <div className="flex items-center space-x-reverse space-x-3 overflow-hidden">
        {toast.type === "cart" && (
          <div className="w-9 h-9 rounded-xl bg-[#E0680E]/20 text-[#E0680E] flex items-center justify-center shrink-0 border border-[#E0680E]/30">
            <ShoppingBag className="w-5 h-5" />
          </div>
        )}
        {toast.type === "success" && (
          <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/30">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        )}
        {toast.type === "info" && (
          <div className="w-9 h-9 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0 border border-blue-500/30">
            <Info className="w-5 h-5" />
          </div>
        )}
        {toast.type === "error" && (
          <div className="w-9 h-9 rounded-xl bg-red-500/20 text-red-400 flex items-center justify-center shrink-0 border border-red-500/30">
            <AlertCircle className="w-5 h-5" />
          </div>
        )}

        <p className="text-xs font-semibold leading-relaxed truncate">{toast.message}</p>
      </div>

      <div className="flex items-center space-x-reverse space-x-2 shrink-0">
        {toast.actionLabel && toast.onAction && (
          <button
            type="button"
            onClick={() => {
              toast.onAction?.();
              onDismiss(toast.id);
            }}
            className="px-3 py-1.5 bg-[#E0680E] hover:bg-[#c6580a] text-white rounded-lg text-[11px] font-bold transition-all shadow-sm flex items-center gap-1 cursor-pointer"
          >
            <span>{toast.actionLabel}</span>
            <ArrowLeft className="w-3 h-3" />
          </button>
        )}
        <button
          type="button"
          onClick={() => onDismiss(toast.id)}
          className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
