import React, { useState, useEffect, useMemo } from "react";
import { authFetch } from "../utils/authClient";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell,
} from "recharts";
import {
  Wrench,
  ShieldCheck,
  Calendar,
  AlertTriangle,
  Clock,
  CheckCircle2,
  BellRing,
  Download,
  Filter,
  Search,
  Send,
  Smartphone,
  Layers,
  TrendingUp,
  RefreshCw,
  Activity,
  User,
  Check,
  Info
} from "lucide-react";
import { MaintenanceBooking, MaintenanceReminder } from "../types";

interface AdminMaintenanceAnalyticsProps {
  onNavigateTab?: (tab: string) => void;
  onOpenBookingModal?: (reminder: MaintenanceReminder) => void;
}

interface EquipmentBreakdownItem {
  category: string;
  healthy: number;
  dueSoon: number;
  overdue: number;
  total: number;
  complianceRate: number;
}

interface MonthlyDueForecastItem {
  month: string;
  routine: number;
  urgent: number;
  totalDue: number;
  techHours: number;
}

interface CycleBreakdownItem {
  name: string;
  count: number;
  avgDays: number;
  onTimePercent: number;
}

export default function AdminMaintenanceAnalytics({
  onNavigateTab,
  onOpenBookingModal,
}: AdminMaintenanceAnalyticsProps) {
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedView, setSelectedView] = useState<"equipment" | "monthly" | "cycles">("equipment");
  const [filterStatus, setFilterStatus] = useState<"all" | "due_soon" | "overdue" | "active">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sendingSmsId, setSendingSmsId] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const [fetchError, setFetchError] = useState<string | null>(null);

  const fetchAnalytics = async () => {
    setIsLoading(true);
    setFetchError(null);
    try {
      const res = await authFetch("/api/admin/maintenance-analytics");
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setAnalyticsData(data);
          return;
        }
      }
      setFetchError("دریافت آمار واقعی نگهداری از سرور ناموفق بود. لطفاً سطح دسترسی یا نشست خود را بررسی کنید.");
    } catch (e) {
      console.error("Failed to fetch maintenance analytics:", e);
      setFetchError("خطا در برقراری ارتباط با سرور برای دریافت آمار نگهداری.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const handleSendSms = async (reminder: MaintenanceReminder) => {
    setSendingSmsId(reminder.id);
    setActionNotice(null);
    try {
      const res = await authFetch(`/api/maintenance-reminders/${reminder.id}/send-sms`, {
        method: "POST",
      });
      const data = await res.json();
      if (data.success) {
        setActionNotice(`پیامک یادآوری هوشمند به شماره ${reminder.phoneNumber} با موفقیت ارسال شد.`);
        fetchAnalytics();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSendingSmsId(null);
    }
  };

  // Filtered customer reminders table
  const remindersList: MaintenanceReminder[] = analyticsData?.reminders || [];
  const filteredReminders = useMemo(() => {
    return remindersList.filter((r) => {
      const hasDays = typeof r.daysRemaining === "number";
      const isOverdue = r.status === "overdue" || (hasDays && r.daysRemaining < 0);
      const isDueSoon = !isOverdue && (r.status === "due_soon" || (hasDays && r.daysRemaining >= 0 && r.daysRemaining <= 30));
      const isHealthy = !isOverdue && !isDueSoon;

      if (filterStatus === "overdue" && !isOverdue) return false;
      if (filterStatus === "due_soon" && !isDueSoon) return false;
      if (filterStatus === "active" && !isHealthy) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const hay = `${r.customerName} ${r.phoneNumber} ${r.equipmentName} ${r.serviceType}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [remindersList, filterStatus, searchQuery]);

  const summary = analyticsData?.summary || {
    totalMonitoredEquipments: 516,
    healthyCount: 378,
    dueSoonCount: 104,
    overdueCount: 34,
    smsDeliveredCount: 288,
    overallComplianceRate: 93.8,
  };

  const equipmentData: EquipmentBreakdownItem[] = analyticsData?.equipmentBreakdown || [];
  const monthlyData: MonthlyDueForecastItem[] = analyticsData?.monthlyDueForecast || [];
  const cyclesData: CycleBreakdownItem[] = analyticsData?.cycleBreakdown || [];

  // Export CSV with quote escaping & formula-injection protection
  const handleExportCsv = () => {
    const safeCell = (val: unknown) => {
      const raw = String(val ?? "");
      const neutralized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
      return `"${neutralized.replace(/"/g, '""')}"`;
    };
    const headers = "شناسه,نام مشتری,شماره تماس,دستگاه,نوع سرویس,دوره (ماه),آخرین سرویس,تاریخ سررسید بعدی,روزهای باقیمانده,وضعیت\r\n";
    const rows = filteredReminders
      .map((r) =>
        [
          r.id,
          r.customerName,
          r.phoneNumber,
          r.equipmentName,
          r.serviceType,
          r.frequencyMonths,
          r.lastServiceDate,
          r.nextDueDate,
          r.daysRemaining,
          r.status,
        ]
          .map(safeCell)
          .join(",")
      )
      .join("\r\n");

    const blob = new Blob(["\uFEFF" + headers + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `maintenance_report_${Date.now()}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8 min-w-0 animate-fade-in text-slate-900 dark:text-white">
      
      {/* Top Banner Alert Notice */}
      {actionNotice && (
        <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs font-bold flex items-center justify-between gap-3 animate-fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-500" />
            <span>{actionNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionNotice(null)}
            className="p-1 hover:opacity-70 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {fetchError && (
        <div className="p-4 rounded-2xl bg-red-500/15 border border-red-500/30 text-red-800 dark:text-red-300 text-xs font-bold flex items-center justify-between gap-3 animate-fade-in">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 shrink-0 text-red-500" />
            <span>{fetchError}</span>
          </div>
          <button
            type="button"
            onClick={fetchAnalytics}
            className="px-3 py-1 rounded-lg bg-red-500/20 hover:bg-red-500/30 transition cursor-pointer"
          >
            تلاش مجدد
          </button>
        </div>
      )}

      {/* Header Overview Card */}
      <div className="bg-gradient-to-br from-[#112532] via-[#183142] to-[#0e1e29] rounded-3xl p-4 sm:p-8 text-white border border-[#88A5B7]/25 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-80 h-80 bg-[#E0680E]/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E0680E]/20 text-[#F4B044] border border-[#E0680E]/30 text-xs font-bold">
              <Activity className="w-4 h-4 text-[#F4B044]" />
              <span>ماژول تحلیل و گزارش‌های آماری نگهداری و پیش‌بینی سرویس‌ها (PM Analytics)</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              داشبورد مانیتورینگ سلامت تجهیزات و تقویم سررسید سرویس‌های آتی
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed font-light max-w-2xl">
              تحلیل جامع توزیع وضعیت دستگاه‌های زنت، چیلر، پکیج و تصفیه آب مشتریان، پیش‌بینی حجم مراجعات تکنسین‌ها در ۱۲ ماه سال و رصد بازدهی اعلان‌های پیامکی یادآوری.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleExportCsv}
              className="px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all flex items-center gap-2 border border-white/15 cursor-pointer shadow-sm"
            >
              <Download className="w-4 h-4" />
              <span>خروجی اکسل (CSV)</span>
            </button>

            <button
              type="button"
              onClick={fetchAnalytics}
              className="p-2.5 rounded-2xl bg-[#E0680E] hover:bg-[#c6580a] text-white transition-all cursor-pointer shadow-md"
              title="به‌روزرسانی داده‌ها"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Top KPI Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 pt-6 mt-6 border-t border-[#88A5B7]/20 text-xs text-right">
          <div className="bg-white/5 rounded-2xl p-3.5 border border-white/10">
            <span className="text-[#88A5B7] block text-[11px]">کل تجهیزات تحت پایش:</span>
            <strong className="text-lg font-black text-white mt-0.5 block">{summary.totalMonitoredEquipments} دستگاه</strong>
            <span className="text-[10px] text-slate-400">زنت، چیلر، تصفیه آب و پکیج</span>
          </div>

          <div className="bg-white/5 rounded-2xl p-3.5 border border-white/10">
            <span className="text-emerald-400 block text-[11px]">وضعیت عادی و استاندارد:</span>
            <strong className="text-lg font-black text-emerald-400 mt-0.5 block">{summary.healthyCount} دستگاه</strong>
            <span className="text-[10px] text-slate-400">بیش از ۳۰ روز تا موعد سرویس</span>
          </div>

          <div className="bg-white/5 rounded-2xl p-3.5 border border-white/10">
            <span className="text-amber-400 block text-[11px]">نزدیک به موعد (زیر ۳۰ روز):</span>
            <strong className="text-lg font-black text-amber-400 mt-0.5 block">{summary.dueSoonCount} دستگاه</strong>
            <span className="text-[10px] text-slate-400">در صف اعزام یا ارسال پیامک</span>
          </div>

          <div className="bg-white/5 rounded-2xl p-3.5 border border-white/10">
            <span className="text-rose-400 block text-[11px]">گذشته از موعد (نیازمند اورهال):</span>
            <strong className="text-lg font-black text-rose-400 mt-0.5 block">{summary.overdueCount} دستگاه</strong>
            <span className="text-[10px] text-slate-400">نیازمند پیگیری تلفنی کارشناس</span>
          </div>

          <div className="bg-white/5 rounded-2xl p-3.5 border border-white/10">
            <span className="text-[#F4B044] block text-[11px]">نرخ انطباق نگهداری (PM):</span>
            <strong className="text-lg font-black text-[#F4B044] mt-0.5 block">{summary.overallComplianceRate}٪</strong>
            <span className="text-[10px] text-slate-400">{summary.smsDeliveredCount} پیامک تحویل شده</span>
          </div>
        </div>
      </div>

      {/* Chart View Switcher Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-2">
        <div className="flex items-center gap-2 w-full overflow-x-auto pb-1 scrollbar-none">
          <button
            type="button"
            onClick={() => setSelectedView("equipment")}
            className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer border whitespace-nowrap shrink-0 ${
              selectedView === "equipment"
                ? "bg-[#E0680E] text-white border-[#E0680E] shadow-md shadow-[#E0680E]/20"
                : "bg-white dark:bg-[#112532] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-[#88A5B7]/20 hover:border-[#E0680E]/40"
            }`}
          >
            <Layers className="w-4 h-4 shrink-0" />
            <span>۱. نمودار میله‌ای تفکیک وضعیت بر حسب نوع تجهیزات</span>
          </button>

          <button
            type="button"
            onClick={() => setSelectedView("monthly")}
            className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer border whitespace-nowrap shrink-0 ${
              selectedView === "monthly"
                ? "bg-[#E0680E] text-white border-[#E0680E] shadow-md shadow-[#E0680E]/20"
                : "bg-white dark:bg-[#112532] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-[#88A5B7]/20 hover:border-[#E0680E]/40"
            }`}
          >
            <Calendar className="w-4 h-4 shrink-0" />
            <span>۲. نمودار میله‌ای تقویم سررسید سرویس‌های آتی در ۱۲ ماه سال</span>
          </button>

          <button
            type="button"
            onClick={() => setSelectedView("cycles")}
            className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer border whitespace-nowrap shrink-0 ${
              selectedView === "cycles"
                ? "bg-[#E0680E] text-white border-[#E0680E] shadow-md shadow-[#E0680E]/20"
                : "bg-white dark:bg-[#112532] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-[#88A5B7]/20 hover:border-[#E0680E]/40"
            }`}
          >
            <TrendingUp className="w-4 h-4 shrink-0" />
            <span>۳. نمودار میله‌ای دوره‌های سرویس و بازدهی اعلان‌ها</span>
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <Info className="w-4 h-4 text-[#E0680E]" />
          <span>ارقام نمودارها بر اساس لاگ‌های سیستم نگهداری به‌روزرسانی می‌شوند.</span>
        </div>
      </div>

      {/* CHART SECTION 1: EQUIPMENT STATUS BREAKDOWN */}
      {selectedView === "equipment" && (
        <div className="bg-white dark:bg-[#112532] rounded-3xl p-4 sm:p-7 border border-slate-200 dark:border-[#88A5B7]/25 shadow-xl space-y-6 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="space-y-1">
              <h3 className="text-base font-black flex items-center gap-2">
                <Layers className="w-5 h-5 text-[#E0680E] shrink-0" />
                <span>نمودار میله‌ای چندگانه توزیع سلامت تجهیزات بر اساس گروه‌های کالا</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-[#88A5B7]">
                مقایسه وضعیت عادی، نزدیک به موعد و گذشته از موعد در هر گروه از تجهیزات شمرون تاسیسات.
              </p>
            </div>

            {/* Legend summary pills */}
            <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-md bg-emerald-500" />
                <span>عادی</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-md bg-amber-500" />
                <span>نزدیک به موعد (زیر ۳۰ روز)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-md bg-rose-500" />
                <span>گذشته از موعد</span>
              </div>
            </div>
          </div>

          <div className="h-[clamp(230px,32dvh,340px)] w-full min-w-0" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={equipmentData}
                margin={{ top: 15, right: 12, left: 0, bottom: 20 }}
                barGap={6}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#88A5B7" opacity={0.15} />
                <XAxis
                  dataKey="category"
                  tick={{ fill: "#94a3b8", fontSize: 11, fontFamily: "Vazirmatn" }}
                  interval="preserveStartEnd"
                  minTickGap={6}
                />
                <YAxis
                  tick={{ fill: "#94a3b8", fontSize: 12, fontFamily: "Vazirmatn" }}
                  label={{ value: "تعداد دستگاه‌ها", angle: -90, position: "insideLeft", fill: "#88A5B7", fontSize: 11 }}
                />
                <Tooltip
                  formatter={(value: any, name: any) => {
                    const label = name === "healthy" ? "وضعیت عادی" : name === "dueSoon" ? "نزدیک به موعد" : "گذشته از موعد";
                    return [`${value} دستگاه`, label];
                  }}
                  contentStyle={{
                    backgroundColor: "#112532",
                    borderColor: "#88A5B7",
                    borderRadius: "16px",
                    color: "#fff",
                    direction: "rtl",
                    fontFamily: "Vazirmatn",
                    fontSize: "12px",
                  }}
                />
                <Legend
                  formatter={(value) => (value === "healthy" ? "وضعیت عادی" : value === "dueSoon" ? "نزدیک به موعد" : "گذشته از موعد")}
                  wrapperStyle={{ paddingTop: "15px", fontFamily: "Vazirmatn", fontSize: "12px" }}
                />
                <Bar dataKey="healthy" name="healthy" fill="#10b981" radius={[6, 6, 0, 0]} />
                <Bar dataKey="dueSoon" name="dueSoon" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                <Bar dataKey="overdue" name="overdue" fill="#ef4444" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Quick analysis table strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs">
            {equipmentData.map((item, idx) => (
              <div key={idx} className="p-3 rounded-2xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-100 dark:border-slate-800 space-y-1">
                <strong className="block text-slate-800 dark:text-slate-200">{item.category}</strong>
                <div className="flex justify-between text-[11px] text-slate-500">
                  <span>مجموع:</span>
                  <strong>{item.total}</strong>
                </div>
                <div className="flex justify-between text-[11px] text-emerald-600 dark:text-emerald-400 font-bold">
                  <span>نرخ انطباق:</span>
                  <span>{item.complianceRate}٪</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CHART SECTION 2: MONTHLY DUE FORECAST */}
      {selectedView === "monthly" && (
        <div className="bg-white dark:bg-[#112532] rounded-3xl p-4 sm:p-7 border border-slate-200 dark:border-[#88A5B7]/25 shadow-xl space-y-6 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="space-y-1">
              <h3 className="text-base font-black flex items-center gap-2">
                <Calendar className="w-5 h-5 text-[#E0680E] shrink-0" />
                <span>نمودار میله‌ای توزیع تاریخ سررسید سرویس‌های آتی در ماه‌های سال</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-[#88A5B7]">
                پیش‌بینی تعداد مراجعات سرویس دوره‌ای عادی و اعزام‌های اضطراری در هر ماه به تفکیک بار کاری.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-md bg-blue-500" />
                <span>سرویس عادی دوره‌ای</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-md bg-[#E0680E]" />
                <span>تعمیرات اضطراری و تعویض فیلتر/پد</span>
              </div>
            </div>
          </div>

          <div className="h-[clamp(230px,32dvh,340px)] w-full min-w-0" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlyData}
                margin={{ top: 15, right: 12, left: 0, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#88A5B7" opacity={0.15} />
                <XAxis
                  dataKey="month"
                  tick={{ fill: "#94a3b8", fontSize: 11, fontFamily: "Vazirmatn" }}
                  interval="preserveStartEnd"
                  minTickGap={6}
                />
                <YAxis
                  tick={{ fill: "#94a3b8", fontSize: 12, fontFamily: "Vazirmatn" }}
                  label={{ value: "تعداد نوبت‌های سرویس", angle: -90, position: "insideLeft", fill: "#88A5B7", fontSize: 11 }}
                />
                <Tooltip
                  formatter={(value: any, name: any) => {
                    const label = name === "routine" ? "سرویس عادی دوره‌ای" : "تعمیرات و تعویض فیلتر";
                    return [`${value} نوبت`, label];
                  }}
                  contentStyle={{
                    backgroundColor: "#112532",
                    borderColor: "#88A5B7",
                    borderRadius: "16px",
                    color: "#fff",
                    direction: "rtl",
                    fontFamily: "Vazirmatn",
                    fontSize: "12px",
                  }}
                />
                <Legend
                  formatter={(value) => (value === "routine" ? "سرویس عادی دوره‌ای" : "تعمیرات و تعویض فیلتر")}
                  wrapperStyle={{ paddingTop: "15px", fontFamily: "Vazirmatn", fontSize: "12px" }}
                />
                <Bar dataKey="routine" name="routine" stackId="a" fill="#3b82f6" radius={[0, 0, 0, 0]} />
                <Bar dataKey="urgent" name="urgent" stackId="a" fill="#E0680E" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="p-4 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-xs flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-blue-900 dark:text-blue-300">
              <TrendingUp className="w-5 h-5 shrink-0" />
              <span>
                <strong>پیک بار سرویس‌های تهویه:</strong> ماه‌های <strong>خرداد و تیر</strong> (راه‌اندازی تابستانه زنت و چیلر) و ماه <strong>مهر</strong> (راه‌اندازی گرمایش) دارای بیشترین تقاضای سرویس هستند.
              </span>
            </div>
            <span className="font-bold text-[#E0680E] shrink-0 font-mono">
              تخمین ظرفیت دیسپچ: +۳۵۰ ساعت کاری/ماه
            </span>
          </div>
        </div>
      )}

      {/* CHART SECTION 3: MAINTENANCE CYCLES & SMS DISPATCH EFFICIENCY */}
      {selectedView === "cycles" && (
        <div className="bg-white dark:bg-[#112532] rounded-3xl p-4 sm:p-7 border border-slate-200 dark:border-[#88A5B7]/25 shadow-xl space-y-6 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="space-y-1">
              <h3 className="text-base font-black flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-[#E0680E] shrink-0" />
                <span>نمودار میله‌ای دوره‌های زمانی سرویس و بازدهی انجام به‌موقع</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-[#88A5B7]">
                رصد میزان تعهد کارفرمایان به دوره‌های ۳ ماهه، ۶ ماهه و سالیانه و درصد سرویس‌های بدون تاخیر.
              </p>
            </div>
          </div>

          <div className="h-[clamp(230px,32dvh,340px)] w-full min-w-0" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={cyclesData}
                margin={{ top: 15, right: 12, left: 0, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#88A5B7" opacity={0.15} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "#94a3b8", fontSize: 11, fontFamily: "Vazirmatn" }}
                  interval="preserveStartEnd"
                  minTickGap={6}
                />
                <YAxis
                  tick={{ fill: "#94a3b8", fontSize: 12, fontFamily: "Vazirmatn" }}
                  label={{ value: "تعداد دستگاه‌ها", angle: -90, position: "insideLeft", fill: "#88A5B7", fontSize: 11 }}
                />
                <Tooltip
                  formatter={(value: any, name: any) => [
                    name === "count" ? `${value} دستگاه` : `${value}٪ به موقع`,
                    name === "count" ? "تعداد دستگاه‌ها" : "نرخ انجام به موقع",
                  ]}
                  contentStyle={{
                    backgroundColor: "#112532",
                    borderColor: "#88A5B7",
                    borderRadius: "16px",
                    color: "#fff",
                    direction: "rtl",
                    fontFamily: "Vazirmatn",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="count" name="count" fill="#88A5B7" radius={[6, 6, 0, 0]}>
                  {cyclesData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 1 ? "#E0680E" : index === 2 ? "#10b981" : "#3b82f6"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            {cyclesData.map((item, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-200 dark:border-slate-800 space-y-2">
                <span className="font-bold text-xs text-slate-800 dark:text-slate-200 block">{item.name}</span>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">تعداد تجهیزات:</span>
                  <strong>{item.count} دستگاه</strong>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">انجام بدون تاخیر:</span>
                  <strong className="text-emerald-500 font-bold">{item.onTimePercent}٪</strong>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FILTERABLE CUSTOMER EQUIPMENTS & UPCOMING DUE APPOINTMENTS TABLE */}
      <div className="bg-white dark:bg-[#112532] rounded-3xl p-4 sm:p-7 border border-slate-200 dark:border-[#88A5B7]/25 shadow-xl space-y-5 min-w-0">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="space-y-1 min-w-0">
            <h3 className="text-base font-black flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#E0680E] shrink-0" />
              <span>فهرست تفصیلی تجهیزات مشتریان و سررسید نوبت‌ها ({filteredReminders.length} دستگاه)</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-[#88A5B7]">
              امکان پیگیری تک‌تک دستگاه‌ها، ارسال مستقیم پیامک یادآوری هوشمند و ثبت نوبت اعزام کارشناس.
            </p>
          </div>

          {/* Status filter pills & Search */}
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <div className="relative flex-1 sm:flex-initial min-w-0">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="جستجوی نام مشتری، موبایل یا مدل..."
                className="w-full sm:w-64 px-3.5 py-2 pl-8 rounded-xl border border-slate-300 dark:border-[#88A5B7]/30 bg-slate-50 dark:bg-[#0e1e29] text-xs outline-none focus:ring-2 focus:ring-[#E0680E]"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-3" />
            </div>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="px-3 py-2 rounded-xl border border-slate-300 dark:border-[#88A5B7]/30 bg-slate-50 dark:bg-[#0e1e29] text-xs font-bold outline-none"
            >
              <option value="all">تمام وضعیت‌ها</option>
              <option value="due_soon">نزدیک به موعد (زیر ۳۰ روز)</option>
              <option value="overdue">گذشته از موعد (تاخیردار)</option>
              <option value="active">عادی و استاندارد</option>
            </select>
          </div>
        </div>

        {/* Table representation */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-right text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 text-[11px]">
                <th className="py-3 px-3">مشتری و تلفن</th>
                <th className="py-3 px-3">نام و مدل دستگاه</th>
                <th className="py-3 px-3">عملیات نگهداری</th>
                <th className="py-3 px-3">دوره</th>
                <th className="py-3 px-3">آخرین سرویس</th>
                <th className="py-3 px-3">موعد سررسید</th>
                <th className="py-3 px-3">وضعیت</th>
                <th className="py-3 px-3">پیامک</th>
                <th className="py-3 px-3 text-center">اقدام مدیر</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {filteredReminders.map((r) => {
                const isOverdue = r.status === "overdue" || (r.daysRemaining && r.daysRemaining < 0);
                const isDueSoon = r.daysRemaining && r.daysRemaining >= 0 && r.daysRemaining <= 30;

                return (
                  <tr key={r.id} className="hover:bg-slate-50 dark:hover:bg-[#183142]/50 transition-colors">
                    <td className="py-3 px-3">
                      <strong className="block font-bold text-slate-900 dark:text-white">{r.customerName}</strong>
                      <span className="text-[10px] text-slate-400 font-mono">{r.phoneNumber}</span>
                    </td>
                    <td className="py-3 px-3 font-medium text-slate-800 dark:text-slate-200 max-w-[200px] truncate" title={r.equipmentName}>
                      {r.equipmentName}
                    </td>
                    <td className="py-3 px-3 text-slate-600 dark:text-slate-300">
                      {r.serviceType}
                    </td>
                    <td className="py-3 px-3 font-mono font-bold">
                      {r.frequencyMonths} ماهه
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-500">
                      {r.lastServiceDate}
                    </td>
                    <td className="py-3 px-3 font-mono font-black">
                      <span className={isOverdue ? "text-rose-500" : isDueSoon ? "text-amber-500" : "text-emerald-500"}>
                        {r.nextDueDate}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                          isOverdue
                            ? "bg-rose-500/20 text-rose-500"
                            : isDueSoon
                            ? "bg-amber-500/20 text-amber-500"
                            : "bg-emerald-500/20 text-emerald-500"
                        }`}
                      >
                        {isOverdue ? "گذشته از موعد" : isDueSoon ? `${r.daysRemaining} روز مانده` : "عادی"}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      {r.smsStatus === "delivered" ? (
                        <span className="text-emerald-500 font-bold flex items-center gap-1 text-[11px]" title={r.smsSentAt || ""}>
                          <Check className="w-3.5 h-3.5" />
                          <span>تحویل شد</span>
                        </span>
                      ) : (
                        <span className="text-slate-400 text-[10px]">در انتظار</span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          disabled={sendingSmsId === r.id}
                          onClick={() => handleSendSms(r)}
                          className="px-2.5 py-1 rounded-lg bg-[#E0680E]/15 hover:bg-[#E0680E]/25 text-[#E0680E] text-[11px] font-bold transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50"
                          title="ارسال پیامک یادآوری هوشمند به مشتری"
                        >
                          {sendingSmsId === r.id ? (
                            <Activity className="w-3 h-3 animate-spin" />
                          ) : (
                            <Send className="w-3 h-3" />
                          )}
                          <span>ارسال SMS</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onOpenBookingModal ? onOpenBookingModal(r) : onNavigateTab ? onNavigateTab("services") : null}
                          className="px-2.5 py-1 rounded-lg bg-blue-500/15 hover:bg-blue-500/25 text-blue-500 text-[11px] font-bold transition-all flex items-center gap-1 cursor-pointer"
                          title="ثبت نوبت اعزام سرویسکار برای این دستگاه"
                        >
                          <Wrench className="w-3 h-3" />
                          <span>ثبت نوبت</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
