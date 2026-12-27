import React, { useMemo, useState } from "react";
import {
  Search,
  ChevronRight,
  ChevronLeft,
  AlertCircle,
  CheckCircle2,
  Info,
  X,
  Inbox,
  RefreshCw,
} from "lucide-react";

export type BadgeTone = "success" | "warning" | "error" | "info" | "neutral";

const TONE_CLASSES: Record<BadgeTone, string> = {
  success: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25",
  warning: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25",
  error: "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/25",
  info: "bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/25",
  neutral: "bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-500/20",
};

export function StatusBadge({
  tone = "neutral",
  children,
  className = "",
}: {
  tone?: BadgeTone;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-bold leading-5 whitespace-nowrap ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

export function SectionHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
      <div className="min-w-0">
        <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white tracking-tight">
          {title}
        </h2>
        {subtitle && (
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}

export function AdminStatCard({
  label,
  value,
  hint,
  icon,
  tone = "neutral",
  onClick,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: React.ReactNode;
  tone?: BadgeTone;
  onClick?: () => void;
}) {
  const iconTone: Record<BadgeTone, string> = {
    success: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
    warning: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    error: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
    info: "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20",
    neutral: "bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700",
  };

  return (
    <div
      onClick={onClick}
      className={`rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1d29] p-4 transition-colors ${
        onClick ? "cursor-pointer hover:border-[#E0680E]/50" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 truncate">
            {label}
          </div>
          <div className="text-xl font-black text-slate-900 dark:text-white tabular-nums tracking-tight">
            {value}
          </div>
          {hint && (
            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{hint}</div>
          )}
        </div>
        <div className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${iconTone[tone]}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

export function FeedbackBanner({
  tone,
  message,
  onClose,
}: {
  tone: "success" | "error" | "info";
  message: string;
  onClose?: () => void;
}) {
  const styles =
    tone === "success"
      ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300"
      : tone === "error"
      ? "bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300"
      : "bg-sky-500/10 border-sky-500/30 text-sky-700 dark:text-sky-300";

  return (
    <div className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-xs font-bold ${styles}`}>
      <div className="flex items-center gap-2 min-w-0">
        {tone === "success" ? (
          <CheckCircle2 className="w-4 h-4 shrink-0" />
        ) : tone === "error" ? (
          <AlertCircle className="w-4 h-4 shrink-0" />
        ) : (
          <Info className="w-4 h-4 shrink-0" />
        )}
        <span className="break-words">{message}</span>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-md hover:bg-black/10 dark:hover:bg-white/10 shrink-0 cursor-pointer"
          aria-label="بستن پیام"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}

export interface DataTableColumn<T> {
  key: string;
  header: string;
  className?: string;
  render: (row: T) => React.ReactNode;
}

export function DataTable<T>({
  rows,
  columns,
  rowKey,
  searchPlaceholder = "جستجو...",
  searchableText,
  filterOptions,
  filterValue,
  onFilterChange,
  pageSize = 8,
  loading = false,
  emptyMessage = "موردی برای نمایش یافت نشد.",
  headerActions,
}: {
  rows: T[];
  columns: DataTableColumn<NoInfer<T>>[];
  rowKey: (row: NoInfer<T>) => string;
  searchPlaceholder?: string;
  searchableText?: (row: NoInfer<T>) => string;
  filterOptions?: { value: string; label: string }[];
  filterValue?: string;
  onFilterChange?: (value: string) => void;
  pageSize?: number;
  loading?: boolean;
  emptyMessage?: string;
  headerActions?: React.ReactNode;
}) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q || !searchableText) return rows;
    return rows.filter((r) => searchableText(r).toLowerCase().includes(q));
  }, [rows, search, searchableText]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredRows.slice(start, start + pageSize);
  }, [filteredRows, safePage, pageSize]);

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1d29] overflow-hidden">
      {(searchableText || filterOptions || headerActions) && (
        <div className="p-3 sm:p-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/70 dark:bg-[#09151d]/60">
          <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
            {searchableText && (
              <div className="relative flex-1 min-w-[200px] max-w-sm">
                <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder={searchPlaceholder}
                  className="w-full pr-9 pl-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0b1923] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#E0680E]"
                />
              </div>
            )}
            {filterOptions && onFilterChange && (
              <select
                value={filterValue || "all"}
                onChange={(e) => {
                  onFilterChange(e.target.value);
                  setPage(1);
                }}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0b1923] text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-none focus:border-[#E0680E]"
              >
                {filterOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            )}
          </div>
          {headerActions && <div className="flex items-center gap-2 shrink-0">{headerActions}</div>}
        </div>
      )}

      {loading ? (
        <div className="py-12 flex flex-col items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <RefreshCw className="w-5 h-5 animate-spin text-[#E0680E]" />
          <span>در حال بارگذاری اطلاعات...</span>
        </div>
      ) : pagedRows.length === 0 ? (
        <div className="py-12 flex flex-col items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <Inbox className="w-6 h-6 text-slate-400" />
          <span>{emptyMessage}</span>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#09151d] text-slate-500 dark:text-slate-400 font-bold">
                {columns.map((col) => (
                  <th key={col.key} className={`px-4 py-3 whitespace-nowrap ${col.className || ""}`}>
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {pagedRows.map((row) => (
                <tr
                  key={rowKey(row)}
                  className="hover:bg-slate-50/80 dark:hover:bg-white/[0.02] transition-colors"
                >
                  {columns.map((col) => (
                    <td key={col.key} className={`px-4 py-3 align-middle ${col.className || ""}`}>
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {filteredRows.length > pageSize && (
        <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 bg-slate-50/60 dark:bg-[#09151d]/40">
          <span className="tabular-nums">
            نمایش {(safePage - 1) * pageSize + 1} تا {Math.min(safePage * pageSize, filteredRows.length)} از {filteredRows.length} مورد
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-white dark:hover:bg-slate-800 cursor-pointer"
              aria-label="صفحه قبل"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 font-bold text-slate-700 dark:text-slate-200 tabular-nums">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-white dark:hover:bg-slate-800 cursor-pointer"
              aria-label="صفحه بعد"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
