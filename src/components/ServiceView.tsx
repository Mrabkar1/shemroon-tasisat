import React, { useState, useEffect } from "react";
import { authFetch } from "../utils/authClient";
import { Wrench, ShieldCheck, Settings, Activity, FileText, CheckCircle, Clock, Calendar, Search, MapPin, User, Phone, ArrowLeft, ArrowRight, Trash2, Users, Globe } from "lucide-react";
import { SERVICE_TYPES, IRANIAN_CITIES } from "../data";
import { ServiceRequest } from "../types";
import AlertBanner from "./common/AlertBanner";

const SERVICE_IMAGE_PATH = "/src/assets/images/hvac_service_1782567497269.jpg";

const REGIONS_DATA = [
  {
    id: "capital",
    title: "شعبه شمال تهران و شمیرانات",
    color: "from-blue-500 to-indigo-600",
    badgeColor: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    glowColor: "bg-blue-500",
    cities: ["شمیرانات و تجریش", "تهران", "لواسانات و فشم"],
    techs: 28,
    responseTime: "کمتر از ۳۰ دقیقه",
    focus: "مینی‌چیلرهای ویلایی و آپارتمانی، زنت کوپل مستقیم، پکیج چگالشی و هوشمندسازی موتورخانه",
    mapPos: { top: "20%", right: "48%" }
  },
  {
    id: "west",
    title: "شعبه غرب تهران و منطقه ۲۲",
    color: "from-cyan-500 to-blue-600",
    badgeColor: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
    glowColor: "bg-cyan-500",
    cities: ["شهرک غرب و سعادت‌آباد", "چیتگر و منطقه ۲۲", "تهران"],
    techs: 24,
    responseTime: "کمتر از ۴۵ دقیقه",
    focus: "برج‌های مسکونی، چیلر مرکزی، فن‌کویل‌های سقفی توکار، داکت اسپلیت و بوستر پمپ آبرسانی",
    mapPos: { top: "36%", right: "68%" }
  },
  {
    id: "east",
    title: "شعبه شرق تهران و پاسداران",
    color: "from-emerald-500 to-teal-600",
    badgeColor: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    glowColor: "bg-emerald-500",
    cities: ["پاسداران و تهرانپارس", "تهران"],
    techs: 22,
    responseTime: "کمتر از ۴۵ دقیقه",
    focus: "سرویس دوره‌ای دستگاه زنت، پکیج‌های دیواری، تصفیه آب ورودی ساختمان و گرمایش از کف",
    mapPos: { top: "34%", right: "34%" }
  },
  {
    id: "center",
    title: "شعبه مرکز تهران",
    color: "from-amber-500 to-orange-600",
    badgeColor: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    glowColor: "bg-amber-500",
    cities: ["تهران"],
    techs: 26,
    responseTime: "کمتر از ۳۰ دقیقه",
    focus: "اورهال موتورخانه‌های مرکزی، هواساز، چیلرهای تراکمی، نشت‌یابی دیجیتال و تعمیرات فوری",
    mapPos: { top: "48%", right: "50%" }
  },
  {
    id: "north",
    title: "شعبه شرق استان (دماوند و پردیس)",
    color: "from-purple-500 to-violet-600",
    badgeColor: "bg-purple-500/10 text-purple-400 border-purple-500/20",
    glowColor: "bg-purple-500",
    cities: ["دماوند و رودهن", "پردیس و بومهن", "لواسانات و فشم"],
    techs: 16,
    responseTime: "کمتر از ۱ ساعت",
    focus: "تاسیسات ویلایی سردسیر، سیستم‌های ضدیخ‌زدگی، گرمایش از کف، سختی‌گیر و تصفیه آب",
    mapPos: { top: "28%", right: "18%" }
  },
  {
    id: "south",
    title: "شعبه جنوب و غرب استان تهران",
    color: "from-rose-500 to-red-600",
    badgeColor: "bg-rose-500/10 text-rose-400 border-rose-500/20",
    glowColor: "bg-rose-500",
    cities: ["شهریار و اندیشه", "اسلامشهر و واوان", "شهرری و باقرشهر", "رباط‌کریم و پرند", "ورامین و پاکدشت", "قدس و ملارد"],
    techs: 20,
    responseTime: "کمتر از ۱ ساعت",
    focus: "چیلر و زنت صنعتی و کارگاهی، تصفیه آب اسمز معکوس، سرویس پکیج و بوستر پمپ",
    mapPos: { top: "74%", right: "56%" }
  }
];

const EQUIPMENT_CATEGORIES = [
  "دستگاه زنت کوپل مستقیم شمرون تاسیسات (افقی / عمودی)",
  "مینی چیلر و چیلر تراکمی شمرون تاسیسات",
  "فن‌کویل سقفی توکار و داکت اسپلیت",
  "دستگاه تصفیه آب خانگی ۶ مرحله‌ای تایوانی (ANMAX / AQUA-e)",
  "فیلتر سرامیکی دالتون و ممبران فیلمتک داپونت",
  "پکیج چگالشی و سیستم موتورخانه مرکزی",
  "ترموستات هوشمند لمسی و تابلو برق کنترل",
];

const MAINTENANCE_PLANS = [
  {
    id: "one_time" as const,
    title: "بازدید و سرویس تک‌نوبته",
    desc: "اعزام کارشناس جهت عیب‌یابی، تعمیرات یا سرویس موردی",
    badge: "استاندارد",
  },
  {
    id: "seasonal" as const,
    title: "سرویس دوره‌ای فصلی (بهاره / پاییزه)",
    desc: "شستشوی پد سلولزی، کویل‌ها، تست گاز و آماده‌سازی فصل",
    badge: "پیشنهاد مهندسی",
  },
  {
    id: "annual_vip" as const,
    title: "قرارداد نگهداری سالیانه VIP",
    desc: "پایش مستمر ۱۲ ماهه، اولویت اعزام ۲ ساعته و گارانتی قطعات",
    badge: "ویژه پروژه‌ها",
  },
];

const URGENCY_OPTIONS = [
  { id: "normal" as const, label: "عادی (برنامه‌ریزی شده)" },
  { id: "urgent" as const, label: "فوری (کمتر از ۴ ساعت)" },
  { id: "emergency" as const, label: "اضطراری (اعزام آنی ۲ ساعته)" },
];

export default function ServiceView() {
  const [step, setStep] = useState(1);
  const [bookingMode, setBookingMode] = useState<"quick" | "wizard">("quick");
  const [selectedService, setSelectedService] = useState("home-servicing");
  const [equipmentType, setEquipmentType] = useState(EQUIPMENT_CATEGORIES[0]);
  const [equipmentModel, setEquipmentModel] = useState("");
  const [maintenancePlan, setMaintenancePlan] = useState<"one_time" | "seasonal" | "annual_vip">("seasonal");
  const [urgencyLevel, setUrgencyLevel] = useState<"normal" | "urgent" | "emergency">("normal");
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [selectedCity, setSelectedCity] = useState("تهران");
  const [preferredDate, setPreferredDate] = useState("");
  const [preferredTime, setPreferredTime] = useState("morning");
  const [address, setAddress] = useState("");
  const [description, setDescription] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Tracking & Database Table State
  const [trackingCodeSearch, setTrackingCodeSearch] = useState("");
  const [searchedRequest, setSearchedRequest] = useState<ServiceRequest | null>(null);
  const [searchAttempted, setSearchAttempted] = useState(false);
  const [myRequests, setMyRequests] = useState<ServiceRequest[]>([]);
  const [dbTableMeta, setDbTableMeta] = useState<{ tableName: string; storageEngine: string; totalRows: number } | null>(null);
  const [justSubmittedRequest, setJustSubmittedRequest] = useState<ServiceRequest | null>(null);
  const [activeRegion, setActiveRegion] = useState<string>("capital");

  const fetchMaintenanceBookingsFromDb = async () => {
    try {
      const res = await fetch("/api/maintenance-bookings");
      const data = await res.json();
      if (data.success && Array.isArray(data.bookings)) {
        setMyRequests(data.bookings);
        if (data.metadata) {
          setDbTableMeta(data.metadata);
        }
        localStorage.setItem("behafarin_service_requests", JSON.stringify(data.bookings));
        return;
      }
    } catch (e) {
      console.error("Failed to load maintenance_bookings from server:", e);
    }
    const saved = localStorage.getItem("behafarin_service_requests");
    if (saved) {
      try {
        setMyRequests(JSON.parse(saved));
      } catch (e) {
        console.error(e);
      }
    }
  };

  // Load bookings from 'maintenance_bookings' table on mount
  useEffect(() => {
    fetchMaintenanceBookingsFromDb();
  }, []);

  const handleCreateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!selectedService || !fullName || !phoneNumber || !preferredDate || !address) {
      setFormError("لطفاً تمامی فیلدهای ستاره‌دار (نوع سرویس، نام، شماره تماس، تاریخ حضور و نشانی پروژه) را تکمیل فرمایید.");
      return;
    }

    const normalizedInputPhone = phoneNumber
      .trim()
      .replace(/[\u06F0-\u06F9]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 1776))
      .replace(/[\u0660-\u0669]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 1632));

    if (!/^09\d{9}$/.test(normalizedInputPhone)) {
      setFormError("شماره همراه وارد شده نامعتبر است. لطفاً شماره را ۱۱ رقمی و با ۰۹ وارد نمایید.");
      return;
    }

    const matchedService = SERVICE_TYPES.find((s) => s.id === selectedService);
    const serviceTypeLabel = matchedService ? matchedService.title : "سرویس و بازدید دوره‌ای";
    const preferredTimeLabel =
      preferredTime === "morning"
        ? "صبح (8 الی 12)"
        : preferredTime === "afternoon"
        ? "ظهر (12 الی 16)"
        : "عصر (16 الی 20)";

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/maintenance-bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName,
          phoneNumber: normalizedInputPhone,
          city: selectedCity,
          equipmentType,
          equipmentModel,
          serviceType: selectedService,
          serviceTypeLabel,
          maintenancePlan,
          urgencyLevel,
          preferredDate,
          preferredTime: preferredTimeLabel,
          address,
          description,
        }),
      });

      const data = await response.json();
      if (data.success && data.booking) {
        const newRequest: ServiceRequest = data.booking;
        const updated = [newRequest, ...myRequests.filter((r) => r.id !== newRequest.id)];
        setMyRequests(updated);
        if (data.metadata) {
          setDbTableMeta(data.metadata);
        }
        localStorage.setItem("behafarin_service_requests", JSON.stringify(updated));
        setJustSubmittedRequest(newRequest);
        setStep(4);
      } else {
        setFormError(data.error || "خطایی در ثبت درخواست در جدول maintenance_bookings رخ داد.");
      }
    } catch (err) {
      console.error("Failed to post maintenance booking:", err);
      const trackingCode = `BF-${Math.floor(100000 + Math.random() * 900000)}`;
      const newRequest: ServiceRequest = {
        id: "mb-" + Math.random().toString(36).slice(2, 8),
        fullName,
        phoneNumber: normalizedInputPhone,
        city: selectedCity,
        equipmentType,
        equipmentModel,
        serviceType: selectedService,
        serviceTypeLabel,
        maintenancePlan,
        urgencyLevel,
        preferredDate,
        preferredTime: preferredTimeLabel,
        address,
        description,
        trackingCode,
        status: "pending",
        createdAt: new Date().toLocaleDateString("fa-IR-u-nu-latn"),
      };
      const updated = [newRequest, ...myRequests];
      setMyRequests(updated);
      localStorage.setItem("behafarin_service_requests", JSON.stringify(updated));
      setJustSubmittedRequest(newRequest);
      setStep(4);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSearchTracking = async (e: React.FormEvent) => {
    e.preventDefault();
    setSearchAttempted(true);
    const code = trackingCodeSearch.trim();
    if (!code) return;

    try {
      const response = await authFetch(`/api/maintenance-bookings/${encodeURIComponent(code)}`);
      const data = await response.json();
      if (data.success && data.booking) {
        setSearchedRequest(data.booking);
      } else {
        const found = myRequests.find((r) => r.trackingCode.toLowerCase() === code.toLowerCase());
        setSearchedRequest(found || null);
      }
    } catch (err) {
      console.error("Failed to fetch booking from server:", err);
      const found = myRequests.find((r) => r.trackingCode.toLowerCase() === code.toLowerCase());
      setSearchedRequest(found || null);
    }
  };

  const handleDeleteRequest = async (id: string) => {
    try {
      await authFetch(`/api/maintenance-bookings/${encodeURIComponent(id)}`, { method: "DELETE" });
    } catch {
      // ignore network error on local cleanup
    }
    const filtered = myRequests.filter((r) => r.id !== id);
    setMyRequests(filtered);
    localStorage.setItem("behafarin_service_requests", JSON.stringify(filtered));
    if (searchedRequest && searchedRequest.id === id) {
      setSearchedRequest(null);
    }
  };

  const resetForm = () => {
    setStep(1);
    setSelectedService("home-servicing");
    setEquipmentType(EQUIPMENT_CATEGORIES[0]);
    setEquipmentModel("");
    setMaintenancePlan("seasonal");
    setUrgencyLevel("normal");
    setFullName("");
    setPhoneNumber("");
    setSelectedCity("تهران");
    setPreferredDate("");
    setPreferredTime("morning");
    setAddress("");
    setDescription("");
    setJustSubmittedRequest(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8 sm:space-y-10 animate-fade-in text-slate-900 dark:text-slate-100 min-w-0">
      
      {/* Top Circular AI Site Search & Inventory Banner ("دایره هوش مصنوعی") */}
      <div className="bg-gradient-to-l from-[#0e1e29] via-[#112532] to-[#183142] rounded-3xl p-4 sm:p-5 border border-[#88A5B7]/25 shadow-lg flex flex-col md:flex-row items-center justify-between gap-4 text-right min-w-0">
        <div className="flex items-center gap-3 sm:gap-4 min-w-0 w-full md:w-auto">
          {/* Interactive Circle Button Named "هوش مصنوعی" */}
          <button
            type="button"
            onClick={() =>
              window.dispatchEvent(new CustomEvent("open-public-site-ai"))
            }
            className="relative group w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-[#E0680E] via-[#d95d00] to-[#F4B044] p-0.5 shadow-xl hover:scale-105 transition-all cursor-pointer shrink-0"
            title="باز کردن دایره هوش مصنوعی (جستجوی سایت و موجودی‌ها)"
          >
            <div className="w-full h-full rounded-full bg-[#0e1e29] group-hover:bg-[#112532] flex flex-col items-center justify-center text-white transition-colors">
              <Search className="w-4 h-4 sm:w-5 sm:h-5 text-[#F4B044] mb-1" />
              <span className="text-[10px] font-black tracking-tight text-white">
                هوش مصنوعی
              </span>
            </div>
          </button>

          <div className="space-y-1 text-right min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm sm:text-base font-black text-white leading-snug">
                دایره هوش مصنوعی — جستجوی سایت، استعلام موجودی و راهنمای مشتری
              </h2>
            </div>
            <p className="text-[11px] text-[#88A5B7] leading-relaxed">
              برای جستجو در کل سایت، پرسیدن درباره موجودی انبار، قیمت روز دستگاه‌های زنت و چیلر یا راهنمایی خدمات، روی دایره <strong className="text-white">«هوش مصنوعی»</strong> کلیک کنید.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-end shrink-0">
          <button
            type="button"
            onClick={() =>
              window.dispatchEvent(
                new CustomEvent("open-public-site-ai", {
                  detail: { initialQuery: "موجودی انبار و لیست قیمت روز محصولات سایت" },
                })
              )
            }
            className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 text-xs font-bold transition-all cursor-pointer"
          >
            استعلام موجودی‌های انبار
          </button>
          <button
            type="button"
            onClick={() =>
              window.dispatchEvent(new CustomEvent("open-public-site-ai"))
            }
            className="px-4 py-2 rounded-xl bg-[#E0680E] hover:bg-[#c6580a] text-white text-xs font-bold transition-all cursor-pointer shadow-md"
          >
            جستجو و پرسش از هوش مصنوعی
          </button>
        </div>
      </div>

      {/* Title Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200/60 dark:border-[#88A5B7]/20 pb-5 min-w-0">
        <div className="text-right space-y-1.5 min-w-0">
          <h1 className="text-[clamp(1.25rem,1.05rem+1vw,1.875rem)] font-bold text-slate-900 dark:text-white leading-snug">رزرو آنلاین بازدید فنی، سرویس دوره‌ای و تعمیرات</h1>
          <p className="text-xs text-slate-500 dark:text-[#88A5B7] leading-relaxed font-normal">
            فرم رسمی درخواست اعزام تکنسین، سرویس فصلی دستگاه زنت، چیلر و تصفیه آب با صدور آنی کد پیگیری.
          </p>
        </div>

        {/* Mode Switcher: Quick 1-Page Form vs 3-Step Wizard */}
        {step < 4 && (
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-1.5 bg-slate-100 dark:bg-[#112532] p-1.5 rounded-2xl border border-slate-200/70 dark:border-[#88A5B7]/20 w-full lg:w-auto max-w-full shrink-0 min-w-0">
            <button
              type="button"
              onClick={() => setBookingMode("quick")}
              className={`flex-1 sm:flex-none px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer text-center whitespace-nowrap ${
                bookingMode === "quick"
                  ? "bg-[#E0680E] text-white shadow-sm"
                  : "text-slate-600 dark:text-[#88A5B7] hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              فرم یکپارچه رزرو سریع
            </button>
            <button
              type="button"
              onClick={() => {
                setBookingMode("wizard");
                setStep(1);
              }}
              className={`flex-1 sm:flex-none px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer text-center whitespace-nowrap ${
                bookingMode === "wizard"
                  ? "bg-[#E0680E] text-white shadow-sm"
                  : "text-slate-600 dark:text-[#88A5B7] hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              مرحله‌به‌مرحله (۳ گام)
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 min-w-0">
        
        {/* Left Column: Maintenance Booking Form (8 cols) */}
        <div className="lg:col-span-8 min-w-0 space-y-8">
          
          <div className="bg-white dark:bg-[#0e1e29] rounded-3xl border border-slate-100 dark:border-[#88A5B7]/20 p-4 sm:p-6 lg:p-8 shadow-sm space-y-6 min-w-0">
            
            {/* QUICK ONE-PAGE MAINTENANCE BOOKING FORM */}
            {bookingMode === "quick" && step < 4 && (
              <form onSubmit={handleCreateRequest} className="space-y-6 text-right">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100 dark:border-[#88A5B7]/20">
                  <div>
                    <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                      <Wrench className="w-5 h-5 text-[#E0680E]" />
                      <span>فرم ثبت درخواست بازدید و سرویس دوره‌ای</span>
                    </h2>
                    <p className="text-[11px] text-slate-500 dark:text-[#88A5B7] mt-1">
                      مشخصات دستگاه، نوع برنامه سرویس و زمان مطلوب بازدید تکنسین را وارد نمایید.
                    </p>
                  </div>
                </div>

                {/* Section 1: Service Type & Maintenance Plan */}
                <div className="space-y-3">
                  <label className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                    ۱. انتخاب نوع خدمات مهندسی و برنامه نگهداری *
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {SERVICE_TYPES.map((svc) => (
                      <div
                        key={svc.id}
                        onClick={() => setSelectedService(svc.id)}
                        className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-start gap-3 ${
                          selectedService === svc.id
                            ? "bg-[#E0680E]/10 border-[#E0680E] shadow-sm"
                            : "bg-slate-50/70 dark:bg-[#112532] border-slate-200/70 dark:border-[#88A5B7]/20 hover:border-slate-300"
                        }`}
                      >
                        <div className={`p-2 rounded-xl shrink-0 ${selectedService === svc.id ? "bg-[#E0680E] text-white" : "bg-white dark:bg-[#183142] text-slate-600 dark:text-[#88A5B7]"}`}>
                          {svc.icon === "Wrench" && <Wrench className="w-4 h-4" />}
                          {svc.icon === "ShieldCheck" && <ShieldCheck className="w-4 h-4" />}
                          {svc.icon === "Settings" && <Settings className="w-4 h-4" />}
                          {svc.icon === "Activity" && <Activity className="w-4 h-4" />}
                          {svc.icon === "FileText" && <FileText className="w-4 h-4" />}
                        </div>
                        <div className="text-right min-w-0">
                          <h4 className="font-bold text-xs text-slate-900 dark:text-white truncate">{svc.title}</h4>
                          <p className="text-[10px] text-slate-500 dark:text-[#88A5B7] line-clamp-2 mt-0.5">{svc.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Maintenance Plan Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {MAINTENANCE_PLANS.map((plan) => (
                    <button
                      key={plan.id}
                      type="button"
                      onClick={() => setMaintenancePlan(plan.id)}
                      className={`p-3.5 rounded-2xl border text-right transition-all cursor-pointer flex flex-col justify-between ${
                        maintenancePlan === plan.id
                          ? "bg-blue-50/80 dark:bg-blue-950/30 border-blue-600 dark:border-cyan-400"
                          : "bg-white dark:bg-[#112532] border-slate-200/70 dark:border-[#88A5B7]/20"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-xs font-extrabold text-slate-900 dark:text-white">{plan.title}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-600 dark:text-cyan-400">
                          {plan.badge}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 dark:text-[#88A5B7] leading-relaxed">{plan.desc}</p>
                    </button>
                  ))}
                </div>

                {/* Section 2: Equipment Details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                      نوع دستگاه / سیستم تاسیساتی *
                    </label>
                    <select
                      value={equipmentType}
                      onChange={(e) => setEquipmentType(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 focus:border-blue-500 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none font-medium"
                    >
                      {EQUIPMENT_CATEGORIES.map((eq) => (
                        <option key={eq} value={eq}>
                          {eq}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                      مدل یا ظرفیت دستگاه (اختیاری)
                    </label>
                    <input
                      type="text"
                      placeholder="مثال: زنت ۸۰۰۰ CFM کوپل مستقیم / مینی چیلر ۵ تن"
                      value={equipmentModel}
                      onChange={(e) => setEquipmentModel(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 focus:border-blue-500 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none font-medium"
                    />
                  </div>
                </div>

                {/* Section 3: Client Info */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      <span>نام و نام‌خانوادگی کارفرما *</span>
                    </label>
                    <input
                      type="text"
                      placeholder="مثال: مهندس رامین ابکار"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 focus:border-blue-500 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none font-medium"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      <span>شماره همراه (۱۱ رقمی) *</span>
                    </label>
                    <input
                      type="tel"
                      placeholder="09123456789"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 focus:border-blue-500 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none text-left font-mono"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>شهر محل پروژه *</span>
                    </label>
                    <select
                      value={selectedCity}
                      onChange={(e) => setSelectedCity(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 focus:border-blue-500 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none font-medium"
                    >
                      {IRANIAN_CITIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Section 4: Schedule & Urgency */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>تاریخ بازدید تکنسین *</span>
                    </label>
                    <input
                      type="date"
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 focus:border-blue-500 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none text-left font-mono"
                    />
                  </div>

                  <div className="space-y-1.5 min-w-0">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>بازه زمانی حضور *</span>
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                      {[
                        { id: "morning", label: "۸ تا ۱۲" },
                        { id: "afternoon", label: "۱۲ تا ۱۶" },
                        { id: "evening", label: "۱۶ تا ۲۰" },
                      ].map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setPreferredTime(t.id)}
                          className={`py-2.5 px-2 text-[10px] font-bold rounded-xl border text-center transition-all cursor-pointer ${
                            preferredTime === t.id
                              ? "bg-blue-600 border-blue-600 text-white"
                              : "bg-slate-50 dark:bg-[#112532] text-slate-600 dark:text-[#88A5B7] border-slate-200 dark:border-[#88A5B7]/30"
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                      سطح فوریت اعزام
                    </label>
                    <select
                      value={urgencyLevel}
                      onChange={(e) => setUrgencyLevel(e.target.value as any)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 focus:border-blue-500 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none font-medium"
                    >
                      {URGENCY_OPTIONS.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Section 5: Address & Description */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>نشانی دقیق محل بازدید پروژه *</span>
                  </label>
                  <input
                    type="text"
                    placeholder="مثال: تهران، فرمانیه، دیباجی شمالی، کوچه نوری، پلاک ۴، واحد ۳"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 focus:border-blue-500 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none font-medium"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                    شرح وضعیت دستگاه، علائم خرابی یا موارد مورد نیاز در بازدید (اختیاری)
                  </label>
                  <textarea
                    placeholder="مثال: درخواست بازدید دوره‌ای زنت، بررسی تسمه/کوپل مستقیم، تعویض پد سلولزی یا تست فشار گاز مینی‌چیلر..."
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 focus:border-blue-500 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none font-medium resize-none"
                  />
                </div>

                {formError && (
                  <AlertBanner
                    type="error"
                    title="نقص اطلاعات در فرم رزرو بازدید"
                    message={formError}
                    onClose={() => setFormError(null)}
                  />
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-100 dark:border-[#88A5B7]/20">
                  <span className="text-[11px] text-slate-500 dark:text-[#88A5B7]">
                    با ثبت این فرم، درخواست شما در سامانه خدمات شمرون تاسیسات ثبت شده و کد رهگیری صادر می‌گردد.
                  </span>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-7 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-xs transition-all flex items-center gap-2 shadow-md shadow-emerald-600/15 cursor-pointer"
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>{isSubmitting ? "در حال ثبت درخواست..." : "ثبت درخواست بازدید و دریافت کد پیگیری"}</span>
                  </button>
                </div>
              </form>
            )}

            {/* Form step Indicator (Wizard Mode) */}
            {bookingMode === "wizard" && step < 4 && (
              <div className="flex justify-between items-center pb-6 border-b border-slate-100 dark:border-[#88A5B7]/20">
                <div className="flex items-center space-x-reverse space-x-2">
                  <span className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${step === 1 ? "bg-[#E0680E] text-white" : "bg-slate-100 dark:bg-[#112532] text-slate-500 dark:text-[#88A5B7]"}`}>1</span>
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 hidden sm:inline">انتخاب نوع خدمات</span>
                </div>
                <div className="w-8 sm:w-16 h-0.5 bg-slate-100 dark:bg-[#88A5B7]/20"></div>
                <div className="flex items-center space-x-reverse space-x-2">
                  <span className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${step === 2 ? "bg-[#E0680E] text-white" : "bg-slate-100 dark:bg-[#112532] text-slate-500 dark:text-[#88A5B7]"}`}>2</span>
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 hidden sm:inline">اطلاعات کارفرما</span>
                </div>
                <div className="w-8 sm:w-16 h-0.5 bg-slate-100 dark:bg-[#88A5B7]/20"></div>
                <div className="flex items-center space-x-reverse space-x-2">
                  <span className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${step === 3 ? "bg-[#E0680E] text-white" : "bg-slate-100 dark:bg-[#112532] text-slate-500 dark:text-[#88A5B7]"}`}>3</span>
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 hidden sm:inline">زمان و آدرس پروژه</span>
                </div>
              </div>
            )}

            {/* STEP 1: Select Service (Wizard Mode) */}
            {bookingMode === "wizard" && step === 1 && (
              <div className="space-y-6">
                <div className="text-right">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">مرحله اول: نوع خدمات درخواستی را مشخص کنید *</h3>
                  <p className="text-[11px] text-slate-400 dark:text-[#88A5B7]">یکی از لاین‌های تخصصی تاسیسات مکانیکی را متناسب با نیاز خود برگزینید.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {SERVICE_TYPES.map((svc) => (
                    <div
                      key={svc.id}
                      onClick={() => setSelectedService(svc.id)}
                      className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-start space-x-reverse space-x-3.5 ${
                        selectedService === svc.id
                          ? "bg-[#E0680E]/10 border-[#E0680E] shadow-sm"
                          : "bg-white dark:bg-[#112532] border-slate-200/60 dark:border-[#88A5B7]/20 hover:border-slate-300"
                      }`}
                    >
                      <div className={`p-2 rounded-xl shrink-0 ${selectedService === svc.id ? "bg-[#E0680E] text-white" : "bg-slate-100 dark:bg-[#183142] text-slate-600 dark:text-[#88A5B7]"}`}>
                        {svc.icon === "Wrench" && <Wrench className="w-5 h-5" />}
                        {svc.icon === "ShieldCheck" && <ShieldCheck className="w-5 h-5" />}
                        {svc.icon === "Settings" && <Settings className="w-5 h-5" />}
                        {svc.icon === "Activity" && <Activity className="w-5 h-5" />}
                        {svc.icon === "FileText" && <FileText className="w-5 h-5" />}
                      </div>
                      <div className="text-right">
                        <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">{svc.title}</h4>
                        <p className="text-[10px] text-slate-500 dark:text-[#88A5B7] leading-relaxed font-normal mt-1">{svc.description}</p>
                        <span className="text-[10px] text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 px-2 py-0.5 rounded-md inline-block mt-2 font-medium tabular-nums">{svc.estimatedCost}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-[#88A5B7]/20">
                  <button
                    disabled={!selectedService}
                    onClick={() => setStep(2)}
                    className="px-6 py-2.5 rounded-xl bg-[#E0680E] text-white font-bold text-xs hover:bg-[#c6580a] disabled:opacity-50 disabled:pointer-events-none transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    مرحله بعد (اطلاعات تماس)
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: Client Info (Wizard Mode) */}
            {bookingMode === "wizard" && step === 2 && (
              <div className="space-y-6">
                <div className="text-right">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">مرحله دوم: مشخصات تماس کارفرما و دستگاه *</h3>
                  <p className="text-[11px] text-slate-500 dark:text-[#88A5B7]">اطلاعات هویتی، نوع دستگاه و شماره تماس جهت هماهنگی کارشناس اعزامی را وارد فرمایید.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1 text-right">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 justify-end">
                      نام و نام‌خانوادگی کارفرما / نماینده پروژه *
                      <User className="w-3.5 h-3.5 text-slate-400 dark:text-[#88A5B7]" />
                    </label>
                    <input
                      type="text"
                      placeholder="مثال: مهندس رامین ابکار"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 focus:border-[#E0680E] rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none text-right font-medium"
                    />
                  </div>

                  <div className="space-y-1 text-right">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 justify-end">
                      شماره تلفن همراه (جهت پیامک رهگیری) *
                      <Phone className="w-3.5 h-3.5 text-slate-400 dark:text-[#88A5B7]" />
                    </label>
                    <input
                      type="tel"
                      placeholder="مثال: 09123456789"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 focus:border-[#E0680E] rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none text-left font-mono tabular-nums"
                    />
                  </div>

                  <div className="space-y-1 text-right">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 justify-end">
                      موقعیت پروژه (انتخاب شهر) *
                      <MapPin className="w-3.5 h-3.5 text-slate-400 dark:text-[#88A5B7]" />
                    </label>
                    <select
                      value={selectedCity}
                      onChange={(e) => setSelectedCity(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 focus:border-[#E0680E] rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none text-right font-medium"
                    >
                      {IRANIAN_CITIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1 text-right">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 justify-end">
                      نوع تجهیز / سیستم تاسیساتی *
                    </label>
                    <select
                      value={equipmentType}
                      onChange={(e) => setEquipmentType(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 focus:border-[#E0680E] rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none text-right font-medium"
                    >
                      {EQUIPMENT_CATEGORIES.map((eq) => (
                        <option key={eq} value={eq}>{eq}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex justify-between pt-6 border-t border-slate-100 dark:border-[#88A5B7]/20">
                  <button
                    onClick={() => setStep(1)}
                    className="px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-[#112532] hover:bg-slate-200 dark:hover:bg-[#183142] text-slate-700 dark:text-slate-200 font-semibold text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowRight className="w-4 h-4" />
                    بازگشت به مرحله قبل
                  </button>
                  <button
                    disabled={!fullName || !phoneNumber}
                    onClick={() => setStep(3)}
                    className="px-5 py-2.5 rounded-xl bg-[#E0680E] text-white font-bold text-xs hover:bg-[#c6580a] disabled:opacity-50 disabled:pointer-events-none transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    مرحله بعد (زمان و آدرس)
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: Time, Address, Details (Wizard Mode) */}
            {bookingMode === "wizard" && step === 3 && (
              <form onSubmit={handleCreateRequest} className="space-y-6">
                <div className="text-right">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">مرحله سوم: زمان پیشنهادی و نشانی دقیق پروژه *</h3>
                  <p className="text-[11px] text-slate-500 dark:text-[#88A5B7]">تاریخ حضور متخصص و نشانی محل کارفرمایی را معین سازید.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1 text-right">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 justify-end">
                      تاریخ مطلوب حضور تکنسین *
                      <Calendar className="w-3.5 h-3.5 text-slate-400 dark:text-[#88A5B7]" />
                    </label>
                    <input
                      type="date"
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 focus:border-[#E0680E] rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none text-left font-mono tabular-nums"
                    />
                  </div>

                  <div className="space-y-1 text-right min-w-0">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 justify-end">
                      ساعت حضور پیشنهادی *
                      <Clock className="w-3.5 h-3.5 text-slate-400 dark:text-[#88A5B7]" />
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {[
                        { id: "morning", label: "8 الی 12 (صبح)" },
                        { id: "afternoon", label: "12 الی 16 (ظهر)" },
                        { id: "evening", label: "16 الی 20 (عصر)" }
                      ].map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setPreferredTime(t.id)}
                          className={`py-2 px-2 text-[10px] font-bold rounded-lg border text-center transition-all cursor-pointer ${
                            preferredTime === t.id
                              ? "bg-[#E0680E]/10 border-[#E0680E] text-[#E0680E] dark:text-[#F4B044]"
                              : "bg-slate-50 dark:bg-[#112532] text-slate-600 dark:text-[#88A5B7] border-slate-200 dark:border-[#88A5B7]/20"
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-1 text-right">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 justify-end">
                    نشانی پستی دقیق محل استقرار پروژه *
                    <MapPin className="w-3.5 h-3.5 text-slate-400 dark:text-[#88A5B7]" />
                  </label>
                  <input
                    type="text"
                    placeholder="مثال: فرمانیه، دیباجی شمالی، کوچه نوری، پلاک ۴، زنگ ۳"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 focus:border-[#E0680E] rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none text-right font-medium"
                  />
                </div>

                <div className="space-y-1 text-right">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200 justify-end">
                    توضیحات تکمیلی یا جزئیات خرابی دستگاه (اختیاری)
                  </label>
                  <textarea
                    placeholder="مثال: چیلر جذبی ما لرزش غیرعادی دارد و دمای کندانسور بالا می‌رود..."
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 focus:border-[#E0680E] rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none text-right font-medium resize-none"
                  />
                </div>

                {formError && (
                  <AlertBanner
                    type="error"
                    title="نقص اطلاعات در فرم اعزام کارشناس"
                    message={formError}
                    onClose={() => setFormError(null)}
                  />
                )}

                <div className="flex justify-between pt-6 border-t border-slate-100 dark:border-[#88A5B7]/20">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-[#112532] hover:bg-slate-200 dark:hover:bg-[#183142] text-slate-700 dark:text-slate-200 font-semibold text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowRight className="w-4 h-4" />
                    بازگشت به مرحله قبل
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-6 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-500 transition-all flex items-center gap-1.5 shadow-md shadow-emerald-600/10 cursor-pointer"
                  >
                    ثبت نهایی و دریافت کد پیگیری
                    <CheckCircle className="w-4 h-4" />
                  </button>
                </div>
              </form>
            )}

            {/* STEP 4: Booking Success Screen */}
            {step === 4 && justSubmittedRequest && (
              <div className="py-8 text-center space-y-6">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-sm">
                  <CheckCircle className="w-10 h-10" />
                </div>

                <div className="space-y-2">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">درخواست بازدید و سرویس با موفقیت ثبت شد</h3>
                  <p className="text-xs text-slate-500 dark:text-[#88A5B7] max-w-md mx-auto leading-relaxed">
                    کارفرمای گرامی، درخواست شما با موفقیت در سامانه مهندسی شمرون تاسیسات ثبت گردید. کارشناسان ما جهت تایید نهایی ساعت حضور کمتر از ۳۰ دقیقه دیگر با شما تماس خواهند گرفت.
                  </p>
                </div>

                {/* Receipt Card */}
                <div className="max-w-md mx-auto bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/20 p-5 rounded-2xl text-right space-y-3">
                  <div className="flex justify-between text-xs border-b border-slate-200/60 dark:border-[#88A5B7]/20 pb-2">
                    <span className="text-slate-400">کد پیگیری:</span>
                    <span className="font-mono font-bold text-blue-600 dark:text-cyan-400 text-sm tracking-wider">{justSubmittedRequest.trackingCode}</span>
                  </div>
                  <div className="flex justify-between text-xs border-b border-slate-200/60 dark:border-[#88A5B7]/20 pb-2">
                    <span className="text-slate-400">نوع سرویس:</span>
                    <span className="font-bold text-slate-800 dark:text-white">{justSubmittedRequest.serviceTypeLabel}</span>
                  </div>
                  {justSubmittedRequest.equipmentType && (
                    <div className="flex justify-between text-xs border-b border-slate-200/60 dark:border-[#88A5B7]/20 pb-2">
                      <span className="text-slate-400">دستگاه / تجهیز:</span>
                      <span className="font-bold text-slate-800 dark:text-white">{justSubmittedRequest.equipmentType}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-xs border-b border-slate-200/60 dark:border-[#88A5B7]/20 pb-2">
                    <span className="text-slate-400">کارفرمای محترم:</span>
                    <span className="font-bold text-slate-800 dark:text-white">{justSubmittedRequest.fullName}</span>
                  </div>
                  <div className="flex justify-between text-xs pb-1">
                    <span className="text-slate-400">زمان بازدید:</span>
                    <span className="font-mono font-bold text-slate-800 dark:text-white">{justSubmittedRequest.preferredDate} - {justSubmittedRequest.preferredTime}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 justify-center pt-4">
                  <button
                    onClick={resetForm}
                    className="px-5 py-2.5 rounded-xl bg-[#E0680E] hover:bg-[#c6580a] text-white font-bold text-xs transition-all cursor-pointer"
                  >
                    ثبت درخواست بازدید جدید
                  </button>
                  <a
                    href="tel:02128424135"
                    className="px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-[#112532] hover:bg-slate-200 dark:hover:bg-[#183142] text-slate-700 dark:text-slate-200 font-bold text-xs transition-all tabular-nums"
                  >
                    تماس فوری پشتیبانی (۰۲۱-۲۸۴۲۴۱۳۵)
                  </a>
                </div>
              </div>
            )}

          </div>
        </div>

        {/* Right Column: Tracking & My Bookings (4 cols) */}
        <div className="lg:col-span-4 min-w-0 space-y-8">
          
          {/* Service Photo Display */}
          <div className="bg-slate-900 rounded-3xl overflow-hidden border border-slate-800 shadow-sm relative h-52">
            <img
              src={SERVICE_IMAGE_PATH}
              alt="پشتیبانی شمرون تاسیسات"
              className="w-full h-full object-cover opacity-60 mix-blend-luminosity"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/60 to-transparent"></div>
            <div className="absolute bottom-4 right-4 text-right text-white space-y-1">
              <span className="text-[11px] font-bold text-[#F4B044] block">پشتیبانی مهندسی شمرون تاسیسات</span>
              <h3 className="text-sm font-bold">همراه شما در سخت‌ترین شرایط اقلیمی</h3>
            </div>
          </div>

          {/* Quick Tracking Widget */}
          <div className="bg-white dark:bg-[#0e1e29] rounded-3xl border border-slate-100 dark:border-[#88A5B7]/20 p-5 shadow-sm space-y-4 min-w-0">
            <div className="text-right space-y-1">
              <h4 className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center justify-end gap-1.5">
                رهگیری سریع وضعیت درخواست سرویس
                <Search className="w-4 h-4 text-[#E0680E]" />
              </h4>
              <p className="text-[10px] text-slate-500 dark:text-[#88A5B7] leading-relaxed font-normal">کد پیگیری دریافت شده (مانند BF-554422) را جهت استعلام وضعیت زنده کارشناس وارد کنید.</p>
            </div>

            <form onSubmit={handleSearchTracking} className="flex flex-col sm:flex-row gap-2 min-w-0">
              <input
                type="text"
                placeholder="کد پیگیری را وارد کنید..."
                value={trackingCodeSearch}
                onChange={(e) => setTrackingCodeSearch(e.target.value)}
                className="flex-1 min-w-0 px-3 py-2 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 focus:border-[#E0680E] rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none text-center font-mono font-bold uppercase"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-slate-900 dark:bg-[#E0680E] hover:bg-slate-800 dark:hover:bg-[#c6580a] text-white rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0"
              >
                بررسی
              </button>
            </form>

            {/* Tracking Search Result */}
            {searchAttempted && (
              <div className="bg-slate-50 dark:bg-[#112532] p-4 rounded-xl border border-slate-200/50 dark:border-[#88A5B7]/20 text-right text-xs space-y-2.5 animate-fade-in">
                {searchedRequest ? (
                  <>
                    <div className="flex justify-between items-center border-b border-slate-100 dark:border-[#88A5B7]/20 pb-2">
                      <span className="text-slate-400 text-[10px]">وضعیت فعلی:</span>
                      {searchedRequest.status === "pending" && (
                        <span className="bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 px-2.5 py-1 rounded-md text-[10px] font-bold flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          در انتظار تماس کارشناس
                        </span>
                      )}
                      {searchedRequest.status === "scheduled" && (
                        <span className="bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-cyan-300 px-2.5 py-1 rounded-md text-[10px] font-bold flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          تکنسین تخصیص یافت
                        </span>
                      )}
                      {searchedRequest.status === "completed" && (
                        <span className="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 px-2.5 py-1 rounded-md text-[10px] font-bold flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" />
                          پروژه پایان یافته
                        </span>
                      )}
                    </div>
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-400">کارفرما:</span>
                      <span className="font-bold text-slate-800 dark:text-white">{searchedRequest.fullName}</span>
                    </div>
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-400">تجهیز/سرویس:</span>
                      <span className="font-bold text-slate-800 dark:text-white">{searchedRequest.equipmentType || searchedRequest.serviceTypeLabel}</span>
                    </div>
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-400">موقعیت:</span>
                      <span className="font-bold text-slate-800 dark:text-white">{searchedRequest.address}</span>
                    </div>
                  </>
                ) : (
                  <p className="text-[10px] text-red-500 text-center font-semibold">کد پیگیری واردشده یافت نشد.</p>
                )}
              </div>
            )}
          </div>

          {/* Bookings list */}
          {myRequests.length > 0 && (
            <div className="bg-white dark:bg-[#0e1e29] rounded-3xl border border-slate-100 dark:border-[#88A5B7]/20 p-5 shadow-sm space-y-4">
              <h4 className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center justify-between">
                <span>درخواست‌های سرویس ثبت‌شده شما</span>
                <span className="text-[10px] bg-slate-100 dark:bg-[#112532] text-slate-600 dark:text-[#88A5B7] px-2 py-0.5 rounded-md font-mono tabular-nums">{myRequests.length}</span>
              </h4>

              <div className="space-y-3 max-h-[240px] overflow-y-auto">
                {myRequests.map((req) => (
                  <div
                    key={req.id}
                    className="p-3 bg-slate-50 dark:bg-[#112532] border border-slate-200/50 dark:border-[#88A5B7]/20 rounded-xl flex items-center justify-between text-right gap-2"
                  >
                    <div className="min-w-0">
                      <span className="text-xs font-bold text-slate-800 dark:text-white block truncate">{req.serviceTypeLabel}</span>
                      {req.equipmentType && (
                        <span className="text-[10px] text-slate-500 dark:text-[#88A5B7] block truncate">{req.equipmentType}</span>
                      )}
                      <span className="text-[9px] text-slate-400 block">کارفرما: {req.fullName} | تاریخ بازدید: {req.preferredDate}</span>
                      <span className="text-[10px] font-mono font-bold text-blue-600 dark:text-cyan-400 block mt-1">{req.trackingCode}</span>
                    </div>
                    
                    <button
                      onClick={() => handleDeleteRequest(req.id)}
                      className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50/50 rounded-lg transition-all shrink-0 cursor-pointer"
                      title="حذف رکورد"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

      </div>

      {/* Service Coverage Areas Section */}
      <div className="bg-white dark:bg-[#0e1e29] rounded-3xl border border-slate-200/80 dark:border-[#88A5B7]/20 p-4 sm:p-6 lg:p-8 shadow-sm space-y-6 sm:space-y-8 mt-10 sm:mt-12 text-right min-w-0">
        <div className="space-y-2">
          <div className="flex items-center justify-end gap-2 text-[#E0680E] dark:text-[#F4B044] font-bold text-xs">
            <span>گستره خدمات شمرون تاسیسات در استان تهران</span>
            <Globe className="w-4 h-4 shrink-0" />
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">محدوده پوشش و شعب فعال خدمات فنی در استان تهران</h2>
          <p className="text-xs text-slate-500 dark:text-[#88A5B7] leading-relaxed font-normal">
            شمرون تاسیسات با استقرار شبکه‌ای مجهز از پایگاه‌های خدماتی و تکنسین‌های مقیم در سراسر استان تهران (مناطق ۲۲گانه تهران، شمیرانات، لواسانات و شهرستان‌های تابعه)، زمان پاسخ‌دهی و پشتیبانی تاسیسات شما را به حداقل رسانده است.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch min-w-0">
          
          {/* Map Side */}
          <div className="lg:col-span-7 min-w-0 bg-slate-950 rounded-2xl p-4 sm:p-6 relative min-h-[clamp(280px,45dvh,460px)] flex flex-col justify-between overflow-hidden group shadow-inner border border-[#88A5B7]/20">
            
            {/* Subtle Technical Grid */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:3rem_3rem] opacity-35 z-0"></div>

            <div className="relative z-10 flex justify-between items-center bg-slate-900/95 px-3 py-1.5 rounded-lg border border-slate-800 self-start max-w-full">
              <span className="text-[10px] text-slate-300 font-bold truncate">نقشه گرافیکی شعب و پایگاه‌های خدمات استان تهران</span>
            </div>

            {/* Map Nodes Layer */}
            <div className="absolute inset-0 z-10">
              
              {/* North Alborz label */}
              <div className="absolute top-[6%] right-[12%] sm:right-[35%] text-[10px] font-bold text-slate-400/40 select-none max-w-[75%] truncate">دامنه‌های البرز و شمیرانات</div>

              {/* South Tehran Plain label */}
              <div className="absolute bottom-[6%] right-[12%] sm:right-[32%] text-[10px] font-bold text-slate-400/40 select-none max-w-[75%] truncate">جنوب استان تهران</div>

              {REGIONS_DATA.map((region) => {
                const isActive = activeRegion === region.id;
                const dotColorClass = isActive
                  ? region.id === "capital"
                    ? "border-blue-500 bg-slate-950 text-blue-400 scale-125"
                    : region.id === "north"
                    ? "border-emerald-500 bg-slate-950 text-emerald-400 scale-125"
                    : region.id === "center"
                    ? "border-amber-500 bg-slate-950 text-amber-400 scale-125"
                    : region.id === "south"
                    ? "border-rose-500 bg-slate-950 text-rose-400 scale-125"
                    : region.id === "west"
                    ? "border-cyan-500 bg-slate-950 text-cyan-400 scale-125"
                    : "border-purple-500 bg-slate-950 text-purple-400 scale-125"
                  : "bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200";

                return (
                  <button
                    key={region.id}
                    type="button"
                    onClick={() => setActiveRegion(region.id)}
                    style={{
                      top: region.mapPos.top,
                      right: region.mapPos.right,
                    }}
                    className="absolute transform translate-x-1/2 -translate-y-1/2 transition-all duration-300 flex flex-col items-center cursor-pointer z-20 focus:outline-none max-w-[140px]"
                  >
                    {/* Active halo ring */}
                    {isActive && (
                      <span className={`absolute w-8 h-8 rounded-full -m-2 pointer-events-none opacity-25 ${region.glowColor}`} />
                    )}

                    {/* Main Node Point */}
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center border transition-all duration-300 ${dotColorClass}`}>
                      <MapPin className="w-3 h-3" />
                    </div>

                    {/* Small text label under node */}
                    <div className={`mt-2 px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-md text-[8px] sm:text-[9px] font-extrabold max-w-[115px] sm:max-w-none truncate transition-all duration-200 shadow-lg border ${
                      isActive
                        ? "bg-slate-900 text-slate-100 border-slate-700 scale-105"
                        : "bg-slate-950/75 text-slate-400 border-transparent hover:bg-slate-900 hover:text-slate-200"
                    }`}>
                      {region.title.replace("شعبه ", "")}
                    </div>
                  </button>
                );
              })}

            </div>

            {/* Interactive Map Guideline */}
            <div className="relative z-10 mt-auto text-right bg-slate-900/95 p-2.5 sm:p-3 rounded-xl border border-slate-800 max-w-sm">
              <span className="text-[10px] text-slate-200 font-bold block mb-1">راهنمای نقشه تعاملی:</span>
              <p className="text-[9px] text-slate-400 leading-relaxed font-normal">
                روی نقاط شعب در نقشه کلیک کنید تا جزئیات شعب بومی، تعداد تکنسین‌های در دسترس و تمرکز خدماتی همان منطقه نمایش داده شود.
              </p>
            </div>

          </div>

          {/* Details Column */}
          <div className="lg:col-span-5 min-w-0 flex flex-col justify-between gap-4">
            
            {/* Horizontal Region Selection Tabs */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {REGIONS_DATA.map((region) => {
                const isActive = activeRegion === region.id;
                return (
                  <button
                    key={region.id}
                    type="button"
                    onClick={() => setActiveRegion(region.id)}
                    className={`py-2 px-2 text-[10px] font-extrabold rounded-xl border text-center transition-all cursor-pointer truncate ${
                      isActive
                        ? "bg-[#E0680E] border-[#E0680E] text-white shadow-sm"
                        : "bg-slate-50 dark:bg-[#112532] text-slate-600 dark:text-[#88A5B7] border-slate-200/70 dark:border-[#88A5B7]/20 hover:bg-slate-100 dark:hover:bg-[#183142]"
                    }`}
                  >
                    {region.title.replace("شعبه ", "")}
                  </button>
                );
              })}
            </div>

            {/* Selected Region info panel */}
            {(() => {
              const region = REGIONS_DATA.find((r) => r.id === activeRegion) || REGIONS_DATA[0];
              return (
                <div className="flex-1 bg-slate-50 dark:bg-[#112532] border border-slate-200/70 dark:border-[#88A5B7]/20 rounded-2xl p-4 sm:p-5 flex flex-col justify-between space-y-5 animate-fade-in text-right min-w-0">
                  
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap justify-between items-center gap-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border shrink-0 ${region.badgeColor}`}>
                        پایگاه فعال
                      </span>
                      <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                        {region.title}
                        <MapPin className="w-4 h-4 text-[#E0680E] shrink-0" />
                      </h3>
                    </div>
                    <p className="text-[10px] text-slate-500 dark:text-[#88A5B7] leading-relaxed font-normal">
                      این پایگاه پشتیبان و متولی اصلی اعزام تکنسین به پروژه‌های مسکونی، ویلایی و تجاری محدوده مربوطه در استان تهران می‌باشد.
                    </p>
                  </div>

                  {/* Core parameters with icons */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-white dark:bg-[#0e1e29] p-3 rounded-xl border border-slate-200/60 dark:border-[#88A5B7]/20 space-y-1">
                      <span className="text-[10px] text-slate-500 dark:text-[#88A5B7] block font-bold">تکنسین‌های مستقر:</span>
                      <div className="flex items-center justify-end gap-1.5">
                        <span className="text-xs font-mono font-bold text-slate-800 dark:text-white tabular-nums">{region.techs} نفر متخصص</span>
                        <Users className="w-3.5 h-3.5 text-slate-500 dark:text-[#88A5B7]" />
                      </div>
                    </div>
                    <div className="bg-white dark:bg-[#0e1e29] p-3 rounded-xl border border-slate-200/60 dark:border-[#88A5B7]/20 space-y-1">
                      <span className="text-[10px] text-slate-500 dark:text-[#88A5B7] block font-bold">اعزام فوری طلایی:</span>
                      <div className="flex items-center justify-end gap-1.5">
                        <span className="text-xs font-mono font-bold text-slate-800 dark:text-white tabular-nums">{region.responseTime}</span>
                        <Clock className="w-3.5 h-3.5 text-slate-500 dark:text-[#88A5B7]" />
                      </div>
                    </div>
                  </div>

                  {/* Cities Tags */}
                  <div className="space-y-2 bg-white dark:bg-[#0e1e29] p-3 rounded-xl border border-slate-200/60 dark:border-[#88A5B7]/20">
                    <span className="text-[10px] text-slate-500 dark:text-[#88A5B7] block font-extrabold">مناطق و شهرهای تحت پوشش در استان تهران:</span>
                    <div className="flex flex-wrap gap-1.5 justify-start">
                      {region.cities.map((city) => (
                        <span key={city} className="text-[10px] bg-slate-50 dark:bg-[#112532] hover:bg-orange-50 dark:hover:bg-[#183142] hover:text-[#E0680E] text-slate-700 dark:text-slate-200 px-2 py-0.5 rounded-md font-bold transition-all border border-slate-200/60 dark:border-[#88A5B7]/20">
                          {city}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Focus points of HVAC in that region */}
                  <div className="space-y-1 bg-slate-100/80 dark:bg-[#0e1e29] p-3 rounded-xl border border-slate-200/60 dark:border-[#88A5B7]/20">
                    <span className="text-[10px] text-[#E0680E] dark:text-[#F4B044] block font-black">تمرکز فنی و اقلیمی شعبه:</span>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                      {region.focus}
                    </p>
                  </div>

                  {/* Auto-fill and Schedule trigger */}
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCity(region.cities[0]);
                        if (bookingMode === "wizard") {
                          setStep(2);
                        }
                        window.scrollTo({ top: 180, behavior: "smooth" });
                      }}
                      className="w-full py-2.5 bg-[#E0680E] hover:bg-[#c6580a] text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                    >
                      تنظیم موقعیت رزرو به {region.cities[0]} و شروع نوبت‌دهی
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                  </div>

                </div>
              );
            })()}

          </div>

        </div>
      </div>

    </div>
  );
}
