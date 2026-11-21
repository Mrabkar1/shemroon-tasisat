import React, { useState, useEffect } from "react";
import {
  Wrench,
  ShieldCheck,
  Calendar,
  AlertTriangle,
  Clock,
  Phone,
  CheckCircle2,
  FileText,
  Activity,
  Layers,
  Sparkles,
  ArrowRight,
  Calculator,
  Search,
  RotateCcw,
  User,
  MapPin,
  HelpCircle,
  Building,
  Check,
  ChevronLeft,
  ChevronRight,
  Flame,
  Droplet,
  Fan,
  Cpu,
  Info,
  BellRing,
} from "lucide-react";
import { MaintenanceBooking, Product } from "../types";
import MaintenanceCalendar from "./MaintenanceCalendar";
import SmartMaintenanceReminders from "./SmartMaintenanceReminders";
import AlertBanner from "./common/AlertBanner";

interface MaintenanceViewProps {
  onNavigateTab?: (tab: string) => void;
  onAddToCart?: (product: Product) => void;
}

const EQUIPMENT_OPTIONS = [
  { id: "zent", label: "دستگاه زنت کوپل مستقیم شمرون تاسیسات (افقی / عمودی)", icon: Fan, desc: "سیستم دوفصلی سرمایش تبخیری و گرمایش آبگرم با استراکچر آلومینیوم ۳ سانتی" },
  { id: "chiller", label: "مینی‌چیلر و چیلر تراکمی / اسکرال", icon: Droplet, desc: "سیستم سرمایش مرکزی، اواپراتور پوسته-لوله یا صفحه‌ای، مبرد R410A" },
  { id: "fancoil", label: "فن‌کویل سقفی توکار و کانالی", icon: Fan, desc: "کویل‌های مسی سه‌ردیفه، بلوورهای کم‌صدا و شیرهای کنترلی برقی" },
  { id: "water_ro", label: "سیستم تصفیه آب صنعتی و خانگی ۶ مرحله‌ای", icon: Droplet, desc: "ممبران اسمز معکوس FILMTEC، فیلترهای سرامیکی دالتون و پمپ فشار بالا" },
  { id: "package_boiler", label: "پکیج چگالشی و موتورخانه مرکزی", icon: Flame, desc: "مبدل‌های حرارتی، پمپ‌های خطی اینورتر، دیگ و مشعل استاندارد" },
  { id: "smart_thermostat", label: "ترموستات لمسی و اتوماسیون هوشمند", icon: Cpu, desc: "سیستم‌های کنترل دیجیتال ۵ سرعته، سنسورهای دمای محیطی و وای‌فای" },
];

const SERVICE_TASKS = [
  { id: "seasonal_spring", title: "سرویس دوره‌ای راه‌اندازی بهاره (آماده‌سازی سرمایش)", badge: "پرتقاضا" },
  { id: "seasonal_autumn", title: "سرویس و آماده‌سازی پاییزه (راه‌اندازی گرمایش و تخلیه آب)", badge: "فصلی" },
  { id: "urgent_breakdown", title: "تعمیرات اضطراری و رفع عیب فوری (خاموشی، نشتی یا صدای نامتعارف)", badge: "اعزام فوری" },
  { id: "cellulose_replacement", title: "شستشو یا تعویض پد سلولزی ۱۰ و ۱۵ سانت فنلاندی", badge: "بازدهی بالا" },
  { id: "descaling", title: "رسوب‌زدایی و اسیدشویی شیمیایی کویل‌ها و مبدل‌ها (دیسکلر استاندارد)", badge: "تخصصی" },
  { id: "gas_charge", title: "نشت‌یابی دیجیتال، وکیوم و شارژ گاز مبرد R410a / R22", badge: "گارانتی‌دار" },
  { id: "pm_contract", title: "عقد قرارداد نگهداری پیشگیرانه سالیانه (پایش ماهانه پروژه‌ها)", badge: "ویژه مدیران ساختمان" },
];

const PM_CONTRACT_TIERS = [
  {
    id: "silver",
    title: "پلن نقره‌ای فصلی",
    sub: "ویژه منازل مسکونی و ویلاها",
    priceText: "از ۲,۸۰۰,۰۰۰ تومان",
    period: "سالانه (۲ نوبت جامع)",
    highlight: false,
    color: "border-slate-300 dark:border-slate-700",
    features: [
      "۲ نوبت بازدید جامع (فروردین و مهر ماه)",
      "شستشوی مدار آب و پدهای سلولزی زنت",
      "آچارکشی دینام، بالانس فن کوپل مستقیم و روانکاری",
      "تست نشتی مدار گرمایش و سنسورهای ترموستات",
      "۱۰٪ تخفیف خرید قطعات یدکی و فیلترها",
      "پشتیبانی فنی تلفنی رایگان در طول سال",
    ],
  },
  {
    id: "gold",
    title: "پلن طلایی پیشگیرانه VIP",
    sub: "پیشنهاد ویژه آپارتمان‌ها و مجتمع‌ها",
    priceText: "از ۵,۹۰۰,۰۰۰ تومان",
    period: "سالانه (۴ نوبت فصلی + ۲ اعزام رایگان)",
    highlight: true,
    color: "border-[#E0680E] ring-2 ring-[#E0680E]/40",
    features: [
      "۴ نوبت سرویس منظم دوره‌ای در هر فصل",
      "۲ نوبت اعزام اضطراری رایگان در صورت بروز هرگونه خرابی",
      "پایش گاز چیلر، فشار هیدرولیک و آنتی‌فریز",
      "تست جریان الکتریکی و سلامت تابلو برق",
      "اولویت اول اعزام تکنسین (کمتر از ۳ ساعت)",
      "ضمانت کتبی کارکرد بدون وقفه تجهیزات",
      "۲۰٪ تخفیف ویژه قطعات یدکی فابریک شمرون تاسیسات",
    ],
  },
  {
    id: "diamond",
    title: "پلن الماس صنعتی و برجی",
    sub: "ویژه برج‌ها، مجتمع‌های تجاری و کارخانجات",
    priceText: "استعلام پروژه",
    period: "ماهانه (۱۲ نوبت پایش مستمر)",
    highlight: false,
    color: "border-teal-500/60 dark:border-teal-600/60",
    features: [
      "۱۲ نوبت بازدید ماهانه توسط مهندس ارشد تاسیسات",
      "ترموگرافی فروسرخ تابلوهای برق و یاتاقان‌ها",
      "آنالیز ارتعاشات دینام و فن‌های هوادهی زنت صنعتی",
      "پایش مستمر سختی آب و سیستم تزریق مواد ضد رسوب",
      "خط تلفن اختصاصی ۲۴ ساعته و اعزام تکنسین زیر ۹۰ دقیقه",
      "تهیه شناسنامه فنی دیجیتال و لاگ‌بوک ماهانه تجهیزات",
    ],
  },
];

const DIAGNOSTIC_GUIDES = [
  {
    equipment: "دستگاه زنت (Zent)",
    symptom: "زنت روشن است و باد می‌زند اما سرمایش مطلوب نیست",
    causes: [
      "خشک ماندن بخشی از پدهای سلولزی به دلیل گرفتگی نازل‌های توزیع آب",
      "خرابی یا سوختن پمپ آب مستغرق داخل تشتک زنت",
      "تنظیم نبودن فلوتر شناور و پایین بودن سطح آب تشتک",
      "اشباع شدن و رسوب شدید پد سلولزی بعد از استفاده طولانی",
    ],
    diyAdvice: "شیر اصلی آب ورودی به زنت را بازرسی کنید. شناور تشتک را تکان دهید تا از باز بودن مسیر آب اطمینان یابید.",
    techAction: "رسوب‌زدایی نازل‌ها، تنظیم شیب ناودان توزیع، بررسی آمپراژ پمپ آب و تعویض پد سلولزی در صورت کلسیفیکاسیون.",
    defaultTask: "سرویس دوره‌ای راه‌اندازی بهاره (آماده‌سازی سرمایش)",
  },
  {
    equipment: "دستگاه زنت (Zent)",
    symptom: "لرزش یا صدای غیرعادی (هووهوو) هنگام کارکرد فن",
    causes: [
      "عدم تعادل دینامیکی پروانه فن به علت نشست گرد و غبار یا رسوب روی پره‌ها",
      "شل شدن پیچ‌های شاسی یا پایه‌های لاستیکی لرزه‌گیر موتور",
      "سایش برینگ‌های الکتروموتور کوپل مستقیم ضدآب",
    ],
    diyAdvice: "دستگاه را موقتاً خاموش کنید تا از آسیب رسیدن به شفت الکتروموتور جلوگیری شود.",
    techAction: "شستشوی پروانه با واترپت، بالانس استاتیکی و دینامیکی فن، تعویض بلبرینگ‌های آب‌بند IP55 و محکم‌سازی اتصالات.",
    defaultTask: "تعمیرات اضطراری و رفع عیب فوری (خاموشی، نشتی یا صدای نامتعارف)",
  },
  {
    equipment: "مینی چیلر و چیلر",
    symptom: "چیلر خطای High Pressure (HP) می‌دهد و کمپرسور قطع می‌کند",
    causes: [
      "کثیفی شدید کویل‌های کندانسور هوایی به خاطر گرد و خاک و پرز درختان",
      "سوختن یا قطع بودن دور تند فن کندانسور چیلر",
      "دمای محیطی بسیار بالا و گردش هوای ناکافی اطراف دستگاه",
    ],
    diyAdvice: "بررسی کنید که مانعی روی فن بالایی چیلر قرار نگرفته باشد و مسیر تهویه آزاد باشد.",
    techAction: "شستشوی فین‌های کندانسور با کارواش فشار استاندارد، بررسی سنسور پرشر سوئیچ دانفوس و تست آمپر فن‌ها.",
    defaultTask: "رسوب‌زدایی و اسیدشویی شیمیایی کویل‌ها و مبدل‌ها (دیسکلر استاندارد)",
  },
  {
    equipment: "دستگاه تصفیه آب ۶ مرحله‌ای",
    symptom: "کاهش شدید خروجی آب تصفیه یا طعم و بوی نامناسب آب",
    causes: [
      "کیپ شدن فیلترهای پلی‌پروپیلن (PP) مرحله اول و کربن فعال",
      "کاهش باد یا پارگی دیافراگم مخزن ذخیره تحت فشار",
      "رسوب‌گرفتگی ممبران اسمز معکوس FILMTEC و افت TDS",
    ],
    diyAdvice: "میزان گیج فشار آب را هنگام باز بودن شیر تصفیه بررسی کنید. اگر فشار زیر ۴ بار است، فیلترها کیپ شده‌اند.",
    techAction: "سنجش TDS آب خروجی، تست فشار باد مخزن روی ۶ الی ۸ PSI، تعویض دوره‌ای پک فیلترها و تست شیر چهارطرفه اتوماتیک.",
    defaultTask: "سرویس دوره‌ای راه‌اندازی بهاره (آماده‌سازی سرمایش)",
  },
];

export default function MaintenanceView({ onNavigateTab, onAddToCart }: MaintenanceViewProps) {
  const [activeTab, setActiveTab] = useState<"booking" | "calendar" | "diagnostics" | "plans" | "calculator" | "tracking" | "reminders">("booking");

  // Form states
  const [selectedEquipment, setSelectedEquipment] = useState(EQUIPMENT_OPTIONS[0].label);
  const [selectedTask, setSelectedTask] = useState(SERVICE_TASKS[0].title);
  const [urgency, setUrgency] = useState<"normal" | "urgent" | "emergency">("normal");
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientCity, setClientCity] = useState("تهران");
  const [clientAddress, setClientAddress] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [preferredShift, setPreferredShift] = useState("صبح (۸ الی ۱۲)");
  const [clientNotes, setClientNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccessBooking, setSubmitSuccessBooking] = useState<MaintenanceBooking | null>(null);

  // Bookings state for calendar and stats
  const [bookingsList, setBookingsList] = useState<MaintenanceBooking[]>([]);
  const [selectedBookingDetail, setSelectedBookingDetail] = useState<MaintenanceBooking | null>(null);

  // Tracking tab
  const [trackingQuery, setTrackingQuery] = useState("");
  const [trackedBooking, setTrackedBooking] = useState<MaintenanceBooking | null>(null);
  const [trackingSearched, setTrackingSearched] = useState(false);

  // Calculator states
  const [calcPropertyType, setCalcPropertyType] = useState<"apartment" | "villa" | "commercial" | "industrial">("apartment");
  const [calcUnitCount, setCalcUnitCount] = useState<number>(1);
  const [calcEquipmentType, setCalcEquipmentType] = useState<"zent" | "chiller" | "package">("zent");
  const [calcFrequency, setCalcFrequency] = useState<"one_time" | "seasonal" | "annual">("seasonal");

  // Load bookings
  const loadBookings = async () => {
    try {
      const res = await fetch("/api/maintenance-bookings");
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.bookings)) {
          setBookingsList(data.bookings);
          return;
        }
      }
    } catch {
      // Fallback local storage
    }
    const saved = localStorage.getItem("behafarin_service_requests");
    if (saved) {
      try {
        setBookingsList(JSON.parse(saved));
      } catch {
        // ignore
      }
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  // Form submission handler
  const handleSubmitBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!clientName.trim() || !clientPhone.trim() || !preferredDate.trim() || !clientAddress.trim()) {
      setSubmitError("لطفاً کلیه فیلدهای نام و نام‌خانوادگی، شماره تماس، تاریخ مورد نظر و نشانی دقیق را وارد نمایید.");
      return;
    }

    const normalizedPhone = clientPhone
      .trim()
      .replace(/[\u06F0-\u06F9]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 1776))
      .replace(/[\u0660-\u0669]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 1632));

    if (!/^09\d{9}$/.test(normalizedPhone)) {
      setSubmitError("شماره موبایل نامعتبر است. لطفاً شماره را ۱۱ رقمی و به صورت ۰۹۱۲xxxxxxx وارد فرمایید.");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        fullName: clientName.trim(),
        phoneNumber: normalizedPhone,
        city: clientCity,
        equipmentType: selectedEquipment,
        equipmentModel: selectedTask,
        serviceType: "maintenance",
        serviceTypeLabel: selectedTask,
        maintenancePlan: urgency === "emergency" ? "one_time" : "seasonal",
        urgencyLevel: urgency,
        preferredDate: preferredDate.trim(),
        preferredTime: preferredShift,
        address: clientAddress.trim(),
        description: clientNotes.trim() ? `[تعمیر و نگهداری] ${clientNotes}` : "درخواست سرویس و نگهداری تجهیزات",
      };

      const res = await fetch("/api/maintenance-bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success && data.booking) {
        setSubmitSuccessBooking(data.booking);
        const updated = [data.booking, ...bookingsList];
        setBookingsList(updated);
        localStorage.setItem("behafarin_service_requests", JSON.stringify(updated));
      } else {
        throw new Error(data.error || "خطا در ثبت نوبت");
      }
    } catch {
      // Offline fallback
      const randomCode = `BF-${Math.floor(100000 + Math.random() * 900000)}`;
      const fallbackBooking: MaintenanceBooking = {
        id: "mb-" + Date.now().toString(36),
        fullName: clientName.trim(),
        phoneNumber: normalizedPhone,
        city: clientCity,
        equipmentType: selectedEquipment,
        serviceType: "maintenance",
        serviceTypeLabel: selectedTask,
        preferredDate: preferredDate.trim(),
        preferredTime: preferredShift,
        address: clientAddress.trim(),
        description: clientNotes.trim() || "درخواست ثبت‌شده در سامانه تعمیر و نگهداری",
        trackingCode: randomCode,
        status: "pending",
        createdAt: new Date().toLocaleDateString("fa-IR"),
      };
      setSubmitSuccessBooking(fallbackBooking);
      const updated = [fallbackBooking, ...bookingsList];
      setBookingsList(updated);
      localStorage.setItem("behafarin_service_requests", JSON.stringify(updated));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSelectDiagnosticProblem = (guide: typeof DIAGNOSTIC_GUIDES[0]) => {
    setSelectedEquipment(EQUIPMENT_OPTIONS.find((e) => guide.equipment.includes("زنت") ? e.id === "zent" : guide.equipment.includes("چیلر") ? e.id === "chiller" : e.id === "water_ro")?.label || guide.equipment);
    setSelectedTask(guide.defaultTask);
    setClientNotes(`شرح عیب انتخابی از دیاگ آنلاین: ${guide.symptom}`);
    setActiveTab("booking");
    window.scrollTo({ top: 300, behavior: "smooth" });
  };

  const handleSelectPlan = (tier: typeof PM_CONTRACT_TIERS[0]) => {
    setSelectedTask(`قرارداد ${tier.title} (${tier.period})`);
    setClientNotes(`درخواست عقد قرارداد نگهداری دوره ای: ${tier.title}`);
    setActiveTab("booking");
    window.scrollTo({ top: 300, behavior: "smooth" });
  };

  const handleSearchTracking = async (e: React.FormEvent) => {
    e.preventDefault();
    setTrackingSearched(true);
    const code = trackingQuery.trim().toUpperCase();
    if (!code) return;

    try {
      const res = await fetch(`/api/maintenance-bookings/${encodeURIComponent(code)}`);
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.booking) {
          setTrackedBooking(data.booking);
          return;
        }
      }
    } catch {
      // ignore
    }

    const found = bookingsList.find(
      (b) => b.trackingCode?.toUpperCase() === code || b.id.toUpperCase() === code
    );
    setTrackedBooking(found || null);
  };

  // Calculator cost breakdown calculation
  const calculateEstimate = () => {
    let basePricePerUnit = 850000;
    if (calcEquipmentType === "zent") basePricePerUnit = 950000;
    if (calcEquipmentType === "chiller") basePricePerUnit = 1850000;
    if (calcEquipmentType === "package") basePricePerUnit = 750000;

    let propertyMultiplier = 1;
    if (calcPropertyType === "villa") propertyMultiplier = 1.25;
    if (calcPropertyType === "commercial") propertyMultiplier = 1.35;
    if (calcPropertyType === "industrial") propertyMultiplier = 1.6;

    let frequencyMultiplier = 1;
    if (calcFrequency === "seasonal") frequencyMultiplier = 1.8; // ۲ نوبت در سال با ۱۰٪ تخفیف تجمیعی
    if (calcFrequency === "annual") frequencyMultiplier = 3.2; // ۴ نوبت در سال با ۲۰٪ تخفیف

    const subtotal = Math.round(basePricePerUnit * calcUnitCount * propertyMultiplier * frequencyMultiplier);
    return subtotal;
  };

  return (
    <div className="min-h-screen bg-[#faf9f6] dark:bg-[#0a151e] text-slate-800 dark:text-slate-100 transition-colors py-6 sm:py-10 min-w-0">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-6 sm:space-y-8 min-w-0">
        
        {/* Top Hero Banner */}
        <div className="relative rounded-3xl bg-gradient-to-br from-[#112532] via-[#183142] to-[#0e1e29] border border-[#88A5B7]/25 p-5 sm:p-8 lg:p-10 text-white shadow-2xl overflow-hidden min-w-0">
          <div className="absolute top-0 left-0 w-96 h-96 bg-[#E0680E]/15 rounded-full blur-3xl pointer-events-none -translate-x-20 -translate-y-20" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-[#F4B044]/15 rounded-full blur-3xl pointer-events-none translate-x-20 translate-y-20" />

          <div className="relative z-10 space-y-6 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-[#F4B044]">
                <Wrench className="w-4 h-4 text-[#E0680E] shrink-0" />
                <span>مرکز تخصصی تعمیرات، اورهال و نگهداری پیشگیرانه (PM)</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href="tel:02128424135"
                  className="px-4 py-2 rounded-xl bg-[#E0680E] hover:bg-[#c6580a] text-white text-xs font-bold transition-all shadow-md flex items-center gap-2"
                >
                  <Phone className="w-4 h-4 shrink-0" />
                  <span>خط اعزام فوری: ۰۲۱-۲۸۴۲۴۱۳۵</span>
                </a>
              </div>
            </div>

            <div className="space-y-3 max-w-3xl">
              <h1 className="text-[clamp(1.25rem,1.05rem+1.15vw,2.25rem)] font-extrabold tracking-tight text-white leading-tight">
                تعمیر و نگهداری تخصصی <span className="text-[#F4B044]">دستگاه زنت</span>، چیلر و موتورخانه
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-light">
                نگهداری سیستم‌های سرمایش و گرمایش تضمین‌کننده آسایش ساکنین و کاهش مصرف برق و گاز است. مجموعه شمرون تاسیسات با تجهیزات تخصصی بالانس دینامیکی فن، نشت‌یابی دیجیتال مبرد، تامین مستقیم پد سلولزی ۱۰ و ۱۵ سانت و قطعات فابریک در تمامی مناطق تهران و البرز در خدمت شماست.
              </p>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 pt-2 border-t border-[#88A5B7]/20">
              <div className="bg-white/5 rounded-2xl p-3 border border-white/10">
                <span className="text-xs text-[#88A5B7] block">میانگین زمان اعزام تکنسین</span>
                <span className="text-base sm:text-lg font-black text-white block mt-0.5">کمتر از ۴۵ دقیقه</span>
              </div>
              <div className="bg-white/5 rounded-2xl p-3 border border-white/10">
                <span className="text-xs text-[#88A5B7] block">پروژه‌های تحت پوشش PM</span>
                <span className="text-base sm:text-lg font-black text-[#F4B044] block mt-0.5">+۱۲۰۰ واحد فعال</span>
              </div>
              <div className="bg-white/5 rounded-2xl p-3 border border-white/10">
                <span className="text-xs text-[#88A5B7] block">ضمانت کتبی خدمات و قطعات</span>
                <span className="text-base sm:text-lg font-black text-white block mt-0.5">۶ ماه بی‌قیدوشرط</span>
              </div>
              <div className="bg-white/5 rounded-2xl p-3 border border-white/10">
                <span className="text-xs text-[#88A5B7] block">تکنسین‌های دارای گواهی</span>
                <span className="text-base sm:text-lg font-black text-emerald-400 block mt-0.5">۱۰۰٪ تایید صلاحیت</span>
              </div>
            </div>
          </div>
        </div>

        {/* Section Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-slate-200 dark:border-slate-800 max-w-full min-w-0">
          <button
            type="button"
            onClick={() => setActiveTab("booking")}
            className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer border ${
              activeTab === "booking"
                ? "bg-[#E0680E] text-white border-[#E0680E] shadow-md shadow-[#E0680E]/20"
                : "bg-white dark:bg-[#112532] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-[#88A5B7]/20 hover:border-[#E0680E]/50"
            }`}
          >
            <Wrench className="w-4 h-4" />
            <span>فرم رزرو آنلاین تعمیرات و سرویس</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("calendar")}
            className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer border ${
              activeTab === "calendar"
                ? "bg-[#E0680E] text-white border-[#E0680E] shadow-md shadow-[#E0680E]/20"
                : "bg-white dark:bg-[#112532] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-[#88A5B7]/20 hover:border-[#E0680E]/50"
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>تقویم هوشمند نوبت‌دهی (تاریخ‌های خالی)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("diagnostics")}
            className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer border ${
              activeTab === "diagnostics"
                ? "bg-[#E0680E] text-white border-[#E0680E] shadow-md shadow-[#E0680E]/20"
                : "bg-white dark:bg-[#112532] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-[#88A5B7]/20 hover:border-[#E0680E]/50"
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>چک‌لیست عیب‌یابی و دیاگ هوشمند</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("plans")}
            className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer border ${
              activeTab === "plans"
                ? "bg-[#E0680E] text-white border-[#E0680E] shadow-md shadow-[#E0680E]/20"
                : "bg-white dark:bg-[#112532] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-[#88A5B7]/20 hover:border-[#E0680E]/50"
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>پلن‌ها و قراردادهای نگهداری سالیانه</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("calculator")}
            className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer border ${
              activeTab === "calculator"
                ? "bg-[#E0680E] text-white border-[#E0680E] shadow-md shadow-[#E0680E]/20"
                : "bg-white dark:bg-[#112532] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-[#88A5B7]/20 hover:border-[#E0680E]/50"
            }`}
          >
            <Calculator className="w-4 h-4" />
            <span>تخمین تعرفه و هزینه سرویس</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("tracking")}
            className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer border ${
              activeTab === "tracking"
                ? "bg-[#E0680E] text-white border-[#E0680E] shadow-md shadow-[#E0680E]/20"
                : "bg-white dark:bg-[#112532] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-[#88A5B7]/20 hover:border-[#E0680E]/50"
            }`}
          >
            <Search className="w-4 h-4" />
            <span>پیگیری پرونده با کد رهگیری</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("reminders")}
            className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer border ${
              activeTab === "reminders"
                ? "bg-[#E0680E] text-white border-[#E0680E] shadow-md shadow-[#E0680E]/20"
                : "bg-white dark:bg-[#112532] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-[#88A5B7]/20 hover:border-[#E0680E]/50"
            }`}
          >
            <BellRing className="w-4 h-4 text-[#F4B044]" />
            <span>سامانه یادآور هوشمند و پیامک</span>
            <span className="px-1.5 py-0.5 rounded-md text-[9px] font-black bg-[#F4B044] text-[#112532]">
              SMS
            </span>
          </button>
        </div>

        {/* TAB 1: BOOKING FORM */}
        {activeTab === "booking" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start min-w-0">
            
            {/* Form Column */}
            <div className="lg:col-span-8 min-w-0 bg-white dark:bg-[#112532] rounded-3xl p-4 sm:p-6 lg:p-8 border border-slate-200 dark:border-[#88A5B7]/20 shadow-xl space-y-6">
              
              {submitSuccessBooking ? (
                <div className="p-6 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-500/30 space-y-5 animate-fade-in text-center sm:text-right">
                  <div className="w-14 h-14 mx-auto sm:mx-0 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shadow-lg">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-emerald-800 dark:text-emerald-300">
                      درخواست تعمیر و نگهداری با موفقیت ثبت گردید
                    </h3>
                    <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-1">
                      اطلاعات به واحد دیسپچینگ شمرون تاسیسات ارسال شد. کارشناس مربوطه ظرف مدت حداکثر ۳۰ دقیقه با شما تماس خواهد گرفت.
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-white dark:bg-[#0e1e29] border border-emerald-500/20 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <span className="text-xs text-slate-500 dark:text-slate-400">کد اختصاصی رهگیری نوبت:</span>
                    <span className="font-mono text-base font-black text-[#E0680E] bg-[#E0680E]/10 px-3 py-1 rounded-lg">
                      {submitSuccessBooking.trackingCode}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs text-slate-600 dark:text-slate-300">
                    <div>
                      <span className="text-slate-400 block text-[10px]">مشتری:</span>
                      <strong>{submitSuccessBooking.fullName}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">تاریخ حضور:</span>
                      <strong>{submitSuccessBooking.preferredDate}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">شیفت مراجعه:</span>
                      <strong>{submitSuccessBooking.preferredTime}</strong>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitSuccessBooking(null);
                        setClientName("");
                        setClientPhone("");
                        setPreferredDate("");
                        setClientAddress("");
                        setClientNotes("");
                      }}
                      className="px-4 py-2 rounded-xl bg-[#E0680E] hover:bg-[#c6580a] text-white text-xs font-bold transition-all cursor-pointer"
                    >
                      ثبت درخواست جدید
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTrackingQuery(submitSuccessBooking.trackingCode);
                        setActiveTab("tracking");
                      }}
                      className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-bold hover:bg-slate-300 transition-all cursor-pointer"
                    >
                      مشاهده در صفحه پیگیری
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmitBooking} className="space-y-6">
                  
                  {submitError && (
                    <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-500/30 text-red-700 dark:text-red-300 text-xs flex items-center gap-3">
                      <AlertTriangle className="w-5 h-5 shrink-0" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
                    <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <Wrench className="w-5 h-5 text-[#E0680E]" />
                      <span>مشخصات دستگاه و نوع درخواست تعمیر / سرویس</span>
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-[#88A5B7] mt-1">
                      دستگاه مورد نظر را مشخص نمایید تا مناسب‌ترین تکنسین به همراه قطعات یدکی اختصاصی اعزام شود.
                    </p>
                  </div>

                  {/* 1. Equipment Selection */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                      دستگاه نیازمند تعمیر یا نگهداری: *
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {EQUIPMENT_OPTIONS.map((item) => {
                        const Icon = item.icon;
                        const isSelected = selectedEquipment === item.label;
                        return (
                          <div
                            key={item.id}
                            onClick={() => setSelectedEquipment(item.label)}
                            className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-start gap-3 ${
                              isSelected
                                ? "bg-[#E0680E]/10 border-[#E0680E] text-slate-900 dark:text-white shadow-sm ring-1 ring-[#E0680E]/40"
                                : "bg-slate-50 dark:bg-[#0e1e29] border-slate-200 dark:border-[#88A5B7]/20 hover:border-slate-300"
                            }`}
                          >
                            <div className={`p-2 rounded-xl shrink-0 ${isSelected ? "bg-[#E0680E] text-white" : "bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300"}`}>
                              <Icon className="w-4 h-4" />
                            </div>
                            <div className="space-y-0.5">
                              <span className="text-xs font-bold block">{item.label}</span>
                              <span className="text-[10px] text-slate-500 dark:text-[#88A5B7] line-clamp-1">{item.desc}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* 2. Service Task Selection */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                      نوع عملیات سرویس و نگهداری: *
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {SERVICE_TASKS.map((task) => {
                        const isSelected = selectedTask === task.title;
                        return (
                          <div
                            key={task.id}
                            onClick={() => setSelectedTask(task.title)}
                            className={`p-3 rounded-xl border cursor-pointer transition-all flex flex-wrap items-center justify-between gap-2 text-xs font-medium min-w-0 ${
                              isSelected
                                ? "bg-[#183142] text-white border-[#E0680E] shadow-sm"
                                : "bg-slate-50 dark:bg-[#0e1e29] border-slate-200 dark:border-[#88A5B7]/15 hover:bg-slate-100 dark:hover:bg-slate-800"
                            }`}
                          >
                            <span className="min-w-0 flex-1">{task.title}</span>
                            <span className={`text-[10px] px-1.5 py-0.5 rounded-md shrink-0 ${isSelected ? "bg-[#E0680E] text-white" : "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300"}`}>
                              {task.badge}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* 3. Urgency Selection */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                      سطح فوریت اعزام تکنسین:
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
                      <button
                        type="button"
                        onClick={() => setUrgency("normal")}
                        className={`p-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                          urgency === "normal"
                            ? "bg-slate-800 text-white border-slate-700"
                            : "bg-slate-50 dark:bg-[#0e1e29] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
                        }`}
                      >
                        عادی (طبق نوبت انتخابی)
                      </button>
                      <button
                        type="button"
                        onClick={() => setUrgency("urgent")}
                        className={`p-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                          urgency === "urgent"
                            ? "bg-amber-600 text-white border-amber-600 shadow-md"
                            : "bg-slate-50 dark:bg-[#0e1e29] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
                        }`}
                      >
                        فوری (زیر ۴ ساعت)
                      </button>
                      <button
                        type="button"
                        onClick={() => setUrgency("emergency")}
                        className={`p-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                          urgency === "emergency"
                            ? "bg-red-600 text-white border-red-600 shadow-md animate-pulse"
                            : "bg-slate-50 dark:bg-[#0e1e29] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
                        }`}
                      >
                        اضطراری (اعزام فوری ۲ ساعته)
                      </button>
                    </div>
                  </div>

                  {/* 4. Client Contact & Location */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300">نام و نام‌خانوادگی کارفرما: *</label>
                      <input
                        type="text"
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        placeholder="مثال: مهندس رضوانی"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-[#88A5B7]/30 bg-white dark:bg-[#0e1e29] text-xs focus:ring-2 focus:ring-[#E0680E] outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300">شماره همراه تماس: *</label>
                      <input
                        type="tel"
                        dir="ltr"
                        value={clientPhone}
                        onChange={(e) => setClientPhone(e.target.value)}
                        placeholder="0912xxxxxxx"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-[#88A5B7]/30 bg-white dark:bg-[#0e1e29] text-xs focus:ring-2 focus:ring-[#E0680E] outline-none text-right"
                      />
                    </div>
                  </div>

                  {/* 5. Date & Preferred Shift */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300">شهر / منطقه پروژه: *</label>
                      <select
                        value={clientCity}
                        onChange={(e) => setClientCity(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-[#88A5B7]/30 bg-white dark:bg-[#0e1e29] text-xs focus:ring-2 focus:ring-[#E0680E] outline-none"
                      >
                        <option value="تهران (شمال و شمیرانات)">تهران (شمال و شمیرانات)</option>
                        <option value="تهران (غرب و منطقه ۲۲)">تهران (غرب و منطقه ۲۲)</option>
                        <option value="تهران (شرق و تهرانپارس)">تهران (شرق و تهرانپارس)</option>
                        <option value="تهران (مرکز و بازار)">تهران (مرکز و بازار)</option>
                        <option value="تهران (جنوب و ری)">تهران (جنوب و ری)</option>
                        <option value="لواسانات و فشم">لواسانات و فشم</option>
                        <option value="پردیس و دماوند">پردیس و دماوند</option>
                        <option value="کرج و فردیس">کرج و فردیس</option>
                        <option value="شهریار و اندیشه">شهریار و اندیشه</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300">تاریخ پیشنهادی حضور: *</label>
                      <input
                        type="text"
                        value={preferredDate}
                        onChange={(e) => setPreferredDate(e.target.value)}
                        placeholder="مثال: ۱۴۰۵/۰۲/۱۵ یا امروز"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-[#88A5B7]/30 bg-white dark:bg-[#0e1e29] text-xs focus:ring-2 focus:ring-[#E0680E] outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300">شیفت زمانی مطلوب:</label>
                      <select
                        value={preferredShift}
                        onChange={(e) => setPreferredShift(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-[#88A5B7]/30 bg-white dark:bg-[#0e1e29] text-xs focus:ring-2 focus:ring-[#E0680E] outline-none"
                      >
                        <option value="صبح (۸ الی ۱۲)">صبح (۸ الی ۱۲)</option>
                        <option value="ظهر (۱۲ الی ۱۶)">ظهر (۱۲ الی ۱۶)</option>
                        <option value="عصر (۱۶ الی ۲۰)">عصر (۱۶ الی ۲۰)</option>
                        <option value="شبانه اضطراری (۲۰ الی ۲۴)">شبانه اضطراری (۲۰ الی ۲۴)</option>
                      </select>
                    </div>
                  </div>

                  {/* 6. Exact Address */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">نشانی دقیق محل استقرار دستگاه: *</label>
                    <textarea
                      rows={2}
                      value={clientAddress}
                      onChange={(e) => setClientAddress(e.target.value)}
                      placeholder="خیابان، پلاک، طبقه، شماره واحد یا موقعیت موتورخانه / پشت‌بام"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-[#88A5B7]/30 bg-white dark:bg-[#0e1e29] text-xs focus:ring-2 focus:ring-[#E0680E] outline-none"
                    />
                  </div>

                  {/* 7. Extra notes */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">توضیحات تکمیلی یا نشانه‌های خرابی (اختیاری):</label>
                    <textarea
                      rows={2}
                      value={clientNotes}
                      onChange={(e) => setClientNotes(e.target.value)}
                      placeholder="مثال: پد سلولزی ۳ سال تعویض نشده، صدای لرزش فن در دور بالا، ارور ترموستات، یا نشتی از شیر تخلیه"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-[#88A5B7]/30 bg-white dark:bg-[#0e1e29] text-xs focus:ring-2 focus:ring-[#E0680E] outline-none"
                    />
                  </div>

                  {/* Submit button */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#E0680E] to-[#F4B044] hover:from-[#c6580a] hover:to-[#e09e32] text-white font-extrabold text-sm shadow-xl transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      {isSubmitting ? (
                        <>
                          <Activity className="w-5 h-5 animate-spin" />
                          <span>در حال ثبت نوبت در پایگاه مرکزی...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-5 h-5" />
                          <span>ثبت رسمی درخواست تعمیر و نگهداری + صدور کد رهگیری</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Sidebar Information */}
            <div className="lg:col-span-4 min-w-0 space-y-6">
              
              {/* Emergency Box */}
              <div className="bg-gradient-to-br from-[#183142] to-[#0e1e29] text-white p-6 rounded-3xl border border-[#88A5B7]/25 shadow-xl space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-red-600/20 text-red-400 border border-red-500/30">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black">امداد سریع خرابی تاسیسات</h3>
                    <span className="text-[11px] text-[#88A5B7]">پوشش ۲۴ ساعته تمام نواحی تهران</span>
                  </div>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed font-light">
                  در صورت ترکیدگی لوله، نشتی شدید گاز مبرد یا سوختگی موتور زنت و خطرات جانی، با تلفن اضطراری تماس حاصل فرمایید.
                </p>
                <div className="pt-2">
                  <a
                    href="tel:02128424135"
                    className="w-full py-2.5 rounded-xl bg-[#E0680E] hover:bg-[#c6580a] text-white text-xs font-bold transition-all flex items-center justify-center gap-2"
                  >
                    <Phone className="w-4 h-4" />
                    <span>تماس اضطراری: ۰۲۱-۲۸۴۲۴۱۳۵</span>
                  </a>
                </div>
              </div>

              {/* Quality Checklist */}
              <div className="bg-white dark:bg-[#112532] p-6 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-md space-y-4">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#F4B044]" />
                  <span>تعهدات فنی شمرون تاسیسات در تعمیرات</span>
                </h3>
                <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>استفاده ۱۰۰٪ از قطعات فابریک و اورجینال شرکتی</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>صدور فاکتور رسمی و ضمانت‌نامه ۶ ماهه تعمیرات</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>شستشو و اسیدشویی استاندارد بدون خوردگی فلزات</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>تست کامل جریان الکتریکی و ایمنی کلید محافظ جان</span>
                  </li>
                </ul>
              </div>

              {/* Fast links to other tabs */}
              <div className="bg-slate-100 dark:bg-[#0e1e29] p-5 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-3">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">ابزارهای کمکی نگهداری:</span>
                <button
                  type="button"
                  onClick={() => setActiveTab("calendar")}
                  className="w-full text-right p-3 rounded-xl bg-white dark:bg-[#183142] hover:bg-[#E0680E]/10 border border-slate-200 dark:border-slate-700 text-xs font-bold transition-all flex items-center justify-between cursor-pointer"
                >
                  <span>مشاهده تقویم و شیفت‌های خالی</span>
                  <ChevronLeft className="w-4 h-4 text-slate-400" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("diagnostics")}
                  className="w-full text-right p-3 rounded-xl bg-white dark:bg-[#183142] hover:bg-[#E0680E]/10 border border-slate-200 dark:border-slate-700 text-xs font-bold transition-all flex items-center justify-between cursor-pointer"
                >
                  <span>عیب‌یابی سریع زنت و چیلر</span>
                  <ChevronLeft className="w-4 h-4 text-slate-400" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("plans")}
                  className="w-full text-right p-3 rounded-xl bg-white dark:bg-[#183142] hover:bg-[#E0680E]/10 border border-slate-200 dark:border-slate-700 text-xs font-bold transition-all flex items-center justify-between cursor-pointer"
                >
                  <span>قراردادهای نگهداری سالیانه مجتمع‌ها</span>
                  <ChevronLeft className="w-4 h-4 text-slate-400" />
                </button>
              </div>

            </div>

          </div>
        )}

        {/* TAB 2: INTERACTIVE CALENDAR */}
        {activeTab === "calendar" && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-[#112532] p-6 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-md">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-[#E0680E]" />
                    <span>تقویم جامع زمان‌بندی سرویسکاران و نوبت‌های خالی</span>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-[#88A5B7]">
                    برای رزرو سریع، می‌توانید روز مورد نظر خود را در تقویم انتخاب کنید تا مستقیماً به فرم ثبت نوبت هدایت شوید.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("booking")}
                  className="px-4 py-2 rounded-xl bg-[#E0680E] hover:bg-[#c6580a] text-white text-xs font-bold transition-all cursor-pointer shadow-sm self-start sm:self-auto"
                >
                  ثبت نوبت برای امروز
                </button>
              </div>
            </div>

            <MaintenanceCalendar
              bookings={bookingsList}
              onSelectBookingDetail={(b) => setSelectedBookingDetail(b)}
              onTrackBooking={(code) => {
                setTrackingQuery(code);
                setActiveTab("tracking");
                window.scrollTo({ top: 300, behavior: "smooth" });
              }}
              onRepeatService={(b) => {
                setSelectedEquipment(b.equipmentType || EQUIPMENT_OPTIONS[0].label);
                setSelectedTask(b.serviceTypeLabel || SERVICE_TASKS[0].title);
                setClientName(b.fullName);
                setClientPhone(b.phoneNumber);
                setClientCity(b.city);
                setClientAddress(b.address);
                setActiveTab("booking");
                window.scrollTo({ top: 300, behavior: "smooth" });
              }}
              onScheduleOnDate={(jalaliDate) => {
                setPreferredDate(jalaliDate);
                setActiveTab("booking");
                window.scrollTo({ top: 300, behavior: "smooth" });
              }}
            />

            {/* Selected Booking Modal / Detail preview */}
            {selectedBookingDetail && (
              <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
                <div className="bg-white dark:bg-[#112532] rounded-3xl max-w-lg w-full max-h-[90dvh] overflow-y-auto p-5 sm:p-6 border border-slate-200 dark:border-[#88A5B7]/30 shadow-2xl space-y-5 animate-scale-up text-right">
                  <div className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                    <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                      <FileText className="w-4 h-4 text-[#E0680E]" />
                      <span>شناسنامه نوبت سرویس</span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => setSelectedBookingDetail(null)}
                      className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div className="flex flex-wrap justify-between gap-2">
                      <span className="text-slate-500">کد رهگیری:</span>
                      <strong className="font-mono text-[#E0680E]">{selectedBookingDetail.trackingCode}</strong>
                    </div>
                    <div className="flex flex-wrap justify-between gap-2">
                      <span className="text-slate-500">نام متقاضی:</span>
                      <strong>{selectedBookingDetail.fullName}</strong>
                    </div>
                    <div className="flex flex-wrap justify-between gap-2">
                      <span className="text-slate-500">تاریخ و ساعت:</span>
                      <strong>{selectedBookingDetail.preferredDate} ({selectedBookingDetail.preferredTime})</strong>
                    </div>
                    <div className="flex flex-wrap justify-between gap-2">
                      <span className="text-slate-500">دستگاه و سرویس:</span>
                      <strong>{selectedBookingDetail.equipmentType || selectedBookingDetail.serviceTypeLabel}</strong>
                    </div>
                    <div className="flex flex-wrap justify-between gap-2">
                      <span className="text-slate-500">وضعیت نوبت:</span>
                      <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-500 font-bold">
                        {selectedBookingDetail.status === "completed" ? "انجام شده" : selectedBookingDetail.status === "in_progress" ? "تکنسین در محل" : "ثبت شده"}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-200 dark:border-slate-800">
                      <span className="text-[10px] text-slate-400 block mb-1">نشانی:</span>
                      <p className="text-slate-700 dark:text-slate-300">{selectedBookingDetail.address}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setSelectedBookingDetail(null)}
                      className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-bold cursor-pointer"
                    >
                      بستن
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTrackingQuery(selectedBookingDetail.trackingCode);
                        setSelectedBookingDetail(null);
                        setActiveTab("tracking");
                      }}
                      className="px-4 py-2 rounded-xl bg-[#E0680E] text-white text-xs font-bold cursor-pointer"
                    >
                      پیگیری زنده
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: DIAGNOSTICS & HEALTH CHECK */}
        {activeTab === "diagnostics" && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-[#112532] p-6 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-md">
              <div className="space-y-1">
                <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Activity className="w-5 h-5 text-[#E0680E]" />
                  <span>راهنمای عیب‌یابی سریع و دیاگ تخصصی تجهیزات شمرون تاسیسات</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-[#88A5B7]">
                  علت‌های شایع‌ترین مشکلات دستگاه‌های زنت، چیلر و تصفیه آب به همراه اقدامات اولیه شما و راهکار تخصصی تکنسین.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {DIAGNOSTIC_GUIDES.map((guide, idx) => (
                <div
                  key={idx}
                  className="bg-white dark:bg-[#112532] rounded-3xl p-6 border border-slate-200 dark:border-[#88A5B7]/20 shadow-lg space-y-4 hover:border-[#E0680E]/50 transition-all flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-1 rounded-lg bg-[#E0680E]/15 text-[#E0680E] font-bold text-xs">
                        {guide.equipment}
                      </span>
                      <span className="text-[10px] text-slate-400">کد راهنما: DIAG-0{idx + 1}</span>
                    </div>

                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                      «{guide.symptom}»
                    </h3>

                    <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block">علل محتمل فنی:</span>
                      <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                        {guide.causes.map((c, cIdx) => (
                          <li key={cIdx} className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#E0680E] mt-1.5 shrink-0" />
                            <span>{c}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-800 dark:text-amber-300 space-y-1">
                      <strong className="block text-[11px]">بررسی اولیه توسط مصرف‌کننده:</strong>
                      <p className="font-light">{guide.diyAdvice}</p>
                    </div>

                    <div className="p-3 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-xs text-blue-800 dark:text-blue-300 space-y-1">
                      <strong className="block text-[11px]">اقدام تخصصی تکنسین اعزامی:</strong>
                      <p className="font-light">{guide.techAction}</p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => handleSelectDiagnosticProblem(guide)}
                      className="w-full py-2.5 rounded-xl bg-[#E0680E] hover:bg-[#c6580a] text-white text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                    >
                      <Wrench className="w-4 h-4" />
                      <span>رزرو تکنسین جهت رفع قطعی این ایراد</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: PM CONTRACT TIERS */}
        {activeTab === "plans" && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-[#112532] p-6 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-md text-center max-w-3xl mx-auto space-y-2">
              <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center justify-center gap-2">
                <ShieldCheck className="w-6 h-6 text-[#E0680E]" />
                <span>قراردادهای جامع نگهداری پیشگیرانه سالیانه (PM Plans)</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-[#88A5B7]">
                با انتخاب پلن‌های نگهداری دوره‌ای شمرون تاسیسات، از خرابی‌های ناگهانی در اوج گرمای تابستان و سرمای زمستان جلوگیری کرده و عمر مفید کمپرسور و الکتروموتور را تا ۵۰٪ افزایش دهید.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {PM_CONTRACT_TIERS.map((tier) => (
                <div
                  key={tier.id}
                  className={`bg-white dark:bg-[#112532] rounded-3xl p-5 sm:p-7 border ${tier.color} shadow-xl flex flex-col justify-between space-y-6 relative overflow-hidden transition-all hover:scale-[1.01] min-w-0`}
                >
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="text-lg font-black text-slate-900 dark:text-white">{tier.title}</h3>
                        <span className="text-xs text-slate-500 dark:text-[#88A5B7]">{tier.sub}</span>
                      </div>
                      {tier.highlight && (
                        <div className="bg-gradient-to-r from-[#E0680E] to-[#F4B044] text-white text-[10px] font-black px-3 py-1 rounded-full shadow-md shrink-0">
                          محبوب‌ترین انتخاب
                        </div>
                      )}
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-100 dark:border-slate-800">
                      <span className="text-[10px] text-slate-400 block">هزینه دوره:</span>
                      <strong className="text-xl font-black text-[#E0680E] block">{tier.priceText}</strong>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400">{tier.period}</span>
                    </div>

                    <div className="space-y-2.5">
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-200 block">خدمات شامل پلن:</span>
                      <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                        {tier.features.map((feat, fIdx) => (
                          <li key={fIdx} className="flex items-start gap-2">
                            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={() => handleSelectPlan(tier)}
                      className={`w-full py-3 rounded-2xl text-xs font-black transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md ${
                        tier.highlight
                          ? "bg-[#E0680E] hover:bg-[#c6580a] text-white shadow-[#E0680E]/20"
                          : "bg-slate-800 hover:bg-slate-900 text-white dark:bg-slate-700 dark:hover:bg-slate-600"
                      }`}
                    >
                      <Wrench className="w-4 h-4" />
                      <span>انتخاب این پلن و ثبت قرارداد</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: COST CALCULATOR */}
        {activeTab === "calculator" && (
          <div className="max-w-4xl mx-auto bg-white dark:bg-[#112532] rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-[#88A5B7]/20 shadow-xl space-y-6">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
              <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Calculator className="w-5 h-5 text-[#E0680E]" />
                <span>محاسبه‌گر آنلاین تعرفه رسمی تعمیر و نگهداری</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-[#88A5B7] mt-1">
                بر اساس تعداد تجهیزات و نوع ساختمان خود، برآورد شفاف هزینه را مشاهده فرمایید.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">نوع کاربری ملک:</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: "apartment", label: "مسکونی آپارتمانی" },
                    { id: "villa", label: "ویلایی و دوبلکس" },
                    { id: "commercial", label: "اداری و تجاری" },
                    { id: "industrial", label: "صنعتی / سوله" },
                  ].map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setCalcPropertyType(p.id as any)}
                      className={`p-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        calcPropertyType === p.id
                          ? "bg-[#183142] text-white border-[#E0680E]"
                          : "bg-slate-50 dark:bg-[#0e1e29] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">تجهیز اصلی مورد نظر:</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    { id: "zent", label: "دستگاه زنت" },
                    { id: "chiller", label: "مینی چیلر" },
                    { id: "package", label: "پکیج و فن‌کویل" },
                  ].map((e) => (
                    <button
                      key={e.id}
                      type="button"
                      onClick={() => setCalcEquipmentType(e.id as any)}
                      className={`p-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        calcEquipmentType === e.id
                          ? "bg-[#183142] text-white border-[#E0680E]"
                          : "bg-slate-50 dark:bg-[#0e1e29] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      {e.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  تعداد دستگاه‌ها یا واحدهای پروژه: ({calcUnitCount} دستگاه)
                </label>
                <input
                  type="range"
                  min={1}
                  max={24}
                  value={calcUnitCount}
                  onChange={(e) => setCalcUnitCount(Number(e.target.value))}
                  className="w-full accent-[#E0680E] cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>۱ دستگاه</span>
                  <span>۱۲ دستگاه</span>
                  <span>۲۴ دستگاه</span>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">دوره و نوع قرارداد نگهداری:</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    { id: "one_time", label: "تک‌نوبته موردی" },
                    { id: "seasonal", label: "فصلی (۲ نوبت)" },
                    { id: "annual", label: "سالیانه VIP" },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setCalcFrequency(f.id as any)}
                      className={`p-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        calcFrequency === f.id
                          ? "bg-[#183142] text-white border-[#E0680E]"
                          : "bg-slate-50 dark:bg-[#0e1e29] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

            </div>

            {/* Result Box */}
            <div className="p-6 rounded-3xl bg-gradient-to-br from-[#112532] to-[#183142] text-white flex flex-col sm:flex-row items-center justify-between gap-4 border border-[#88A5B7]/30">
              <div className="space-y-1 text-center sm:text-right">
                <span className="text-xs text-[#88A5B7]">برآورد تقریبی هزینه خدمات با تعرفه رسمی:</span>
                <div className="text-2xl sm:text-3xl font-black text-[#F4B044] tracking-tight">
                  {calculateEstimate().toLocaleString("fa-IR")} <span className="text-sm font-medium text-slate-300">تومان</span>
                </div>
                <span className="text-[10px] text-slate-400 block">شامل دستمزد تکنسین مجرب، تست فشار و ایاب‌وذهاب تهران</span>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedEquipment(
                    calcEquipmentType === "zent"
                      ? EQUIPMENT_OPTIONS[0].label
                      : calcEquipmentType === "chiller"
                      ? EQUIPMENT_OPTIONS[1].label
                      : EQUIPMENT_OPTIONS[2].label
                  );
                  setSelectedTask(
                    calcFrequency === "one_time"
                      ? SERVICE_TASKS[2].title
                      : calcFrequency === "seasonal"
                      ? SERVICE_TASKS[0].title
                      : SERVICE_TASKS[6].title
                  );
                  setActiveTab("booking");
                  window.scrollTo({ top: 300, behavior: "smooth" });
                }}
                className="px-6 py-3 rounded-2xl bg-[#E0680E] hover:bg-[#c6580a] text-white text-xs font-bold transition-all shadow-lg cursor-pointer"
              >
                ثبت نوبت بر اساس این محاسبه
              </button>
            </div>
          </div>
        )}

        {/* TAB 6: TRACKING */}
        {activeTab === "tracking" && (
          <div className="max-w-3xl mx-auto bg-white dark:bg-[#112532] rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-[#88A5B7]/20 shadow-xl space-y-6">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-4 text-center sm:text-right">
              <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center justify-center sm:justify-start gap-2">
                <Search className="w-5 h-5 text-[#E0680E]" />
                <span>پیگیری لحظه‌ای پرونده تعمیرات و موقعیت تکنسین</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-[#88A5B7] mt-1">
                کد رهگیری دریافت شده (مانند BF-123456) را وارد فرمایید تا وضعیت اعزام کارشناس مشخص گردد.
              </p>
            </div>

            <form onSubmit={handleSearchTracking} className="flex flex-col sm:flex-row gap-2 min-w-0">
              <input
                type="text"
                value={trackingQuery}
                onChange={(e) => setTrackingQuery(e.target.value)}
                placeholder="کد رهگیری (مثلاً BF-498213)"
                className="flex-1 min-w-0 px-4 py-3 rounded-2xl border border-slate-300 dark:border-[#88A5B7]/30 bg-slate-50 dark:bg-[#0e1e29] text-xs font-mono font-bold focus:ring-2 focus:ring-[#E0680E] outline-none"
              />
              <button
                type="submit"
                className="px-6 py-3 rounded-2xl bg-[#E0680E] hover:bg-[#c6580a] text-white text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 shrink-0 shadow-md"
              >
                <Search className="w-4 h-4" />
                <span>استعلام</span>
              </button>
            </form>

            {trackingSearched && !trackedBooking && (
              <div className="p-6 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-500/30 text-center space-y-2 text-xs text-amber-800 dark:text-amber-300">
                <AlertTriangle className="w-6 h-6 mx-auto text-amber-500" />
                <strong>پرونده‌ای با این کد رهگیری یافت نشد.</strong>
                <p className="text-[11px] text-slate-500">لطفاً از صحت تایپ کد اطمینان حاصل فرمایید یا با شماره ۰۲۱-۳۳۰۰۳۶۵۸ تماس بگیرید.</p>
              </div>
            )}

            {trackedBooking && (
              <div className="p-6 rounded-2xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-200 dark:border-[#88A5B7]/25 space-y-5 animate-fade-in">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
                  <div>
                    <span className="text-[10px] text-slate-400 block">شناسه پرونده:</span>
                    <strong className="font-mono text-base text-[#E0680E]">{trackedBooking.trackingCode}</strong>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-blue-500/20 text-blue-400 border border-blue-500/30">
                    {trackedBooking.status === "completed"
                      ? "سرویس انجام شده و پرونده مختومه است"
                      : trackedBooking.status === "in_progress"
                      ? "تکنسین اعزام شده و در محل حضور دارد"
                      : "در صف دیسپچ و هماهنگی زمان حضور"}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px]">نام کارفرما:</span>
                    <strong className="text-slate-900 dark:text-white">{trackedBooking.fullName}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">تاریخ ثبت:</span>
                    <strong className="text-slate-900 dark:text-white">{trackedBooking.createdAt || "ثبت سیستمی"}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">تاریخ حضور:</span>
                    <strong className="text-slate-900 dark:text-white">{trackedBooking.preferredDate}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">شیفت مراجعه:</span>
                    <strong className="text-slate-900 dark:text-white">{trackedBooking.preferredTime}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">دستگاه:</span>
                    <strong className="text-slate-900 dark:text-white">{trackedBooking.equipmentType}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">نوع خدمت:</span>
                    <strong className="text-slate-900 dark:text-white">{trackedBooking.serviceTypeLabel}</strong>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-white dark:bg-[#112532] border border-slate-200 dark:border-slate-800 text-xs">
                  <span className="text-[10px] text-slate-400 block mb-0.5">نشانی ثبت‌شده:</span>
                  <p className="text-slate-700 dark:text-slate-300">{trackedBooking.address}</p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 7: SMART MAINTENANCE REMINDERS & AUTOMATED SMS NOTIFICATIONS */}
        {activeTab === "reminders" && (
          <SmartMaintenanceReminders
            user={null}
            onBookService={(rem) => {
              setSelectedEquipment(rem.equipmentName);
              setSelectedTask(rem.serviceType);
              setActiveTab("booking");
              window.scrollTo({ top: 300, behavior: "smooth" });
            }}
            onRequestNavigate={onNavigateTab}
          />
        )}

      </div>
    </div>
  );
}
