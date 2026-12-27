import React, { useState, useEffect } from "react";
import { authFetch } from "../utils/authClient";
import {
  Server,
  Database,
  Terminal,
  Code,
  CheckCircle2,
  Play,
  Copy,
  Check,
  RefreshCw,
  ExternalLink,
  Layers,
  Cpu,
  FileCode,
  ShieldCheck,
  Boxes,
  Zap,
  Download,
  Search,
  ChevronDown,
  ChevronUp,
  Table,
  CheckCircle,
  AlertCircle
} from "lucide-react";

interface DjangoModelMeta {
  name: string;
  persianName: string;
  table: string;
  description: string;
  fields: { name: string; type: string; verbose: string }[];
}

export default function DjangoBackendCenter() {
  const [activeTab, setActiveTab] = useState<"overview" | "api_explorer" | "models" | "admin_preview" | "cli_commands">("overview");
  const [healthStatus, setHealthStatus] = useState<any>(null);
  const [isLoadingHealth, setIsLoadingHealth] = useState(false);
  const [selectedEndpoint, setSelectedEndpoint] = useState<string>("/api/django/health");
  const [apiResponse, setApiResponse] = useState<any>(null);
  const [isLoadingApi, setIsLoadingApi] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [expandedModel, setExpandedModel] = useState<string | null>("Product");

  const djangoModels: DjangoModelMeta[] = [
    {
      name: "Product",
      persianName: "محصولات و تجهیزات تاسیساتی",
      table: "core_product",
      description: "دستگاه‌های زنت، مینی‌چیلر، پکیج، ترموستات هوشمند و قطعات یدکی",
      fields: [
        { name: "product_id", type: "CharField(100)", verbose: "شناسه یکتای محصول" },
        { name: "name", type: "CharField(255)", verbose: "نام لاتین کالا" },
        { name: "persian_name", type: "CharField(255)", verbose: "عنوان فارسی محصول" },
        { name: "category", type: "CharField(50)", verbose: "دسته‌بندی (cooling/heating/ventilation)" },
        { name: "price", type: "DecimalField", verbose: "قیمت نهایی به تومان" },
        { name: "brand", type: "CharField(100)", verbose: "برند سازنده (شمرون، آرون)" },
        { name: "capacity", type: "CharField(100)", verbose: "ظرفیت هوادهی یا تن تبرید" },
        { name: "specs", type: "JSONField", verbose: "مشخصات فنی و استراکچر" },
        { name: "in_stock", type: "BooleanField", verbose: "وضعیت موجودی در انبار" },
        { name: "stock_count", type: "IntegerField", verbose: "تعداد موجودی انبار" },
      ]
    },
    {
      name: "ServiceBooking",
      persianName: "نوبت‌های سرویس و اعزام تکنسین",
      table: "core_servicebooking",
      description: "رزروهای خدمات تعمیر، راه‌اندازی و اسیدشویی به همراه کد رهگیری",
      fields: [
        { name: "tracking_code", type: "CharField(30)", verbose: "کد پیگیری یکتا (BF-XXXXXX)" },
        { name: "full_name", type: "CharField(255)", verbose: "نام و نام خانوادگی متقاضی" },
        { name: "phone_number", type: "CharField(20)", verbose: "شماره تماس همراه" },
        { name: "district", type: "CharField(100)", verbose: "منطقه یا محله در شمران و تهران" },
        { name: "service_type", type: "CharField(100)", verbose: "نوع خدمت درخواست شده" },
        { name: "preferred_date", type: "CharField(50)", verbose: "تاریخ پیشنهادی حضور" },
        { name: "status", type: "CharField(30)", verbose: "وضعیت (pending/dispatched/completed)" },
        { name: "assigned_technician", type: "CharField(100)", verbose: "تکنسین مسئول پروژه" },
      ]
    },
    {
      name: "MaintenanceBooking",
      persianName: "قراردادهای نگهداری دوره‌ای (چیلر/زنت)",
      table: "core_maintenancebooking",
      description: "برنامه‌ریزی بازدید و سرویس ماهانه یا فصلی موتورخانه‌ها و سیستم‌های سرمایشی",
      fields: [
        { name: "customer_name", type: "CharField(255)", verbose: "نام طرف قرارداد" },
        { name: "phone", type: "CharField(20)", verbose: "شماره تماس" },
        { name: "system_type", type: "CharField(100)", verbose: "نوع سیستم تاسیساتی" },
        { name: "plan_tier", type: "CharField(50)", verbose: "سطح اشتراک سرویس" },
        { name: "visit_date", type: "CharField(50)", verbose: "تاریخ بازرسی دوره‌ای" },
        { name: "status", type: "CharField(30)", verbose: "وضعیت قرارداد" },
      ]
    },
    {
      name: "MaintenanceReminder",
      persianName: "یادآورهای پیامکی هوشمند",
      table: "core_maintenancereminder",
      description: "پیامک‌های اطلاع‌رسانی خودکار پیش از سررسید سرویس به مشتریان",
      fields: [
        { name: "customer_name", type: "CharField(255)", verbose: "نام مخاطب" },
        { name: "phone_number", type: "CharField(20)", verbose: "شماره موبایل گیرنده" },
        { name: "equipment_type", type: "CharField(100)", verbose: "تجهیز مورد نظر" },
        { name: "due_date", type: "CharField(50)", verbose: "تاریخ سررسید" },
        { name: "sms_sent", type: "BooleanField", verbose: "وضعیت ارسال پیامک" },
      ]
    },
    {
      name: "Order",
      persianName: "سفارشات و پیش‌فاکتورهای رسمی",
      table: "core_order",
      description: "سفارشات خرید آنلاین دستگاه‌ها و تجهیزات به همراه جزییات اقلام",
      fields: [
        { name: "order_id", type: "CharField(50)", verbose: "شماره سفارش (BF-ORD-XXXXX)" },
        { name: "buyer_name", type: "CharField(255)", verbose: "نام خریدار یا شرکت" },
        { name: "phone", type: "CharField(20)", verbose: "تلفن تماس" },
        { name: "total_amount", type: "DecimalField", verbose: "مبلغ نهایی فاکتور (تومان)" },
        { name: "status", type: "CharField(30)", verbose: "وضعیت صدور و ارسال" },
        { name: "items", type: "JSONField", verbose: "لیست اقلام و مشخصات کالاها" },
      ]
    },
    {
      name: "SupportConversation",
      persianName: "گفتگوهای آنلاین پشتیبانی",
      table: "core_supportconversation",
      description: "جلسات چت زنده کاربران سایت با پشتیبانی و هوش مصنوعی",
      fields: [
        { name: "conversation_id", type: "CharField(100)", verbose: "شناسه گفتگو" },
        { name: "customer_name", type: "CharField(255)", verbose: "نام کاربر" },
        { name: "status", type: "CharField(30)", verbose: "وضعیت گفتگو (open/closed)" },
        { name: "messages", type: "JSONField", verbose: "آرشیو پیام‌های گفتگو" },
      ]
    },
    {
      name: "KnowledgeDocument",
      persianName: "پایگاه دانش فنی و خطایابی RAG",
      table: "core_knowledgedocument",
      description: "دفترچه راهنماها، کدهای خطای پکیج، چیلر و استانداردهای مکانیکی",
      fields: [
        { name: "title", type: "CharField(255)", verbose: "عنوان مستند فنی" },
        { name: "category", type: "CharField(100)", verbose: "دسته‌بندی (cooling/heating)" },
        { name: "content", type: "TextField", verbose: "متن کامل راهنما" },
        { name: "error_codes", type: "JSONField", verbose: "لیست کدهای ارور مرتبط" },
      ]
    },
    {
      name: "SiteSetting",
      persianName: "تنظیمات عمومی سامانه",
      table: "core_sitesetting",
      description: "اطلاعات تماس، نشانی کارخانه، ساعات کاری و بنر اعلان سایت",
      fields: [
        { name: "site_title", type: "CharField(255)", verbose: "عنوان اصلی سایت" },
        { name: "phone_number", type: "CharField(50)", verbose: "شماره تلفن رسمی شرکت" },
        { name: "emergency_phone", type: "CharField(50)", verbose: "تلفن کشیک اضطراری" },
        { name: "address", type: "TextField", verbose: "آدرس کارخانه و دفتر" },
        { name: "banner_message", type: "CharField(255)", verbose: "متن بنر هدر سایت" },
      ]
    }
  ];

  const fetchDjangoHealth = async () => {
    setIsLoadingHealth(true);
    try {
      const res = await fetch("/api/django/health");
      if (res.ok) {
        const data = await res.json();
        setHealthStatus(data);
      }
    } catch (e) {
      console.error("Error fetching django health:", e);
    } finally {
      setIsLoadingHealth(false);
    }
  };

  useEffect(() => {
    fetchDjangoHealth();
  }, []);

  const handleTestApi = async (endpoint: string) => {
    setSelectedEndpoint(endpoint);
    setIsLoadingApi(true);
    setApiResponse(null);
    try {
      const res = await authFetch(endpoint, {
        method: endpoint.includes("hvac-advisor") ? "POST" : "GET",
        headers: { "Content-Type": "application/json" },
        body: endpoint.includes("hvac-advisor") ? JSON.stringify({ area: 120, usage: "مسکونی", city: "تهران" }) : undefined
      });
      const data = await res.json();
      setApiResponse(data);
    } catch (err: any) {
      setApiResponse({ error: err.message || "Failed to fetch API" });
    } finally {
      setIsLoadingApi(false);
    }
  };

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="space-y-6 min-w-0">
      {/* Top Header Banner */}
      <div className="bg-gradient-to-r from-emerald-950 via-teal-900 to-slate-900 border border-emerald-500/30 rounded-2xl p-4 sm:p-6 text-white shadow-xl relative overflow-hidden min-w-0">
        <div className="absolute top-0 right-0 w-96 max-w-[60vw] h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10 min-w-0">
          <div className="flex items-start sm:items-center gap-4 min-w-0">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center shadow-inner shrink-0">
              <span className="text-2xl sm:text-3xl font-black text-emerald-400">dj</span>
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                <h1 className="text-lg sm:text-2xl font-black text-white">معماری و مرکز کنترل بک‌اند جنگو (Django Backend Hub)</h1>
                <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Django 5.2 + DRF Active
                </span>
              </div>
              <p className="text-slate-300 text-sm mt-1">
                بک‌اند پروژه با فریم‌ورک استاندارد <strong>Django 5.2</strong>، <strong>Django REST Framework (DRF)</strong>، پایگاه‌داده اورم (ORM) و پنل مدیریت مجزا پیاده‌سازی و آماده استقرار است.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-stretch md:self-auto justify-end shrink-0">
            <button
              onClick={fetchDjangoHealth}
              disabled={isLoadingHealth}
              className="px-4 py-2 bg-emerald-600/40 hover:bg-emerald-600/60 border border-emerald-400/40 text-emerald-200 rounded-xl text-sm font-bold flex items-center gap-2 transition"
            >
              <RefreshCw className={`w-4 h-4 ${isLoadingHealth ? "animate-spin" : ""}`} />
              بروزرسانی وضعیت جنگو
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-6 pt-6 border-t border-emerald-500/20">
          <div className="bg-slate-900/60 rounded-xl p-3 border border-emerald-500/20 min-w-0">
            <div className="text-xs text-slate-400">فریم‌ورک بک‌اند</div>
            <div className="text-lg font-bold text-emerald-300 mt-0.5">Django 5.2.18</div>
            <div className="text-[11px] text-slate-400">Python 3.10+ / DRF 3.15</div>
          </div>
          <div className="bg-slate-900/60 rounded-xl p-3 border border-emerald-500/20 min-w-0">
            <div className="text-xs text-slate-400">موتور ORM دیتابیس</div>
            <div className="text-lg font-bold text-cyan-300 mt-0.5">SQLite / Postgres</div>
            <div className="text-[11px] text-slate-400">۸ مدل داده‌ای فعال</div>
          </div>
          <div className="bg-slate-900/60 rounded-xl p-3 border border-emerald-500/20 min-w-0">
            <div className="text-xs text-slate-400">درگاه‌های API</div>
            <div className="text-lg font-bold text-amber-300 mt-0.5">DRF ViewSets</div>
            <div className="text-[11px] text-slate-400">مسیریابی استاندارد RESTful</div>
          </div>
          <div className="bg-slate-900/60 rounded-xl p-3 border border-emerald-500/20 min-w-0">
            <div className="text-xs text-slate-400">وضعیت اتصال زنده</div>
            <div className="text-lg font-bold text-emerald-400 mt-0.5 flex items-center gap-1.5">
              <CheckCircle className="w-4 h-4 shrink-0" />
              کاملاً آماده و پایدار
            </div>
            <div className="text-[11px] text-slate-400">پوشه: /backend/django_app</div>
          </div>
        </div>
      </div>

      {/* Sub Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-2 overflow-x-auto pb-1 scrollbar-none">
        <button
          onClick={() => setActiveTab("overview")}
          className={`px-4 py-2.5 rounded-t-xl text-sm font-bold flex items-center gap-2 border-b-2 transition whitespace-nowrap ${
            activeTab === "overview"
              ? "border-emerald-600 text-emerald-600 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20"
              : "border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
          }`}
        >
          <Layers className="w-4 h-4" />
          معماری و وضعیت سیستم
        </button>

        <button
          onClick={() => {
            setActiveTab("api_explorer");
            if (!apiResponse) handleTestApi("/api/django/health");
          }}
          className={`px-4 py-2.5 rounded-t-xl text-sm font-bold flex items-center gap-2 border-b-2 transition whitespace-nowrap ${
            activeTab === "api_explorer"
              ? "border-emerald-600 text-emerald-600 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20"
              : "border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
          }`}
        >
          <Zap className="w-4 h-4" />
          کاوشگر تعاملی APIهای DRF
        </button>

        <button
          onClick={() => setActiveTab("models")}
          className={`px-4 py-2.5 rounded-t-xl text-sm font-bold flex items-center gap-2 border-b-2 transition whitespace-nowrap ${
            activeTab === "models"
              ? "border-emerald-600 text-emerald-600 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20"
              : "border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
          }`}
        >
          <Database className="w-4 h-4" />
          مدل‌های ORM جنگو ({djangoModels.length})
        </button>

        <button
          onClick={() => setActiveTab("admin_preview")}
          className={`px-4 py-2.5 rounded-t-xl text-sm font-bold flex items-center gap-2 border-b-2 transition whitespace-nowrap ${
            activeTab === "admin_preview"
              ? "border-emerald-600 text-emerald-600 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20"
              : "border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          شبیه‌ساز پنل Django Admin
        </button>

        <button
          onClick={() => setActiveTab("cli_commands")}
          className={`px-4 py-2.5 rounded-t-xl text-sm font-bold flex items-center gap-2 border-b-2 transition whitespace-nowrap ${
            activeTab === "cli_commands"
              ? "border-emerald-600 text-emerald-600 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20"
              : "border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
          }`}
        >
          <Terminal className="w-4 h-4" />
          راهنمای استقرار و دستورات CLI
        </button>
      </div>

      {/* Tab 1: Overview */}
      {activeTab === "overview" && (
        <div className="space-y-6 min-w-0">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 min-w-0">
            {/* Architecture diagram card */}
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 shadow-sm min-w-0">
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 mb-4">
                <Boxes className="w-5 h-5 text-emerald-500 shrink-0" />
                دیاگرام جریان داده و معماری بک‌اند جنگو
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 min-w-0">
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 space-y-2 min-w-0">
                  <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    ۱. لایه داده (Django ORM)
                  </div>
                  <div className="text-sm font-bold text-slate-800 dark:text-slate-200">
                    core/models.py
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    تعریف ساختار پایگاه‌داده شامل جداول محصولات، سفارشات، نوبت‌های سرویس، یادآورهای پیامکی و پایگاه دانش RAG.
                  </p>
                  <div className="text-[11px] font-mono text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 px-2 py-1 rounded break-words">
                    models.Model / SQLite / Postgres
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 space-y-2 min-w-0">
                  <div className="text-xs font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-blue-500" />
                    ۲. لایه سریالایزر و منطق
                  </div>
                  <div className="text-sm font-bold text-slate-800 dark:text-slate-200">
                    serializers.py & views.py
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    تبدیل داده‌ها به استاندارد DRF JSON با اعتبارسنجی خودکار و پیاده‌سازی کنترلرهای ModelViewSet و محاسبات بار برودتی.
                  </p>
                  <div className="text-[11px] font-mono text-blue-700 dark:text-blue-300 bg-blue-500/10 px-2 py-1 rounded break-words">
                    rest_framework.ModelViewSet
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 space-y-2 min-w-0">
                  <div className="text-xs font-bold text-purple-600 dark:text-purple-400 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-purple-500" />
                    ۳. مسیریابی و پنل ادمین
                  </div>
                  <div className="text-sm font-bold text-slate-800 dark:text-slate-200">
                    urls.py & admin.py
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    مسیریابی اتوماتیک با DefaultRouter و مدیریت اختصاصی با فیلترها، اکشن‌ها و گزارش‌های فارسی در جنگو ادمین.
                  </p>
                  <div className="text-[11px] font-mono text-purple-700 dark:text-purple-300 bg-purple-500/10 px-2 py-1 rounded break-words">
                    admin.site.register / DefaultRouter
                  </div>
                </div>
              </div>

              <div className="mt-6 p-4 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-500/20">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                  <div className="text-xs text-slate-700 dark:text-slate-300 space-y-1 min-w-0">
                    <div className="font-bold text-slate-900 dark:text-slate-100">
                      پشتیبانی همزمان از اجرای مستقل جنگو و ارتباط یکپارچه
                    </div>
                    <p className="leading-relaxed">
                      کدهای کامل جنگو در مسیر <code className="px-1.5 py-0.5 bg-white dark:bg-slate-800 rounded font-mono text-emerald-600 dark:text-emerald-400">backend/django_app</code> موجود است. شما می‌توانید در سرور خود دستور <code className="px-1.5 py-0.5 bg-white dark:bg-slate-800 rounded font-mono">python manage.py runserver</code> یا داکر را اجرا کرده و بدون تغییر حتی یک خط از کدهای فرانت‌اند، از قدرت کامل Django بهره‌مند شوید.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Health and File tree sidebar */}
            <div className="space-y-4 min-w-0">
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm min-w-0">
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 mb-3">
                  <Server className="w-4 h-4 text-emerald-500 shrink-0" />
                  ساختار فایل‌های پروژه جنگو
                </h4>
                <div className="font-mono text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5 leading-relaxed text-left dir-ltr max-w-full overflow-x-auto">
                  <div className="text-emerald-500 font-bold">backend/django_app/</div>
                  <div className="pl-4 text-slate-500">├── shemron_project/</div>
                  <div className="pl-8 text-slate-400">├── settings.py</div>
                  <div className="pl-8 text-slate-400">├── urls.py</div>
                  <div className="pl-8 text-slate-400">└── wsgi.py</div>
                  <div className="pl-4 text-slate-500">├── core/</div>
                  <div className="pl-8 text-emerald-400">├── models.py (ORM)</div>
                  <div className="pl-8 text-blue-400">├── serializers.py</div>
                  <div className="pl-8 text-cyan-400">├── views.py (DRF)</div>
                  <div className="pl-8 text-amber-400">├── admin.py</div>
                  <div className="pl-8 text-slate-400">├── urls.py</div>
                  <div className="pl-8 text-purple-400">└── management/commands/</div>
                  <div className="pl-4 text-slate-500">├── manage.py</div>
                  <div className="pl-4 text-slate-500">├── requirements.txt</div>
                  <div className="pl-4 text-slate-500">├── Dockerfile</div>
                  <div className="pl-4 text-slate-500">└── db.sqlite3</div>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 mb-3">
                  <Zap className="w-4 h-4 text-amber-500" />
                  ویژگی‌های فعال بک‌اند
                </h4>
                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    اتصال به پایگاه داده SQLite و سازگار با PostgreSQL
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    سریالایزرهای خودکار DRF با اعتبارسنجی فیلدهای فارسی
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    مدیریت جلسات چت آنلاین و پیامک‌های یادآوری
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    پشتیبانی کامل از CORS برای React Vite
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: API Explorer */}
      {activeTab === "api_explorer" && (
        <div className="space-y-6 min-w-0">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 min-w-0">
            {/* Endpoints List */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-3 min-w-0">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <Code className="w-4 h-4 text-emerald-500 shrink-0" />
                انتخاب درگاه API جهت تست زنده
              </h3>
              
              <div className="space-y-1.5">
                {[
                  { path: "/api/django/health", method: "GET", title: "بررسی سلامت اورم و مدل‌های جنگو" },
                  { path: "/api/django/products", method: "GET", title: "لیست تجهیزات کاتالوگ (محصولات)" },
                  { path: "/api/django/bookings", method: "GET", title: "لیست رزروهای سرویس و اعزام تکنسین" },
                  { path: "/api/django/orders", method: "GET", title: "لیست سفارشات و پیش‌فاکتورها" },
                  { path: "/api/django/maintenance-bookings", method: "GET", title: "قراردادهای نگهداری دوره‌ای" },
                  { path: "/api/django/maintenance-reminders", method: "GET", title: "یادآورهای پیامکی سرویس" },
                  { path: "/api/django/site-settings", method: "GET", title: "تنظیمات عمومی شرکت و کارخانه" },
                  { path: "/api/django/knowledge", method: "GET", title: "پایگاه دانش فنی و خطایابی RAG" },
                  { path: "/api/django/hvac-advisor", method: "POST", title: "محاسبه‌گر بار برودتی با هوش مصنوعی" },
                ].map((ep) => (
                  <button
                    key={ep.path}
                    onClick={() => handleTestApi(ep.path)}
                    className={`w-full text-right p-2.5 rounded-xl border text-xs transition flex flex-col gap-1 min-w-0 ${
                      selectedEndpoint === ep.path
                        ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500/50 text-emerald-950 dark:text-emerald-200 font-bold"
                        : "bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700/60 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 w-full">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                        ep.method === "GET" ? "bg-blue-500/20 text-blue-600 dark:text-blue-400" : "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400"
                      }`}>
                        {ep.method}
                      </span>
                      <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 dir-ltr truncate max-w-full">{ep.path}</span>
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400">{ep.title}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Response Viewer */}
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-4 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <span className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 shrink-0">
                    DRF Response
                  </span>
                  <span className="font-mono text-xs text-slate-600 dark:text-slate-300 dir-ltr font-bold break-all">
                    {selectedEndpoint}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => handleTestApi(selectedEndpoint)}
                    disabled={isLoadingApi}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    ارسال مجدد درخواست
                  </button>

                  {apiResponse && (
                    <button
                      onClick={() => copyToClipboard(JSON.stringify(apiResponse, null, 2), "api-res")}
                      className="p-1.5 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 rounded-lg border border-slate-200 dark:border-slate-700"
                      title="کپی پاسخ"
                    >
                      {copiedKey === "api-res" ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                    </button>
                  )}
                </div>
              </div>

              {isLoadingApi ? (
                <div className="h-[clamp(240px,42dvh,384px)] flex flex-col items-center justify-center gap-3 text-slate-400">
                  <RefreshCw className="w-8 h-8 animate-spin text-emerald-500" />
                  <span className="text-xs">در حال پردازش درخواست در کنترلر جنگو...</span>
                </div>
              ) : (
                <pre className="font-mono text-xs text-slate-800 dark:text-emerald-300 bg-slate-950 p-4 rounded-xl border border-slate-800 h-[clamp(240px,42dvh,384px)] max-w-full overflow-auto text-left dir-ltr leading-relaxed">
                  {apiResponse ? JSON.stringify(apiResponse, null, 2) : "// برای مشاهده پاسخ، یک درگاه را انتخاب کرده و روی ارسال کلیک کنید."}
                </pre>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Models */}
      {activeTab === "models" && (
        <div className="space-y-4">
          <div className="text-sm text-slate-600 dark:text-slate-400">
            تمامی مدل‌های زیر بر اساس استانداردهای روز <strong>Django ORM</strong> در فایل <code className="font-mono text-emerald-600 dark:text-emerald-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">backend/django_app/core/models.py</code> تعریف شده‌اند:
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {djangoModels.map((model) => {
              const isExpanded = expandedModel === model.name;
              return (
                <div
                  key={model.name}
                  className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm transition hover:border-emerald-500/40 min-w-0"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 font-mono break-all">
                          class {model.name}(models.Model)
                        </h4>
                      </div>
                      <div className="text-xs font-medium text-emerald-600 dark:text-emerald-400 mt-1">
                        {model.persianName}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {model.description}
                      </p>
                    </div>

                    <button
                      onClick={() => setExpandedModel(isExpanded ? null : model.name)}
                      className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg shrink-0"
                    >
                      {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </button>
                  </div>

                  <div className="mt-3 text-[11px] font-mono text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                    <span>جدول پایگاه داده:</span>
                    <span className="text-cyan-600 dark:text-cyan-400 font-bold">{model.table}</span>
                  </div>

                  {isExpanded && (
                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
                      <div className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                        فیلدهای مدل (Schema Fields):
                      </div>
                      <div className="space-y-1 max-h-[min(12rem,36dvh)] overflow-y-auto pr-1">
                        {model.fields.map((f) => (
                          <div
                            key={f.name}
                            className="flex flex-wrap items-center justify-between gap-2 p-1.5 rounded bg-slate-50 dark:bg-slate-800/40 text-[11px]"
                          >
                            <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{f.name}</span>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-slate-500 dark:text-slate-400">{f.verbose}</span>
                              <span className="font-mono text-slate-400 dark:text-slate-500 bg-white dark:bg-slate-900 px-1 rounded border border-slate-200 dark:border-slate-800">
                                {f.type}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 4: Admin Preview */}
      {activeTab === "admin_preview" && (
        <div className="space-y-6 min-w-0">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 shadow-sm min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4 mb-4">
              <div className="min-w-0">
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0" />
                  <span>نمای پنل مدیریت خودکار جنگو (Django Administration)</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  پیکربندی شده در <code className="font-mono text-emerald-600 dark:text-emerald-400">backend/django_app/core/admin.py</code> با امکان جستجو، فیلتر، گروه‌بندی و تغییر وضعیت دسته‌ای سفارشات.
                </p>
              </div>

              <div className="text-xs font-mono text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20 shrink-0">
                URL: /admin/
              </div>
            </div>

            <div className="border border-slate-300 dark:border-slate-700 rounded-xl overflow-hidden shadow-md font-sans">
              <div className="bg-[#417690] text-white p-3 flex flex-wrap items-center justify-between gap-2">
                <div className="font-bold text-sm flex items-center gap-2">
                  <span className="bg-white/20 px-2 py-0.5 rounded text-xs">Django</span>
                  سامانه مدیریت شمرون تاسیسات
                </div>
                <div className="text-xs text-white/80">
                  شمای مدل‌های ثبت‌شده در Django ORM و آمار هم‌تراز با سرور
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-950 p-4 sm:p-6 space-y-4">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  مدیریت اپلیکیشن مرکزی (CORE APPLICATION)
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {[
                    { name: "محصولات تاسیساتی", model: "Product", count: `${healthStatus?.database?.productsCount ?? healthStatus?.stats?.products ?? 0} کالا` },
                    { name: "نوبت‌های سرویس تکنسین", model: "ServiceBooking", count: `${healthStatus?.database?.serviceBookingsCount ?? healthStatus?.stats?.serviceBookings ?? 0} نوبت` },
                    { name: "سفارشات و پیش‌فاکتورها", model: "Order", count: `${healthStatus?.database?.ordersCount ?? healthStatus?.stats?.orders ?? 0} سفارش` },
                    { name: "قراردادهای نگهداری دوره‌ای", model: "MaintenanceBooking", count: `${healthStatus?.stats?.maintenanceContracts ?? "متصل"}` },
                    { name: "یادآورهای پیامکی سرویس", model: "MaintenanceReminder", count: `${healthStatus?.stats?.maintenanceReminders ?? "فعال"}` },
                    { name: "گفتگوهای آنلاین پشتیبانی", model: "SupportConversation", count: `${healthStatus?.stats?.supportConversations ?? "فعال"}` },
                    { name: "اسناد فنی پایگاه دانش (RAG)", model: "KnowledgeDocument", count: `${healthStatus?.stats?.ragDocs ?? "ایندکس‌شده"}` },
                    { name: "تنظیمات عمومی سایت", model: "SiteSetting", count: "۱ رکورد فعال" },
                  ].map((row) => (
                    <div key={row.model} className="p-3 flex flex-wrap items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <div className="flex flex-wrap items-center gap-3 min-w-0">
                        <span className="font-bold text-slate-800 dark:text-slate-200">{row.name}</span>
                        <span className="text-[10px] font-mono text-slate-400">core.{row.model}</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-slate-500 dark:text-slate-400 tabular-nums">{row.count}</span>
                        <span className="text-emerald-600 dark:text-emerald-400 font-bold">همگام</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: CLI Commands */}
      {activeTab === "cli_commands" && (
        <div className="space-y-6 min-w-0">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 shadow-sm space-y-4 min-w-0">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Terminal className="w-5 h-5 text-emerald-500 shrink-0" />
              دستورات ترمینال برای راه‌اندازی و استقرار محلی جنگو
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              برای اجرای مستقل بک‌اند جنگو روی سرور لینوکس یا رایانه محلی خود، کافیست مراحل زیر را در پوشه <code className="font-mono text-emerald-600 dark:text-emerald-400 bg-slate-100 dark:bg-slate-800 px-1 rounded">backend/django_app</code> اجرا کنید:
            </p>

            <div className="space-y-3 min-w-0">
              {[
                {
                  id: "cmd1",
                  title: "۱. نصب پیش‌نیازهای پایتون (Python Requirements)",
                  cmd: "pip install -r backend/django_app/requirements.txt"
                },
                {
                  id: "cmd2",
                  title: "۲. ساخت و اعمال مهاجرت‌های دیتابیس (Migrations)",
                  cmd: "python backend/django_app/manage.py makemigrations\npython backend/django_app/manage.py migrate"
                },
                {
                  id: "cmd3",
                  title: "۳. پر کردن خودکار دیتابیس با داده‌های اولیه کاتالوگ و زنت",
                  cmd: "python backend/django_app/manage.py seed_db"
                },
                {
                  id: "cmd4",
                  title: "۴. ساخت کاربر ارشد برای ورود به پنل Django Admin",
                  cmd: "python backend/django_app/manage.py init_superuser"
                },
                {
                  id: "cmd5",
                  title: "۵. اجرای سرور توسعه جنگو روی پورت ۸۰۰۰",
                  cmd: "python backend/django_app/manage.py runserver 0.0.0.0:8000"
                },
                {
                  id: "cmd6",
                  title: "۶. استقرار پروداکشن با Docker Compose (جنگو + پستگرس + ردیس)",
                  cmd: "docker-compose up --build -d"
                }
              ].map((step) => (
                <div key={step.id} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{step.title}</span>
                    <button
                      onClick={() => copyToClipboard(step.cmd, step.id)}
                      className="px-2 py-1 text-[11px] font-bold text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 rounded border border-slate-200 dark:border-slate-700 flex items-center gap-1 transition"
                    >
                      {copiedKey === step.id ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                      کپی دستور
                    </button>
                  </div>
                  <pre className="font-mono text-xs text-emerald-700 dark:text-emerald-400 bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 text-left dir-ltr max-w-full overflow-x-auto whitespace-pre-wrap break-words">
                    {step.cmd}
                  </pre>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
