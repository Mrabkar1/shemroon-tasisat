import React, { useState, useEffect, useMemo } from "react";
import { User, Order, ServiceBooking, MaintenanceBooking, Product } from "../types";
import { HVAC_PRODUCTS } from "../data";
import OrderTimeline from "./OrderTimeline";
import MaintenanceCalendar from "./MaintenanceCalendar";
import SmartMaintenanceReminders from "./SmartMaintenanceReminders";
import { authFetch } from "../utils/authClient";
import {
  User as UserIcon,
  ShoppingBag,
  Wrench,
  Clock,
  CheckCircle2,
  AlertCircle,
  Truck,
  Phone,
  Calendar,
  MapPin,
  FileText,
  LogOut,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  ChevronRight,
  ExternalLink,
  Plus,
  RefreshCw,
  Eye,
  X,
  Search,
  Database,
  Filter,
  Activity,
  History,
  Check,
  PlayCircle,
  XCircle,
  Package,
  RotateCcw,
  BellRing,
} from "lucide-react";

interface CustomerDashboardProps {
  user: User | null;
  setCurrentTab: (tab: string) => void;
  onLogout: () => void;
  addToCart?: (product: Product) => void;
}

export type MaintenanceStepStatus = "pending" | "scheduled" | "in_progress" | "completed";

export interface TimelineStepDefinition {
  key: MaintenanceStepStatus;
  stepNumber: number;
  englishLabel: "Pending" | "Scheduled" | "In Progress" | "Completed";
  persianLabel: string;
  shortDesc: string;
  detailDesc: string;
}

export const MAINTENANCE_TIMELINE_STEPS: TimelineStepDefinition[] = [
  {
    key: "pending",
    stepNumber: 1,
    englishLabel: "Pending",
    persianLabel: "ثبت و در انتظار هماهنگی",
    shortDesc: "ثبت در جدول و بررسی اولیه",
    detailDesc: "درخواست سرویس شما در سیستم ثبت شده و کارشناسان فنی در حال بررسی اولویت و انتخاب تکنسین متخصص هستند.",
  },
  {
    key: "scheduled",
    stepNumber: 2,
    englishLabel: "Scheduled",
    persianLabel: "زمان‌بندی و تخصیص تکنسین",
    shortDesc: "تعیین تکنسین و زمان حضور",
    detailDesc: "تکنسین متخصص تخصیص یافته و نوبت بازدید در تاریخ و بازه زمانی انتخابی شما فیکس شده است.",
  },
  {
    key: "in_progress",
    stepNumber: 3,
    englishLabel: "In Progress",
    persianLabel: "در حال انجام سرویس فنی",
    shortDesc: "حضور تکنسین و اجرای عملیات",
    detailDesc: "تکنسین اعزامی در محل پروژه حضور دارد و عملیات عیب‌یابی، سرویس دوره‌ای یا تعویض قطعات در حال انجام است.",
  },
  {
    key: "completed",
    stepNumber: 4,
    englishLabel: "Completed",
    persianLabel: "تکمیل و تحویل نهایی",
    shortDesc: "تست نهایی و تایید سلامت",
    detailDesc: "عملیات سرویس و نگهداری با موفقیت به پایان رسیده، تست راه‌اندازی انجام شده و ضمانت‌نامه خدمات فعال گردیده است.",
  },
];

export function getStepIndexFromStatus(
  status: MaintenanceBooking["status"]
): number {
  switch (status) {
    case "pending":
      return 0;
    case "scheduled":
      return 1;
    case "in_progress":
      return 2;
    case "completed":
      return 3;
    case "cancelled":
      return -1;
    default:
      return 0;
  }
}

interface MaintenanceTimelineStepperProps {
  booking: MaintenanceBooking;
  compact?: boolean;
  onStatusChange?: (id: string, nextStatus: MaintenanceBooking["status"]) => void;
  isUpdating?: boolean;
}

export function MaintenanceTimelineStepper({
  booking,
  compact = false,
  onStatusChange,
  isUpdating = false,
}: MaintenanceTimelineStepperProps) {
  const activeStepIndex = getStepIndexFromStatus(booking.status);
  const isCancelled = booking.status === "cancelled";
  const progressPercent = isCancelled
    ? 0
    : Math.round(((activeStepIndex + 1) / MAINTENANCE_TIMELINE_STEPS.length) * 100);

  if (isCancelled) {
    return (
      <div className="bg-rose-500/10 border border-rose-500/30 rounded-2xl p-4 flex items-center justify-between gap-3 text-xs text-rose-400">
        <div className="flex items-center gap-2.5">
          <XCircle className="w-5 h-5 shrink-0 text-rose-500" />
          <div>
            <span className="font-black block text-rose-400">
              این درخواست سرویس لغو شده است (Cancelled)
            </span>
            <span className="text-[11px] text-rose-300/80">
              کد پیگیری {booking.trackingCode} از چرخه اعزام تکنسین خارج شده است.
            </span>
          </div>
        </div>
        {onStatusChange && (
          <button
            type="button"
            disabled={isUpdating}
            onClick={() => onStatusChange(booking.id, "pending")}
            className="px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 text-[11px] font-bold cursor-pointer transition-all shrink-0"
          >
            فعال‌سازی مجدد (Pending)
          </button>
        )}
      </div>
    );
  }

  if (compact) {
    return (
      <div
        className="bg-slate-50 dark:bg-[#183142]/80 p-3.5 rounded-2xl border border-slate-200/70 dark:border-[#88A5B7]/20 space-y-3"
        data-testid={`maintenance-stepper-compact-${booking.trackingCode}`}
      >
        {/* Top status progress bar header */}
        <div className="flex items-center justify-between text-[10px]">
          <span className="font-bold text-slate-500 dark:text-[#88A5B7] flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-[#E0680E]" />
            <span>خط زمانی پیشرفت سرویس (Timeline Stepper)</span>
          </span>
          <span className="font-mono font-black text-cyan-600 dark:text-cyan-400">
            مرحله {activeStepIndex + 1} از ۴ ({progressPercent}%)
          </span>
        </div>

        {/* 4-Step Visual Stepper Nodes & Connector Track */}
        <div className="relative pt-1 overflow-x-auto scrollbar-none">
          <div className="grid grid-cols-4 gap-1 sm:gap-1.5 min-w-[260px] relative z-10">
            {MAINTENANCE_TIMELINE_STEPS.map((step, idx) => {
              const isCompleted = idx < activeStepIndex || booking.status === "completed";
              const isCurrent = idx === activeStepIndex && booking.status !== "completed";

              return (
                <div
                  key={step.key}
                  onClick={() => {
                    if (onStatusChange && !isUpdating && step.key !== booking.status) {
                      onStatusChange(booking.id, step.key);
                    }
                  }}
                  title={
                    onStatusChange
                      ? `تغییر وضعیت به ${step.englishLabel} (${step.persianLabel})`
                      : `${step.englishLabel} — ${step.persianLabel}`
                  }
                  className={`flex flex-col items-center text-center group ${
                    onStatusChange ? "cursor-pointer" : ""
                  }`}
                >
                  {/* Step Circle Node + Horizontal Track */}
                  <div className="w-full flex items-center justify-center relative mb-1.5">
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-black transition-all border-2 ${
                        isCompleted
                          ? "bg-emerald-500 border-emerald-400 text-white shadow-sm shadow-emerald-500/30"
                          : isCurrent
                          ? "bg-[#E0680E] border-[#F4B044] text-white ring-4 ring-[#E0680E]/20 animate-pulse"
                          : "bg-slate-200 dark:bg-[#0e1e29] border-slate-300 dark:border-[#88A5B7]/30 text-slate-400"
                      }`}
                    >
                      {isCompleted ? (
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      ) : (
                        <span>{step.stepNumber}</span>
                      )}
                    </div>
                  </div>

                  {/* Step English Status Label */}
                  <span
                    className={`text-[10px] font-mono font-black tracking-tight block ${
                      isCompleted
                        ? "text-emerald-600 dark:text-emerald-400"
                        : isCurrent
                        ? "text-[#E0680E] dark:text-[#F4B044]"
                        : "text-slate-400 dark:text-slate-500"
                    }`}
                  >
                    {step.englishLabel}
                  </span>

                  {/* Step Persian Label */}
                  <span
                    className={`text-[9px] font-bold leading-tight mt-0.5 line-clamp-1 ${
                      isCompleted || isCurrent
                        ? "text-slate-700 dark:text-slate-200"
                        : "text-slate-400 dark:text-slate-500"
                    }`}
                  >
                    {step.persianLabel}
                  </span>

                  {/* Individual Step Progress Bar */}
                  <div
                    className={`w-full h-1 rounded-full mt-1.5 transition-all ${
                      isCompleted
                        ? "bg-emerald-500"
                        : isCurrent
                        ? "bg-gradient-to-r from-[#E0680E] to-[#F4B044]"
                        : "bg-slate-200 dark:bg-slate-700/70"
                    }`}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // Full Detailed Visual Timeline Stepper Component
  const currentStepObj =
    MAINTENANCE_TIMELINE_STEPS[activeStepIndex] || MAINTENANCE_TIMELINE_STEPS[0];

  return (
    <div
      className="bg-slate-50 dark:bg-[#0d1d28] border border-slate-200 dark:border-[#88A5B7]/25 rounded-3xl p-5 sm:p-6 space-y-6 shadow-inner"
      data-testid={`maintenance-timeline-full-${booking.trackingCode}`}
    >
      {/* Header Row: Selected Request Info & Overall Progress */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-[#88A5B7]/15 pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-lg bg-[#E0680E]/15 border border-[#E0680E]/30 text-[#E0680E] dark:text-[#F4B044] font-mono text-xs font-black">
              {booking.trackingCode}
            </span>
            <span className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
              {booking.serviceTypeLabel}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 border border-cyan-500/30 text-[10px] font-mono font-bold">
              {currentStepObj.englishLabel}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-[#88A5B7]">
            دستگاه: <strong className="text-slate-700 dark:text-slate-200">{booking.equipmentType}</strong>
            {booking.equipmentModel ? ` (${booking.equipmentModel})` : ""} • شهر: {booking.city}
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-center">
          <div className="text-left">
            <span className="text-[10px] text-slate-400 block">درصد پیشرفت کل سرویس</span>
            <span className="text-sm font-mono font-black text-emerald-500">
              {progressPercent}% تکمیل‌شده
            </span>
          </div>
          <div className="w-24 h-2.5 bg-slate-200 dark:bg-[#183142] rounded-full overflow-hidden border border-slate-300/50 dark:border-[#88A5B7]/20">
            <div
              className="h-full bg-gradient-to-r from-[#E0680E] via-[#F4B044] to-emerald-500 transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* 4-Step Visual Stepper UI ('Pending', 'Scheduled', 'In Progress', 'Completed') */}
      <div className="relative">
        {/* Continuous Horizontal Connector Line (Desktop) */}
        <div className="hidden xl:block absolute top-6 left-12 right-12 h-1 bg-slate-200 dark:bg-[#183142] rounded-full z-0">
          <div
            className="h-full bg-gradient-to-l from-emerald-500 via-[#E0680E] to-emerald-400 rounded-full transition-all duration-500"
            style={{
              width: `${Math.max(0, (activeStepIndex / (MAINTENANCE_TIMELINE_STEPS.length - 1)) * 100)}%`,
            }}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 relative z-10">
          {MAINTENANCE_TIMELINE_STEPS.map((step, idx) => {
            const isCompleted = idx < activeStepIndex || booking.status === "completed";
            const isCurrent = idx === activeStepIndex && booking.status !== "completed";
            const isUpcoming = idx > activeStepIndex && booking.status !== "completed";

            const StepIcon =
              step.key === "pending"
                ? Clock
                : step.key === "scheduled"
                ? Calendar
                : step.key === "in_progress"
                ? Wrench
                : CheckCircle2;

            return (
              <div
                key={step.key}
                onClick={() => {
                  if (onStatusChange && !isUpdating && step.key !== booking.status) {
                    onStatusChange(booking.id, step.key);
                  }
                }}
                className={`rounded-2xl p-4 border transition-all flex flex-col justify-between ${
                  onStatusChange ? "cursor-pointer" : ""
                } ${
                  isCurrent
                    ? "bg-white dark:bg-[#162f40] border-[#E0680E] shadow-lg shadow-[#E0680E]/10 ring-2 ring-[#E0680E]/25"
                    : isCompleted
                    ? "bg-emerald-500/5 dark:bg-[#132938] border-emerald-500/35 hover:border-emerald-500/60"
                    : "bg-white/60 dark:bg-[#112532]/60 border-slate-200/70 dark:border-[#88A5B7]/15 opacity-75 hover:opacity-100"
                }`}
              >
                <div>
                  {/* Step Header: Circle Icon + Badge */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-11 h-11 rounded-2xl flex items-center justify-center font-black text-sm border-2 transition-all ${
                          isCompleted
                            ? "bg-emerald-500 border-emerald-400 text-white shadow-md shadow-emerald-500/25"
                            : isCurrent
                            ? "bg-[#E0680E] border-[#F4B044] text-white shadow-md shadow-[#E0680E]/30 animate-pulse"
                            : "bg-slate-100 dark:bg-[#0b1720] border-slate-300 dark:border-[#88A5B7]/25 text-slate-400"
                        }`}
                      >
                        {isCompleted ? (
                          <Check className="w-5 h-5 stroke-[3]" />
                        ) : (
                          <StepIcon className="w-5 h-5" />
                        )}
                      </div>
                      <div>
                        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">
                          STEP 0{step.stepNumber}
                        </span>
                        <span
                          className={`text-xs font-mono font-black ${
                            isCompleted
                              ? "text-emerald-500"
                              : isCurrent
                              ? "text-[#E0680E] dark:text-[#F4B044]"
                              : "text-slate-400"
                          }`}
                        >
                          {step.englishLabel}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                        isCompleted
                          ? "bg-emerald-500/15 text-emerald-500 border border-emerald-500/30"
                          : isCurrent
                          ? "bg-[#E0680E]/20 text-[#E0680E] dark:text-[#F4B044] border border-[#E0680E]/40"
                          : "bg-slate-200/70 dark:bg-slate-800 text-slate-400"
                      }`}
                    >
                      {isCompleted ? "انجام شد" : isCurrent ? "مرحله جاری" : "در انتظار"}
                    </span>
                  </div>

                  {/* Step Title & Description */}
                  <h4 className="text-xs font-black text-slate-900 dark:text-white mb-1">
                    {step.persianLabel}
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-[#88A5B7] leading-relaxed">
                    {step.shortDesc}
                  </p>
                </div>

                {/* Contextual Metadata inside Step */}
                <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-[#88A5B7]/15 text-[10px] font-mono text-slate-400 flex items-center justify-between">
                  {step.key === "pending" && (
                    <span>ثبت: {booking.createdAt}</span>
                  )}
                  {step.key === "scheduled" && (
                    <span className="truncate">
                      {booking.assignedTechnician
                        ? `تکنسین: ${booking.assignedTechnician}`
                        : `نوبت: ${booking.preferredDate}`}
                    </span>
                  )}
                  {step.key === "in_progress" && (
                    <span>
                      {booking.status === "in_progress" || booking.status === "completed"
                        ? "عملیات میدانی فعال"
                        : `ساعت: ${booking.preferredTime}`}
                    </span>
                  )}
                  {step.key === "completed" && (
                    <span>
                      {booking.status === "completed"
                        ? `تحویل: ${booking.updatedAt || booking.preferredDate}`
                        : "گارانتی خدمات پس از اتمام"}
                    </span>
                  )}

                  {!isUpcoming && (
                    <CheckCircle2
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isCompleted ? "text-emerald-500" : "text-[#F4B044]"
                      }`}
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Stage Detail Banner + Quick Interactive Stepper Controls */}
      <div className="bg-white dark:bg-[#142b3b] border border-slate-200 dark:border-[#88A5B7]/25 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#E0680E]/15 border border-[#E0680E]/30 text-[#E0680E] dark:text-[#F4B044] flex items-center justify-center shrink-0 mt-0.5">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-black text-slate-900 dark:text-white">
                وضعیت فعلی: {currentStepObj.persianLabel} ({currentStepObj.englishLabel})
              </span>
              {booking.assignedTechnician && (
                <span className="px-2 py-0.5 rounded-md bg-indigo-500/15 text-indigo-500 dark:text-indigo-300 text-[10px] font-bold">
                  تکنسین مسئول: {booking.assignedTechnician}
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
              {currentStepObj.detailDesc}
            </p>
          </div>
        </div>

        {onStatusChange && (
          <div className="flex flex-wrap items-center gap-1.5 shrink-0 border-t lg:border-t-0 pt-3 lg:pt-0 border-slate-100 dark:border-slate-800">
            <span className="text-[10px] text-slate-400 ml-1">تغییر مرحله در تایم‌لاین:</span>
            {MAINTENANCE_TIMELINE_STEPS.map((st) => {
              const active = booking.status === st.key;
              return (
                <button
                  key={st.key}
                  type="button"
                  disabled={isUpdating || active}
                  onClick={() => onStatusChange(booking.id, st.key)}
                  className={`px-2.5 py-1.5 rounded-xl text-[10px] font-mono font-bold transition-all cursor-pointer border ${
                    active
                      ? "bg-[#E0680E] text-white border-[#E0680E] shadow-sm"
                      : "bg-slate-100 dark:bg-[#0e1e29] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-[#88A5B7]/20 hover:border-[#F4B044]"
                  }`}
                >
                  {st.englishLabel}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function CustomerDashboard({
  user,
  setCurrentTab,
  onLogout,
  addToCart,
}: CustomerDashboardProps) {
  const [activeTab, setActiveTab] = useState<
    | "orders"
    | "maintenance_calendar"
    | "maintenance_reminders"
    | "purchase_history"
    | "track_order"
    | "service_history"
    | "new_request"
  >("orders");
  const [orders, setOrders] = useState<any[]>([]);
  const [bookings, setBookings] = useState<MaintenanceBooking[]>([]);
  const [tableMeta, setTableMeta] = useState<{
    tableName: string;
    storageEngine: string;
    totalRows: number;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const [selectedBookingDetail, setSelectedBookingDetail] = useState<MaintenanceBooking | null>(null);
  const [selectedTimelineBookingId, setSelectedTimelineBookingId] = useState<string | null>(null);

  // Previous Orders & Shipping Status Filters
  const [orderStatusFilter, setOrderStatusFilter] = useState<
    "all" | "processing" | "shipped" | "delivered"
  >("all");
  const [orderSearchQuery, setOrderSearchQuery] = useState("");
  const [expandedTimelineOrderId, setExpandedTimelineOrderId] = useState<string | null>(null);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  // Purchase History Filter & Action Feedback State
  const [purchaseHistoryTypeFilter, setPurchaseHistoryTypeFilter] = useState<
    "all" | "orders" | "services"
  >("all");
  const [purchaseHistorySearch, setPurchaseHistorySearch] = useState("");
  const [repeatActionFeedback, setRepeatActionFeedback] = useState<{
    type: "reorder" | "repeat_service";
    title: string;
    message: string;
    trackingOrOrderCode?: string;
  } | null>(null);
  const [repeatingBookingId, setRepeatingBookingId] = useState<string | null>(null);
  const [reorderingOrderId, setReorderingOrderId] = useState<string | null>(null);

  // Track Order / Service Lookup State
  const [trackInputId, setTrackInputId] = useState("");
  const [isTrackingLookup, setIsTrackingLookup] = useState(false);
  const [trackError, setTrackError] = useState<string | null>(null);
  const [trackedOrderResult, setTrackedOrderResult] = useState<any | null>(null);
  const [trackedServiceResult, setTrackedServiceResult] = useState<MaintenanceBooking | null>(null);

  // Service History Filters
  const [statusFilter, setStatusFilter] = useState<
    "all" | "pending" | "scheduled" | "in_progress" | "completed" | "cancelled"
  >("all");
  const [searchQuery, setSearchQuery] = useState("");

  // New Service Request form in customer dashboard (stores in 'maintenance_bookings')
  const [serviceFullName, setServiceFullName] = useState(user?.displayName || "");
  const [servicePhone, setServicePhone] = useState(user?.phoneNumber || "09121234567");
  const [serviceCity, setServiceCity] = useState("تهران");
  const [equipmentType, setEquipmentType] = useState("دستگاه زنت کوپل مستقیم شمرون تاسیسات");
  const [equipmentModel, setEquipmentModel] = useState("");
  const [serviceType, setServiceType] = useState("maintenance");
  const [maintenancePlan, setMaintenancePlan] = useState<"one_time" | "seasonal" | "annual_vip">("seasonal");
  const [urgencyLevel, setUrgencyLevel] = useState<"normal" | "urgent" | "emergency">("normal");
  const [preferredDate, setPreferredDate] = useState("1405/07/12");
  const [preferredTime, setPreferredTime] = useState("صبح (8 الی 12)");
  const [serviceAddress, setServiceAddress] = useState("");
  const [serviceDesc, setServiceDesc] = useState("");
  const [isSubmittingService, setIsSubmittingService] = useState(false);
  const [submitSuccessCode, setSubmitSuccessCode] = useState<string | null>(null);

  const fetchCustomerData = async () => {
    setIsLoading(true);
    try {
      const [ordersRes, maintenanceRes] = await Promise.all([
        authFetch("/api/orders/mine"),
        authFetch("/api/maintenance-bookings"),
      ]);
      if (ordersRes.ok) {
        const data = await ordersRes.json();
        setOrders(data.orders || []);
      }
      if (maintenanceRes.ok) {
        const data = await maintenanceRes.json();
        if (Array.isArray(data.bookings)) {
          setBookings(data.bookings);
          if (!selectedTimelineBookingId && data.bookings.length > 0) {
            const firstActive =
              data.bookings.find((b: MaintenanceBooking) => b.status !== "cancelled") ||
              data.bookings[0];
            setSelectedTimelineBookingId(firstActive.id);
          }
        }
        if (data.metadata) {
          setTableMeta(data.metadata);
        }
      }
    } catch (err) {
      console.error("Failed to load customer data from maintenance_bookings:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomerData();
  }, []);

  const handleTrackById = async (e?: React.FormEvent, overrideId?: string) => {
    if (e) e.preventDefault();
    const rawId = (overrideId !== undefined ? overrideId : trackInputId).trim();
    if (!rawId) {
      setTrackError("لطفاً شناسه سفارش (مانند BF-ORD-99120) یا کد پیگیری سرویس (مانند BF-104920) را وارد نمایید.");
      return;
    }

    setIsTrackingLookup(true);
    setTrackError(null);
    setTrackedOrderResult(null);
    setTrackedServiceResult(null);

    const normalized = rawId.toUpperCase();

    try {
      // 1. Check loaded product orders first
      const localOrder = orders.find(
        (o) => String(o.id || "").toUpperCase() === normalized
      );
      if (localOrder) {
        setTrackedOrderResult(localOrder);
        setIsTrackingLookup(false);
        return;
      }

      // 2. Check loaded HVAC service bookings
      const localBooking = bookings.find(
        (b) =>
          String(b.trackingCode || "").toUpperCase() === normalized ||
          String(b.id || "").toUpperCase() === normalized
      );
      if (localBooking) {
        setTrackedServiceResult(localBooking);
        setIsTrackingLookup(false);
        return;
      }

      // 3. Query backend order endpoint
      const orderRes = await fetch(`/api/orders/${encodeURIComponent(normalized)}`);
      if (orderRes.ok) {
        const orderData = await orderRes.json();
        if (orderData.success && orderData.order) {
          setTrackedOrderResult(orderData.order);
          setIsTrackingLookup(false);
          return;
        }
      }

      // 4. Query backend service booking endpoint
      const bookingRes = await fetch(`/api/service-booking/${encodeURIComponent(normalized)}`);
      if (bookingRes.ok) {
        const bookingData = await bookingRes.json();
        if (bookingData.success && bookingData.booking) {
          setTrackedServiceResult(bookingData.booking);
          setIsTrackingLookup(false);
          return;
        }
      }

      setTrackError(`هیچ سفارش محصول یا درخواست سرویسی با شناسه «${rawId}» یافت نشد. لطفاً صحت کد واردشده را بررسی کنید.`);
    } catch (err) {
      console.error("Error tracking order/service in dashboard:", err);
      setTrackError("خطا در استعلام وضعیت سفارش. لطفاً دوباره تلاش کنید.");
    } finally {
      setIsTrackingLookup(false);
    }
  };

  const handleCreateServiceRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingService(true);
    const serviceLabelMap: Record<string, string> = {
      maintenance: "سرویس دوره‌ای زنت / چیلر / پکیج",
      repair: "تعمیرات تخصصی و تعویض قطعات",
      installation: "نصب و راه‌اندازی دستگاه جدید",
      piping: "لوله‌کشی، اسیدشویی و هواگیری مدار",
    };

    try {
      const res = await fetch("/api/maintenance-bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: serviceFullName,
          phoneNumber: servicePhone,
          city: serviceCity,
          equipmentType,
          equipmentModel,
          serviceType,
          serviceTypeLabel: serviceLabelMap[serviceType] || "سرویس دوره‌ای و بازدید فنی",
          maintenancePlan,
          urgencyLevel,
          preferredDate: preferredDate || new Date().toLocaleDateString("fa-IR-u-nu-latn"),
          preferredTime,
          address: serviceAddress,
          description: serviceDesc,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success && data.booking) {
        setSubmitSuccessCode(data.booking.trackingCode);
        setSelectedTimelineBookingId(data.booking.id);
        await fetchCustomerData();
      }
    } catch (err) {
      console.error("Failed to submit maintenance booking", err);
    } finally {
      setIsSubmittingService(false);
    }
  };

  const handleUpdateBookingStatus = async (
    id: string,
    nextStatus: MaintenanceBooking["status"]
  ) => {
    setIsUpdatingStatus(true);
    try {
      const res = await authFetch(`/api/maintenance-bookings/${encodeURIComponent(id)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        await fetchCustomerData();
        if (selectedBookingDetail?.id === id) {
          setSelectedBookingDetail((prev) =>
            prev ? { ...prev, status: nextStatus } : null
          );
        }
      }
    } catch (err) {
      console.error("Failed to update maintenance booking status:", err);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleCancelBooking = async (id: string) => {
    await handleUpdateBookingStatus(id, "cancelled");
  };

  // Normalize order status into the 3 user-facing shipping stages:
  // 'processing' (در حال پردازش) | 'shipped' (ارسال شده) | 'delivered' (تحویل داده شده)
  const getOrderShippingStage = (status?: string): "processing" | "shipped" | "delivered" => {
    if (status === "delivered") return "delivered";
    if (status === "shipped") return "shipped";
    return "processing";
  };

  const getOrderShippingBadge = (status?: string) => {
    const stage = getOrderShippingStage(status);
    if (stage === "delivered") {
      return {
        stage,
        stepIndex: 2,
        label: "تحویل داده شده",
        enLabel: "Delivered",
        description: "مرسوله تحویل خریدار گردیده و برگ تحویل ثبت شده است.",
        cls: "bg-emerald-500/15 text-emerald-500 border border-emerald-500/30",
        dotCls: "bg-emerald-500",
      };
    }
    if (stage === "shipped") {
      return {
        stage,
        stepIndex: 1,
        label: "ارسال شده",
        enLabel: "Shipped",
        description: "مرسوله بسته‌بندی و تحویل واحد باربری/پیک شده و در مسیر مقصد است.",
        cls: "bg-cyan-500/15 text-cyan-500 dark:text-cyan-400 border border-cyan-500/30",
        dotCls: "bg-cyan-500",
      };
    }
    return {
      stage,
      stepIndex: 0,
      label: "در حال پردازش",
      enLabel: "Processing",
      description: "سفارش در حال آماده‌سازی، کنترل کیفی و بسته‌بندی در کارخانه شمرون تاسیسات است.",
      cls: "bg-amber-500/15 text-amber-500 dark:text-[#F4B044] border border-amber-500/30",
      dotCls: "bg-amber-500",
    };
  };

  const handleUpdateOrderShippingStatus = async (
    orderId: string,
    targetStage: "processing" | "shipped" | "delivered"
  ) => {
    const backendStatus =
      targetStage === "processing"
        ? "in_production"
        : targetStage === "shipped"
        ? "shipped"
        : "delivered";
    if (user.role !== "admin" && user.role !== "supervisor") {
      return;
    }
    setUpdatingOrderId(orderId);
    try {
      const res = await authFetch(`/api/admin/orders/${encodeURIComponent(orderId)}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: backendStatus }),
      });
      if (res.ok) {
        await fetchCustomerData();
        if (selectedOrder?.id === orderId) {
          setSelectedOrder((prev: any) => (prev ? { ...prev, status: backendStatus } : null));
        }
      }
    } catch (err) {
      console.error("Failed to update order shipping status:", err);
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const orderShippingCounts = useMemo(() => {
    let processing = 0;
    let shipped = 0;
    let delivered = 0;
    for (const o of orders) {
      const st = getOrderShippingStage(o.status);
      if (st === "delivered") delivered++;
      else if (st === "shipped") shipped++;
      else processing++;
    }
    return {
      all: orders.length,
      processing,
      shipped,
      delivered,
    };
  }, [orders]);

  const filteredCustomerOrders = useMemo(() => {
    return orders.filter((o) => {
      const stage = getOrderShippingStage(o.status);
      if (orderStatusFilter !== "all" && stage !== orderStatusFilter) return false;
      if (orderSearchQuery.trim()) {
        const q = orderSearchQuery.toLowerCase();
        const itemsText = (o.items || []).map((i: any) => `${i.persianName} ${i.capacity || ""}`).join(" ");
        const hay = `${o.id} ${o.buyerName || ""} ${o.address || ""} ${o.shippingTrackingCode || ""} ${o.shippingMethod || ""} ${itemsText}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, orderStatusFilter, orderSearchQuery]);

  // Reorder Past Product Order: Adds items back to cart & optionally creates a new repeat order
  const handleReorderProductOrder = async (order: any, goToCartAfter = false) => {
    if (!order || !Array.isArray(order.items)) return;
    setReorderingOrderId(order.id);
    setRepeatActionFeedback(null);

    try {
      const savedCartRaw = localStorage.getItem("behafarin_cart");
      let currentCart: { product: Product; quantity: number }[] = [];
      if (savedCartRaw) {
        try {
          currentCart = JSON.parse(savedCartRaw);
        } catch {
          currentCart = [];
        }
      }

      let addedCount = 0;
      for (const item of order.items) {
        const matchedProduct: Product =
          HVAC_PRODUCTS.find(
            (p) =>
              p.id === item.productId ||
              p.persianName === item.persianName ||
              p.persianName.includes(item.persianName)
          ) || {
            id: item.productId || `reorder-${Date.now()}-${addedCount}`,
            name: item.persianName || "HVAC Equipment",
            persianName: item.persianName || "تجهیزات تهویه مطبوع شمرون تاسیسات",
            category: "cooling",
            categoryLabel: "تجهیزات تهویه مطبوع",
            description: `سفارش مجدد از پیش‌فاکتور ${order.id}`,
            detailedDescription: `سفارش مجدد از پیش‌فاکتور ${order.id}`,
            price: Number(item.price) || 0,
            priceFormatted: `${Number(item.price || 0).toLocaleString("en-US")} تومان`,
            brand: "شمرون تاسیسات",
            rating: 5.0,
            specs: [],
            features: [],
            image: "mini-chiller",
            capacity: item.capacity || "استاندارد مهندسی",
            inStock: true,
          };

        const qtyToAdd = Math.max(1, Number(item.quantity) || 1);
        addedCount += qtyToAdd;

        if (addToCart) {
          for (let i = 0; i < qtyToAdd; i++) {
            addToCart(matchedProduct);
          }
        } else {
          const existingIdx = currentCart.findIndex((c) => c.product.id === matchedProduct.id);
          if (existingIdx >= 0) {
            currentCart[existingIdx].quantity += qtyToAdd;
          } else {
            currentCart.push({ product: matchedProduct, quantity: qtyToAdd });
          }
        }
      }

      if (!addToCart) {
        localStorage.setItem("behafarin_cart", JSON.stringify(currentCart));
      }

      setRepeatActionFeedback({
        type: "reorder",
        title: `سفارش مجدد (${order.id}) به سبد خرید اضافه شد`,
        message: `تمامی اقلام سفارش «${order.id}» (${order.items.length} ردیف کالا) با موفقیت به سبد خرید و پیش‌فاکتور شما افزوده شد.`,
        trackingOrOrderCode: order.id,
      });

      if (goToCartAfter) {
        setCurrentTab("cart");
      }
    } finally {
      setReorderingOrderId(null);
    }
  };

  // Request Repeat Service: Either submits a repeat service booking immediately or pre-fills the form
  const handleRequestRepeatService = async (
    booking: MaintenanceBooking,
    mode: "instant" | "prefill_form" = "instant"
  ) => {
    // Always pre-fill form states with the past booking's details
    setServiceFullName(booking.fullName || user?.displayName || "");
    setServicePhone(booking.phoneNumber || user?.phoneNumber || "09121234567");
    setServiceCity(booking.city || "تهران");
    setEquipmentType(booking.equipmentType || "دستگاه زنت کوپل مستقیم شمرون تاسیسات");
    setEquipmentModel(booking.equipmentModel || "");
    setServiceType(booking.serviceType || "maintenance");
    setMaintenancePlan(booking.maintenancePlan || "seasonal");
    setUrgencyLevel(booking.urgencyLevel || "normal");
    setPreferredTime(booking.preferredTime || "صبح (8 الی 12)");
    setServiceAddress(booking.address || "");
    setServiceDesc(
      booking.description
        ? `تکرار سرویس دوره‌ای (پیرو کد ${booking.trackingCode}): ${booking.description}`
        : `درخواست تکرار سرویس دوره‌ای پیرو پرونده قبلی (${booking.trackingCode})`
    );

    if (mode === "prefill_form") {
      setSubmitSuccessCode(null);
      setActiveTab("new_request");
      return;
    }

    setRepeatingBookingId(booking.id);
    setRepeatActionFeedback(null);

    try {
      const res = await fetch("/api/maintenance-bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: booking.fullName || user?.displayName || "کارفرمای محترم",
          phoneNumber: booking.phoneNumber || user?.phoneNumber || "09121234567",
          city: booking.city || "تهران",
          equipmentType: booking.equipmentType || "دستگاه زنت کوپل مستقیم شمرون تاسیسات",
          equipmentModel: booking.equipmentModel || "",
          serviceType: booking.serviceType || "maintenance",
          serviceTypeLabel: `${booking.serviceTypeLabel} (تکرار سرویس)`,
          maintenancePlan: booking.maintenancePlan || "seasonal",
          urgencyLevel: booking.urgencyLevel || "normal",
          preferredDate: "1405/07/20",
          preferredTime: booking.preferredTime || "صبح (8 الی 12)",
          address: booking.address || "تهران",
          description: `درخواست تکرار سرویس دوره‌ای پیرو پرونده ${booking.trackingCode}`,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success && data.booking) {
        await fetchCustomerData();
        setSelectedTimelineBookingId(data.booking.id);
        setRepeatActionFeedback({
          type: "repeat_service",
          title: "درخواست تکرار سرویس با موفقیت ثبت شد",
          message: `نوبت جدید بازدید و سرویس برای «${booking.equipmentType || booking.serviceTypeLabel}» در نشانی «${booking.address}» ثبت گردید.`,
          trackingOrOrderCode: data.booking.trackingCode,
        });
      }
    } catch (err) {
      console.error("Failed to repeat service booking:", err);
    } finally {
      setRepeatingBookingId(null);
    }
  };

  const activeTimelineBookings = useMemo(() => {
    return bookings.filter((b) => b.status !== "cancelled");
  }, [bookings]);

  const selectedTimelineBooking = useMemo(() => {
    if (activeTimelineBookings.length === 0) return null;
    return (
      activeTimelineBookings.find((b) => b.id === selectedTimelineBookingId) ||
      activeTimelineBookings[0]
    );
  }, [activeTimelineBookings, selectedTimelineBookingId]);

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (statusFilter !== "all" && b.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${b.trackingCode} ${b.serviceTypeLabel} ${b.equipmentType || ""} ${b.equipmentModel || ""} ${b.city} ${b.address} ${b.fullName} ${b.assignedTechnician || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [bookings, statusFilter, searchQuery]);

  const statusCounts = useMemo(() => {
    return {
      all: bookings.length,
      pending: bookings.filter((b) => b.status === "pending").length,
      scheduled: bookings.filter((b) => b.status === "scheduled").length,
      in_progress: bookings.filter((b) => b.status === "in_progress").length,
      completed: bookings.filter((b) => b.status === "completed").length,
      cancelled: bookings.filter((b) => b.status === "cancelled").length,
    };
  }, [bookings]);

  const getPlanBadge = (plan?: string) => {
    if (plan === "annual_vip") return { label: "قرارداد سالیانه VIP", cls: "bg-purple-500/15 text-purple-400 border-purple-500/30" };
    if (plan === "seasonal") return { label: "سرویس فصلی دوره‌ای", cls: "bg-cyan-500/15 text-cyan-400 border-cyan-500/30" };
    return { label: "بازدید تک‌نوبته", cls: "bg-slate-500/15 text-slate-400 border-slate-500/30" };
  };

  const getUrgencyBadge = (urgency?: string) => {
    if (urgency === "emergency") return { label: "اضطراری (۲ ساعته)", cls: "bg-rose-500/15 text-rose-400 border-rose-500/30" };
    if (urgency === "urgent") return { label: "فوری (۴ ساعته)", cls: "bg-amber-500/15 text-amber-400 border-amber-500/30" };
    return { label: "عادی", cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" };
  };

  const getStatusBadgeInfo = (status: MaintenanceBooking["status"]) => {
    switch (status) {
      case "completed":
        return {
          label: "تکمیل‌شده (Completed)",
          cls: "bg-emerald-500/15 text-emerald-500 border border-emerald-500/30",
        };
      case "in_progress":
        return {
          label: "در حال انجام (In Progress)",
          cls: "bg-[#E0680E]/15 text-[#E0680E] dark:text-[#F4B044] border border-[#E0680E]/35",
        };
      case "scheduled":
        return {
          label: "زمان‌بندی‌شده (Scheduled)",
          cls: "bg-blue-500/15 text-blue-400 border border-blue-500/30",
        };
      case "cancelled":
        return {
          label: "لغوشده (Cancelled)",
          cls: "bg-rose-500/15 text-rose-400 border border-rose-500/30",
        };
      default:
        return {
          label: "در انتظار هماهنگی (Pending)",
          cls: "bg-amber-500/15 text-amber-500 border border-amber-500/30",
        };
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#09151d] text-right dir-rtl py-5 sm:py-8 px-3 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6 min-w-0">

        {/* Customer Portal Banner */}
        <div className="bg-gradient-to-l from-[#112532] via-[#183142] to-[#112532] border border-[#88A5B7]/25 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-200 shadow-lg">
          <div className="flex items-center gap-3 text-right">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-400 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-white block text-sm">
                پنل اختصاصی مشتریان شمرون تاسیسات
              </span>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                در این بخش می‌توانید وضعیت ارسال مرسولات، خط زمانی پیشرفت سرویس‌ها، تاریخچه کامل درخواست‌های سرویس و وضعیت اعزام تکنسین را مشاهده و پیگیری نمایید.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={fetchCustomerData}
              disabled={isLoading}
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/15 text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-all"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
              <span>بروزرسانی زنده</span>
            </button>
          </div>
        </div>

        {/* Customer Profile Card */}
        <div className="bg-[#112532] text-white p-6 sm:p-8 rounded-3xl border border-[#88A5B7]/25 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-64 h-64 bg-[#E0680E]/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-[#E0680E] to-[#F4B044] text-white font-black text-2xl flex items-center justify-center shadow-lg shadow-[#E0680E]/25 shrink-0">
                {user?.displayName ? user.displayName.slice(0, 1).toUpperCase() : "U"}
              </div>
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-[clamp(1.125rem,1rem+0.7vw,1.5rem)] font-black text-white">
                    {user?.displayName || "مشتری گرامی"}
                  </h1>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    مشتری تاییدشده
                  </span>
                </div>
                <p className="text-xs text-[#88A5B7] break-words">
                  {user?.email || "customer@shemron-tasisat.ir"} • دسترسی مستقیم به تایم‌لاین پیشرفت سرویس دوره‌ای و سفارشات
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => setActiveTab("maintenance_reminders")}
                className="px-4 py-2.5 bg-[#F4B044]/15 hover:bg-[#F4B044]/25 text-[#F4B044] border border-[#F4B044]/35 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer relative shadow-sm"
                title="یادآور هوشمند زمان سرویس دوره‌ای و ارسال پیامک"
              >
                <BellRing className="w-4 h-4 text-[#F4B044] animate-bounce" />
                <span>یادآور سرویس دوره‌ای (SMS)</span>
                <span className="w-2 h-2 rounded-full bg-emerald-400 absolute top-1.5 right-1.5 ring-2 ring-[#112532]" />
              </button>
              <button
                onClick={onLogout}
                className="px-4 py-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>خروج از حساب</span>
              </button>
              <button
                onClick={() => setCurrentTab("services")}
                className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white border border-white/15 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer"
              >
                <Wrench className="w-4 h-4 text-[#F4B044]" />
                <span>فرم جامع رزرو بازدید</span>
              </button>
              <button
                onClick={() => setCurrentTab("store")}
                className="px-5 py-2.5 bg-[#E0680E] hover:bg-[#c6580a] text-white rounded-xl text-xs font-bold shadow-lg shadow-[#E0680E]/25 flex items-center gap-2 transition-all cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>خرید تجهیزات جدید</span>
              </button>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mt-8 pt-6 border-t border-[#88A5B7]/20 text-center">
            <div className="bg-[#183142] p-3 rounded-2xl border border-[#88A5B7]/20 min-w-0">
              <span className="text-[11px] text-[#88A5B7] block">کل سفارشات تجهیزات</span>
              <span className="text-base sm:text-xl font-bold font-mono text-[#F4B044]">{orderShippingCounts.all} سفارش</span>
            </div>
            <div className="bg-[#183142] p-3 rounded-2xl border border-[#88A5B7]/20 min-w-0">
              <span className="text-[11px] text-[#88A5B7] block">در حال پردازش / ارسال شده</span>
              <span className="text-sm sm:text-xl font-bold font-mono text-cyan-400 break-words">
                {orderShippingCounts.processing} پردازش · {orderShippingCounts.shipped} ارسال
              </span>
            </div>
            <div className="bg-[#183142] p-3 rounded-2xl border border-[#88A5B7]/20 min-w-0">
              <span className="text-[11px] text-[#88A5B7] block">سفارشات تحویل داده شده</span>
              <span className="text-base sm:text-xl font-bold font-mono text-emerald-400">{orderShippingCounts.delivered} تحویل</span>
            </div>
            <div className="bg-[#183142] p-3 rounded-2xl border border-[#88A5B7]/20 min-w-0">
              <span className="text-[11px] text-[#88A5B7] block">پرونده‌های سرویس فنی</span>
              <span className="text-base sm:text-xl font-bold font-mono text-amber-400">{bookings.length} پرونده</span>
            </div>
          </div>
        </div>

        {/* ===================================================================== */}
        {/* VISUAL TIMELINE COMPONENT FOR CURRENT MAINTENANCE REQUESTS (STEPPER)  */}
        {/* ===================================================================== */}
        {activeTimelineBookings.length > 0 && (
          <div
            id="customer-maintenance-visual-timeline"
            className="bg-white dark:bg-[#112532] p-5 sm:p-7 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/25 shadow-xl space-y-5"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Activity className="w-5 h-5 text-[#E0680E]" />
                  <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                    خط زمانی پیشرفت درخواست‌های سرویس جاری (Maintenance Progress Timeline)
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#E0680E]/15 text-[#E0680E] dark:text-[#F4B044] border border-[#E0680E]/30 text-[10px] font-mono font-bold">
                    4-Stage Stepper UI
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-[#88A5B7]">
                  پیگیری گام‌به‌گام وضعیت درخواست‌های سرویس از مرحله ثبت اولیه (<code className="font-mono">Pending</code>) و زمان‌بندی تکنسین (<code className="font-mono">Scheduled</code>) تا اجرای سرویس (<code className="font-mono">In Progress</code>) و اتمام کار (<code className="font-mono">Completed</code>).
                </p>
              </div>

              {/* Request Selector Pills for Timeline */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full scrollbar-none min-w-0">
                {activeTimelineBookings.map((b) => {
                  const isSelected = selectedTimelineBooking?.id === b.id;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setSelectedTimelineBookingId(b.id)}
                      className={`px-3.5 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer shrink-0 flex items-center gap-2 border ${
                        isSelected
                          ? "bg-[#112532] dark:bg-[#E0680E] text-white border-transparent shadow-md"
                          : "bg-slate-50 dark:bg-[#183142] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-[#88A5B7]/20 hover:border-[#F4B044]"
                      }`}
                    >
                      <span className="font-mono font-black">{b.trackingCode}</span>
                      <span className="text-[10px] opacity-85 hidden sm:inline">
                        ({b.status === "in_progress"
                          ? "In Progress"
                          : b.status === "scheduled"
                          ? "Scheduled"
                          : b.status === "completed"
                          ? "Completed"
                          : "Pending"})
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {selectedTimelineBooking && (
              <MaintenanceTimelineStepper
                booking={selectedTimelineBooking}
                compact={false}
                onStatusChange={handleUpdateBookingStatus}
                isUpdating={isUpdatingStatus}
              />
            )}
          </div>
        )}

        {/* Customer Nav Tabs */}
        <div className="flex items-center gap-3 overflow-x-auto pb-2 border-b border-slate-200 dark:border-slate-800 max-w-full scrollbar-none min-w-0">
          <button
            onClick={() => setActiveTab("orders")}
            className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              activeTab === "orders"
                ? "bg-[#E0680E] text-white shadow-lg shadow-[#E0680E]/20"
                : "bg-white dark:bg-[#112532] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#183142]"
            }`}
          >
            <Package className="w-4 h-4" />
            <span>لیست سفارشات قبلی و وضعیت ارسال ({orders.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("maintenance_calendar")}
            className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              activeTab === "maintenance_calendar"
                ? "bg-[#E0680E] text-white shadow-lg shadow-[#E0680E]/20"
                : "bg-white dark:bg-[#112532] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#183142]"
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>تقویم سرویس و نگهداری ({bookings.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("maintenance_reminders")}
            className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              activeTab === "maintenance_reminders"
                ? "bg-[#E0680E] text-white shadow-lg shadow-[#E0680E]/20"
                : "bg-white dark:bg-[#112532] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#183142]"
            }`}
          >
            <BellRing className="w-4 h-4 text-[#F4B044]" />
            <span>یادآور هوشمند سرویس دوره‌ای و پیامک</span>
            <span className="px-1.5 py-0.5 rounded-full text-[9px] font-black bg-[#F4B044] text-[#112532]">
              SMS
            </span>
          </button>

          <button
            onClick={() => setActiveTab("purchase_history")}
            className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              activeTab === "purchase_history"
                ? "bg-[#E0680E] text-white shadow-lg shadow-[#E0680E]/20"
                : "bg-white dark:bg-[#112532] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#183142]"
            }`}
          >
            <RotateCcw className="w-4 h-4" />
            <span>سابقه خرید و خدمات (Purchase History)</span>
          </button>

          <button
            onClick={() => setActiveTab("track_order")}
            className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              activeTab === "track_order"
                ? "bg-[#E0680E] text-white shadow-lg shadow-[#E0680E]/20"
                : "bg-white dark:bg-[#112532] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#183142]"
            }`}
          >
            <Truck className="w-4 h-4" />
            <span>پیگیری سفارش و خدمات با شناسه (Track Order)</span>
          </button>

          <button
            onClick={() => setActiveTab("service_history")}
            className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              activeTab === "service_history"
                ? "bg-[#E0680E] text-white shadow-lg shadow-[#E0680E]/20"
                : "bg-white dark:bg-[#112532] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#183142]"
            }`}
          >
            <History className="w-4 h-4" />
            <span>سابقه خدمات و بازدیدهای فنی ({bookings.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("new_request")}
            className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              activeTab === "new_request"
                ? "bg-emerald-600 text-white shadow-lg shadow-emerald-600/20"
                : "bg-white dark:bg-[#112532] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#183142]"
            }`}
          >
            <Plus className="w-4 h-4" />
            <span>ثبت درخواست بازدید جدید</span>
          </button>
        </div>

        {/* Feedback Banner for Reorder / Request Repeat Service */}
        {repeatActionFeedback && (
          <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-fade-in">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
                    {repeatActionFeedback.title}
                  </h4>
                  {repeatActionFeedback.trackingOrOrderCode && (
                    <span className="font-mono text-xs font-bold text-[#E0680E] dark:text-[#F4B044]">
                      کد: {repeatActionFeedback.trackingOrOrderCode}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {repeatActionFeedback.message}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
              {repeatActionFeedback.type === "reorder" ? (
                <button
                  type="button"
                  onClick={() => setCurrentTab("cart")}
                  className="px-4 py-2 rounded-xl bg-[#E0680E] hover:bg-[#c6580a] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all shadow-sm"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>مشاهده سبد خرید و پیش‌فاکتور</span>
                </button>
              ) : (
                repeatActionFeedback.trackingOrOrderCode && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("track_order");
                      setTrackInputId(repeatActionFeedback.trackingOrOrderCode || "");
                      handleTrackById(undefined, repeatActionFeedback.trackingOrOrderCode);
                    }}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all shadow-sm"
                  >
                    <Truck className="w-3.5 h-3.5" />
                    <span>رهگیری نوبت جدید</span>
                  </button>
                )
              )}
              <button
                type="button"
                onClick={() => setRepeatActionFeedback(null)}
                className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
                title="بستن پیام"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ===================================================================== */}
        {/* MAINTENANCE CALENDAR SECTION: PAST & UPCOMING SCHEDULED APPOINTMENTS  */}
        {/* ===================================================================== */}
        {activeTab === "maintenance_calendar" && (
          <MaintenanceCalendar
            bookings={bookings}
            onSelectBookingDetail={(booking) => setSelectedBookingDetail(booking)}
            onTrackBooking={(code) => {
              setActiveTab("track_order");
              setTrackInputId(code);
              handleTrackById(undefined, code);
            }}
            onRepeatService={(booking) => handleRequestRepeatService(booking, "instant")}
            onScheduleOnDate={(jalaliDate) => {
              setPreferredDate(jalaliDate);
              setSubmitSuccessCode(null);
              setActiveTab("new_request");
            }}
          />
        )}

        {/* ===================================================================== */}
        {/* SMART MAINTENANCE REMINDERS & AUTOMATED SMS NOTIFICATIONS SECTION     */}
        {/* ===================================================================== */}
        {activeTab === "maintenance_reminders" && (
          <SmartMaintenanceReminders
            user={user}
            onBookService={(reminder) => {
              setEquipmentType(reminder.equipmentName);
              setServiceDesc(`درخواست اعزام سرویسکار پیرو یادآور هوشمند دوره ای: ${reminder.serviceType}`);
              setSubmitSuccessCode(null);
              setActiveTab("new_request");
            }}
            onRequestNavigate={(tab) => setCurrentTab(tab)}
          />
        )}

        {/* ===================================================================== */}
        {/* PURCHASE HISTORY SECTION: PAST PRODUCT ORDERS & SERVICE BOOKINGS      */}
        {/* ===================================================================== */}
        {activeTab === "purchase_history" && (
          <div className="space-y-6" id="customer-purchase-history-section">
            {/* Section Header & Filter Controls */}
            <div className="bg-white dark:bg-[#112532] p-6 sm:p-7 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/25 shadow-md space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <RotateCcw className="w-5 h-5 text-[#E0680E]" />
                    <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                      سابقه خرید تجهیزات و خدمات فنی (Purchase History)
                    </h2>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-[#88A5B7]">
                    مشاهده یکپارچه تمامی سفارش‌های پیشین تجهیزات و نوبت‌های سرویس دوره‌ای با امکان <strong className="text-slate-800 dark:text-white">سفارش مجدد (Reorder)</strong> و <strong className="text-slate-800 dark:text-white">درخواست تکرار سرویس (Request Repeat Service)</strong> با یک کلیک.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {[
                    { id: "all", label: `همه سوابق (${orders.length + bookings.length})` },
                    { id: "orders", label: `سفارشات کالا (${orders.length})` },
                    { id: "services", label: `خدمات و سرویس‌ها (${bookings.length})` },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setPurchaseHistoryTypeFilter(tab.id as any)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                        purchaseHistoryTypeFilter === tab.id
                          ? "bg-[#112532] dark:bg-[#E0680E] text-white border-transparent shadow-sm"
                          : "bg-slate-50 dark:bg-[#183142] text-slate-600 dark:text-[#88A5B7] border-slate-200/70 dark:border-[#88A5B7]/20 hover:text-slate-900 dark:hover:text-white"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Search Input inside Purchase History */}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute right-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={purchaseHistorySearch}
                  onChange={(e) => setPurchaseHistorySearch(e.target.value)}
                  placeholder="جستجو در سوابق خرید و سرویس (نام دستگاه، کد سفارش، کد رهگیری، نشانی پروژه)..."
                  className="w-full pr-11 pl-4 py-2.5 bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-2xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#E0680E]"
                />
              </div>
            </div>

            {/* 1. Past Product Orders Sub-Section (with 'Reorder' button) */}
            {(purchaseHistoryTypeFilter === "all" || purchaseHistoryTypeFilter === "orders") && (
              <div className="space-y-4">
                <div className="flex items-center justify-between px-1">
                  <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                    <ShoppingBag className="w-4 h-4 text-[#E0680E]" />
                    <span>سفارش‌های پیشین تجهیزات و قطعات (Product Orders)</span>
                  </h3>
                  <span className="text-xs text-slate-500 dark:text-[#88A5B7]">
                    {orders.length} سفارش ثبت‌شده
                  </span>
                </div>

                {orders.filter((o) => {
                  if (!purchaseHistorySearch.trim()) return true;
                  const q = purchaseHistorySearch.toLowerCase();
                  const itemsText = (o.items || []).map((i: any) => i.persianName).join(" ");
                  return `${o.id} ${o.buyerName} ${o.address} ${itemsText}`.toLowerCase().includes(q);
                }).length === 0 ? (
                  <div className="bg-white dark:bg-[#112532] p-8 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 text-center space-y-3">
                    <ShoppingBag className="w-10 h-10 text-slate-400 mx-auto" />
                    <p className="text-xs text-slate-500 dark:text-[#88A5B7]">
                      سفارشی مطابق جستجوی شما یافت نشد.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {orders
                      .filter((o) => {
                        if (!purchaseHistorySearch.trim()) return true;
                        const q = purchaseHistorySearch.toLowerCase();
                        const itemsText = (o.items || []).map((i: any) => i.persianName).join(" ");
                        return `${o.id} ${o.buyerName} ${o.address} ${itemsText}`.toLowerCase().includes(q);
                      })
                      .map((order: any) => (
                        <div
                          key={order.id}
                          className="bg-white dark:bg-[#112532] p-5 sm:p-6 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-md flex flex-col justify-between space-y-4 min-w-0"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3.5">
                            <div className="space-y-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2 text-xs">
                                <span className="font-mono font-black text-sm text-[#E0680E] dark:text-[#F4B044]">
                                  {order.id}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono text-[11px] text-slate-400">
                                  {order.createdAt}
                                </span>
                              </div>
                              <p className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                                خریدار: {order.buyerName}
                              </p>
                              {order.address && (
                                <p className="text-[11px] text-slate-400 dark:text-[#88A5B7] flex items-center gap-1 min-w-0">
                                  <MapPin className="w-3 h-3 shrink-0" />
                                  <span className="truncate">{order.address}</span>
                                </p>
                              )}
                            </div>
                            <span className={`px-3 py-1 rounded-full text-[11px] font-bold shrink-0 ${getOrderShippingBadge(order.status).cls}`}>
                              {getOrderShippingBadge(order.status).label}
                            </span>
                          </div>

                          {/* Order Items */}
                          <div className="space-y-2 bg-slate-50 dark:bg-[#183142] p-3.5 rounded-2xl border border-slate-200/60 dark:border-[#88A5B7]/15">
                            {order.items?.map((item: any, idx: number) => (
                              <div key={idx} className="flex flex-wrap justify-between items-center gap-2 text-xs">
                                <div className="min-w-0">
                                  <span className="font-bold text-slate-900 dark:text-white block truncate">
                                    {item.persianName}
                                  </span>
                                  <span className="text-[10px] text-slate-400 dark:text-[#88A5B7] font-mono">
                                    {item.capacity} · تعداد: {item.quantity || 1}
                                  </span>
                                </div>
                                <span className="font-mono text-emerald-600 dark:text-emerald-400 font-bold shrink-0 mr-2">
                                  {Number(item.price).toLocaleString("en-US")} تومان
                                </span>
                              </div>
                            ))}
                          </div>

                          {/* Total & Action Buttons ('Reorder') */}
                          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                              <span className="text-[10px] text-slate-400 block">مبلغ کل سفارش:</span>
                              <span className="font-mono font-black text-sm text-slate-900 dark:text-white">
                                {Number(order.totalAmount).toLocaleString("en-US")} تومان
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                disabled={reorderingOrderId === order.id}
                                onClick={() => handleReorderProductOrder(order, false)}
                                className="px-4 py-2 bg-[#E0680E] hover:bg-[#c6580a] disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all shadow-sm"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                                <span>سفارش مجدد (Reorder)</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleReorderProductOrder(order, true)}
                                className="px-3 py-2 bg-slate-100 dark:bg-[#183142] hover:bg-slate-200 dark:hover:bg-[#234358] text-slate-700 dark:text-slate-200 rounded-xl text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-all"
                              >
                                <ShoppingBag className="w-3.5 h-3.5 text-[#F4B044]" />
                                <span>انتقال مستقیم به سبد</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setSelectedOrder(order)}
                                className="p-2 bg-slate-100 dark:bg-[#183142] hover:bg-slate-200 dark:hover:bg-[#234358] text-slate-600 dark:text-slate-300 rounded-xl cursor-pointer transition-all"
                                title="مشاهده پیش‌فاکتور"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            )}

            {/* 2. Past Service Bookings Sub-Section (with 'Request Repeat Service' button) */}
            {(purchaseHistoryTypeFilter === "all" || purchaseHistoryTypeFilter === "services") && (
              <div className="space-y-4 pt-2">
                <div className="flex items-center justify-between px-1">
                  <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                    <Wrench className="w-4 h-4 text-[#E0680E]" />
                    <span>نوبت‌های پیشین سرویس و بازدید فنی (Past Service Bookings)</span>
                  </h3>
                  <span className="text-xs text-slate-500 dark:text-[#88A5B7]">
                    {bookings.length} پرونده سرویس
                  </span>
                </div>

                {bookings.filter((b) => {
                  if (!purchaseHistorySearch.trim()) return true;
                  const q = purchaseHistorySearch.toLowerCase();
                  return `${b.trackingCode} ${b.serviceTypeLabel} ${b.equipmentType || ""} ${b.equipmentModel || ""} ${b.city} ${b.address}`.toLowerCase().includes(q);
                }).length === 0 ? (
                  <div className="bg-white dark:bg-[#112532] p-8 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 text-center space-y-3">
                    <Wrench className="w-10 h-10 text-slate-400 mx-auto" />
                    <p className="text-xs text-slate-500 dark:text-[#88A5B7]">
                      سابقه سرویسی مطابق جستجوی شما یافت نشد.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {bookings
                      .filter((b) => {
                        if (!purchaseHistorySearch.trim()) return true;
                        const q = purchaseHistorySearch.toLowerCase();
                        return `${b.trackingCode} ${b.serviceTypeLabel} ${b.equipmentType || ""} ${b.equipmentModel || ""} ${b.city} ${b.address}`.toLowerCase().includes(q);
                      })
                      .map((b) => {
                        const statusBadge = getStatusBadgeInfo(b.status);
                        return (
                          <div
                            key={b.id}
                            className="bg-white dark:bg-[#112532] p-6 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-md flex flex-col justify-between space-y-4"
                          >
                            <div className="flex items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3.5">
                              <div className="space-y-1 min-w-0">
                                <div className="flex flex-wrap items-center gap-2 text-xs">
                                  <span className="font-mono font-black text-blue-600 dark:text-[#F4B044]">
                                    {b.trackingCode}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span className="text-[11px] text-slate-400 font-mono">
                                    {b.preferredDate}
                                  </span>
                                </div>
                                <h4 className="font-black text-sm text-slate-900 dark:text-white">
                                  {b.serviceTypeLabel}
                                </h4>
                                {b.equipmentType && (
                                  <p className="text-xs text-slate-500 dark:text-[#88A5B7]">
                                    دستگاه: <strong className="text-slate-700 dark:text-slate-200">{b.equipmentType}</strong>
                                    {b.equipmentModel ? ` (${b.equipmentModel})` : ""}
                                  </p>
                                )}
                              </div>
                              <span className="text-[11px] font-bold text-slate-600 dark:text-[#88A5B7] shrink-0">
                                {statusBadge.label}
                              </span>
                            </div>

                            <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-[#183142] p-3.5 rounded-2xl border border-slate-200/60 dark:border-[#88A5B7]/15">
                              <div className="flex items-center gap-1.5">
                                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                <span className="truncate">{b.city} — {b.address}</span>
                              </div>
                              {b.assignedTechnician && (
                                <div className="flex items-center gap-1.5 text-indigo-500 dark:text-indigo-300 font-semibold">
                                  <UserIcon className="w-3.5 h-3.5 shrink-0" />
                                  <span>تکنسین: {b.assignedTechnician}</span>
                                </div>
                              )}
                            </div>

                            {/* Footer with 'Request Repeat Service' buttons */}
                            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  disabled={repeatingBookingId === b.id}
                                  onClick={() => handleRequestRepeatService(b, "instant")}
                                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all shadow-sm"
                                >
                                  {repeatingBookingId === b.id ? (
                                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                  ) : (
                                    <RotateCcw className="w-3.5 h-3.5" />
                                  )}
                                  <span>درخواست تکرار سرویس (Request Repeat Service)</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleRequestRepeatService(b, "prefill_form")}
                                  className="px-3 py-2 bg-slate-100 dark:bg-[#183142] hover:bg-slate-200 dark:hover:bg-[#234358] text-slate-700 dark:text-slate-200 rounded-xl text-[11px] font-bold cursor-pointer transition-all"
                                >
                                  تکرار با انتخاب تاریخ جدید
                                </button>
                              </div>

                              <button
                                type="button"
                                onClick={() => setSelectedBookingDetail(b)}
                                className="p-2 bg-slate-100 dark:bg-[#183142] hover:bg-slate-200 dark:hover:bg-[#234358] text-slate-600 dark:text-slate-300 rounded-xl cursor-pointer transition-all"
                                title="مشاهده پرونده فنی"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ===================================================================== */}
        {/* TAB 0: TRACK ORDER & SERVICE SHIPMENT BY ID ('Track Order')           */}
        {/* ===================================================================== */}
        {activeTab === "track_order" && (
          <div className="space-y-6" id="customer-track-order-section">
            <div className="bg-white dark:bg-[#112532] p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/25 shadow-md space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Truck className="w-5 h-5 text-[#E0680E]" />
                    <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                      رهگیری زنده سفارش تجهیزات و خدمات فنی (Track Order & Service)
                    </h2>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-[#88A5B7]">
                    شناسه پیش‌فاکتور یا سفارش کالا (مانند <span className="font-mono font-bold text-slate-700 dark:text-slate-200">BF-ORD-99120</span>) و یا کد رهگیری سرویس دوره‌ای (مانند <span className="font-mono font-bold text-slate-700 dark:text-slate-200">BF-104920</span>) را وارد کنید تا وضعیت ساخت، ارسال مرسوله یا اعزام تکنسین نمایش داده شود.
                  </p>
                </div>
              </div>

              <form onSubmit={(e) => handleTrackById(e)} className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute right-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={trackInputId}
                    onChange={(e) => setTrackInputId(e.target.value)}
                    placeholder="شناسه سفارش یا کد رهگیری سرویس را وارد کنید (مثال: BF-ORD-99120 یا BF-104920)..."
                    className="w-full pr-11 pl-4 py-3 bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-2xl text-xs sm:text-sm font-mono text-slate-900 dark:text-white focus:outline-none focus:border-[#E0680E]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isTrackingLookup}
                  className="px-7 py-3 bg-[#E0680E] hover:bg-[#c6580a] disabled:opacity-50 text-white rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition-all shadow-md shadow-[#E0680E]/20 shrink-0"
                >
                  {isTrackingLookup ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Search className="w-4 h-4" />
                  )}
                  <span>استعلام و رهگیری وضعیت</span>
                </button>
              </form>

              {/* Quick Sample & Existing IDs for One-Click Tracking */}
              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                <span className="text-[11px] text-slate-400 dark:text-[#88A5B7]">شناسه‌های فعال شما برای تست سریع:</span>
                {orders.slice(0, 3).map((o: any) => (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => {
                      setTrackInputId(o.id);
                      handleTrackById(undefined, o.id);
                    }}
                    className="px-3 py-1 rounded-xl bg-slate-100 dark:bg-[#183142] hover:bg-[#E0680E]/15 hover:text-[#E0680E] text-slate-700 dark:text-slate-200 font-mono text-[11px] font-bold transition-colors cursor-pointer"
                  >
                    {o.id} (سفارش کالا)
                  </button>
                ))}
                {bookings.slice(0, 3).map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      setTrackInputId(b.trackingCode);
                      handleTrackById(undefined, b.trackingCode);
                    }}
                    className="px-3 py-1 rounded-xl bg-slate-100 dark:bg-[#183142] hover:bg-[#E0680E]/15 hover:text-[#E0680E] text-slate-700 dark:text-slate-200 font-mono text-[11px] font-bold transition-colors cursor-pointer"
                  >
                    {b.trackingCode} (سرویس فنی)
                  </button>
                ))}
              </div>

              {trackError && (
                <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-500 dark:text-rose-400 text-xs font-bold flex items-center gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{trackError}</span>
                </div>
              )}

              {/* Result 1: Tracked Product Shipment / Order */}
              {trackedOrderResult && (
                <div className="space-y-6 pt-4 border-t border-slate-100 dark:border-slate-800 animate-fade-in">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50 dark:bg-[#183142] p-5 rounded-2xl border border-slate-200/70 dark:border-[#88A5B7]/20">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <Package className="w-4 h-4 text-[#E0680E]" />
                        <span className="font-mono font-black text-sm text-slate-900 dark:text-white">
                          {trackedOrderResult.id}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="text-slate-500 dark:text-[#88A5B7]">
                          خریدار: <strong className="text-slate-800 dark:text-white">{trackedOrderResult.buyerName}</strong>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="text-slate-500 dark:text-[#88A5B7]">
                          تاریخ ثبت: <span className="font-mono">{trackedOrderResult.createdAt}</span>
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-[#88A5B7] flex items-center gap-1.5 pt-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>مقصد ارسال محموله: {trackedOrderResult.address}</span>
                      </p>
                    </div>
                    <div className="text-left shrink-0">
                      <span className="text-[10px] text-slate-400 block">مبلغ کل فاکتور:</span>
                      <span className="font-mono font-black text-sm text-emerald-500">
                        {Number(trackedOrderResult.totalAmount || 0).toLocaleString("en-US")} تومان
                      </span>
                    </div>
                  </div>

                  {/* Interactive Shipment & Factory Production Timeline */}
                  <OrderTimeline
                    status={trackedOrderResult.status || "pending_review"}
                    createdAt={trackedOrderResult.createdAt || "1405/04/10"}
                    orderId={trackedOrderResult.id}
                  />

                  {/* Ordered Items List */}
                  <div className="bg-slate-50 dark:bg-[#183142] p-5 rounded-2xl border border-slate-200/70 dark:border-[#88A5B7]/20 space-y-3">
                    <h4 className="text-xs font-extrabold text-slate-900 dark:text-white">
                      اقلام موجود در مرسوله ({trackedOrderResult.items?.length || 0} قلم):
                    </h4>
                    <div className="divide-y divide-slate-200/60 dark:divide-slate-700/60">
                      {trackedOrderResult.items?.map((item: any, idx: number) => (
                        <div key={idx} className="py-2.5 flex items-center justify-between text-xs">
                          <div>
                            <span className="font-bold text-slate-900 dark:text-white">{item.persianName}</span>
                            <span className="text-[11px] text-slate-500 dark:text-[#88A5B7] mr-2 font-mono">
                              ({item.capacity} · تعداد: {item.quantity || 1})
                            </span>
                          </div>
                          <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                            {Number(item.price || 0).toLocaleString("en-US")} تومان
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Result 2: Tracked HVAC Service / Maintenance Request */}
              {trackedServiceResult && (
                <div className="space-y-5 pt-4 border-t border-slate-100 dark:border-slate-800 animate-fade-in">
                  <MaintenanceTimelineStepper
                    booking={trackedServiceResult}
                    compact={false}
                    onStatusChange={async (id, nextStatus) => {
                      await handleUpdateBookingStatus(id, nextStatus);
                      setTrackedServiceResult((prev) =>
                        prev ? { ...prev, status: nextStatus } : null
                      );
                    }}
                    isUpdating={isUpdatingStatus}
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {/* ===================================================================== */}
        {/* TAB 1: SERVICE HISTORY SECTION (FETCHED FROM 'maintenance_bookings') */}
        {/* ===================================================================== */}
        {activeTab === "service_history" && (
          <div className="space-y-6" id="customer-service-history-section">
            {/* Section Header & Filter Bar */}
            <div className="bg-white dark:bg-[#112532] p-5 sm:p-6 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-md space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <History className="w-5 h-5 text-[#E0680E]" />
                    <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                      سابقه درخواست‌های سرویس و نگهداری (Service History)
                    </h2>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-[#88A5B7]">
                    مشاهده وضعیت لحظه‌ای بازدیدهای دوره‌ای، تعمیرات و اعزام تکنسین و امکان ثبت مجدد سرویس دوره‌ای.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={fetchCustomerData}
                    disabled={isLoading}
                    className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-[#183142] hover:bg-slate-200 dark:hover:bg-[#224257] text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
                    <span>همگام‌سازی مجدد</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("new_request")}
                    className="px-4 py-2 rounded-xl bg-[#E0680E] hover:bg-[#c6580a] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all shadow-sm"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>درخواست سرویس جدید</span>
                  </button>
                </div>
              </div>

              {/* Filter Pills & Search Input */}
              <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2">
                  {[
                    { id: "all", label: "همه درخواست‌ها", count: statusCounts.all },
                    { id: "pending", label: "در انتظار (Pending)", count: statusCounts.pending },
                    { id: "scheduled", label: "زمان‌بندی‌شده (Scheduled)", count: statusCounts.scheduled },
                    { id: "in_progress", label: "در حال انجام (In Progress)", count: statusCounts.in_progress },
                    { id: "completed", label: "تکمیل‌شده (Completed)", count: statusCounts.completed },
                    { id: "cancelled", label: "لغوشده", count: statusCounts.cancelled },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setStatusFilter(tab.id as any)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 border ${
                        statusFilter === tab.id
                          ? "bg-[#112532] dark:bg-[#E0680E] text-white border-transparent shadow-sm"
                          : "bg-slate-50 dark:bg-[#183142] text-slate-600 dark:text-[#88A5B7] border-slate-200/70 dark:border-[#88A5B7]/20 hover:text-slate-900 dark:hover:text-white"
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span className="px-1.5 py-0.2 rounded-md bg-black/15 text-[10px] font-mono">
                        {tab.count}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="relative w-full lg:w-72 min-w-0">
                  <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="جستجو با کد رهگیری، نام تجهیز، شهر یا تکنسین..."
                    className="w-full pr-10 pl-3 py-2 bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#E0680E]"
                  />
                </div>
              </div>
            </div>

            {/* Service History Records List */}
            {filteredBookings.length === 0 ? (
              <div className="bg-white dark:bg-[#112532] p-12 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 text-center space-y-4">
                <Wrench className="w-12 h-12 text-slate-400 mx-auto" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  موردی در سابقه خدمات (maintenance_bookings) یافت نشد
                </h3>
                <p className="text-xs text-slate-500 dark:text-[#88A5B7]">
                  جهت اعزام کارشناس فنی، اسیدشویی، راه‌اندازی فصلی یا عیب‌یابی، درخواست جدید ثبت کنید.
                </p>
                <button
                  onClick={() => setActiveTab("new_request")}
                  className="px-6 py-2.5 bg-emerald-600 text-white text-xs font-bold rounded-xl shadow-md cursor-pointer hover:bg-emerald-700"
                >
                  ثبت نوبت اعزام سرویسکار
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredBookings.map((b) => {
                  const planInfo = getPlanBadge(b.maintenancePlan);
                  const urgencyInfo = getUrgencyBadge(b.urgencyLevel);
                  const statusBadge = getStatusBadgeInfo(b.status);

                  return (
                    <div
                      key={b.id}
                      className="bg-white dark:bg-[#112532] p-6 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-md hover:border-[#E0680E]/50 transition-all flex flex-col justify-between space-y-4"
                    >
                      {/* Top Row: Title, Tracking Code & Status Badge */}
                      <div className="flex items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3.5">
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-mono font-black text-xs text-blue-600 dark:text-[#F4B044] bg-blue-50 dark:bg-[#183142] px-2.5 py-0.5 rounded-lg border border-blue-200/60 dark:border-[#88A5B7]/20">
                              {b.trackingCode}
                            </span>
                            <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border ${planInfo.cls}`}>
                              {planInfo.label}
                            </span>
                            <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border ${urgencyInfo.cls}`}>
                              فوریت: {urgencyInfo.label}
                            </span>
                          </div>
                          <h3 className="font-black text-sm text-slate-900 dark:text-white pt-1">
                            {b.serviceTypeLabel}
                          </h3>
                          {b.equipmentType && (
                            <p className="text-[11px] text-slate-500 dark:text-[#88A5B7] font-medium">
                              دستگاه: <strong className="text-slate-700 dark:text-slate-200">{b.equipmentType}</strong>
                              {b.equipmentModel ? ` (${b.equipmentModel})` : ""}
                            </p>
                          )}
                        </div>

                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold shrink-0 ${statusBadge.cls}`}>
                          {statusBadge.label}
                        </span>
                      </div>

                      {/* 4-Stage Visual Stepper UI ('Pending', 'Scheduled', 'In Progress', 'Completed') */}
                      <MaintenanceTimelineStepper
                        booking={b}
                        compact={true}
                        onStatusChange={handleUpdateBookingStatus}
                        isUpdating={isUpdatingStatus}
                      />

                      {/* Details Info */}
                      <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-[#F4B044]" />
                            <span>زمان بازدید: {b.preferredDate || "در اسرع وقت"} ({b.preferredTime})</span>
                          </span>
                          <span className="text-[10px] text-slate-400">ثبت: {b.createdAt}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">{b.city} — {b.address}</span>
                        </div>
                        {b.description && (
                          <p className="text-[11px] text-slate-500 dark:text-[#88A5B7] bg-slate-50 dark:bg-[#0e1e29] p-2.5 rounded-xl border border-slate-100 dark:border-[#88A5B7]/15 line-clamp-2">
                            شرح فنی: {b.description}
                          </p>
                        )}
                        {b.assignedTechnician && (
                          <div className="p-2.5 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-[11px] text-indigo-500 dark:text-indigo-300 font-bold flex items-center justify-between">
                            <span className="flex items-center gap-1.5">
                              <UserIcon className="w-3.5 h-3.5" />
                              <span>تکنسین اعزامی: {b.assignedTechnician}</span>
                            </span>
                            <span className="text-[10px] bg-indigo-500/20 px-2 py-0.5 rounded-md">
                              {b.status === "in_progress" ? "حاضر در محل پروژه" : "تایید شده"}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Card Footer Actions */}
                      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            disabled={repeatingBookingId === b.id}
                            onClick={() => handleRequestRepeatService(b, "instant")}
                            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-all shadow-sm"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>درخواست تکرار سرویس</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedBookingDetail(b)}
                            className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-[#183142] hover:bg-slate-200 dark:hover:bg-[#234358] text-slate-700 dark:text-slate-200 text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-all"
                          >
                            <Eye className="w-3.5 h-3.5 text-[#F4B044]" />
                            <span>جزئیات و تایم‌لاین</span>
                          </button>
                          {b.status === "pending" && (
                            <button
                              type="button"
                              onClick={() => handleCancelBooking(b.id)}
                              className="px-2.5 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 text-[10px] font-bold cursor-pointer transition-all"
                            >
                              لغو نوبت
                            </button>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setActiveTab("track_order");
                            setTrackInputId(b.trackingCode);
                            handleTrackById(undefined, b.trackingCode);
                          }}
                          className="text-[#E0680E] hover:underline text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <span>رهگیری زنده</span>
                          <ChevronRight className="w-3.5 h-3.5 rotate-180" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ===================================================================== */}
        {/* TAB: PREVIOUS ORDERS & SHIPPING STATUS (در حال پردازش / ارسال شده / تحویل داده شده) */}
        {/* ===================================================================== */}
        {activeTab === "orders" && (
          <div className="space-y-6" id="customer-previous-orders-section">
            {/* Header, Summary Cards & Filter Bar */}
            <div className="bg-white dark:bg-[#112532] p-6 sm:p-7 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/25 shadow-md space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Package className="w-5 h-5 text-[#E0680E]" />
                    <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                      لیست سفارشات قبلی و وضعیت ارسال مرسولات
                    </h2>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-[#88A5B7]">
                    پیگیری لحظه‌ای وضعیت سفارش‌های ثبت‌شده در ۳ مرحله: <strong className="text-amber-500">در حال پردازش</strong>، <strong className="text-cyan-500">ارسال شده</strong> و <strong className="text-emerald-500">تحویل داده شده</strong> به همراه جزئیات بارنامه و پیش‌فاکتور رسمی.
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={fetchCustomerData}
                    disabled={isLoading}
                    className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-[#183142] hover:bg-slate-200 dark:hover:bg-[#224257] text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
                    <span>بروزرسانی وضعیت ارسال</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentTab("store")}
                    className="px-4 py-2 rounded-xl bg-[#E0680E] hover:bg-[#c6580a] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all shadow-sm"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>ثبت سفارش جدید</span>
                  </button>
                </div>
              </div>

              {/* 3 Shipping Status Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <button
                  type="button"
                  onClick={() => setOrderStatusFilter(orderStatusFilter === "processing" ? "all" : "processing")}
                  className={`p-4 rounded-2xl border text-right transition-all cursor-pointer flex items-center justify-between ${
                    orderStatusFilter === "processing"
                      ? "bg-amber-500/15 border-amber-500 ring-2 ring-amber-500/20"
                      : "bg-slate-50 dark:bg-[#183142] border-slate-200/70 dark:border-[#88A5B7]/20 hover:border-amber-500/50"
                  }`}
                >
                  <div className="space-y-1">
                    <span className="text-xs font-black text-amber-600 dark:text-[#F4B044] flex items-center gap-1.5">
                      <Clock className="w-4 h-4" />
                      <span>در حال پردازش</span>
                    </span>
                    <p className="text-[11px] text-slate-500 dark:text-[#88A5B7]">
                      آماده‌سازی، مونتاژ و کنترل کیفی
                    </p>
                  </div>
                  <span className="text-2xl font-mono font-black text-amber-500">
                    {orderShippingCounts.processing}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setOrderStatusFilter(orderStatusFilter === "shipped" ? "all" : "shipped")}
                  className={`p-4 rounded-2xl border text-right transition-all cursor-pointer flex items-center justify-between ${
                    orderStatusFilter === "shipped"
                      ? "bg-cyan-500/15 border-cyan-500 ring-2 ring-cyan-500/20"
                      : "bg-slate-50 dark:bg-[#183142] border-slate-200/70 dark:border-[#88A5B7]/20 hover:border-cyan-500/50"
                  }`}
                >
                  <div className="space-y-1">
                    <span className="text-xs font-black text-cyan-600 dark:text-cyan-400 flex items-center gap-1.5">
                      <Truck className="w-4 h-4" />
                      <span>ارسال شده</span>
                    </span>
                    <p className="text-[11px] text-slate-500 dark:text-[#88A5B7]">
                      تحویل به باربری و در مسیر مقصد
                    </p>
                  </div>
                  <span className="text-2xl font-mono font-black text-cyan-500">
                    {orderShippingCounts.shipped}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setOrderStatusFilter(orderStatusFilter === "delivered" ? "all" : "delivered")}
                  className={`p-4 rounded-2xl border text-right transition-all cursor-pointer flex items-center justify-between ${
                    orderStatusFilter === "delivered"
                      ? "bg-emerald-500/15 border-emerald-500 ring-2 ring-emerald-500/20"
                      : "bg-slate-50 dark:bg-[#183142] border-slate-200/70 dark:border-[#88A5B7]/20 hover:border-emerald-500/50"
                  }`}
                >
                  <div className="space-y-1">
                    <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>تحویل داده شده</span>
                    </span>
                    <p className="text-[11px] text-slate-500 dark:text-[#88A5B7]">
                      تحویل نهایی به خریدار در محل پروژه
                    </p>
                  </div>
                  <span className="text-2xl font-mono font-black text-emerald-500">
                    {orderShippingCounts.delivered}
                  </span>
                </button>
              </div>

              {/* Filter Buttons & Search Input */}
              <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 pt-1">
                <div className="flex flex-wrap items-center gap-2">
                  {[
                    { id: "all", label: "همه سفارشات", count: orderShippingCounts.all },
                    { id: "processing", label: "در حال پردازش", count: orderShippingCounts.processing },
                    { id: "shipped", label: "ارسال شده", count: orderShippingCounts.shipped },
                    { id: "delivered", label: "تحویل داده شده", count: orderShippingCounts.delivered },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setOrderStatusFilter(tab.id as any)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 border ${
                        orderStatusFilter === tab.id
                          ? "bg-[#112532] dark:bg-[#E0680E] text-white border-transparent shadow-sm"
                          : "bg-slate-50 dark:bg-[#183142] text-slate-600 dark:text-[#88A5B7] border-slate-200/70 dark:border-[#88A5B7]/20 hover:text-slate-900 dark:hover:text-white"
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span className="px-1.5 py-0.5 rounded-md bg-black/15 text-[10px] font-mono">
                        {tab.count}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="relative w-full lg:w-72 min-w-0">
                  <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={orderSearchQuery}
                    onChange={(e) => setOrderSearchQuery(e.target.value)}
                    placeholder="جستجو با شماره سفارش، نام کالا، کد بارنامه یا آدرس..."
                    className="w-full pr-10 pl-3 py-2 bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#E0680E]"
                  />
                </div>
              </div>
            </div>

            {/* Orders List */}
            {filteredCustomerOrders.length === 0 ? (
              <div className="bg-white dark:bg-[#112532] p-12 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 text-center space-y-4">
                <ShoppingBag className="w-12 h-12 text-slate-400 mx-auto" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  سفارشی با این مشخصات یافت نشد
                </h3>
                <p className="text-xs text-slate-500 dark:text-[#88A5B7]">
                  می‌توانید فیلتر وضعیت ارسال را روی «همه سفارشات» قرار دهید و یا سفارش جدیدی از فروشگاه ثبت نمایید.
                </p>
                <div className="flex items-center justify-center gap-3">
                  {orderStatusFilter !== "all" && (
                    <button
                      type="button"
                      onClick={() => {
                        setOrderStatusFilter("all");
                        setOrderSearchQuery("");
                      }}
                      className="px-5 py-2.5 bg-slate-200 dark:bg-[#183142] text-slate-800 dark:text-white text-xs font-bold rounded-xl cursor-pointer"
                    >
                      نمایش همه سفارشات ({orders.length})
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setCurrentTab("store")}
                    className="px-6 py-2.5 bg-[#E0680E] text-white text-xs font-bold rounded-xl shadow-md cursor-pointer hover:bg-[#c6580a]"
                  >
                    مشاهده فروشگاه و خرید تجهیزات
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                {filteredCustomerOrders.map((order: any) => {
                  const shippingInfo = getOrderShippingBadge(order.status);
                  const isExpandedTimeline = expandedTimelineOrderId === order.id;

                  const shippingSteps = [
                    {
                      key: "processing" as const,
                      label: "در حال پردازش",
                      sub: "تایید، مونتاژ و بسته‌بندی",
                      icon: Clock,
                    },
                    {
                      key: "shipped" as const,
                      label: "ارسال شده",
                      sub: "تحویل باربری و حمل به مقصد",
                      icon: Truck,
                    },
                    {
                      key: "delivered" as const,
                      label: "تحویل داده شده",
                      sub: "تحویل قطعی به خریدار",
                      icon: CheckCircle2,
                    },
                  ];

                  return (
                    <div
                      key={order.id}
                      className="bg-white dark:bg-[#112532] p-6 sm:p-7 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/25 shadow-md hover:border-[#E0680E]/50 transition-all space-y-5"
                    >
                      {/* Top Row: Order ID, Date, Buyer & Shipping Status Badge */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="font-mono font-black text-sm sm:text-base text-[#E0680E] dark:text-[#F4B044] bg-[#E0680E]/10 px-3 py-1 rounded-xl border border-[#E0680E]/25">
                              {order.id}
                            </span>
                            <span className="text-xs text-slate-500 dark:text-[#88A5B7] flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5 text-slate-400" />
                              <span>تاریخ ثبت: <strong className="font-mono text-slate-700 dark:text-slate-200">{order.createdAt}</strong></span>
                            </span>
                            {order.shippingTrackingCode && (
                              <span className="text-xs font-mono bg-slate-100 dark:bg-[#183142] text-slate-700 dark:text-cyan-300 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-[#88A5B7]/20">
                                کد مرسوله: {order.shippingTrackingCode}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-300 pt-0.5">
                            <span>تحویل‌گیرنده: <strong className="text-slate-900 dark:text-white">{order.buyerName}</strong></span>
                            {order.address && (
                              <span className="flex items-center gap-1 text-slate-500 dark:text-[#88A5B7]">
                                <MapPin className="w-3.5 h-3.5 text-[#E0680E] shrink-0" />
                                <span>{order.address}</span>
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
                          <span className={`px-4 py-2 rounded-2xl text-xs font-black flex items-center gap-2 ${shippingInfo.cls}`}>
                            <span className={`w-2.5 h-2.5 rounded-full ${shippingInfo.dotCls} ${shippingInfo.stage !== "delivered" ? "animate-ping" : ""}`} />
                            <span>وضعیت ارسال: {shippingInfo.label}</span>
                          </span>
                        </div>
                      </div>

                      {/* 3-Step Visual Shipping Status Stepper (در حال پردازش -> ارسال شده -> تحویل داده شده) */}
                      <div className="bg-slate-50 dark:bg-[#183142]/90 p-4 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-[#88A5B7]/20 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                            <Truck className="w-4 h-4 text-[#E0680E]" />
                            <span>فرآیند پردازش و ارسال سفارش:</span>
                          </span>
                          <span className="text-[11px] text-slate-500 dark:text-[#88A5B7]">
                            {shippingInfo.description}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 relative">
                          {shippingSteps.map((st, idx) => {
                            const isCompleted = idx < shippingInfo.stepIndex || shippingInfo.stage === "delivered";
                            const isCurrent = idx === shippingInfo.stepIndex && shippingInfo.stage !== "delivered";
                            const StepIcon = st.icon;

                            return (
                              <div
                                key={st.key}
                                onClick={() => {
                                  if (!updatingOrderId && st.key !== shippingInfo.stage) {
                                    handleUpdateOrderShippingStatus(order.id, st.key);
                                  }
                                }}
                                title="برای تغییر آزمایشی وضعیت ارسال کلیک کنید"
                                className={`p-3.5 rounded-2xl border transition-all flex items-center gap-3 cursor-pointer ${
                                  isCurrent
                                    ? "bg-white dark:bg-[#112532] border-[#E0680E] ring-2 ring-[#E0680E]/20 shadow-sm"
                                    : isCompleted
                                    ? "bg-emerald-500/10 border-emerald-500/35"
                                    : "bg-white/60 dark:bg-[#0e1e29]/60 border-slate-200/60 dark:border-[#88A5B7]/15 opacity-70 hover:opacity-100"
                                }`}
                              >
                                <div
                                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 font-bold border ${
                                    isCompleted
                                      ? "bg-emerald-500 border-emerald-400 text-white"
                                      : isCurrent
                                      ? "bg-[#E0680E] border-[#F4B044] text-white animate-pulse"
                                      : "bg-slate-200 dark:bg-[#183142] border-slate-300 dark:border-[#88A5B7]/30 text-slate-400"
                                  }`}
                                >
                                  {isCompleted ? <Check className="w-5 h-5 stroke-[3]" /> : <StepIcon className="w-5 h-5" />}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center justify-between gap-1">
                                    <span
                                      className={`text-xs font-black block ${
                                        isCompleted
                                          ? "text-emerald-600 dark:text-emerald-400"
                                          : isCurrent
                                          ? "text-[#E0680E] dark:text-[#F4B044]"
                                          : "text-slate-400 dark:text-slate-500"
                                      }`}
                                    >
                                      {idx + 1}. {st.label}
                                    </span>
                                    {isCurrent && (
                                      <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#E0680E]/15 text-[#E0680E] dark:text-[#F4B044] font-bold">
                                        وضعیت فعلی
                                      </span>
                                    )}
                                    {isCompleted && idx === shippingInfo.stepIndex && (
                                      <span className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-500 font-bold">
                                        تکمیل شد
                                      </span>
                                    )}
                                  </div>
                                  <span className="text-[11px] text-slate-500 dark:text-[#88A5B7] block truncate mt-0.5">
                                    {st.sub}
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* Shipping Method & Delivery Time Metadata */}
                        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200/60 dark:border-[#88A5B7]/15 text-[11px] text-slate-500 dark:text-[#88A5B7]">
                          <div className="flex flex-wrap items-center gap-4">
                            <span>
                              شیوه ارسال: <strong className="text-slate-800 dark:text-slate-200">{order.shippingMethod || "باربری تخصصی شمرون تاسیسات"}</strong>
                            </span>
                            {order.deliveredAt ? (
                              <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                                زمان تحویل قطعی: {order.deliveredAt}
                              </span>
                            ) : (
                              order.estimatedDelivery && (
                                <span>
                                  زمان تخمینی تحویل: <strong className="font-mono text-slate-800 dark:text-slate-200">{order.estimatedDelivery}</strong>
                                </span>
                              )
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[10px] text-slate-400">تغییر سریع وضعیت:</span>
                            {(["processing", "shipped", "delivered"] as const).map((stKey) => {
                              const active = shippingInfo.stage === stKey;
                              const labelMap = {
                                processing: "در حال پردازش",
                                shipped: "ارسال شده",
                                delivered: "تحویل داده شده",
                              };
                              return (
                                <button
                                  key={stKey}
                                  type="button"
                                  disabled={updatingOrderId === order.id || active}
                                  onClick={() => handleUpdateOrderShippingStatus(order.id, stKey)}
                                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer border ${
                                    active
                                      ? "bg-[#E0680E] text-white border-[#E0680E]"
                                      : "bg-white dark:bg-[#112532] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-[#88A5B7]/25 hover:border-[#F4B044]"
                                  }`}
                                >
                                  {labelMap[stKey]}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      {/* Ordered Items Table */}
                      <div className="space-y-2 bg-slate-50/70 dark:bg-[#183142]/50 p-4 rounded-2xl border border-slate-200/60 dark:border-[#88A5B7]/15">
                        <div className="text-xs font-bold text-slate-500 dark:text-[#88A5B7] mb-2">
                          اقلام سفارش ({order.items?.length || 0} کالا):
                        </div>
                        <div className="divide-y divide-slate-200/60 dark:divide-slate-700/50">
                          {order.items?.map((item: any, idx: number) => (
                            <div key={idx} className="py-2.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                              <div className="flex items-center gap-2.5">
                                <span className="w-6 h-6 rounded-lg bg-[#E0680E]/15 text-[#E0680E] dark:text-[#F4B044] font-mono font-bold flex items-center justify-center text-[11px] shrink-0">
                                  {idx + 1}
                                </span>
                                <div>
                                  <span className="font-bold text-slate-900 dark:text-white block">
                                    {item.persianName}
                                  </span>
                                  <span className="text-[11px] text-slate-500 dark:text-[#88A5B7] font-mono">
                                    ظرفیت/مدل: {item.capacity || "استاندارد"} · تعداد: {item.quantity || 1} عدد
                                  </span>
                                </div>
                              </div>
                              <span className="font-mono text-emerald-600 dark:text-emerald-400 font-bold shrink-0">
                                {Number(item.price || 0).toLocaleString("fa-IR-u-nu-latn")} تومان
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Expandable Detailed Engineering & Shipment Timeline */}
                      {isExpandedTimeline && (
                        <div className="pt-2 animate-fade-in">
                          <OrderTimeline
                            status={
                              order.status === "processing"
                                ? "in_production"
                                : order.status || "pending_review"
                            }
                            createdAt={order.createdAt || "1405/07/01"}
                            orderId={order.id}
                          />
                        </div>
                      )}

                      {/* Footer: Total Price & Action Buttons */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                        <div>
                          <span className="text-slate-400 block text-[11px]">مبلغ کل فاکتور سفارش:</span>
                          <span className="font-black text-base text-slate-900 dark:text-white font-mono">
                            {Number(order.totalAmount || 0).toLocaleString("fa-IR-u-nu-latn")} تومان
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedTimelineOrderId(isExpandedTimeline ? null : order.id)
                            }
                            className="px-3.5 py-2 bg-[#E0680E]/15 hover:bg-[#E0680E]/25 text-[#E0680E] dark:text-[#F4B044] rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all"
                          >
                            <Truck className="w-3.5 h-3.5" />
                            <span>
                              {isExpandedTimeline ? "بستن جزئیات رهگیری" : "رهگیری کامل مراحل ارسال"}
                            </span>
                          </button>

                          <button
                            type="button"
                            disabled={reorderingOrderId === order.id}
                            onClick={() => handleReorderProductOrder(order, false)}
                            className="px-3.5 py-2 bg-[#E0680E] hover:bg-[#c6580a] disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all shadow-sm"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>سفارش مجدد (Reorder)</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setSelectedOrder(order)}
                            className="px-3.5 py-2 bg-slate-100 dark:bg-[#183142] hover:bg-slate-200 dark:hover:bg-[#234358] text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all"
                          >
                            <Eye className="w-3.5 h-3.5 text-[#F4B044]" />
                            <span>مشاهده پیش‌فاکتور</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: New Service Request (Saves directly to 'maintenance_bookings') */}
        {activeTab === "new_request" && (
          <div className="bg-white dark:bg-[#112532] p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-xl space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-1">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  ثبت درخواست جدید بازدید فنی و سرویس دوره‌ای
                </h3>
                <p className="text-xs text-slate-500 dark:text-[#88A5B7]">
                  درخواست شما مستقیماً در سامانه خدمات ثبت شده و در تایم‌لاین پیشرفت و سابقه خدمات قابل پیگیری است.
                </p>
              </div>
            </div>

            {submitSuccessCode ? (
              <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-6 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
                <h4 className="text-base font-bold text-slate-900 dark:text-white">درخواست سرویس شما با موفقیت ثبت شد</h4>
                <p className="text-xs text-slate-500 dark:text-slate-300">
                  کد رهگیری اختصاصی شما:
                </p>
                <div className="inline-block px-5 py-2.5 bg-[#183142] text-[#F4B044] font-mono font-black text-lg rounded-xl border border-[#88A5B7]/30">
                  {submitSuccessCode}
                </div>
                <div className="pt-2">
                  <button
                    onClick={() => {
                      setSubmitSuccessCode(null);
                      setActiveTab("service_history");
                    }}
                    className="px-5 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold cursor-pointer hover:bg-emerald-700"
                  >
                    مشاهده در خط زمانی و سابقه خدمات (Service History)
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleCreateServiceRequest} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-[#88A5B7] mb-1.5">
                      نام و نام خانوادگی متقاضی:
                    </label>
                    <input
                      type="text"
                      required
                      value={serviceFullName}
                      onChange={(e) => setServiceFullName(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-4 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F4B044]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-[#88A5B7] mb-1.5">
                      شماره تماس همراه:
                    </label>
                    <input
                      type="tel"
                      required
                      value={servicePhone}
                      onChange={(e) => setServicePhone(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-4 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F4B044] font-mono text-left dir-ltr"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-[#88A5B7] mb-1.5">
                      نوع دستگاه / سیستم تاسیساتی:
                    </label>
                    <select
                      value={equipmentType}
                      onChange={(e) => setEquipmentType(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-4 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F4B044]"
                    >
                      <option value="دستگاه زنت کوپل مستقیم شمرون تاسیسات">دستگاه زنت کوپل مستقیم شمرون تاسیسات</option>
                      <option value="مینی چیلر و فن‌کویل شمرون تاسیسات">مینی چیلر و فن‌کویل شمرون تاسیسات</option>
                      <option value="دستگاه تصفیه آب ۶ مرحله‌ای تایوانی (ANMAX / AQUA-e)">دستگاه تصفیه آب ۶ مرحله‌ای تایوانی (ANMAX / AQUA-e)</option>
                      <option value="فیلتر سرامیکی دالتون و ممبران فیلمتک داپونت">فیلتر سرامیکی دالتون و ممبران فیلمتک داپونت</option>
                      <option value="پکیج چگالشی و موتورخانه مرکزی">پکیج چگالشی و موتورخانه مرکزی</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-[#88A5B7] mb-1.5">
                      مدل یا ظرفیت دستگاه (اختیاری):
                    </label>
                    <input
                      type="text"
                      value={equipmentModel}
                      onChange={(e) => setEquipmentModel(e.target.value)}
                      placeholder="مثال: زنت ۸۰۰۰ CFM / مینی چیلر ۵ تن"
                      className="w-full bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-4 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F4B044]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-[#88A5B7] mb-1.5">
                      نوع خدمات مورد نیاز:
                    </label>
                    <select
                      value={serviceType}
                      onChange={(e) => setServiceType(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-4 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F4B044]"
                    >
                      <option value="maintenance">سرویس دوره‌ای زنت / چیلر / پکیج</option>
                      <option value="repair">تعمیرات و تعویض قطعات (فن کویل، پمپ)</option>
                      <option value="installation">نصب و راه‌اندازی دستگاه زنت جدید</option>
                      <option value="piping">لوله‌کشی و اسیدشویی کویل و مبدل</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-[#88A5B7] mb-1.5">
                      برنامه نگهداری:
                    </label>
                    <select
                      value={maintenancePlan}
                      onChange={(e) => setMaintenancePlan(e.target.value as any)}
                      className="w-full bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-4 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F4B044]"
                    >
                      <option value="one_time">بازدید تک‌نوبته</option>
                      <option value="seasonal">سرویس فصلی دوره‌ای</option>
                      <option value="annual_vip">قرارداد سالیانه VIP</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-[#88A5B7] mb-1.5">
                      سطح فوریت:
                    </label>
                    <select
                      value={urgencyLevel}
                      onChange={(e) => setUrgencyLevel(e.target.value as any)}
                      className="w-full bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-4 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F4B044]"
                    >
                      <option value="normal">عادی (برنامه‌ریزی شده)</option>
                      <option value="urgent">فوری (کمتر از ۴ ساعت)</option>
                      <option value="emergency">اضطراری (اعزام ۲ ساعته)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-[#88A5B7] mb-1.5">
                      شهر / منطقه:
                    </label>
                    <input
                      type="text"
                      required
                      value={serviceCity}
                      onChange={(e) => setServiceCity(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-4 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F4B044]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-[#88A5B7] mb-1.5">
                      تاریخ مطلوب بازدید:
                    </label>
                    <input
                      type="text"
                      required
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      placeholder="1405/07/15"
                      className="w-full bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-4 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F4B044] font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-[#88A5B7] mb-1.5">
                      بازه زمانی حضور:
                    </label>
                    <select
                      value={preferredTime}
                      onChange={(e) => setPreferredTime(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-4 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F4B044]"
                    >
                      <option value="صبح (8 الی 12)">صبح (8 الی 12)</option>
                      <option value="ظهر (12 الی 16)">ظهر (12 الی 16)</option>
                      <option value="عصر (16 الی 20)">عصر (16 الی 20)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-[#88A5B7] mb-1.5">
                    آدرس محل پروژه / ساختمان:
                  </label>
                  <input
                    type="text"
                    required
                    value={serviceAddress}
                    onChange={(e) => setServiceAddress(e.target.value)}
                    placeholder="تهران، خیابان، پلاک، واحد..."
                    className="w-full bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-4 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F4B044]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-[#88A5B7] mb-1.5">
                    توضیحات ایراد یا نیاز فنی:
                  </label>
                  <textarea
                    rows={3}
                    value={serviceDesc}
                    onChange={(e) => setServiceDesc(e.target.value)}
                    placeholder="مثلا: صدای ناهنجار فن، نیاز به تعویض پد سلولزی یا شستشوی کویل آبگرم..."
                    className="w-full bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl p-3 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F4B044]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmittingService}
                  className="w-full sm:w-auto px-8 py-3 bg-[#E0680E] hover:bg-[#c6580a] text-white font-bold text-xs rounded-xl shadow-lg shadow-[#E0680E]/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isSubmittingService ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Wrench className="w-4 h-4" />}
                  <span>ثبت درخواست سرویس و صدور کد رهگیری</span>
                </button>
              </form>
            )}
          </div>
        )}

      </div>

      {/* MODAL: VIEW MAINTENANCE BOOKING TECHNICAL DOSSIER */}
      {selectedBookingDetail && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-3xl p-5 sm:p-8 w-full max-w-2xl max-h-[90dvh] overflow-y-auto space-y-5 text-right dir-rtl shadow-2xl">
            <div className="flex items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div className="min-w-0">
                <span className="text-[10px] font-mono text-cyan-500 block">TABLE: maintenance_bookings</span>
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  پرونده فنی و تایم‌لاین درخواست سرویس ({selectedBookingDetail.trackingCode})
                </h3>
              </div>
              <button
                onClick={() => setSelectedBookingDetail(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Stepper UI inside Technical Dossier Modal */}
            <MaintenanceTimelineStepper
              booking={selectedBookingDetail}
              compact={true}
              onStatusChange={handleUpdateBookingStatus}
              isUpdating={isUpdatingStatus}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-50 dark:bg-[#183142] p-3 rounded-xl">
                <span className="text-[10px] text-slate-400 block">نوع سرویس:</span>
                <span className="font-bold text-slate-900 dark:text-white">{selectedBookingDetail.serviceTypeLabel}</span>
              </div>
              <div className="bg-slate-50 dark:bg-[#183142] p-3 rounded-xl">
                <span className="text-[10px] text-slate-400 block">وضعیت فعلی:</span>
                <span className="font-bold text-emerald-500">
                  {getStatusBadgeInfo(selectedBookingDetail.status).label}
                </span>
              </div>
              <div className="bg-slate-50 dark:bg-[#183142] p-3 rounded-xl sm:col-span-2">
                <span className="text-[10px] text-slate-400 block">دستگاه و مدل:</span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {selectedBookingDetail.equipmentType || "سیستم تهویه مطبوع"}
                  {selectedBookingDetail.equipmentModel ? ` — ${selectedBookingDetail.equipmentModel}` : ""}
                </span>
              </div>
              <div className="bg-slate-50 dark:bg-[#183142] p-3 rounded-xl">
                <span className="text-[10px] text-slate-400 block">تاریخ و زمان بازدید:</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {selectedBookingDetail.preferredDate} ({selectedBookingDetail.preferredTime})
                </span>
              </div>
              <div className="bg-slate-50 dark:bg-[#183142] p-3 rounded-xl">
                <span className="text-[10px] text-slate-400 block">تکنسین مسئول:</span>
                <span className="font-bold text-indigo-400">
                  {selectedBookingDetail.assignedTechnician || "در حال تعیین توسط سرپرست فنی"}
                </span>
              </div>
              <div className="bg-slate-50 dark:bg-[#183142] p-3 rounded-xl sm:col-span-2">
                <span className="text-[10px] text-slate-400 block">نشانی پروژه:</span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {selectedBookingDetail.city} — {selectedBookingDetail.address}
                </span>
              </div>
              {selectedBookingDetail.description && (
                <div className="bg-slate-50 dark:bg-[#183142] p-3 rounded-xl sm:col-span-2">
                  <span className="text-[10px] text-slate-400 block">توضیحات فنی ثبت‌شده:</span>
                  <p className="text-slate-700 dark:text-slate-200 mt-1 leading-relaxed">
                    {selectedBookingDetail.description}
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
              <button
                onClick={() => setSelectedBookingDetail(null)}
                className="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold cursor-pointer"
              >
                بستن پنجره
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: VIEW ORDER PRE-INVOICE & SHIPPING STATUS */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-3xl p-5 sm:p-8 w-full max-w-xl max-h-[90dvh] overflow-y-auto space-y-5 text-right dir-rtl shadow-2xl">
            <div className="flex items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    پیش‌فاکتور و وضعیت ارسال سفارش ({selectedOrder.id})
                  </h3>
                  <span className={`px-3 py-1 rounded-full text-[11px] font-bold ${getOrderShippingBadge(selectedOrder.status).cls}`}>
                    {getOrderShippingBadge(selectedOrder.status).label}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  تاریخ ثبت: {selectedOrder.createdAt} • خریدار: {selectedOrder.buyerName}
                </p>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="text-slate-400 hover:text-white cursor-pointer shrink-0">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Shipping Metadata Summary */}
            <div className="bg-slate-50 dark:bg-[#183142] p-4 rounded-2xl border border-slate-200/70 dark:border-[#88A5B7]/20 space-y-2 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-slate-500 dark:text-[#88A5B7]">وضعیت فعلی مرسوله:</span>
                <span className="font-black text-slate-900 dark:text-white">
                  {getOrderShippingBadge(selectedOrder.status).label} ({getOrderShippingBadge(selectedOrder.status).enLabel})
                </span>
              </div>
              {selectedOrder.shippingTrackingCode && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-slate-500 dark:text-[#88A5B7]">کد رهگیری بارنامه:</span>
                  <span className="font-mono font-bold text-[#E0680E] dark:text-[#F4B044]">
                    {selectedOrder.shippingTrackingCode}
                  </span>
                </div>
              )}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-slate-500 dark:text-[#88A5B7]">شیوه ارسال:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {selectedOrder.shippingMethod || "باربری تخصصی شمرون تاسیسات"}
                </span>
              </div>
              {selectedOrder.address && (
                <div className="pt-1.5 border-t border-slate-200/60 dark:border-slate-700/60 text-slate-600 dark:text-slate-300">
                  آدرس تحویل: {selectedOrder.address}
                </div>
              )}
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-400">اقلام ثبت‌شده:</h4>
              {selectedOrder.items?.map((it: any, idx: number) => (
                <div key={idx} className="bg-slate-50 dark:bg-[#183142] p-3 rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <span className="font-bold text-slate-900 dark:text-white block">{it.persianName}</span>
                    <span className="text-[10px] text-slate-400 font-mono block">ظرفیت: {it.capacity} • تعداد: {it.quantity || 1}</span>
                  </div>
                  <span className="font-mono font-bold text-emerald-500 shrink-0">{Number(it.price).toLocaleString("fa-IR-u-nu-latn")} تومان</span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800">
              <span className="text-xs text-slate-400">مبلغ کل قابل پرداخت:</span>
              <span className="text-lg font-black text-emerald-500 font-mono">
                {Number(selectedOrder.totalAmount).toLocaleString("fa-IR-u-nu-latn")} تومان
              </span>
            </div>

            <div className="text-center pt-2">
              <button
                onClick={() => setSelectedOrder(null)}
                className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold cursor-pointer"
              >
                بستن پنجره
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
