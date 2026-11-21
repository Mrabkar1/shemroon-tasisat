import React, { useState, useMemo } from "react";
import { MaintenanceBooking } from "../types";
import {
  Calendar as CalendarIcon,
  ChevronRight,
  ChevronLeft,
  Clock,
  CheckCircle2,
  AlertCircle,
  Wrench,
  MapPin,
  User as UserIcon,
  Plus,
  Truck,
  RotateCcw,
  Eye,
  Sparkles,
  Filter,
  CalendarDays,
  History,
  ArrowUpRight,
} from "lucide-react";

interface MaintenanceCalendarProps {
  bookings: MaintenanceBooking[];
  onSelectBookingDetail: (booking: MaintenanceBooking) => void;
  onTrackBooking: (trackingCode: string) => void;
  onRepeatService: (booking: MaintenanceBooking) => void;
  onScheduleOnDate: (jalaliDate: string) => void;
}

export interface ParsedJalaliDate {
  year: number;
  month: number; // 1 to 12
  day: number; // 1 to 31
  formatted: string; // YYYY/MM/DD
}

const PERSIAN_MONTHS = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
];

const PERSIAN_WEEKDAYS = [
  { short: "ش", full: "شنبه" },
  { short: "ی", full: "یکشنبه" },
  { short: "د", full: "دوشنبه" },
  { short: "س", full: "سه‌شنبه" },
  { short: "چ", full: "چهارشنبه" },
  { short: "پ", full: "پنج‌شنبه" },
  { short: "ج", full: "جمعه" },
];

// Reference "Today" in the app's Jalali timeline so past vs. today vs. upcoming is crystal clear
const REFERENCE_TODAY: ParsedJalaliDate = {
  year: 1405,
  month: 7,
  day: 6,
  formatted: "1405/07/06",
};

export function normalizeDigits(str: string): string {
  if (!str) return "";
  return String(str)
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
}

export function toPersianDigits(val: string | number): string {
  return String(val).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
}

export function parseJalaliDateString(raw: string): ParsedJalaliDate | null {
  if (!raw) return null;
  const clean = normalizeDigits(raw.trim()).replace(/-/g, "/");
  const parts = clean.split("/").map((p) => parseInt(p, 10));
  if (parts.length < 3 || parts.some((n) => isNaN(n))) {
    return null;
  }

  let [year, month, day] = parts;
  // Handle shorthand years like 145 -> 1405
  if (year >= 100 && year < 200) {
    year = 1300 + (year % 100) + 100;
  } else if (year > 1900 && year < 2100) {
    // Convert Gregorian fallback roughly to 1405
    year = 1405;
  }

  month = Math.max(1, Math.min(12, month));
  const maxDay = getJalaliMonthLength(year, month);
  day = Math.max(1, Math.min(maxDay, day));

  const formatted = `${year}/${String(month).padStart(2, "0")}/${String(day).padStart(2, "0")}`;
  return { year, month, day, formatted };
}

export function getJalaliMonthLength(year: number, month: number): number {
  if (month >= 1 && month <= 6) return 31;
  if (month >= 7 && month <= 11) return 30;
  // Esfand leap year check
  const isLeap = ((year + 12) % 33) % 4 === 1;
  return isLeap ? 30 : 29;
}

/**
 * Deterministic starting day of week (0 = Saturday / شنبه, 6 = Friday / جمعه)
 * Anchored so 1405/07/01 is Wednesday (index 4) and 1405/07/06 is Monday (index 2)
 */
export function getJalaliMonthStartWeekday(year: number, month: number): number {
  const daysFromYearStart = (m: number) =>
    m <= 7 ? (m - 1) * 31 : 6 * 31 + (m - 7) * 30;
  const refDays = 1405 * 365 + daysFromYearStart(7);
  const targetDays = year * 365 + daysFromYearStart(month);
  const diff = targetDays - refDays;
  const weekday = (4 + (diff % 7) + 7) % 7;
  return weekday;
}

export function compareJalaliDates(a: ParsedJalaliDate, b: ParsedJalaliDate): number {
  if (a.year !== b.year) return a.year - b.year;
  if (a.month !== b.month) return a.month - b.month;
  return a.day - b.day;
}

export function isPastAppointment(
  booking: MaintenanceBooking,
  parsedDate: ParsedJalaliDate | null
): boolean {
  if (booking.status === "completed") return true;
  if (!parsedDate) return false;
  return compareJalaliDates(parsedDate, REFERENCE_TODAY) < 0;
}

export default function MaintenanceCalendar({
  bookings,
  onSelectBookingDetail,
  onTrackBooking,
  onRepeatService,
  onScheduleOnDate,
}: MaintenanceCalendarProps) {
  const [currentYear, setCurrentYear] = useState<number>(REFERENCE_TODAY.year);
  const [currentMonth, setCurrentMonth] = useState<number>(REFERENCE_TODAY.month);
  const [selectedDateStr, setSelectedDateStr] = useState<string>(REFERENCE_TODAY.formatted);
  const [timeScopeFilter, setTimeScopeFilter] = useState<"all" | "upcoming" | "past">("all");
  const [viewMode, setViewMode] = useState<"calendar" | "split_timeline">("calendar");

  // Enrich bookings with parsed Jalali dates and past/upcoming classification
  const enrichedBookings = useMemo(() => {
    return bookings
      .map((booking) => {
        const parsed =
          parseJalaliDateString(booking.preferredDate) ||
          parseJalaliDateString(booking.createdAt) ||
          REFERENCE_TODAY;
        const isPast = isPastAppointment(booking, parsed);
        const isToday =
          parsed.formatted === REFERENCE_TODAY.formatted && booking.status !== "cancelled";
        const isUpcoming =
          !isPast && booking.status !== "cancelled";

        return {
          booking,
          parsed,
          isPast,
          isToday,
          isUpcoming,
        };
      })
      .sort((a, b) => compareJalaliDates(a.parsed, b.parsed));
  }, [bookings]);

  // Filtered bookings based on scope filter
  const filteredBookings = useMemo(() => {
    return enrichedBookings.filter((item) => {
      if (timeScopeFilter === "upcoming") return item.isUpcoming;
      if (timeScopeFilter === "past") return item.isPast;
      return true;
    });
  }, [enrichedBookings, timeScopeFilter]);

  // Group bookings by formatted date string YYYY/MM/DD
  const bookingsByDateMap = useMemo(() => {
    const map = new Map<string, typeof enrichedBookings>();
    for (const item of filteredBookings) {
      const key = item.parsed.formatted;
      const existing = map.get(key) || [];
      existing.push(item);
      map.set(key, existing);
    }
    return map;
  }, [filteredBookings]);

  // Group months that contain bookings for quick jump pills
  const monthsWithBookings = useMemo(() => {
    const map = new Map<
      string,
      { year: number; month: number; count: number; upcomingCount: number; pastCount: number }
    >();
    for (const item of enrichedBookings) {
      const key = `${item.parsed.year}/${String(item.parsed.month).padStart(2, "0")}`;
      const existing = map.get(key) || {
        year: item.parsed.year,
        month: item.parsed.month,
        count: 0,
        upcomingCount: 0,
        pastCount: 0,
      };
      existing.count += 1;
      if (item.isUpcoming) existing.upcomingCount += 1;
      if (item.isPast) existing.pastCount += 1;
      map.set(key, existing);
    }
    return Array.from(map.values()).sort((a, b) =>
      a.year !== b.year ? a.year - b.year : a.month - b.month
    );
  }, [enrichedBookings]);

  // Summary metrics
  const stats = useMemo(() => {
    const upcoming = enrichedBookings.filter((b) => b.isUpcoming);
    const past = enrichedBookings.filter((b) => b.isPast);
    const inProgress = enrichedBookings.filter((b) => b.booking.status === "in_progress");
    const nextAppointment =
      upcoming.find((b) => compareJalaliDates(b.parsed, REFERENCE_TODAY) >= 0) ||
      upcoming[0] ||
      null;

    return {
      total: enrichedBookings.length,
      upcomingCount: upcoming.length,
      pastCount: past.length,
      inProgressCount: inProgress.length,
      nextAppointment,
    };
  }, [enrichedBookings]);

  // Navigation handlers
  const handlePrevMonth = () => {
    if (currentMonth === 1) {
      setCurrentMonth(12);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 12) {
      setCurrentMonth(1);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  const handleJumpToToday = () => {
    setCurrentYear(REFERENCE_TODAY.year);
    setCurrentMonth(REFERENCE_TODAY.month);
    setSelectedDateStr(REFERENCE_TODAY.formatted);
  };

  const handleJumpToMonth = (year: number, month: number) => {
    setCurrentYear(year);
    setCurrentMonth(month);
    // Auto-select first day with a booking in that month if any
    const firstInMonth = enrichedBookings.find(
      (b) => b.parsed.year === year && b.parsed.month === month
    );
    if (firstInMonth) {
      setSelectedDateStr(firstInMonth.parsed.formatted);
    } else {
      setSelectedDateStr(`${year}/${String(month).padStart(2, "0")}/01`);
    }
  };

  // Calendar grid generation for currentYear & currentMonth
  const calendarDays = useMemo(() => {
    const daysInMonth = getJalaliMonthLength(currentYear, currentMonth);
    const startWeekday = getJalaliMonthStartWeekday(currentYear, currentMonth);
    const cells: Array<{
      day: number | null;
      formattedDate: string | null;
      parsedDate: ParsedJalaliDate | null;
      isToday: boolean;
      isPastDay: boolean;
      isSelected: boolean;
      items: typeof enrichedBookings;
    }> = [];

    // Leading empty cells before day 1
    for (let i = 0; i < startWeekday; i++) {
      cells.push({
        day: null,
        formattedDate: null,
        parsedDate: null,
        isToday: false,
        isPastDay: false,
        isSelected: false,
        items: [],
      });
    }

    // Actual days of month
    for (let d = 1; d <= daysInMonth; d++) {
      const formattedDate = `${currentYear}/${String(currentMonth).padStart(2, "0")}/${String(
        d
      ).padStart(2, "0")}`;
      const parsedDate: ParsedJalaliDate = {
        year: currentYear,
        month: currentMonth,
        day: d,
        formatted: formattedDate,
      };
      const isToday = formattedDate === REFERENCE_TODAY.formatted;
      const isPastDay = compareJalaliDates(parsedDate, REFERENCE_TODAY) < 0;
      const isSelected = formattedDate === selectedDateStr;
      const items = bookingsByDateMap.get(formattedDate) || [];

      cells.push({
        day: d,
        formattedDate,
        parsedDate,
        isToday,
        isPastDay,
        isSelected,
        items,
      });
    }

    return cells;
  }, [currentYear, currentMonth, selectedDateStr, bookingsByDateMap]);

  const selectedDayBookings = useMemo(() => {
    return bookingsByDateMap.get(selectedDateStr) || [];
  }, [bookingsByDateMap, selectedDateStr]);

  const selectedParsedDate = useMemo(
    () => parseJalaliDateString(selectedDateStr) || REFERENCE_TODAY,
    [selectedDateStr]
  );

  const getStatusStyle = (status: MaintenanceBooking["status"], isPast: boolean) => {
    if (status === "completed") {
      return {
        label: "انجام شده (گذشته)",
        badgeClass:
          "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
        chipClass:
          "bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-800 dark:text-emerald-200 border-emerald-500/30",
        dotClass: "bg-emerald-500",
      };
    }
    if (status === "in_progress") {
      return {
        label: "در حال انجام (امروز)",
        badgeClass:
          "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
        chipClass:
          "bg-amber-500/15 hover:bg-amber-500/25 text-amber-800 dark:text-amber-200 border-amber-500/40",
        dotClass: "bg-amber-500 animate-pulse",
      };
    }
    if (status === "scheduled") {
      return {
        label: isPast ? "زمان‌بندی شده (گذشته)" : "زمان‌بندی شده (پیش‌رو)",
        badgeClass:
          "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30",
        chipClass:
          "bg-sky-500/15 hover:bg-sky-500/25 text-sky-800 dark:text-sky-200 border-sky-500/30",
        dotClass: "bg-sky-500",
      };
    }
    if (status === "cancelled") {
      return {
        label: "لغو شده",
        badgeClass:
          "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30",
        chipClass:
          "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20 line-through opacity-75",
        dotClass: "bg-rose-500",
      };
    }
    return {
      label: isPast ? "ثبت شده (گذشته)" : "در انتظار هماهنگی (پیش‌رو)",
      badgeClass:
        "bg-[#E0680E]/15 text-[#E0680E] dark:text-[#F4B044] border-[#E0680E]/30",
      chipClass:
        "bg-[#E0680E]/15 hover:bg-[#E0680E]/25 text-[#E0680E] dark:text-[#F4B044] border-[#E0680E]/30",
      dotClass: "bg-[#E0680E]",
    };
  };

  return (
    <div className="space-y-6 min-w-0" id="customer-maintenance-calendar-section">
      {/* Top Header & KPI Strip */}
      <div className="bg-white dark:bg-[#112532] p-4 sm:p-6 lg:p-7 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/25 shadow-md space-y-6 min-w-0">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-[#E0680E]/15 border border-[#E0680E]/30 flex items-center justify-center text-[#E0680E] shrink-0">
                <CalendarDays className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base sm:text-xl font-black text-slate-900 dark:text-white">
                    تقویم هوشمند سرویس و نگهداری دوره‌ای (Maintenance Calendar)
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-bold bg-[#E0680E]/15 text-[#E0680E] dark:text-[#F4B044] border border-[#E0680E]/30 shrink-0">
                    گذشته و پیش‌رو
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-[#88A5B7] mt-0.5">
                  مشاهده یکپارچه تمامی نوبت‌های بازدید فنی انجام‌شده قبلی، سرویس‌های در حال اجرا و زمان‌بندی‌های آینده بر روی تقویم شمسی.
                </p>
              </div>
            </div>
          </div>

          {/* View Mode Switcher & Scope Filter */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="inline-flex flex-wrap p-1 rounded-2xl bg-slate-100 dark:bg-[#183142] border border-slate-200/80 dark:border-[#88A5B7]/20">
              <button
                type="button"
                onClick={() => setViewMode("calendar")}
                className={`px-3 sm:px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  viewMode === "calendar"
                    ? "bg-[#112532] dark:bg-[#E0680E] text-white shadow-sm"
                    : "text-slate-600 dark:text-[#88A5B7] hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <CalendarIcon className="w-3.5 h-3.5" />
                <span>نمای تقویم ماهانه</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("split_timeline")}
                className={`px-3 sm:px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  viewMode === "split_timeline"
                    ? "bg-[#112532] dark:bg-[#E0680E] text-white shadow-sm"
                    : "text-slate-600 dark:text-[#88A5B7] hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <History className="w-3.5 h-3.5" />
                <span>نمای تفکیکی گذشته و آینده</span>
              </button>
            </div>
          </div>
        </div>

        {/* Summary KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div
            onClick={() => setTimeScopeFilter("all")}
            className={`p-4 rounded-2xl border transition-all cursor-pointer ${
              timeScopeFilter === "all"
                ? "bg-slate-900 text-white dark:bg-[#183142] border-[#E0680E] shadow-sm"
                : "bg-slate-50 dark:bg-[#0d1d27]/80 border-slate-200/70 dark:border-[#88A5B7]/20 hover:border-[#E0680E]/40"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold opacity-80">کل نوبت‌های ثبت‌شده در تقویم</span>
              <CalendarIcon className="w-4 h-4 text-[#E0680E]" />
            </div>
            <div className="text-2xl font-black mt-1.5">
              {toPersianDigits(stats.total)} <span className="text-xs font-normal opacity-75">نوبت</span>
            </div>
            <p className="text-[10px] opacity-70 mt-1">نمایش همه سرویس‌های گذشته و آینده</p>
          </div>

          <div
            onClick={() => setTimeScopeFilter("upcoming")}
            className={`p-4 rounded-2xl border transition-all cursor-pointer ${
              timeScopeFilter === "upcoming"
                ? "bg-sky-950 text-white border-sky-400 shadow-sm"
                : "bg-sky-500/5 dark:bg-sky-500/10 border-sky-500/25 hover:border-sky-500/50"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-sky-700 dark:text-sky-300">
                نوبت‌های پیش‌رو و فعال (Upcoming)
              </span>
              <Clock className="w-4 h-4 text-sky-500" />
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white mt-1.5">
              {toPersianDigits(stats.upcomingCount)}{" "}
              <span className="text-xs font-normal text-slate-500 dark:text-slate-300">
                نوبت برنامه‌ریزی‌شده
              </span>
            </div>
            <p className="text-[10px] text-sky-700/80 dark:text-sky-300/80 mt-1">
              شامل {toPersianDigits(stats.inProgressCount)} سرویس در حال اجرا در روز جاری
            </p>
          </div>

          <div
            onClick={() => setTimeScopeFilter("past")}
            className={`p-4 rounded-2xl border transition-all cursor-pointer ${
              timeScopeFilter === "past"
                ? "bg-emerald-950 text-white border-emerald-400 shadow-sm"
                : "bg-emerald-500/5 dark:bg-emerald-500/10 border-emerald-500/25 hover:border-emerald-500/50"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                سرویس‌های انجام‌شده قبلی (Past)
              </span>
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white mt-1.5">
              {toPersianDigits(stats.pastCount)}{" "}
              <span className="text-xs font-normal text-slate-500 dark:text-slate-300">
                سرویس تکمیل‌شده
              </span>
            </div>
            <p className="text-[10px] text-emerald-700/80 dark:text-emerald-300/80 mt-1">
              آماده ثبت درخواست تکرار سرویس با یک کلیک
            </p>
          </div>

          {/* Next Scheduled Highlight Card */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-[#112532] to-[#1b384b] text-white border border-[#88A5B7]/30 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-[#F4B044] flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>نوبت بعدی سرویس شما</span>
              </span>
              {stats.nextAppointment && (
                <span className="px-2 py-0.5 rounded-md bg-white/10 text-[10px] font-mono">
                  {toPersianDigits(stats.nextAppointment.parsed.formatted)}
                </span>
              )}
            </div>
            {stats.nextAppointment ? (
              <>
                <div className="mt-1.5">
                  <div className="text-xs font-black truncate">
                    {stats.nextAppointment.booking.serviceTypeLabel}
                  </div>
                  <div className="text-[11px] text-[#88A5B7] truncate mt-0.5">
                    {stats.nextAppointment.booking.equipmentType}
                  </div>
                </div>
                <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/10 text-[10px]">
                  <span className="text-emerald-300 font-bold">
                    {stats.nextAppointment.booking.preferredTime}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentYear(stats.nextAppointment!.parsed.year);
                      setCurrentMonth(stats.nextAppointment!.parsed.month);
                      setSelectedDateStr(stats.nextAppointment!.parsed.formatted);
                    }}
                    className="text-[#F4B044] hover:underline font-bold flex items-center gap-0.5 cursor-pointer"
                  >
                    <span>نمایش در تقویم</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </button>
                </div>
              </>
            ) : (
              <div className="text-xs text-[#88A5B7] mt-2">
                نوبت پیش‌رویی ثبت نشده است.
              </div>
            )}
          </div>
        </div>

        {/* Month Jump Bar & Filter Pills */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold text-slate-500 dark:text-[#88A5B7] flex items-center gap-1">
              <Filter className="w-3.5 h-3.5 text-[#E0680E]" />
              <span>ماه‌های دارای نوبت سرویس:</span>
            </span>
            {monthsWithBookings.map((m) => {
              const isCurrentSelectedMonth =
                m.year === currentYear && m.month === currentMonth;
              return (
                <button
                  key={`${m.year}-${m.month}`}
                  type="button"
                  onClick={() => handleJumpToMonth(m.year, m.month)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 border ${
                    isCurrentSelectedMonth
                      ? "bg-[#E0680E] text-white border-[#E0680E] shadow-sm"
                      : "bg-slate-50 dark:bg-[#183142] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-[#88A5B7]/25 hover:border-[#E0680E]/50"
                  }`}
                >
                  <span>
                    {PERSIAN_MONTHS[m.month - 1]} {toPersianDigits(m.year)}
                  </span>
                  <span
                    className={`px-1.5 py-0.2 rounded-md text-[10px] ${
                      isCurrentSelectedMonth
                        ? "bg-white/20 text-white"
                        : "bg-[#E0680E]/15 text-[#E0680E] dark:text-[#F4B044]"
                    }`}
                  >
                    {toPersianDigits(m.count)} نوبت
                  </span>
                </button>
              );
            })}
          </div>

          {/* Color Legend */}
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600 dark:text-[#88A5B7]">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
              <span>تکمیل‌شده (گذشته)</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
              <span>در حال انجام (امروز)</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-500 inline-block" />
              <span>زمان‌بندی‌شده (پیش‌رو)</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#E0680E] inline-block" />
              <span>در انتظار هماهنگی</span>
            </span>
          </div>
        </div>
      </div>

      {/* MAIN CALENDAR VIEW OR SPLIT TIMELINE VIEW */}
      {viewMode === "calendar" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start min-w-0">
          {/* 8-Column Interactive Monthly Calendar Grid */}
          <div className="lg:col-span-8 min-w-0 bg-white dark:bg-[#112532] rounded-3xl border border-slate-200 dark:border-[#88A5B7]/25 shadow-md overflow-hidden">
            {/* Calendar Month Navigation Bar */}
            <div className="p-4 sm:p-6 bg-slate-50/70 dark:bg-[#183142]/60 border-b border-slate-200/80 dark:border-[#88A5B7]/20 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  className="p-2.5 rounded-xl bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 text-slate-700 dark:text-slate-200 hover:border-[#E0680E] hover:text-[#E0680E] transition-colors cursor-pointer shrink-0"
                  title="ماه قبل"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <div className="text-center min-w-[120px] sm:min-w-[150px]">
                  <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                    {PERSIAN_MONTHS[currentMonth - 1]} {toPersianDigits(currentYear)}
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-[#88A5B7]">
                    تقویم رسمی نوبت‌دهی سرویس و نگهداری
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleNextMonth}
                  className="p-2.5 rounded-xl bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 text-slate-700 dark:text-slate-200 hover:border-[#E0680E] hover:text-[#E0680E] transition-colors cursor-pointer shrink-0"
                  title="ماه بعد"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleJumpToToday}
                  className="px-3.5 py-2 rounded-xl bg-slate-200/80 dark:bg-[#112532] hover:bg-[#E0680E] hover:text-white text-slate-700 dark:text-slate-200 text-xs font-bold transition-all cursor-pointer"
                >
                  رفتن به امروز ({toPersianDigits(REFERENCE_TODAY.formatted)})
                </button>
                <button
                  type="button"
                  onClick={() => onScheduleOnDate(selectedDateStr)}
                  className="px-3.5 py-2 rounded-xl bg-[#E0680E] hover:bg-[#c6580a] text-white text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>رزرو سرویس در تاریخ انتخابی</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <div className="min-w-[540px]">
                {/* 7-Column Weekday Headers */}
                <div className="grid grid-cols-7 border-b border-slate-200/80 dark:border-[#88A5B7]/20 bg-slate-100/60 dark:bg-[#0d1d27]/60">
                  {PERSIAN_WEEKDAYS.map((day) => (
                    <div
                      key={day.full}
                      className="py-3 text-center text-[11px] sm:text-xs font-black text-slate-600 dark:text-[#88A5B7]"
                    >
                      <span className="hidden sm:inline">{day.full}</span>
                      <span className="sm:hidden">{day.short}</span>
                    </div>
                  ))}
                </div>

                {/* Calendar Days Matrix */}
                <div className="grid grid-cols-7 auto-rows-fr divide-x divide-x-reverse divide-y divide-slate-200/70 dark:divide-[#88A5B7]/15">
              {calendarDays.map((cell, idx) => {
                if (cell.day === null || !cell.formattedDate) {
                  return (
                    <div
                      key={`empty-${idx}`}
                      className="min-h-[96px] sm:min-h-[118px] bg-slate-50/40 dark:bg-[#0d1d27]/30"
                    />
                  );
                }

                const hasBookings = cell.items.length > 0;

                return (
                  <div
                    key={cell.formattedDate}
                    onClick={() => setSelectedDateStr(cell.formattedDate!)}
                    className={`min-h-[96px] sm:min-h-[118px] p-1.5 sm:p-2.5 transition-all cursor-pointer flex flex-col justify-between relative group ${
                      cell.isSelected
                        ? "bg-[#E0680E]/10 dark:bg-[#E0680E]/15 ring-2 ring-inset ring-[#E0680E]"
                        : cell.isToday
                        ? "bg-amber-500/5 dark:bg-amber-500/10"
                        : cell.isPastDay
                        ? "bg-slate-50/60 dark:bg-[#0d1d27]/40 hover:bg-slate-100/70 dark:hover:bg-[#183142]/50"
                        : "bg-white dark:bg-[#112532] hover:bg-slate-50 dark:hover:bg-[#183142]/60"
                    }`}
                  >
                    {/* Day Header Row */}
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={`w-6 h-6 sm:w-7 sm:h-7 rounded-xl text-xs sm:text-sm font-black flex items-center justify-center transition-colors ${
                          cell.isSelected
                            ? "bg-[#E0680E] text-white shadow-sm"
                            : cell.isToday
                            ? "bg-amber-500 text-slate-950"
                            : hasBookings
                            ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900"
                            : cell.isPastDay
                            ? "text-slate-400 dark:text-slate-500"
                            : "text-slate-700 dark:text-slate-200"
                        }`}
                      >
                        {toPersianDigits(cell.day)}
                      </span>

                      {cell.isToday && (
                        <span className="px-1.5 py-0.5 rounded-md text-[9px] font-black bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                          امروز
                        </span>
                      )}

                      {!cell.isToday && hasBookings && (
                        <span
                          className={`hidden sm:inline-block px-1.5 py-0.5 rounded-md text-[9px] font-bold ${
                            cell.isPastDay
                              ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                              : "bg-sky-500/15 text-sky-700 dark:text-sky-300"
                          }`}
                        >
                          {cell.isPastDay ? "گذشته" : "پیش‌رو"}
                        </span>
                      )}
                    </div>

                    {/* Appointments List inside Day Cell */}
                    <div className="space-y-1 mt-1.5">
                      {cell.items.slice(0, 2).map((item) => {
                        const style = getStatusStyle(item.booking.status, item.isPast);
                        return (
                          <div
                            key={item.booking.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedDateStr(cell.formattedDate!);
                            }}
                            className={`px-1.5 py-1 rounded-lg border text-[10px] font-bold leading-tight truncate flex items-center gap-1 transition-all ${style.chipClass}`}
                            title={`${item.booking.serviceTypeLabel} - ${item.booking.equipmentType} (${item.booking.preferredTime})`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full shrink-0 ${style.dotClass}`}
                            />
                            <span className="truncate">
                              {item.booking.serviceTypeLabel}
                            </span>
                          </div>
                        );
                      })}
                      {cell.items.length > 2 && (
                        <div className="text-[9px] font-bold text-center text-[#E0680E] dark:text-[#F4B044]">
                          +{toPersianDigits(cell.items.length - 2)} نوبت دیگر
                        </div>
                      )}
                    </div>

                    {/* Subtle Hover "+ رزرو" hint on empty future days */}
                    {!hasBookings && !cell.isPastDay && (
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity text-[9px] font-bold text-slate-400 dark:text-[#88A5B7] flex items-center justify-center gap-0.5 mt-1">
                        <Plus className="w-2.5 h-2.5" />
                        <span className="hidden sm:inline">انتخاب روز</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
              </div>
            </div>
          </div>

          {/* 4-Column Selected Day Appointment Inspector & Quick Actions */}
          <div className="lg:col-span-4 min-w-0 bg-white dark:bg-[#112532] rounded-3xl border border-slate-200 dark:border-[#88A5B7]/25 shadow-md p-4 sm:p-6 space-y-5 lg:sticky lg:top-24">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <span className="text-[11px] font-bold text-[#E0680E] dark:text-[#F4B044] block">
                  جزئیات روز انتخاب‌شده در تقویم
                </span>
                <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white mt-0.5">
                  {toPersianDigits(selectedParsedDate.day)}{" "}
                  {PERSIAN_MONTHS[selectedParsedDate.month - 1]}{" "}
                  {toPersianDigits(selectedParsedDate.year)}
                </h3>
              </div>
              <span
                className={`px-3 py-1 rounded-xl text-xs font-bold border ${
                  selectedDateStr === REFERENCE_TODAY.formatted
                    ? "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30"
                    : compareJalaliDates(selectedParsedDate, REFERENCE_TODAY) < 0
                    ? "bg-slate-100 dark:bg-[#183142] text-slate-600 dark:text-slate-300 border-slate-300/60 dark:border-slate-700"
                    : "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30"
                }`}
              >
                {selectedDateStr === REFERENCE_TODAY.formatted
                  ? "امروز"
                  : compareJalaliDates(selectedParsedDate, REFERENCE_TODAY) < 0
                  ? "تاریخ گذشته"
                  : "تاریخ پیش‌رو"}
              </span>
            </div>

            {selectedDayBookings.length === 0 ? (
              <div className="py-8 px-4 text-center rounded-2xl bg-slate-50 dark:bg-[#0d1d27]/60 border border-dashed border-slate-200 dark:border-[#88A5B7]/25 space-y-3">
                <CalendarIcon className="w-10 h-10 text-slate-400 mx-auto stroke-[1.5]" />
                <div className="space-y-1">
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    در تاریخ {toPersianDigits(selectedDateStr)} هیچ نوبت سرویسی ثبت نشده است.
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-[#88A5B7]">
                    می‌توانید برای این تاریخ یک درخواست بازدید فنی یا سرویس دوره‌ای جدید ثبت کنید.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onScheduleOnDate(selectedDateStr)}
                  className="px-4 py-2.5 rounded-xl bg-[#E0680E] hover:bg-[#c6580a] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  <span>ثبت نوبت بازدید در {toPersianDigits(selectedDateStr)}</span>
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {selectedDayBookings.map(({ booking, isPast }) => {
                  const style = getStatusStyle(booking.status, isPast);
                  return (
                    <div
                      key={booking.id}
                      className="p-4 rounded-2xl bg-slate-50 dark:bg-[#0d1d27]/90 border border-slate-200/90 dark:border-[#88A5B7]/25 space-y-3.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border ${style.badgeClass}`}
                        >
                          {style.label}
                        </span>
                        <span className="font-mono text-xs font-black text-[#E0680E] dark:text-[#F4B044] bg-[#E0680E]/10 px-2.5 py-1 rounded-lg border border-[#E0680E]/20">
                          {booking.trackingCode}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <h4 className="text-sm font-black text-slate-900 dark:text-white">
                          {booking.serviceTypeLabel}
                        </h4>
                        <p className="text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                          <Wrench className="w-3.5 h-3.5 text-[#E0680E] shrink-0" />
                          <span>
                            {booking.equipmentType}
                            {booking.equipmentModel ? ` — ${booking.equipmentModel}` : ""}
                          </span>
                        </p>
                      </div>

                      <div className="grid grid-cols-1 gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-800 text-xs text-slate-600 dark:text-[#88A5B7]">
                        <div className="flex items-center gap-2">
                          <Clock className="w-3.5 h-3.5 text-[#E0680E] shrink-0" />
                          <span>بازه زمانی: </span>
                          <strong className="text-slate-900 dark:text-white">
                            {booking.preferredTime}
                          </strong>
                        </div>
                        <div className="flex items-center gap-2">
                          <UserIcon className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                          <span>تکنسین اعزامی: </span>
                          <strong className="text-slate-900 dark:text-white">
                            {booking.assignedTechnician || "در حال تخصیص تکنسین"}
                          </strong>
                        </div>
                        <div className="flex items-start gap-2">
                          <MapPin className="w-3.5 h-3.5 text-sky-500 shrink-0 mt-0.5" />
                          <span className="leading-relaxed">
                            {booking.city} — {booking.address}
                          </span>
                        </div>
                      </div>

                      {/* Action Buttons inside Day Inspector */}
                      <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-200/70 dark:border-slate-800">
                        <button
                          type="button"
                          onClick={() => onRepeatService(booking)}
                          className="flex-1 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all shadow-sm"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>درخواست تکرار سرویس</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onTrackBooking(booking.trackingCode)}
                          className="px-3 py-2 rounded-xl bg-[#E0680E]/15 hover:bg-[#E0680E] text-[#E0680E] hover:text-white dark:text-[#F4B044] text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-all"
                        >
                          <Truck className="w-3.5 h-3.5" />
                          <span>رهگیری</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectBookingDetail(booking)}
                          className="p-2 rounded-xl bg-slate-200/70 dark:bg-[#183142] text-slate-700 dark:text-slate-200 hover:text-[#E0680E] cursor-pointer transition-colors"
                          title="مشاهده پرونده کامل سرویس"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}

                <button
                  type="button"
                  onClick={() => onScheduleOnDate(selectedDateStr)}
                  className="w-full py-2.5 rounded-xl border border-dashed border-[#E0680E]/50 text-[#E0680E] dark:text-[#F4B044] hover:bg-[#E0680E]/10 text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>افزودن نوبت سرویس دیگر در {toPersianDigits(selectedDateStr)}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* SPLIT CHRONOLOGICAL VIEW: UPCOMING VS PAST APPOINTMENTS */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-w-0">
          {/* Upcoming Scheduled Appointments Column */}
          <div className="min-w-0 bg-white dark:bg-[#112532] p-4 sm:p-6 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/25 shadow-md space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-2.5">
                <span className="w-3 h-3 rounded-full bg-sky-500" />
                <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                  نوبت‌های پیش‌رو و در حال انجام (Upcoming Appointments)
                </h3>
              </div>
              <span className="px-2.5 py-1 rounded-xl text-xs font-bold bg-sky-500/15 text-sky-700 dark:text-sky-300">
                {toPersianDigits(
                  enrichedBookings.filter((b) => b.isUpcoming).length
                )}{" "}
                نوبت
              </span>
            </div>

            <div className="space-y-3">
              {enrichedBookings
                .filter((b) => b.isUpcoming)
                .map(({ booking, parsed, isPast }) => {
                  const style = getStatusStyle(booking.status, isPast);
                  return (
                    <div
                      key={booking.id}
                      className="p-4 rounded-2xl bg-slate-50 dark:bg-[#0d1d27]/80 border border-slate-200/80 dark:border-[#88A5B7]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-3.5">
                        {/* Calendar Date Badge */}
                        <div className="w-14 h-14 rounded-2xl bg-sky-500/15 border border-sky-500/30 flex flex-col items-center justify-center shrink-0 text-sky-700 dark:text-sky-300">
                          <span className="text-base font-black leading-none">
                            {toPersianDigits(parsed.day)}
                          </span>
                          <span className="text-[10px] font-bold mt-1">
                            {PERSIAN_MONTHS[parsed.month - 1]}
                          </span>
                        </div>
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${style.badgeClass}`}
                            >
                              {style.label}
                            </span>
                            <span className="font-mono text-xs font-bold text-[#E0680E] dark:text-[#F4B044]">
                              {booking.trackingCode}
                            </span>
                          </div>
                          <h4 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
                            {booking.serviceTypeLabel}
                          </h4>
                          <p className="text-[11px] text-slate-500 dark:text-[#88A5B7]">
                            {booking.equipmentType} • {booking.preferredTime}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setViewMode("calendar");
                            setCurrentYear(parsed.year);
                            setCurrentMonth(parsed.month);
                            setSelectedDateStr(parsed.formatted);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-slate-200/70 dark:bg-[#183142] text-slate-700 dark:text-slate-200 text-[11px] font-bold cursor-pointer hover:text-[#E0680E]"
                        >
                          مشاهده در تقویم
                        </button>
                        <button
                          type="button"
                          onClick={() => onTrackBooking(booking.trackingCode)}
                          className="px-3 py-1.5 rounded-xl bg-[#E0680E] text-white text-[11px] font-bold cursor-pointer"
                        >
                          رهگیری
                        </button>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>

          {/* Past Completed Appointments Column */}
          <div className="min-w-0 bg-white dark:bg-[#112532] p-4 sm:p-6 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/25 shadow-md space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-2.5">
                <span className="w-3 h-3 rounded-full bg-emerald-500" />
                <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                  سرویس‌های انجام‌شده قبلی (Past Appointments)
                </h3>
              </div>
              <span className="px-2.5 py-1 rounded-xl text-xs font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                {toPersianDigits(enrichedBookings.filter((b) => b.isPast).length)}{" "}
                نوبت
              </span>
            </div>

            <div className="space-y-3">
              {enrichedBookings
                .filter((b) => b.isPast)
                .map(({ booking, parsed, isPast }) => {
                  const style = getStatusStyle(booking.status, isPast);
                  return (
                    <div
                      key={booking.id}
                      className="p-4 rounded-2xl bg-slate-50 dark:bg-[#0d1d27]/80 border border-slate-200/80 dark:border-[#88A5B7]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-3.5">
                        {/* Calendar Date Badge */}
                        <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex flex-col items-center justify-center shrink-0 text-emerald-700 dark:text-emerald-300">
                          <span className="text-base font-black leading-none">
                            {toPersianDigits(parsed.day)}
                          </span>
                          <span className="text-[10px] font-bold mt-1">
                            {PERSIAN_MONTHS[parsed.month - 1]}
                          </span>
                        </div>
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${style.badgeClass}`}
                            >
                              {style.label}
                            </span>
                            <span className="font-mono text-xs font-bold text-[#E0680E] dark:text-[#F4B044]">
                              {booking.trackingCode}
                            </span>
                          </div>
                          <h4 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
                            {booking.serviceTypeLabel}
                          </h4>
                          <p className="text-[11px] text-slate-500 dark:text-[#88A5B7]">
                            {booking.equipmentType} • تکنسین:{" "}
                            {booking.assignedTechnician || "مهندس کریمی"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setViewMode("calendar");
                            setCurrentYear(parsed.year);
                            setCurrentMonth(parsed.month);
                            setSelectedDateStr(parsed.formatted);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-slate-200/70 dark:bg-[#183142] text-slate-700 dark:text-slate-200 text-[11px] font-bold cursor-pointer hover:text-[#E0680E]"
                        >
                          مشاهده در تقویم
                        </button>
                        <button
                          type="button"
                          onClick={() => onRepeatService(booking)}
                          className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>تکرار سرویس</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
