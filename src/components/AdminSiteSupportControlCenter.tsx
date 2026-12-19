import React, { useState, useEffect } from "react";
import { authFetch } from "../utils/authClient";
import {
  ShieldCheck,
  Megaphone,
  Wrench,
  Power,
  Phone,
  MessageSquare,
  Send,
  Plus,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Download,
  Percent,
  ShoppingBag,
  Users,
  Server,
  Lock,
  Unlock,
  ExternalLink,
  Activity,
  FileText,
  Clock,
  Sparkles,
  Check,
  X,
  Sliders,
  Headphones,
  Database,
  Globe,
} from "lucide-react";
import { Product, Order, ServiceRequest } from "../types";

interface AdminSiteSupportControlCenterProps {
  products: Product[];
  onProductsUpdated: (updatedProducts?: Product[]) => void;
  onOrderCreated: (newOrder: Order) => void;
  onServiceCreated: (newBooking: ServiceRequest) => void;
  onNavigateAdminTab: (tab: any) => void;
  onNavigateSiteTab?: (siteTab: string) => void;
}

export default function AdminSiteSupportControlCenter({
  products,
  onProductsUpdated,
  onOrderCreated,
  onServiceCreated,
  onNavigateAdminTab,
  onNavigateSiteTab,
}: AdminSiteSupportControlCenterProps) {
  const [activeSection, setActiveSection] = useState<
    "site_control" | "tickets" | "bulk_tools" | "security_backup"
  >("site_control");

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4500);
  };

  // 1. Site Settings State
  const [siteSettings, setSiteSettings] = useState<any>({
    maintenanceMode: false,
    maintenanceMessage:
      "سامانه شمرون تاسیسات در حال بروزرسانی فنی زیرساخت است. لطفاً دقایقی دیگر مراجعه فرمایید.",
    announcementBanner: {
      enabled: true,
      badge: "اطلاعیه پشتیبانی",
      text: "فروش مستقیم دستگاه‌های زنت کوپل مستقیم شمرون تاسیسات و تصفیه آب ۶ مرحله‌ای تایوانی با ۲۴ ماه گارانتی طلایی و نصب رایگان",
      type: "promo",
      actionLabel: "مشاهده کاتالوگ",
      targetTab: "store",
    },
    modules: {
      storeEnabled: true,
      serviceBookingEnabled: true,
      calculatorEnabled: true,
      supportChatEnabled: true,
      orderTrackingEnabled: true,
    },
    supportContact: {
      primaryPhone: "۰۲۱-۲۸۴۲۴۱۳۵",
      emergencyPhone: "۰۹۱۲-۱۱۱-۲۲۳۳",
      factoryPhone: "۰۲۱-۲۸۴۲۴۱۳۵",
      whatsappNumber: "09121112233",
      workingHours:
        "شنبه تا چهارشنبه ۸:۰۰ الی ۲۰:۰۰ | پنجشنبه و جمعه‌ها کشیک پشتیبانی ۲۴ ساعته",
      warrantyLabel: "۲۴ ماه گارانتی طلایی تعویض قطعات و ۱۰ سال خدمات پس از فروش",
      address:
        "تهران، شمیرانات، بلوار ارتش، مرکز مهندسی شمرون تاسیسات | کارخانه: شهرک صنعتی شمس‌آباد",
    },
  });
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  // 2. Support Tickets State
  const [tickets, setTickets] = useState<any[]>([]);
  const [ticketFilter, setTicketFilter] = useState<string>("all");
  const [replyingTicketId, setReplyingTicketId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState<string>("");
  const [deletingTicketId, setDeletingTicketId] = useState<string | null>(null);
  const [isNewTicketModalOpen, setIsNewTicketModalOpen] = useState(false);
  const [newTicketForm, setNewTicketForm] = useState({
    customerName: "",
    phone: "",
    subject: "",
    category: "technical",
    priority: "high",
    message: "",
  });

  // 3. Bulk Pricing & Phone Desk State
  const [bulkPercent, setBulkPercent] = useState<string>("5");
  const [bulkCategory, setBulkCategory] = useState<string>("all");
  const [isApplyingBulkPrice, setIsApplyingBulkPrice] = useState(false);

  const [quickOrderForm, setQuickOrderForm] = useState({
    buyerName: "",
    phone: "",
    nationalId: "",
    productId: "",
    quantity: "1",
  });

  const [quickServiceForm, setQuickServiceForm] = useState({
    fullName: "",
    phoneNumber: "",
    city: "تهران - شمیرانات",
    serviceTypeLabel: "نصب و راه‌اندازی تخصصی دستگاه زنت / چیلر",
    assignedTechnician: "مهندس کاظمی (تیم ویژه پشتیبانی)",
  });

  // 4. Audit Logs & Maintenance State
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [isPurgingCache, setIsPurgingCache] = useState(false);
  const [isResettingLimits, setIsResettingLimits] = useState(false);

  const fetchSupportCenterData = async () => {
    try {
      const [settingsRes, ticketsRes, logsRes] = await Promise.all([
        fetch("/api/site-settings"),
        authFetch("/api/admin/support-tickets"),
        authFetch("/api/admin/system/audit-logs"),
      ]);
      if (settingsRes.ok) {
        const d = await settingsRes.json();
        if (d.settings) setSiteSettings(d.settings);
      }
      if (ticketsRes.ok) {
        const d = await ticketsRes.json();
        setTickets(d.tickets || []);
      }
      if (logsRes.ok) {
        const d = await logsRes.json();
        setAuditLogs(d.logs || []);
      }
    } catch (err) {
      console.error("Failed to fetch support center data:", err);
    }
  };

  useEffect(() => {
    fetchSupportCenterData();
  }, []);

  useEffect(() => {
    if (products.length > 0 && !quickOrderForm.productId) {
      setQuickOrderForm((prev) => ({ ...prev, productId: products[0].id }));
    }
  }, [products]);

  const handleSaveSiteSettings = async (customSettings?: any, previousSettings?: any) => {
    const payload = customSettings || siteSettings;
    setIsSavingSettings(true);
    try {
      const res = await authFetch("/api/admin/site-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = await res.json();
        setSiteSettings(data.settings);
        window.dispatchEvent(
          new CustomEvent("behafarin-site-settings-updated", {
            detail: data.settings,
          })
        );
        showToast("تنظیمات سراسری سایت و وضعیت ماژول‌ها با موفقیت ذخیره و در کل سایت اعمال شد.");
        fetchSupportCenterData();
      } else {
        if (previousSettings) setSiteSettings(previousSettings);
        const errData = await res.json().catch(() => ({}));
        showToast(errData?.error || "خطا در ذخیره تنظیمات سایت.");
      }
    } catch (err) {
      if (previousSettings) setSiteSettings(previousSettings);
      console.error(err);
      showToast("خطا در ارتباط با سرور برای ذخیره تنظیمات.");
    } finally {
      setIsSavingSettings(false);
    }
  };

  const handleToggleModule = (moduleKey: string) => {
    const prevSettings = siteSettings;
    const nextSettings = {
      ...siteSettings,
      modules: {
        ...siteSettings.modules,
        [moduleKey]: !siteSettings.modules?.[moduleKey],
      },
    };
    setSiteSettings(nextSettings);
    handleSaveSiteSettings(nextSettings, prevSettings);
  };

  const handleToggleMaintenanceMode = () => {
    const prevSettings = siteSettings;
    const nextSettings = {
      ...siteSettings,
      maintenanceMode: !siteSettings.maintenanceMode,
    };
    setSiteSettings(nextSettings);
    handleSaveSiteSettings(nextSettings, prevSettings);
  };

  const handleToggleBanner = () => {
    const prevSettings = siteSettings;
    const nextSettings = {
      ...siteSettings,
      announcementBanner: {
        ...siteSettings.announcementBanner,
        enabled: !siteSettings.announcementBanner?.enabled,
      },
    };
    setSiteSettings(nextSettings);
    handleSaveSiteSettings(nextSettings, prevSettings);
  };

  // Ticket Handlers
  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTicketForm.customerName || !newTicketForm.subject) return;
    try {
      const res = await authFetch("/api/admin/support-tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newTicketForm),
      });
      if (res.ok) {
        const data = await res.json();
        setTickets((prev) => [data.ticket, ...prev]);
        setIsNewTicketModalOpen(false);
        setNewTicketForm({
          customerName: "",
          phone: "",
          subject: "",
          category: "technical",
          priority: "high",
          message: "",
        });
        showToast(`تیکت پشتیبانی جدید (${data.ticket.ticketCode}) ثبت گردید.`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleReplyTicket = async (ticketId: string) => {
    if (!replyText.trim()) return;
    try {
      const res = await authFetch(`/api/admin/support-tickets/${ticketId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          adminReply: replyText.trim(),
          status: "answered",
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setTickets((prev) =>
          prev.map((t) => (t.id === ticketId ? data.ticket : t))
        );
        setReplyingTicketId(null);
        setReplyText("");
        showToast(`پاسخ رسمی پشتیبان برای تیکت ${data.ticket.ticketCode} ثبت شد.`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateTicketStatus = async (ticketId: string, status: string) => {
    try {
      const res = await authFetch(`/api/admin/support-tickets/${ticketId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        const data = await res.json();
        setTickets((prev) =>
          prev.map((t) => (t.id === ticketId ? data.ticket : t))
        );
        showToast(`وضعیت تیکت ${data.ticket.ticketCode} به‌روزرسانی شد.`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteTicket = async (ticketId: string) => {
    try {
      const res = await authFetch(`/api/admin/support-tickets/${ticketId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setTickets((prev) => prev.filter((t) => t.id !== ticketId));
        setDeletingTicketId(null);
        showToast("تیکت پشتیبانی حذف گردید.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleConvertTicketToService = async (ticket: any) => {
    try {
      const res = await authFetch("/api/admin/service-bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: ticket.customerName,
          phoneNumber: ticket.phone,
          city: "تهران",
          serviceTypeLabel: `اعزام تکنسین (پیرو تیکت ${ticket.ticketCode}: ${ticket.subject})`,
          assignedTechnician: "تیم واکنش سریع پشتیبانی",
        }),
      });
      if (res.ok) {
        const data = await res.json();
        onServiceCreated(data.booking);
        await handleUpdateTicketStatus(ticket.id, "resolved");
        showToast(
          `تیکت ${ticket.ticketCode} با موفقیت به نوبت اعزام تکنسین (${data.booking.trackingCode}) تبدیل شد.`
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Bulk Price Update Handler
  const handleApplyBulkPrice = async (customPct?: number) => {
    const pct = customPct !== undefined ? customPct : Number(bulkPercent);
    if (!pct || isNaN(pct)) return;
    setIsApplyingBulkPrice(true);
    try {
      const res = await authFetch("/api/admin/products/bulk-price", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          percentChange: pct,
          category: bulkCategory,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        onProductsUpdated(data.products);
        window.dispatchEvent(new CustomEvent("behafarin-products-updated"));
        showToast(data.message);
        fetchSupportCenterData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsApplyingBulkPrice(false);
    }
  };

  // Quick Phone Order Creation
  const handleCreateQuickOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickOrderForm.buyerName || !quickOrderForm.phone) return;
    try {
      const res = await authFetch("/api/admin/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(quickOrderForm),
      });
      if (res.ok) {
        const data = await res.json();
        onOrderCreated(data.order);
        setQuickOrderForm((prev) => ({
          ...prev,
          buyerName: "",
          phone: "",
          nationalId: "",
          quantity: "1",
        }));
        showToast(
          `پیش‌فاکتور تلفنی جدید (${data.order.id}) برای «${data.order.buyerName}» صادر و ثبت شد.`
        );
        fetchSupportCenterData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Quick Phone Service Creation
  const handleCreateQuickService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickServiceForm.fullName || !quickServiceForm.phoneNumber) return;
    try {
      const res = await authFetch("/api/admin/service-bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(quickServiceForm),
      });
      if (res.ok) {
        const data = await res.json();
        onServiceCreated(data.booking);
        setQuickServiceForm((prev) => ({
          ...prev,
          fullName: "",
          phoneNumber: "",
        }));
        showToast(
          `نوبت اعزام تکنسین (${data.booking.trackingCode}) برای «${data.booking.fullName}» ثبت شد.`
        );
        fetchSupportCenterData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // System Maintenance Operations
  const handlePurgeCache = async () => {
    setIsPurgingCache(true);
    try {
      const res = await authFetch("/api/admin/system/clear-cache", {
        method: "POST",
      });
      if (res.ok) {
        const data = await res.json();
        showToast(data.message);
        fetchSupportCenterData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsPurgingCache(false);
    }
  };

  const handleResetRateLimits = async () => {
    setIsResettingLimits(true);
    try {
      const res = await authFetch("/api/admin/system/reset-rate-limits", {
        method: "POST",
      });
      if (res.ok) {
        const data = await res.json();
        showToast(data.message);
        fetchSupportCenterData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsResettingLimits(false);
    }
  };

  const handleDownloadFullBackup = async () => {
    try {
      const res = await authFetch("/api/admin/system/full-backup");
      if (!res.ok) {
        showToast("خطا در دریافت نسخه پشتیبان کامل از سرور.");
        return;
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `shemron-full-site-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      showToast("نسخه پشتیبان کامل (Full JSON Backup) از کل دیتابیس و تنظیمات سایت دانلود شد.");
      fetchSupportCenterData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="bg-white dark:bg-[#112532] p-4 sm:p-8 rounded-3xl border-2 border-[#E0680E]/40 shadow-xl space-y-6 text-right dir-rtl min-w-0">
      {/* Top Banner / Role Identity */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-[#88A5B7]/20 pb-5 min-w-0">
        <div className="flex items-start gap-3.5 min-w-0">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#E0680E] to-[#F4B044] text-white flex items-center justify-center shadow-lg shadow-[#E0680E]/30 shrink-0">
            <Headphones className="w-6 h-6" />
          </div>
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                مرکز فرماندهی و دسترسی کامل پشتیبان سایت (Full Site Support & Control)
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-500 border border-emerald-500/30">
                دسترسی سوپرادمین ۱۰۰٪ فعال
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-[#88A5B7] leading-relaxed">
              کنترل مستقیم بنر اطلاعیه‌های سایت، روشن/خاموش کردن ماژول‌ها و حالت تعمیرات، پاسخگویی به تیکت‌های پشتیبانی، تعدیل گروهی قیمت‌ها، ثبت سفارش تلفنی و مدیریت امنیت و بکاپ سرور.
            </p>
          </div>
        </div>

        {/* Direct Site & Panel Jumpers for Support Admin */}
        {onNavigateSiteTab && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigateSiteTab("seo_panel")}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-md transition-all cursor-pointer"
              title="ورود مستقیم پشتیبان به پنل تخصصی سئو"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>باز کردن پنل سئو</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateSiteTab("supervisor")}
              className="px-3.5 py-2 rounded-xl bg-[#183142] hover:bg-[#234358] text-cyan-300 border border-cyan-500/30 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Activity className="w-3.5 h-3.5" />
              <span>پنل ناظر فنی</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateSiteTab("store")}
              className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-[#183142] hover:bg-[#E0680E] hover:text-white text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>مشاهده زنده فروشگاه</span>
            </button>
          </div>
        )}
      </div>

      {/* Toast Feedback */}
      {toastMsg && (
        <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-300 text-xs font-bold flex items-center justify-between gap-3 animate-fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{toastMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setToastMsg(null)}
            className="opacity-75 hover:opacity-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Sub-Navigation Pills */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => setActiveSection("site_control")}
          className={`p-3.5 rounded-2xl border text-right transition-all cursor-pointer flex items-center gap-3 min-w-0 ${
            activeSection === "site_control"
              ? "bg-[#E0680E] text-white border-[#E0680E] shadow-lg shadow-[#E0680E]/25"
              : "bg-slate-50 dark:bg-[#183142] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-[#88A5B7]/25 hover:border-[#E0680E]/50"
          }`}
        >
          <Sliders className="w-5 h-5 shrink-0" />
          <div className="min-w-0">
            <span className="text-xs font-extrabold block">کنترل زنده سایت و ماژول‌ها</span>
            <span className="text-[10px] opacity-80 block">بنر بالا، تعمیرات، اطلاعات تماس</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection("tickets")}
          className={`p-3.5 rounded-2xl border text-right transition-all cursor-pointer flex items-center justify-between gap-2 min-w-0 ${
            activeSection === "tickets"
              ? "bg-[#E0680E] text-white border-[#E0680E] shadow-lg shadow-[#E0680E]/25"
              : "bg-slate-50 dark:bg-[#183142] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-[#88A5B7]/25 hover:border-[#E0680E]/50"
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <MessageSquare className="w-5 h-5 shrink-0" />
            <div className="min-w-0">
              <span className="text-xs font-extrabold block">تیکت‌ها و پیام‌های پشتیبانی</span>
              <span className="text-[10px] opacity-80 block">پاسخگویی و تبدیل به اعزام</span>
            </div>
          </div>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-black/20 font-mono shrink-0">
            {tickets.filter((t) => t.status === "open").length} باز
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection("bulk_tools")}
          className={`p-3.5 rounded-2xl border text-right transition-all cursor-pointer flex items-center gap-3 min-w-0 ${
            activeSection === "bulk_tools"
              ? "bg-[#E0680E] text-white border-[#E0680E] shadow-lg shadow-[#E0680E]/25"
              : "bg-slate-50 dark:bg-[#183142] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-[#88A5B7]/25 hover:border-[#E0680E]/50"
          }`}
        >
          <Percent className="w-5 h-5 shrink-0" />
          <div className="min-w-0">
            <span className="text-xs font-extrabold block">تعدیل گروهی قیمت و ثبت تلفنی</span>
            <span className="text-[10px] opacity-80 block">تغییر درصدی قیمت، سفارش و اعزام</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection("security_backup")}
          className={`p-3.5 rounded-2xl border text-right transition-all cursor-pointer flex items-center gap-3 min-w-0 ${
            activeSection === "security_backup"
              ? "bg-[#E0680E] text-white border-[#E0680E] shadow-lg shadow-[#E0680E]/25"
              : "bg-slate-50 dark:bg-[#183142] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-[#88A5B7]/25 hover:border-[#E0680E]/50"
          }`}
        >
          <Server className="w-5 h-5 shrink-0" />
          <div className="min-w-0">
            <span className="text-xs font-extrabold block">امنیت، کش سرور و فول‌بکاپ</span>
            <span className="text-[10px] opacity-80 block">پاکسازی کش، رفع بلاک IP، لاگ‌ها</span>
          </div>
        </button>
      </div>

      {/* SECTION 1: LIVE SITE SETTINGS, ANNOUNCEMENT BANNER & MODULE SWITCHES */}
      {activeSection === "site_control" && (
        <div className="space-y-6 animate-fade-in">
          {/* Row 1: Top Announcement Banner + Maintenance Mode */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-w-0">
            {/* Live Announcement Banner Controller */}
            <div className="bg-slate-50 dark:bg-[#183142]/90 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/25 space-y-4 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Megaphone className="w-5 h-5 text-[#F4B044] shrink-0" />
                  <div className="min-w-0">
                    <h3 className="text-sm font-black text-slate-900 dark:text-white">
                      بنر اطلاع‌رسانی زنده بالای سایت (Top Announcement Bar)
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-[#88A5B7]">
                      نمایش پیام فوری، تخفیف‌ها یا اطلاعیه‌های پشتیبانی در بالاترین نقطه تمام صفحات سایت
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleToggleBanner}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                    siteSettings.announcementBanner?.enabled
                      ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/20"
                      : "bg-slate-300 dark:bg-slate-700 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  <Power className="w-3.5 h-3.5" />
                  <span>
                    {siteSettings.announcementBanner?.enabled ? "فعال در سایت" : "غیرفعال"}
                  </span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 dark:text-[#88A5B7] mb-1">
                    برچسب بنر (Badge):
                  </label>
                  <input
                    type="text"
                    value={siteSettings.announcementBanner?.badge || ""}
                    onChange={(e) =>
                      setSiteSettings({
                        ...siteSettings,
                        announcementBanner: {
                          ...siteSettings.announcementBanner,
                          badge: e.target.value,
                        },
                      })
                    }
                    className="w-full bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-500 dark:text-[#88A5B7] mb-1">
                    رنگ‌بندی و نوع اطلاعیه:
                  </label>
                  <select
                    value={siteSettings.announcementBanner?.type || "promo"}
                    onChange={(e) =>
                      setSiteSettings({
                        ...siteSettings,
                        announcementBanner: {
                          ...siteSettings.announcementBanner,
                          type: e.target.value,
                        },
                      })
                    }
                    className="w-full bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white"
                  >
                    <option value="promo">فروش ویژه و طلایی (نارنجی شمرون)</option>
                    <option value="info">اطلاعیه عادی پشتیبانی (آبی/سرمه‌ای)</option>
                    <option value="warning">هشدار فنی (کهربایی)</option>
                    <option value="urgent">فوری / اضطراری (قرمز)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-[#88A5B7] mb-1">
                  متن اطلاعیه بالای سایت:
                </label>
                <input
                  type="text"
                  value={siteSettings.announcementBanner?.text || ""}
                  onChange={(e) =>
                    setSiteSettings({
                      ...siteSettings,
                      announcementBanner: {
                        ...siteSettings.announcementBanner,
                        text: e.target.value,
                      },
                    })
                  }
                  className="w-full bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => handleSaveSiteSettings()}
                  disabled={isSavingSettings}
                  className="px-4 py-2 bg-[#E0680E] hover:bg-[#c6580a] text-white rounded-xl text-xs font-bold cursor-pointer transition-all"
                >
                  {isSavingSettings ? "در حال اعمال..." : "ذخیره و انتشار آنی بنر در سایت"}
                </button>
              </div>
            </div>

            {/* Site Modules & Maintenance Mode Switches */}
            <div className="bg-slate-50 dark:bg-[#183142]/90 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/25 space-y-4 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0" />
                  <div className="min-w-0">
                    <h3 className="text-sm font-black text-slate-900 dark:text-white">
                      سوئیچ‌های کنترلی ماژول‌ها و حالت تعمیرات سایت
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-[#88A5B7]">
                      فعال یا غیرفعال‌سازی آنی بخش‌های مختلف سایت توسط پشتیبان
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleToggleMaintenanceMode}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                    siteSettings.maintenanceMode
                      ? "bg-red-600 text-white shadow-md shadow-red-600/30 animate-pulse"
                      : "bg-slate-200 dark:bg-[#112532] text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-[#88A5B7]/30"
                  }`}
                >
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>
                    {siteSettings.maintenanceMode
                      ? "حالت تعمیرات: فعال (سایت قفل)"
                      : "حالت تعمیرات: غیرفعال"}
                  </span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                {[
                  {
                    key: "storeEnabled",
                    label: "فروشگاه و ثبت سفارش آنلاین",
                    desc: "امکان افزودن به سبد خرید و صدور پیش‌فاکتور",
                  },
                  {
                    key: "serviceBookingEnabled",
                    label: "سیستم نوبت‌دهی و اعزام تکنسین",
                    desc: "فرم ثبت درخواست نصب و تعمیرات در محل",
                  },
                  {
                    key: "supportChatEnabled",
                    label: "چت هوشمند پشتیبانی (شناور)",
                    desc: "ویجت گفتگوی آنلاین مهندسی در پایین صفحه",
                  },
                  {
                    key: "calculatorEnabled",
                    label: "ماشین‌حساب بار برودتی و زنت",
                    desc: "محاسبه‌گر آنلاین ظرفیت چیلر و زنت",
                  },
                ].map((mod) => {
                  const isEnabled = siteSettings.modules?.[mod.key] !== false;
                  return (
                    <div
                      key={mod.key}
                      onClick={() => handleToggleModule(mod.key)}
                      className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                        isEnabled
                          ? "bg-white dark:bg-[#112532] border-emerald-500/30"
                          : "bg-red-500/5 border-red-500/30 opacity-75"
                      }`}
                    >
                      <div>
                        <span className="text-xs font-bold text-slate-900 dark:text-white block">
                          {mod.label}
                        </span>
                        <span className="text-[10px] text-slate-500 dark:text-[#88A5B7] block">
                          {mod.desc}
                        </span>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold shrink-0 ${
                          isEnabled
                            ? "bg-emerald-500/15 text-emerald-500"
                            : "bg-red-500/15 text-red-400"
                        }`}
                      >
                        {isEnabled ? "فعال" : "متوقف"}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Row 2: Support Contact & Working Hours Editor */}
          <div className="bg-slate-50 dark:bg-[#183142]/90 p-5 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/25 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#E0680E]" />
                <h3 className="text-sm font-black text-slate-900 dark:text-white">
                  مدیریت شماره‌های تماس پشتیبانی، ساعات کاری و اطلاعات گارانتی سایت
                </h3>
              </div>
              <button
                type="button"
                onClick={() => handleSaveSiteSettings()}
                disabled={isSavingSettings}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all"
              >
                <Check className="w-3.5 h-3.5" />
                <span>ذخیره اطلاعات پشتیبانی</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-[#88A5B7] mb-1">
                  تلفن مرکزی پشتیبانی و فروش:
                </label>
                <input
                  type="text"
                  value={siteSettings.supportContact?.primaryPhone || ""}
                  onChange={(e) =>
                    setSiteSettings({
                      ...siteSettings,
                      supportContact: {
                        ...siteSettings.supportContact,
                        primaryPhone: e.target.value,
                      },
                    })
                  }
                  className="w-full bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3 py-2 text-xs font-mono text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-[#88A5B7] mb-1">
                  خط ویژه کشیک و اعزام فوری:
                </label>
                <input
                  type="text"
                  value={siteSettings.supportContact?.emergencyPhone || ""}
                  onChange={(e) =>
                    setSiteSettings({
                      ...siteSettings,
                      supportContact: {
                        ...siteSettings.supportContact,
                        emergencyPhone: e.target.value,
                      },
                    })
                  }
                  className="w-full bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3 py-2 text-xs font-mono text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-[#88A5B7] mb-1">
                  تلفن مستقیم کارخانه شمرون تاسیسات:
                </label>
                <input
                  type="text"
                  value={siteSettings.supportContact?.factoryPhone || ""}
                  onChange={(e) =>
                    setSiteSettings({
                      ...siteSettings,
                      supportContact: {
                        ...siteSettings.supportContact,
                        factoryPhone: e.target.value,
                      },
                    })
                  }
                  className="w-full bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3 py-2 text-xs font-mono text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-[#88A5B7] mb-1">
                  شماره واتساپ پشتیبانی فنی:
                </label>
                <input
                  type="text"
                  value={siteSettings.supportContact?.whatsappNumber || ""}
                  onChange={(e) =>
                    setSiteSettings({
                      ...siteSettings,
                      supportContact: {
                        ...siteSettings.supportContact,
                        whatsappNumber: e.target.value,
                      },
                    })
                  }
                  className="w-full bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3 py-2 text-xs font-mono text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-[#88A5B7] mb-1">
                  ساعات پاسخگویی پشتیبانی:
                </label>
                <input
                  type="text"
                  value={siteSettings.supportContact?.workingHours || ""}
                  onChange={(e) =>
                    setSiteSettings({
                      ...siteSettings,
                      supportContact: {
                        ...siteSettings.supportContact,
                        workingHours: e.target.value,
                      },
                    })
                  }
                  className="w-full bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-[#88A5B7] mb-1">
                  تعهد گارانتی و خدمات پس از فروش:
                </label>
                <input
                  type="text"
                  value={siteSettings.supportContact?.warrantyLabel || ""}
                  onChange={(e) =>
                    setSiteSettings({
                      ...siteSettings,
                      supportContact: {
                        ...siteSettings.supportContact,
                        warrantyLabel: e.target.value,
                      },
                    })
                  }
                  className="w-full bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: CUSTOMER SUPPORT TICKETS & HELPDESK */}
      {activeSection === "tickets" && (
        <div className="space-y-5 animate-fade-in">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: "all", label: `همه تیکت‌ها (${tickets.length})` },
                {
                  id: "open",
                  label: `در انتظار پاسخ (${tickets.filter((t) => t.status === "open").length})`,
                },
                {
                  id: "answered",
                  label: `پاسخ داده‌شده (${tickets.filter((t) => t.status === "answered").length})`,
                },
                {
                  id: "resolved",
                  label: `بسته‌شده (${tickets.filter((t) => t.status === "resolved").length})`,
                },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTicketFilter(tab.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                    ticketFilter === tab.id
                      ? "bg-[#E0680E] text-white"
                      : "bg-slate-100 dark:bg-[#183142] text-slate-600 dark:text-slate-300"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setIsNewTicketModalOpen(true)}
              className="px-4 py-2 bg-[#E0680E] hover:bg-[#c6580a] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md"
            >
              <Plus className="w-4 h-4" />
              <span>ثبت تیکت / تماس پشتیبانی جدید</span>
            </button>
          </div>

          <div className="space-y-4">
            {tickets
              .filter((t) => ticketFilter === "all" || t.status === ticketFilter)
              .map((t) => (
                <div
                  key={t.id}
                  className="bg-slate-50 dark:bg-[#183142]/90 p-5 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/25 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-black text-[#F4B044] bg-[#112532] px-2.5 py-1 rounded-lg">
                        {t.ticketCode}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          t.priority === "urgent"
                            ? "bg-red-500/15 text-red-500 border border-red-500/30"
                            : t.priority === "high"
                            ? "bg-amber-500/15 text-amber-500 border border-amber-500/30"
                            : "bg-blue-500/15 text-blue-400"
                        }`}
                      >
                        {t.priority === "urgent"
                          ? "فوری / اولویت بالا"
                          : t.priority === "high"
                          ? "مهم"
                          : "عادی"}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          t.status === "open"
                            ? "bg-amber-500/20 text-amber-400"
                            : t.status === "answered"
                            ? "bg-emerald-500/20 text-emerald-400"
                            : "bg-slate-500/20 text-slate-400"
                        }`}
                      >
                        {t.status === "open"
                          ? "در انتظار پاسخ پشتیبان"
                          : t.status === "answered"
                          ? "پاسخ داده شده"
                          : "بسته و حل شده"}
                      </span>
                      <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                        {t.customerName}
                      </span>
                      <span className="text-xs font-mono text-slate-400">
                        ({t.phone})
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-400 font-mono">
                      {t.createdAt}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      {t.subject}
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                      {t.message}
                    </p>
                  </div>

                  {t.adminReply && (
                    <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 space-y-1">
                      <span className="text-[10px] font-bold text-emerald-500 block">
                        پاسخ ثبت‌شده توسط {t.repliedBy || "پشتیبان سایت"}:
                      </span>
                      <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed">
                        {t.adminReply}
                      </p>
                    </div>
                  )}

                  {replyingTicketId === t.id && (
                    <div className="pt-2 space-y-2">
                      <textarea
                        rows={2}
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="متن پاسخ رسمی پشتیبانی را بنویسید..."
                        className="w-full bg-white dark:bg-[#112532] border border-slate-300 dark:border-[#88A5B7]/40 rounded-xl p-3 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#E0680E]"
                      />
                      <div className="flex items-center gap-2 justify-end">
                        <button
                          type="button"
                          onClick={() => handleReplyTicket(t.id)}
                          className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>ارسال و ثبت پاسخ</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setReplyingTicketId(null);
                            setReplyText("");
                          }}
                          className="px-3 py-1.5 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-bold cursor-pointer"
                        >
                          انصراف
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="pt-2 border-t border-slate-200 dark:border-slate-700/60 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setReplyingTicketId(t.id);
                          setReplyText(t.adminReply || "");
                        }}
                        className="px-3 py-1.5 bg-[#E0680E] hover:bg-[#c6580a] text-white rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>{t.adminReply ? "ویرایش پاسخ" : "پاسخ به مشتری"}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleConvertTicketToService(t)}
                        className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Wrench className="w-3.5 h-3.5" />
                        <span>تبدیل به نوبت اعزام تکنسین</span>
                      </button>

                      {t.status !== "resolved" && (
                        <button
                          type="button"
                          onClick={() => handleUpdateTicketStatus(t.id, "resolved")}
                          className="px-3 py-1.5 bg-emerald-600/15 hover:bg-emerald-600 text-emerald-500 hover:text-white rounded-lg text-[11px] font-bold cursor-pointer transition-colors"
                        >
                          بستن تیکت (حل‌شده)
                        </button>
                      )}
                    </div>

                    {deletingTicketId === t.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleDeleteTicket(t.id)}
                          className="px-2.5 py-1 bg-red-600 text-white rounded-lg text-[10px] font-bold cursor-pointer"
                        >
                          تأیید حذف
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingTicketId(null)}
                          className="px-2 py-1 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-[10px] font-bold cursor-pointer"
                        >
                          انصراف
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setDeletingTicketId(t.id)}
                        className="p-1.5 text-red-400 hover:bg-red-500/10 rounded-lg cursor-pointer"
                        title="حذف تیکت"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* SECTION 3: BULK CATALOG PRICING & QUICK PHONE ORDER / DISPATCH */}
      {activeSection === "bulk_tools" && (
        <div className="space-y-6 animate-fade-in">
          {/* Bulk Price Adjuster */}
          <div className="bg-slate-50 dark:bg-[#183142]/90 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/25 space-y-4 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <Percent className="w-5 h-5 text-[#F4B044] shrink-0" />
                <div className="min-w-0">
                  <h3 className="text-sm font-black text-slate-900 dark:text-white">
                    تعدیل گروهی و درصدی قیمت محصولات کاتالوگ (Bulk Price Adjuster)
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-[#88A5B7]">
                    افزایش یا کاهش همزمان قیمت کل محصولات یا یک دسته‌بندی خاص بر اساس نوسانات بازار با رندسازی خودکار
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { label: "+۵٪ افزایش", val: 5 },
                  { label: "+۱۰٪ افزایش", val: 10 },
                  { label: "-۵٪ تخفیف گروهی", val: -5 },
                ].map((preset) => (
                  <button
                    key={preset.val}
                    type="button"
                    onClick={() => handleApplyBulkPrice(preset.val)}
                    disabled={isApplyingBulkPrice}
                    className="px-3 py-1.5 bg-white dark:bg-[#112532] hover:bg-[#E0680E] hover:text-white text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl text-[11px] font-bold transition-all cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-[#88A5B7] mb-1">
                  انتخاب دسته‌بندی هدف:
                </label>
                <select
                  value={bulkCategory}
                  onChange={(e) => setBulkCategory(e.target.value)}
                  className="w-full bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3 py-2.5 text-xs text-slate-900 dark:text-white"
                >
                  <option value="all">همه محصولات کاتالوگ ({products.length} کالا)</option>
                  <option value="zent">دستگاه زنت و هوارسان</option>
                  <option value="cooling">سرمایش و چیلر</option>
                  <option value="heating">گرمایش و پکیج</option>
                  <option value="ventilation">تهویه و فن‌کویل</option>
                  <option value="water">تصفیه و فیلتراسیون آب</option>
                  <option value="automation">هوشمندسازی و ترموستات</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-[#88A5B7] mb-1">
                  درصد تغییر قیمت (مثبت برای افزایش، منفی برای کاهش):
                </label>
                <input
                  type="number"
                  value={bulkPercent}
                  onChange={(e) => setBulkPercent(e.target.value)}
                  placeholder="مثلاً 5 یا -5"
                  className="w-full bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3 py-2.5 text-xs font-mono text-slate-900 dark:text-white"
                />
              </div>

              <button
                type="button"
                onClick={() => handleApplyBulkPrice()}
                disabled={isApplyingBulkPrice}
                className="px-5 py-2.5 bg-[#E0680E] hover:bg-[#c6580a] text-white rounded-xl text-xs font-bold shadow-md transition-all cursor-pointer min-h-[38px]"
              >
                {isApplyingBulkPrice
                  ? "در حال بروزرسانی قیمت‌ها..."
                  : "اعمال تغییر قیمت گروهی در فروشگاه"}
              </button>
            </div>
          </div>

          {/* Quick Phone Order & Technician Dispatch */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-w-0">
            {/* Quick Phone Order Form */}
            <form
              onSubmit={handleCreateQuickOrder}
              className="bg-slate-50 dark:bg-[#183142]/90 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/25 space-y-4 min-w-0"
            >
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-emerald-500" />
                <div>
                  <h3 className="text-sm font-black text-slate-900 dark:text-white">
                    ثبت سریع سفارش / پیش‌فاکتور تلفنی برای مشتری
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-[#88A5B7]">
                    صدور فوری پیش‌فاکتور رسمی توسط پشتیبان سایت هنگام تماس تلفنی خریدار
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="نام و نام خانوادگی / شرکت خریدار"
                  value={quickOrderForm.buyerName}
                  onChange={(e) =>
                    setQuickOrderForm({ ...quickOrderForm, buyerName: e.target.value })
                  }
                  className="bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  required
                  placeholder="شماره تماس خریدار (۰۹۱۲...)"
                  value={quickOrderForm.phone}
                  onChange={(e) =>
                    setQuickOrderForm({ ...quickOrderForm, phone: e.target.value })
                  }
                  className="bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3 py-2 text-xs font-mono text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <select
                  value={quickOrderForm.productId}
                  onChange={(e) =>
                    setQuickOrderForm({ ...quickOrderForm, productId: e.target.value })
                  }
                  className="sm:col-span-2 bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.persianName} ({p.priceFormatted})
                    </option>
                  ))}
                </select>

                <input
                  type="number"
                  min={1}
                  value={quickOrderForm.quantity}
                  onChange={(e) =>
                    setQuickOrderForm({ ...quickOrderForm, quantity: e.target.value })
                  }
                  placeholder="تعداد"
                  className="bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3 py-2 text-xs font-mono text-slate-900 dark:text-white"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold cursor-pointer transition-all"
              >
                + ثبت و صدور آنی پیش‌فاکتور رسمی
              </button>
            </form>

            {/* Quick Technician Dispatch Form */}
            <form
              onSubmit={handleCreateQuickService}
              className="bg-slate-50 dark:bg-[#183142]/90 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/25 space-y-4 min-w-0"
            >
              <div className="flex items-center gap-2">
                <Wrench className="w-5 h-5 text-indigo-400" />
                <div>
                  <h3 className="text-sm font-black text-slate-900 dark:text-white">
                    ثبت سریع نوبت اعزام تکنسین (پشتیبانی تلفنی)
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-[#88A5B7]">
                    ثبت مستقیم درخواست نصب، سرویس دوره‌ای یا تعمیرات اضطراری برای مشتری
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="نام متقاضی / پروژه"
                  value={quickServiceForm.fullName}
                  onChange={(e) =>
                    setQuickServiceForm({
                      ...quickServiceForm,
                      fullName: e.target.value,
                    })
                  }
                  className="bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  required
                  placeholder="تلفن هماهنگی (۰۹۱۲...)"
                  value={quickServiceForm.phoneNumber}
                  onChange={(e) =>
                    setQuickServiceForm({
                      ...quickServiceForm,
                      phoneNumber: e.target.value,
                    })
                  }
                  className="bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3 py-2 text-xs font-mono text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="نوع سرویس (نصب زنت، سرویس چیلر...)"
                  value={quickServiceForm.serviceTypeLabel}
                  onChange={(e) =>
                    setQuickServiceForm({
                      ...quickServiceForm,
                      serviceTypeLabel: e.target.value,
                    })
                  }
                  className="bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  placeholder="تکنسین مسئول اعزام"
                  value={quickServiceForm.assignedTechnician}
                  onChange={(e) =>
                    setQuickServiceForm({
                      ...quickServiceForm,
                      assignedTechnician: e.target.value,
                    })
                  }
                  className="bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold cursor-pointer transition-all"
              >
                + ثبت فوری نوبت و تخصیص تکنسین
              </button>
            </form>
          </div>
        </div>
      )}

      {/* SECTION 4: SERVER CACHE, FIREWALL UNBLOCK, FULL BACKUP & AUDIT LOGS */}
      {activeSection === "security_backup" && (
        <div className="space-y-6 animate-fade-in">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* 1. Purge Cache */}
            <div className="bg-slate-50 dark:bg-[#183142]/90 p-5 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/25 flex flex-col justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-cyan-500 font-bold text-xs">
                  <RefreshCw className="w-4 h-4" />
                  <span>کش میکروسکوپی سرور (Micro-Cache)</span>
                </div>
                <h4 className="text-sm font-black text-slate-900 dark:text-white">
                  پاکسازی فوری حافظه کش API
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-[#88A5B7] leading-relaxed">
                  در صورتی که تغییرات کاتالوگ یا آمار نیاز به بازخوانی آنی برای تمام ۱۵۰+ کاربر آنلاین دارد، کش سرور را ریست کنید.
                </p>
              </div>
              <button
                type="button"
                onClick={handlePurgeCache}
                disabled={isPurgingCache}
                className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl text-xs font-bold cursor-pointer transition-all"
              >
                {isPurgingCache ? "در حال پاکسازی..." : "پاکسازی کامل کش سرور"}
              </button>
            </div>

            {/* 2. Reset Rate Limiters / Unblock Users */}
            <div className="bg-slate-50 dark:bg-[#183142]/90 p-5 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/25 flex flex-col justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-amber-500 font-bold text-xs">
                  <Unlock className="w-4 h-4" />
                  <span>فایروال و محدودیت ورود (Rate Limiter)</span>
                </div>
                <h4 className="text-sm font-black text-slate-900 dark:text-white">
                  رفع مسدودیت IPها و قفل ورود کاربران
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-[#88A5B7] leading-relaxed">
                  اگر کاربری به علت تلاش‌های ناموفق متوالی رمز عبور یا درخواست زیاد مسدود (429) شده است، با یک کلیک رفع مسدودیت نمایید.
                </p>
              </div>
              <button
                type="button"
                onClick={handleResetRateLimits}
                disabled={isResettingLimits}
                className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-[#112532] rounded-xl text-xs font-black cursor-pointer transition-all"
              >
                {isResettingLimits ? "در حال بازنشانی..." : "رفع مسدودیت تمام IPها"}
              </button>
            </div>

            {/* 3. Full JSON Database Backup */}
            <div className="bg-slate-50 dark:bg-[#183142]/90 p-5 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/25 flex flex-col justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-emerald-500 font-bold text-xs">
                  <Database className="w-4 h-4" />
                  <span>پشتیبان‌گیری جامع (Full Snapshot)</span>
                </div>
                <h4 className="text-sm font-black text-slate-900 dark:text-white">
                  دانلود فول‌بکاپ کل دیتابیس سایت
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-[#88A5B7] leading-relaxed">
                  دریافت فایل یکپارچه JSON شامل کل محصولات، سفارشات، نوبت‌های سرویس، کاربران، تیکت‌ها، اسناد فنی و تنظیمات سایت.
                </p>
              </div>
              <button
                type="button"
                onClick={handleDownloadFullBackup}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <Download className="w-4 h-4" />
                <span>دانلود فول‌بکاپ سیستم (JSON)</span>
              </button>
            </div>
          </div>

          {/* Audit Logs Table */}
          <div className="bg-slate-50 dark:bg-[#183142]/90 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/25 space-y-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#F4B044] shrink-0" />
                <span>لاگ امنیتی و تاریخچه عملیات پشتیبان سایت (Audit Trail)</span>
              </h4>
              <button
                type="button"
                onClick={fetchSupportCenterData}
                className="text-[11px] text-[#E0680E] font-bold hover:underline cursor-pointer"
              >
                بروزرسانی لاگ‌ها
              </button>
            </div>

            <div className="max-h-[min(14rem,42dvh)] overflow-y-auto space-y-2 pr-1">
              {auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="bg-white dark:bg-[#112532] p-3 rounded-xl border border-slate-200 dark:border-[#88A5B7]/20 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                    <span className="px-2 py-0.5 rounded bg-[#E0680E]/15 text-[#E0680E] font-mono text-[10px] font-bold">
                      {log.actionType}
                    </span>
                    <span className="text-slate-800 dark:text-slate-200 font-medium">
                      {log.description}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-[10px] text-slate-400 font-mono">
                    <span>توسط: {log.actor}</span>
                    <span>{log.timestamp}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODAL: CREATE NEW SUPPORT TICKET */}
      {isNewTicketModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-3xl p-4 sm:p-6 w-full max-w-lg max-h-[90dvh] overflow-y-auto space-y-4 text-right dir-rtl shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                ثبت تیکت پشتیبانی / گزارش تماس مشتری
              </h3>
              <button
                type="button"
                onClick={() => setIsNewTicketModalOpen(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTicket} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">نام مشتری / پروژه:</label>
                  <input
                    type="text"
                    required
                    value={newTicketForm.customerName}
                    onChange={(e) =>
                      setNewTicketForm({ ...newTicketForm, customerName: e.target.value })
                    }
                    className="w-full bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3 py-2 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">شماره تماس:</label>
                  <input
                    type="text"
                    required
                    value={newTicketForm.phone}
                    onChange={(e) =>
                      setNewTicketForm({ ...newTicketForm, phone: e.target.value })
                    }
                    className="w-full bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3 py-2 font-mono text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">بخش مربوطه:</label>
                  <select
                    value={newTicketForm.category}
                    onChange={(e) =>
                      setNewTicketForm({ ...newTicketForm, category: e.target.value })
                    }
                    className="w-full bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3 py-2 text-slate-900 dark:text-white"
                  >
                    <option value="technical">مشاوره و پشتیبانی فنی</option>
                    <option value="sales">فروش و پیش‌فاکتور</option>
                    <option value="warranty">گارانتی و خدمات پس از فروش</option>
                    <option value="installation">هماهنگی نصب و راه‌اندازی</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">درجه اهمیت:</label>
                  <select
                    value={newTicketForm.priority}
                    onChange={(e) =>
                      setNewTicketForm({ ...newTicketForm, priority: e.target.value })
                    }
                    className="w-full bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3 py-2 text-slate-900 dark:text-white"
                  >
                    <option value="urgent">فوری / اضطراری</option>
                    <option value="high">اولویت بالا</option>
                    <option value="normal">عادی</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">موضوع درخواست:</label>
                <input
                  type="text"
                  required
                  value={newTicketForm.subject}
                  onChange={(e) =>
                    setNewTicketForm({ ...newTicketForm, subject: e.target.value })
                  }
                  className="w-full bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3 py-2 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">شرح کامل پیام مشتری:</label>
                <textarea
                  rows={3}
                  value={newTicketForm.message}
                  onChange={(e) =>
                    setNewTicketForm({ ...newTicketForm, message: e.target.value })
                  }
                  className="w-full bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl p-3 text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsNewTicketModalOpen(false)}
                  className="px-4 py-2 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl font-bold cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#E0680E] hover:bg-[#c6580a] text-white rounded-xl font-bold cursor-pointer"
                >
                  ثبت تیکت پشتیبانی
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
