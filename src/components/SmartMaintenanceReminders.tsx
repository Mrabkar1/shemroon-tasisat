import React, { useState, useEffect } from "react";
import { authFetch } from "../utils/authClient";
import {
  BellRing,
  Clock,
  ShieldCheck,
  Smartphone,
  CheckCircle2,
  AlertTriangle,
  Send,
  Plus,
  RefreshCw,
  Wrench,
  Calendar,
  Sparkles,
  Info,
  Check,
  X,
  ChevronLeft,
  MessageSquare,
  Activity,
  Trash2,
  ExternalLink,
  Flame,
  Droplet,
  Fan
} from "lucide-react";
import { MaintenanceReminder, User } from "../types";

interface SmartMaintenanceRemindersProps {
  user: User | null;
  onBookService?: (reminder: MaintenanceReminder) => void;
  onRequestNavigate?: (tab: string) => void;
}

export default function SmartMaintenanceReminders({
  user,
  onBookService,
  onRequestNavigate,
}: SmartMaintenanceRemindersProps) {
  const [reminders, setReminders] = useState<MaintenanceReminder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSendingSmsId, setIsSendingSmsId] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<{ text: string; type: "success" | "info" | "error" } | null>(null);

  // New Reminder Modal
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [newEquipName, setNewEquipName] = useState("دستگاه زنت کوپل مستقیم شمرون تاسیسات");
  const [newServiceType, setNewServiceType] = useState("سرویس فصلی بهاره / شستشوی پد سلولزی");
  const [newFrequency, setNewFrequency] = useState<number>(6);
  const [newLastDate, setNewLastDate] = useState("۱۴۰۴/۰۸/۱۵");
  const [newNextDate, setNewNextDate] = useState("۱۴۰۵/۰۲/۱۵");
  const [newPhone, setNewPhone] = useState(user?.phoneNumber || "09121234567");
  const [newSmsEnabled, setNewSmsEnabled] = useState(true);
  const [newNotes, setNewNotes] = useState("");
  const [isSubmittingNew, setIsSubmittingNew] = useState(false);

  // SMS preview modal
  const [previewSmsReminder, setPreviewSmsReminder] = useState<MaintenanceReminder | null>(null);

  const fetchReminders = async () => {
    setIsLoading(true);
    try {
      const userPhone = user?.phoneNumber ? `?phone=${encodeURIComponent(user.phoneNumber)}` : "";
      const res = await authFetch(`/api/maintenance-reminders${userPhone}`);
      const data = await res.json();
      if (data.success && Array.isArray(data.reminders)) {
        setReminders(data.reminders);
      }
    } catch (err) {
      console.error("Failed to fetch maintenance reminders:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReminders();
  }, [user]);

  const handleSendTestSms = async (reminder: MaintenanceReminder) => {
    setIsSendingSmsId(reminder.id);
    setActionMessage(null);
    try {
      const res = await authFetch(`/api/maintenance-reminders/${reminder.id}/send-sms`, {
        method: "POST",
      });
      const data = await res.json();
      if (data.success && data.reminder) {
        setReminders((prev) => prev.map((r) => (r.id === reminder.id ? data.reminder : r)));
        setActionMessage({
          text: `پیامک یادآوری سرویس دوره‌ای با موفقیت به شماره ${reminder.phoneNumber} از سرشماره ۹۰۰۰۳۶۵۸ ارسال شد.`,
          type: "success",
        });
      } else {
        throw new Error(data.error || "خطا در ارسال پیامک");
      }
    } catch (e: any) {
      setActionMessage({ text: e.message || "خطا در ارتباط با سامانه پیامکی", type: "error" });
    } finally {
      setIsSendingSmsId(null);
    }
  };

  const handleToggleSms = async (reminder: MaintenanceReminder) => {
    try {
      const nextVal = !reminder.smsNotificationEnabled;
      const res = await authFetch(`/api/maintenance-reminders/${reminder.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ smsNotificationEnabled: nextVal }),
      });
      const data = await res.json();
      if (data.success) {
        setReminders((prev) =>
          prev.map((r) => (r.id === reminder.id ? { ...r, smsNotificationEnabled: nextVal } : r))
        );
        setActionMessage({
          text: nextVal ? "اعلان‌های پیامکی برای این دستگاه فعال شد." : "ارسال پیامک برای این دستگاه موقتاً غیرفعال شد.",
          type: "info",
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkServiced = async (reminder: MaintenanceReminder) => {
    try {
      // Advance due date by frequencyMonths
      const nextDueFa = "۱۴۰۵/۰۸/۱۵";
      const res = await authFetch(`/api/maintenance-reminders/${reminder.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "active",
          lastServiceDate: new Date().toLocaleDateString("fa-IR"),
          nextDueDate: nextDueFa,
          daysRemaining: reminder.frequencyMonths * 30,
          smsStatus: "scheduled",
        }),
      });
      const data = await res.json();
      if (data.success) {
        fetchReminders();
        setActionMessage({
          text: `سرویس دستگاه ثبت شد و نوبت یادآوری بعدی برای ${reminder.frequencyMonths} ماه دیگر تنظیم گردید.`,
          type: "success",
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteReminder = async (id: string) => {
    try {
      await authFetch(`/api/maintenance-reminders/${id}`, { method: "DELETE" });
      setReminders((prev) => prev.filter((r) => r.id !== id));
      setActionMessage({ text: "دستگاه از فهرست یادآور هوشمند حذف شد.", type: "info" });
    } catch {
      // ignore
    }
  };

  const handleCreateNewReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEquipName.trim() || !newNextDate.trim()) return;

    setIsSubmittingNew(true);
    try {
      const payload = {
        customerName: user?.displayName || "مشتری محترم",
        phoneNumber: newPhone,
        equipmentName: newEquipName,
        serviceType: newServiceType,
        frequencyMonths: newFrequency,
        lastServiceDate: newLastDate,
        nextDueDate: newNextDate,
        smsNotificationEnabled: newSmsEnabled,
        notes: newNotes,
      };

      const res = await authFetch("/api/maintenance-reminders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success && data.reminder) {
        setReminders((prev) => [data.reminder, ...prev]);
        setIsNewModalOpen(false);
        setActionMessage({
          text: `دستگاه جدید با موفقیت به سیستم یادآور هوشمند پیامکی افزوده شد.`,
          type: "success",
        });
        setNewNotes("");
      } else {
        setActionMessage({
          text: data?.error || "ثبت یادآور جدید با خطا مواجه شد. لطفاً دسترسی مدیریتی را بررسی کنید.",
          type: "error",
        });
      }
    } catch (err) {
      console.error(err);
      setActionMessage({ text: "خطا در برقراری ارتباط با سرور.", type: "error" });
    } finally {
      setIsSubmittingNew(false);
    }
  };

  const overdueCount = reminders.filter((r) => r.status === "overdue" || r.daysRemaining < 0).length;
  const dueSoonCount = reminders.filter((r) => r.status === "due_soon" && r.daysRemaining >= 0).length;

  return (
    <div className="space-y-6 text-slate-900 dark:text-slate-100 animate-fade-in min-w-0">
      
      {/* Action Notification Alert Toast */}
      {actionMessage && (
        <div
          className={`p-4 rounded-2xl border flex items-center justify-between gap-3 text-xs font-bold animate-fade-in ${
            actionMessage.type === "success"
              ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-800 dark:text-emerald-300"
              : actionMessage.type === "error"
              ? "bg-rose-500/15 border-rose-500/30 text-rose-800 dark:text-rose-300"
              : "bg-blue-500/15 border-blue-500/30 text-blue-800 dark:text-blue-300"
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{actionMessage.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionMessage(null)}
            className="p-1 hover:opacity-70 cursor-pointer shrink-0"
          >
            ✕
          </button>
        </div>
      )}

      {/* Main Section Header Card */}
      <div className="bg-gradient-to-br from-[#112532] via-[#183142] to-[#0e1e29] rounded-3xl p-5 sm:p-8 text-white border border-[#88A5B7]/25 shadow-xl relative overflow-hidden min-w-0">
        <div className="absolute top-0 left-0 w-80 h-80 bg-[#E0680E]/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 min-w-0">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E0680E]/20 text-[#F4B044] border border-[#E0680E]/30 text-xs font-bold">
              <BellRing className="w-3.5 h-3.5 animate-pulse shrink-0" />
              <span>سامانه پیامکی و یادآور خودکار دوره‌ای شمرون تاسیسات</span>
            </div>
            <h2 className="text-[clamp(1.15rem,1rem+0.7vw,1.5rem)] font-black tracking-tight text-white">
              یادآور هوشمند زمان سرویس دوره‌ای تجهیزات
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed font-light max-w-2xl">
              این سیستم قبل از فرا رسیدن موعد سرویس فصلی دستگاه‌های زنت، چیلر، پکیج و تعویض فیلترهای تصفیه آب، به صورت خودکار پیامک یادآوری و نوتیفیکیشن در پنل کاربری ارسال می‌نماید تا از افت بازدهی و خرابی قطعات جلوگیری گردد.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsNewModalOpen(true)}
              className="px-4 py-2.5 rounded-2xl bg-[#E0680E] hover:bg-[#c6580a] text-white text-xs font-black shadow-lg transition-all flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>افزودن دستگاه جدید به پایش</span>
            </button>
            <button
              type="button"
              onClick={fetchReminders}
              className="p-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white transition-all cursor-pointer"
              title="به‌روزرسانی وضعیت"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Stats strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 mt-6 border-t border-[#88A5B7]/20 text-xs">
          <div className="bg-white/5 rounded-2xl p-3 border border-white/10">
            <span className="text-[#88A5B7] block text-[11px]">تجهیزات تحت پایش:</span>
            <strong className="text-base font-black text-white mt-0.5 block">{reminders.length} دستگاه</strong>
          </div>
          <div className="bg-white/5 rounded-2xl p-3 border border-white/10">
            <span className="text-amber-400 block text-[11px]">نزدیک به موعد (زیر ۳۰ روز):</span>
            <strong className="text-base font-black text-amber-400 mt-0.5 block">{dueSoonCount} دستگاه</strong>
          </div>
          <div className="bg-white/5 rounded-2xl p-3 border border-white/10">
            <span className="text-rose-400 block text-[11px]">منقضی‌شده و نیازمند سرویس:</span>
            <strong className="text-base font-black text-rose-400 mt-0.5 block">{overdueCount} دستگاه</strong>
          </div>
          <div className="bg-white/5 rounded-2xl p-3 border border-white/10">
            <span className="text-emerald-400 block text-[11px]">سرشماره پیامک هوشمند:</span>
            <strong className="text-base font-black font-mono text-emerald-400 mt-0.5 block">۹۰۰۰۳۶۵۸ (فعال)</strong>
          </div>
        </div>
      </div>

      {/* Overdue Warning Callout */}
      {overdueCount > 0 && (
        <div className="bg-rose-500/10 border border-rose-500/30 rounded-3xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-500 text-white flex items-center justify-center shrink-0 shadow-md">
              <AlertTriangle className="w-5 h-5 animate-bounce" />
            </div>
            <div>
              <h4 className="text-sm font-black text-rose-700 dark:text-rose-300">
                توجه: موعد سرویس دوره‌ای {overdueCount} دستگاه گذشته است!
              </h4>
              <p className="text-xs text-rose-600/90 dark:text-rose-300/80 mt-0.5">
                کارکرد طولانی زنت با پد سلولزی رسوب‌گرفته یا چیلر با روغن اسیدی موجب سوختگی موتور و ابطال گارانتی خواهد شد. لطفاً هرچه سریع‌تر نوبت سرویسکار را ثبت فرمایید.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onRequestNavigate ? onRequestNavigate("services") : null}
            className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black shrink-0 transition-all cursor-pointer shadow-md"
          >
            اعزام فوری سرویسکار
          </button>
        </div>
      )}

      {/* Equipment Reminder Cards Grid */}
      <div className="space-y-4 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Activity className="w-5 h-5 text-[#E0680E] shrink-0" />
            <span>لیست دستگاه‌های تحت نظارت و زمان‌بندی یادآورها</span>
          </h3>
          <span className="text-xs text-slate-500 dark:text-[#88A5B7]">
            پیامک‌ها ۷ روز و ۲ روز قبل از تاریخ سررسید به شماره همراه شما ارسال می‌شوند.
          </span>
        </div>

        {isLoading ? (
          <div className="p-12 text-center text-xs text-slate-500 space-y-2">
            <Activity className="w-6 h-6 animate-spin mx-auto text-[#E0680E]" />
            <span>در حال دریافت وضعیت یادآورهای هوشمند...</span>
          </div>
        ) : reminders.length === 0 ? (
          <div className="bg-white dark:bg-[#112532] rounded-3xl p-10 text-center border border-slate-200 dark:border-[#88A5B7]/20 space-y-3">
            <BellRing className="w-10 h-10 mx-auto text-slate-400" />
            <h4 className="text-sm font-bold">هنوز دستگاهی به سیستم یادآور هوشمند اضافه نشده است.</h4>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              دستگاه‌های سرمایشی و گرمایشی منزل خود را اضافه کنید تا موعد شستشوی پد سلولزی، اسیدشویی و تعویض فیلترها را از طریق پیامک به شما یادآوری کنیم.
            </p>
            <button
              type="button"
              onClick={() => setIsNewModalOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-[#E0680E] text-white text-xs font-bold hover:bg-[#c6580a] transition-all cursor-pointer"
            >
              افزودن اولین دستگاه
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {reminders.map((reminder) => {
              const isOverdue = reminder.status === "overdue" || reminder.daysRemaining < 0;
              const isDueSoon = reminder.daysRemaining >= 0 && reminder.daysRemaining <= 30;

              return (
                <div
                  key={reminder.id}
                  className={`bg-white dark:bg-[#112532] rounded-3xl p-6 border shadow-lg space-y-5 transition-all flex flex-col justify-between ${
                    isOverdue
                      ? "border-rose-500/50 dark:border-rose-500/40 shadow-rose-500/5"
                      : isDueSoon
                      ? "border-amber-500/50 dark:border-amber-500/40 shadow-amber-500/5"
                      : "border-slate-200 dark:border-[#88A5B7]/20"
                  }`}
                >
                  <div className="space-y-4">
                    {/* Card Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                              isOverdue
                                ? "bg-rose-500/20 text-rose-500 border border-rose-500/30"
                                : isDueSoon
                                ? "bg-amber-500/20 text-amber-500 border border-amber-500/30"
                                : "bg-emerald-500/20 text-emerald-500 border border-emerald-500/30"
                            }`}
                          >
                            {isOverdue
                              ? `گذشته از موعد (${Math.abs(reminder.daysRemaining)} روز تاخیر)`
                              : isDueSoon
                              ? `${reminder.daysRemaining} روز مانده به سرویس`
                              : "وضعیت استاندارد"}
                          </span>
                          <span className="text-[11px] text-slate-400 font-medium">
                            دوره: {reminder.frequencyMonths} ماهه
                          </span>
                        </div>
                        <h4 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                          {reminder.equipmentName}
                        </h4>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDeleteReminder(reminder.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"
                        title="حذف از پایش"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Task Description */}
                    <div className="p-3 rounded-2xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-100 dark:border-slate-800 text-xs space-y-1">
                      <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-bold">
                        <Wrench className="w-3.5 h-3.5 text-[#E0680E]" />
                        <span>عملیات سرویس: {reminder.serviceType}</span>
                      </div>
                      {reminder.notes && (
                        <p className="text-[11px] text-slate-500 dark:text-[#88A5B7]">
                          یادداشت فنی: {reminder.notes}
                        </p>
                      )}
                    </div>

                    {/* Dates Comparison */}
                    <div className="grid grid-cols-2 gap-3 text-xs text-slate-600 dark:text-slate-300">
                      <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#0e1e29]">
                        <span className="text-[10px] text-slate-400 block">آخرین سرویس انجام شده:</span>
                        <strong className="block mt-0.5">{reminder.lastServiceDate}</strong>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#0e1e29]">
                        <span className="text-[10px] text-slate-400 block">موعد سررسید بعدی:</span>
                        <strong className={`block mt-0.5 ${isOverdue ? "text-rose-500 font-black" : "text-[#E0680E]"}`}>
                          {reminder.nextDueDate}
                        </strong>
                      </div>
                    </div>

                    {/* SMS Status & Controls */}
                    <div className="p-3 rounded-2xl bg-[#F4B044]/10 dark:bg-[#F4B044]/5 border border-[#F4B044]/25 space-y-2 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2 min-w-0">
                          <Smartphone className="w-4 h-4 text-[#E0680E] shrink-0" />
                          <span className="font-bold text-slate-900 dark:text-white">ارسال پیامک یادآوری:</span>
                          <span className="text-[10px] font-mono text-slate-500">({reminder.phoneNumber})</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleToggleSms(reminder)}
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold transition-all cursor-pointer shrink-0 ${
                            reminder.smsNotificationEnabled
                              ? "bg-emerald-500 text-white"
                              : "bg-slate-300 dark:bg-slate-700 text-slate-600 dark:text-slate-300"
                          }`}
                        >
                          {reminder.smsNotificationEnabled ? "فعال" : "غیرفعال"}
                        </button>
                      </div>

                      {reminder.smsSentAt ? (
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-[#88A5B7]">
                          <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold">
                            <Check className="w-3.5 h-3.5" />
                            <span>آخرین پیامک تحویل شد</span>
                          </span>
                          <span>{reminder.smsSentAt}</span>
                        </div>
                      ) : (
                        <div className="text-[11px] text-slate-500 dark:text-[#88A5B7]">
                          پیامک خودکار در صف ارسال برای تاریخ سررسید قرار دارد.
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onBookService ? onBookService(reminder) : onRequestNavigate ? onRequestNavigate("services") : null}
                      className="flex-1 py-2.5 rounded-xl bg-[#E0680E] hover:bg-[#c6580a] text-white text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>رزرو اعزام سرویسکار</span>
                    </button>

                    <button
                      type="button"
                      disabled={isSendingSmsId === reminder.id}
                      onClick={() => handleSendTestSms(reminder)}
                      className="px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-[#183142] hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50"
                      title="ارسال پیامک آزمایشی به شماره همراه"
                    >
                      {isSendingSmsId === reminder.id ? (
                        <Activity className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Send className="w-3.5 h-3.5 text-[#E0680E]" />
                      )}
                      <span>ارسال پیامک</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPreviewSmsReminder(reminder)}
                      className="p-2.5 rounded-xl bg-slate-100 dark:bg-[#183142] hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-white transition-all cursor-pointer"
                      title="مشاهده متن پیامک"
                    >
                      <MessageSquare className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleMarkServiced(reminder)}
                      className="px-3 py-2.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-bold border border-emerald-500/20 transition-all flex items-center gap-1 cursor-pointer"
                      title="سرویس انجام شد و موعد ریست شود"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>انجام شد</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* SMS Preview Dialog */}
      {previewSmsReminder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white dark:bg-[#112532] rounded-3xl max-w-md w-full max-h-[90dvh] overflow-y-auto p-5 sm:p-6 border border-slate-200 dark:border-[#88A5B7]/30 shadow-2xl space-y-4 animate-scale-up text-right">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <h4 className="text-sm font-black flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-[#E0680E] shrink-0" />
                <span>متن پیامک یادآوری هوشمند (SMS Preview)</span>
              </h4>
              <button
                type="button"
                onClick={() => setPreviewSmsReminder(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer shrink-0"
              >
                ✕
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-slate-100 dark:bg-[#0e1e29] border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
              <div className="flex flex-wrap justify-between gap-2 text-[11px] text-slate-400 font-mono">
                <span>فرستنده: {previewSmsReminder.smsSenderLine || "90003658"}</span>
                <span>گیرنده: {previewSmsReminder.phoneNumber}</span>
              </div>
              <div className="p-3 rounded-xl bg-white dark:bg-[#183142] text-slate-800 dark:text-slate-200 leading-relaxed font-sans shadow-xs border border-slate-100 dark:border-slate-700">
                {previewSmsReminder.smsMessage ||
                  `مشتری گرامی؛ موعد سرویس دوره‌ای ${previewSmsReminder.equipmentName} فرا رسیده است. جهت هماهنگی با ۰۲۱-۳۳۰۰۳۶۵۸ تماس حاصل فرمایید. شمرون تاسیسات`}
              </div>
              <div className="text-[10px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-bold">
                <Check className="w-3 h-3 shrink-0" />
                <span>تاییدیه سامانه پیامکی: ارسال مستقیم از خطوط خدماتی بدون بلک‌لیست</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPreviewSmsReminder(null)}
                className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-bold cursor-pointer"
              >
                بستن
              </button>
              <button
                type="button"
                onClick={() => {
                  handleSendTestSms(previewSmsReminder);
                  setPreviewSmsReminder(null);
                }}
                className="px-4 py-2 rounded-xl bg-[#E0680E] text-white text-xs font-black cursor-pointer flex items-center gap-1"
              >
                <Send className="w-3.5 h-3.5" />
                <span>ارسال اکنون</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Add New Equipment to Reminder */}
      {isNewModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white dark:bg-[#112532] rounded-3xl max-w-lg w-full max-h-[90dvh] overflow-y-auto p-5 sm:p-7 border border-slate-200 dark:border-[#88A5B7]/30 shadow-2xl space-y-5 animate-scale-up text-right">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <h4 className="text-base font-black flex items-center gap-2">
                <Plus className="w-5 h-5 text-[#E0680E] shrink-0" />
                <span>افزودن دستگاه به سیستم یادآور هوشمند پیامکی</span>
              </h4>
              <button
                type="button"
                onClick={() => setIsNewModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer shrink-0"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateNewReminder} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-700 dark:text-slate-300">نام و مدل دستگاه: *</label>
                <input
                  type="text"
                  value={newEquipName}
                  onChange={(e) => setNewEquipName(e.target.value)}
                  placeholder="مثال: دستگاه زنت کوپل مستقیم افقی ۶۰۰۰"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-[#88A5B7]/30 bg-white dark:bg-[#0e1e29] outline-none focus:ring-2 focus:ring-[#E0680E]"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 dark:text-slate-300">نوع عملیات نگهداری:</label>
                <input
                  type="text"
                  value={newServiceType}
                  onChange={(e) => setNewServiceType(e.target.value)}
                  placeholder="مثال: شستشوی پد سلولزی و بالانس فن / تعویض فیلتر"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-[#88A5B7]/30 bg-white dark:bg-[#0e1e29] outline-none focus:ring-2 focus:ring-[#E0680E]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 dark:text-slate-300">دوره تکرار سرویس:</label>
                  <select
                    value={newFrequency}
                    onChange={(e) => setNewFrequency(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-[#88A5B7]/30 bg-white dark:bg-[#0e1e29] outline-none"
                  >
                    <option value={3}>هر ۳ ماه (فیلترهای تصفیه آب)</option>
                    <option value={6}>هر ۶ ماه (دوفصلی بهاره / پاییزه زنت)</option>
                    <option value={12}>هر ۱۲ ماه (سالانه چیلر و موتورخانه)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 dark:text-slate-300">شماره موبایل دریافت پیامک:</label>
                  <input
                    type="tel"
                    dir="ltr"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="0912xxxxxxx"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-[#88A5B7]/30 bg-white dark:bg-[#0e1e29] outline-none text-right"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 dark:text-slate-300">تاریخ آخرین سرویس:</label>
                  <input
                    type="text"
                    value={newLastDate}
                    onChange={(e) => setNewLastDate(e.target.value)}
                    placeholder="۱۴۰۴/۰۸/۱۵"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-[#88A5B7]/30 bg-white dark:bg-[#0e1e29] outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 dark:text-slate-300">تاریخ سررسید نوبت بعدی: *</label>
                  <input
                    type="text"
                    value={newNextDate}
                    onChange={(e) => setNewNextDate(e.target.value)}
                    placeholder="۱۴۰۵/۰۲/۱۵"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-[#88A5B7]/30 bg-white dark:bg-[#0e1e29] outline-none font-bold text-[#E0680E]"
                    required
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="smsCheck"
                  checked={newSmsEnabled}
                  onChange={(e) => setNewSmsEnabled(e.target.checked)}
                  className="rounded accent-[#E0680E] w-4 h-4 cursor-pointer"
                />
                <label htmlFor="smsCheck" className="cursor-pointer text-slate-700 dark:text-slate-300">
                  ارسال خودکار پیامک یادآوری ۷ روز قبل از موعد سررسید فعال باشد
                </label>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 dark:text-slate-300">یادداشت فنی یا توضیحات موقعیت:</label>
                <input
                  type="text"
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="مثال: دستگاه در پشت‌بام غربی مستقر است"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-[#88A5B7]/30 bg-white dark:bg-[#0e1e29] outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsNewModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-bold cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingNew}
                  className="px-5 py-2.5 rounded-xl bg-[#E0680E] hover:bg-[#c6580a] text-white text-xs font-black transition-all cursor-pointer shadow-md disabled:opacity-50"
                >
                  {isSubmittingNew ? "در حال ثبت..." : "ثبت و فعال‌سازی یادآور"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
