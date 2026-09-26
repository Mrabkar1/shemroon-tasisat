import React from "react";
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from "lucide-react";

export interface AlertBannerProps {
  type: "success" | "error" | "warning" | "info";
  title?: string;
  message: string;
  onClose?: () => void;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
  id?: string;
}

export default function AlertBanner({
  type,
  title,
  message,
  onClose,
  action,
  className = "",
  id,
}: AlertBannerProps) {
  const styles = {
    success: {
      wrapper: "bg-emerald-50/95 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800/60 text-emerald-900 dark:text-emerald-100",
      iconBg: "bg-emerald-500/15 border-emerald-500/30 text-emerald-600 dark:text-emerald-400",
      titleColor: "text-emerald-900 dark:text-emerald-200",
      msgColor: "text-emerald-800 dark:text-emerald-300/90",
      icon: CheckCircle2,
      defaultTitle: "عملیات با موفقیت انجام شد",
    },
    error: {
      wrapper: "bg-rose-50/95 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800/60 text-rose-900 dark:text-rose-100",
      iconBg: "bg-rose-500/15 border-rose-500/30 text-rose-600 dark:text-rose-400",
      titleColor: "text-rose-900 dark:text-rose-200",
      msgColor: "text-rose-800 dark:text-rose-300/90",
      icon: AlertCircle,
      defaultTitle: "خطا در پردازش درخواست",
    },
    warning: {
      wrapper: "bg-amber-50/95 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800/60 text-amber-900 dark:text-amber-100",
      iconBg: "bg-amber-500/15 border-amber-500/30 text-amber-600 dark:text-amber-400",
      titleColor: "text-amber-900 dark:text-amber-200",
      msgColor: "text-amber-800 dark:text-amber-300/90",
      icon: AlertTriangle,
      defaultTitle: "توجه و هشدار",
    },
    info: {
      wrapper: "bg-sky-50/95 dark:bg-sky-950/40 border-sky-300 dark:border-sky-800/60 text-sky-900 dark:text-sky-100",
      iconBg: "bg-sky-500/15 border-sky-500/30 text-sky-600 dark:text-sky-400",
      titleColor: "text-sky-900 dark:text-sky-200",
      msgColor: "text-sky-800 dark:text-sky-300/90",
      icon: Info,
      defaultTitle: "اطلاعیه سیستم",
    },
  }[type];

  const IconComponent = styles.icon;

  return (
    <div
      id={id}
      dir="rtl"
      className={`w-full border rounded-2xl p-3.5 sm:p-4 shadow-sm transition-all duration-300 text-right flex items-start justify-between gap-3 animate-fade-in ${styles.wrapper} ${className}`}
    >
      <div className="flex items-start gap-3 flex-1 min-w-0">
        <div
          className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 shadow-sm mt-0.5 ${styles.iconBg}`}
        >
          <IconComponent className="w-4 h-4" />
        </div>

        <div className="space-y-1 flex-1 min-w-0">
          {(title || styles.defaultTitle) && (
            <h4 className={`text-xs font-bold ${styles.titleColor}`}>
              {title || styles.defaultTitle}
            </h4>
          )}
          <p className={`text-[11px] leading-relaxed ${styles.msgColor}`}>
            {message}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 mr-1">
        {action && (
          <button
            type="button"
            onClick={action.onClick}
            className="px-2.5 py-1 text-[11px] font-bold rounded-lg bg-white/70 dark:bg-black/20 hover:bg-white dark:hover:bg-black/40 border border-current/20 transition-colors cursor-pointer"
          >
            {action.label}
          </button>
        )}

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن پیام"
            className="p-1 rounded-lg opacity-70 hover:opacity-100 hover:bg-black/5 dark:hover:bg-white/10 transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
