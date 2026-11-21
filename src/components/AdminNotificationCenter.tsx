import React, { useState, useMemo } from "react";
import {
  Bell,
  BellRing,
  UserPlus,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Check,
  CheckCheck,
  Trash2,
  Search,
  Filter,
  ChevronRight,
  Wrench,
  Package,
  Users,
  ShoppingBag,
} from "lucide-react";

export type SystemNotificationCategory =
  | "user_registration"
  | "low_stock"
  | "service_completed"
  | "order_event";

export interface SystemNotificationEvent {
  id: string;
  category: SystemNotificationCategory;
  severity: "info" | "warning" | "critical" | "success";
  title: string;
  description: string;
  timestamp: string;
  isRead: boolean;
  targetTab?: "users" | "products" | "services" | "orders";
  actionLabel?: string;
}

interface AdminNotificationCenterProps {
  notifications: SystemNotificationEvent[];
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
  onDeleteNotification: (id: string) => void;
  onClearReadNotifications: () => void;
  onNavigateToTab: (tab: "users" | "products" | "services" | "orders") => void;
}

export default function AdminNotificationCenter({
  notifications,
  onMarkAsRead,
  onMarkAllAsRead,
  onDeleteNotification,
  onClearReadNotifications,
  onNavigateToTab,
}: AdminNotificationCenterProps) {
  const [selectedCategory, setSelectedCategory] = useState<
    "all" | "unread" | SystemNotificationCategory
  >("all");
  const [searchQuery, setSearchQuery] = useState("");

  const counts = useMemo(() => {
    const unread = notifications.filter((n) => !n.isRead).length;
    const users = notifications.filter((n) => n.category === "user_registration").length;
    const lowStock = notifications.filter((n) => n.category === "low_stock").length;
    const completedServices = notifications.filter(
      (n) => n.category === "service_completed"
    ).length;
    return {
      total: notifications.length,
      unread,
      users,
      lowStock,
      completedServices,
    };
  }, [notifications]);

  const filteredNotifications = useMemo(() => {
    return notifications.filter((item) => {
      const matchesFilter =
        selectedCategory === "all"
          ? true
          : selectedCategory === "unread"
          ? !item.isRead
          : item.category === selectedCategory;

      const matchesSearch =
        !searchQuery.trim() ||
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.timestamp.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesFilter && matchesSearch;
    });
  }, [notifications, selectedCategory, searchQuery]);

  const getCategoryBadge = (category: SystemNotificationCategory) => {
    switch (category) {
      case "user_registration":
        return {
          label: "ثبت‌نام کاربر جدید",
          icon: UserPlus,
          badgeClass:
            "bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30",
          iconBoxClass: "bg-blue-600 text-white shadow-blue-600/25",
        };
      case "low_stock":
        return {
          label: "هشدار کمبود موجودی",
          icon: AlertTriangle,
          badgeClass:
            "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30",
          iconBoxClass: "bg-amber-500 text-[#112532] shadow-amber-500/25",
        };
      case "service_completed":
        return {
          label: "تکمیل درخواست سرویس",
          icon: CheckCircle2,
          badgeClass:
            "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
          iconBoxClass: "bg-emerald-600 text-white shadow-emerald-600/25",
        };
      default:
        return {
          label: "رویداد سفارش",
          icon: ShoppingBag,
          badgeClass:
            "bg-[#E0680E]/15 text-[#E0680E] border-[#E0680E]/30",
          iconBoxClass: "bg-[#E0680E] text-white shadow-[#E0680E]/25",
        };
    }
  };

  return (
    <div className="bg-white dark:bg-[#112532] p-4 sm:p-7 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-sm space-y-6 min-w-0">
      {/* Header & Global Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-12 h-12 rounded-2xl bg-[#E0680E] text-white flex items-center justify-center shadow-lg shadow-[#E0680E]/25 relative shrink-0">
            <BellRing className="w-6 h-6" />
            {counts.unread > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-600 text-white text-[10px] font-black flex items-center justify-center border-2 border-white dark:border-[#112532]">
                {counts.unread}
              </span>
            )}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                مرکز اعلان‌ها و گزارش رویدادهای سیستم (Notification Center)
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#E0680E]/15 text-[#E0680E]">
                {counts.unread} بررسی‌نشده
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-[#88A5B7] font-light mt-0.5">
              ثبت و پایش لحظه‌ای ثبت‌نام کاربران جدید، هشدارهای کمبود موجودی انبار و درخواست‌های سرویس تکمیل‌شده
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {counts.unread > 0 && (
            <button
              type="button"
              onClick={onMarkAllAsRead}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
            >
              <CheckCheck className="w-4 h-4" />
              <span>علامت‌گذاری همه به عنوان بررسی‌شده</span>
            </button>
          )}

          {notifications.some((n) => n.isRead) && (
            <button
              type="button"
              onClick={onClearReadNotifications}
              className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-[#183142] hover:bg-red-500/15 text-slate-600 dark:text-[#88A5B7] hover:text-red-500 border border-slate-200 dark:border-[#88A5B7]/25 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>حذف موارد بررسی‌شده</span>
            </button>
          )}
        </div>
      </div>

      {/* 4 Summary Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          onClick={() => setSelectedCategory("unread")}
          className="p-4 rounded-2xl bg-slate-50 dark:bg-[#183142] border border-slate-200/80 dark:border-[#88A5B7]/20 flex items-center justify-between gap-3 min-w-0 cursor-pointer hover:border-[#E0680E]/50 transition-all"
        >
          <div className="space-y-0.5 min-w-0">
            <span className="text-[11px] text-slate-500 dark:text-[#88A5B7] block">
              اعلان‌های در انتظار بررسی
            </span>
            <span className="text-lg font-black text-[#E0680E] font-mono">
              {counts.unread.toLocaleString("fa-IR")} مورد
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#E0680E]/15 text-[#E0680E] flex items-center justify-center shrink-0">
            <Bell className="w-5 h-5" />
          </div>
        </div>

        <div
          onClick={() => setSelectedCategory("user_registration")}
          className="p-4 rounded-2xl bg-slate-50 dark:bg-[#183142] border border-slate-200/80 dark:border-[#88A5B7]/20 flex items-center justify-between gap-3 min-w-0 cursor-pointer hover:border-blue-500/50 transition-all"
        >
          <div className="space-y-0.5 min-w-0">
            <span className="text-[11px] text-slate-500 dark:text-[#88A5B7] block">
              ثبت‌نام کاربران جدید
            </span>
            <span className="text-lg font-black text-blue-600 dark:text-blue-400 font-mono">
              {counts.users.toLocaleString("fa-IR")} رویداد
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-500/15 text-blue-500 flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div
          onClick={() => setSelectedCategory("low_stock")}
          className="p-4 rounded-2xl bg-slate-50 dark:bg-[#183142] border border-slate-200/80 dark:border-[#88A5B7]/20 flex items-center justify-between gap-3 min-w-0 cursor-pointer hover:border-amber-500/50 transition-all"
        >
          <div className="space-y-0.5 min-w-0">
            <span className="text-[11px] text-slate-500 dark:text-[#88A5B7] block">
              هشدارهای کمبود موجودی
            </span>
            <span className="text-lg font-black text-amber-600 dark:text-amber-400 font-mono">
              {counts.lowStock.toLocaleString("fa-IR")} هشدار
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
            <Package className="w-5 h-5" />
          </div>
        </div>

        <div
          onClick={() => setSelectedCategory("service_completed")}
          className="p-4 rounded-2xl bg-slate-50 dark:bg-[#183142] border border-slate-200/80 dark:border-[#88A5B7]/20 flex items-center justify-between gap-3 min-w-0 cursor-pointer hover:border-emerald-500/50 transition-all"
        >
          <div className="space-y-0.5 min-w-0">
            <span className="text-[11px] text-slate-500 dark:text-[#88A5B7] block">
              سرویس‌های تکمیل‌شده
            </span>
            <span className="text-lg font-black text-emerald-600 dark:text-emerald-400 font-mono">
              {counts.completedServices.toLocaleString("fa-IR")} پرونده
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center shrink-0">
            <Wrench className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter Bar & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200/70 dark:border-[#88A5B7]/15">
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 dark:bg-[#183142] p-1 rounded-xl border border-slate-200 dark:border-[#88A5B7]/20">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
              selectedCategory === "all"
                ? "bg-[#112532] dark:bg-[#E0680E] text-white shadow-sm"
                : "text-slate-600 dark:text-[#88A5B7] hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            همه رویدادها ({counts.total})
          </button>
          <button
            type="button"
            onClick={() => setSelectedCategory("unread")}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
              selectedCategory === "unread"
                ? "bg-[#E0680E] text-white shadow-sm"
                : "text-slate-600 dark:text-[#88A5B7] hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            بررسی‌نشده ({counts.unread})
          </button>
          <button
            type="button"
            onClick={() => setSelectedCategory("user_registration")}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
              selectedCategory === "user_registration"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-600 dark:text-[#88A5B7] hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            ثبت‌نام کاربران ({counts.users})
          </button>
          <button
            type="button"
            onClick={() => setSelectedCategory("low_stock")}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
              selectedCategory === "low_stock"
                ? "bg-amber-500 text-[#112532] shadow-sm"
                : "text-slate-600 dark:text-[#88A5B7] hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            کمبود موجودی ({counts.lowStock})
          </button>
          <button
            type="button"
            onClick={() => setSelectedCategory("service_completed")}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
              selectedCategory === "service_completed"
                ? "bg-emerald-600 text-white shadow-sm"
                : "text-slate-600 dark:text-[#88A5B7] hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            تکمیل سرویس‌ها ({counts.completedServices})
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="جستجو در رویدادها و لاگ سیستم..."
            className="w-full pr-9 pl-3 py-2 rounded-xl bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#E0680E]"
          />
          <Search className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
        </div>
      </div>

      {/* Notifications Feed List */}
      {filteredNotifications.length === 0 ? (
        <div className="p-10 rounded-2xl bg-slate-50 dark:bg-[#183142]/50 border border-slate-200/60 dark:border-[#88A5B7]/15 text-center space-y-2">
          <Bell className="w-10 h-10 text-slate-300 dark:text-[#88A5B7]/40 mx-auto" />
          <p className="text-xs font-bold text-slate-600 dark:text-[#88A5B7]">
            رویدادی در این دسته‌بندی یافت نشد.
          </p>
        </div>
      ) : (
        <div className="space-y-3 max-h-[min(480px,62dvh)] overflow-y-auto pr-1">
          {filteredNotifications.map((item) => {
            const meta = getCategoryBadge(item.category);
            const Icon = meta.icon;

            return (
              <div
                key={item.id}
                className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  item.isRead
                    ? "bg-slate-50/70 dark:bg-[#183142]/50 border-slate-200/60 dark:border-[#88A5B7]/15 opacity-80"
                    : "bg-white dark:bg-[#183142] border-[#E0680E]/40 dark:border-[#F4B044]/40 shadow-sm"
                }`}
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-md ${meta.iconBoxClass}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>

                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      {!item.isRead && (
                        <span className="w-2 h-2 rounded-full bg-[#E0680E] animate-ping" />
                      )}
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${meta.badgeClass}`}
                      >
                        {meta.label}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400 dark:text-[#88A5B7] flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>{item.timestamp}</span>
                      </span>
                    </div>

                    <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white leading-snug">
                      {item.title}
                    </h4>

                    <p className="text-[11px] text-slate-600 dark:text-[#88A5B7] font-light leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center justify-end gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200/50 dark:border-[#88A5B7]/15">
                  {item.targetTab && (
                    <button
                      type="button"
                      onClick={() => {
                        onMarkAsRead(item.id);
                        if (item.targetTab) onNavigateToTab(item.targetTab);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-[#112532] hover:bg-[#E0680E] hover:text-white text-slate-700 dark:text-slate-200 text-[11px] font-bold transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <span>{item.actionLabel || "بررسی بخش"}</span>
                      <ChevronRight className="w-3.5 h-3.5 rotate-180" />
                    </button>
                  )}

                  {!item.isRead && (
                    <button
                      type="button"
                      onClick={() => onMarkAsRead(item.id)}
                      className="px-2.5 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-600 text-emerald-600 dark:text-emerald-400 hover:text-white text-[11px] font-bold transition-colors flex items-center gap-1 cursor-pointer"
                      title="علامت‌گذاری به عنوان بررسی‌شده"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>بررسی شد</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onDeleteNotification(item.id)}
                    className="p-1.5 rounded-xl bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white transition-colors cursor-pointer"
                    title="حذف این رویداد"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
