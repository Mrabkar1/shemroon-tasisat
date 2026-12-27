import React, { useState } from "react";
import {
  ShieldCheck,
  Cpu,
  PhoneCall,
  CheckCircle2,
  ArrowLeft,
  HelpCircle,
  Thermometer,
  Volume2,
  Check,
  Home,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { SERVICE_TYPES } from "../data";

const HERO_IMAGE_PATH = "/src/assets/images/chiller_banner_1782567481885.jpg";

interface ShowcaseEquipment {
  id: "mini_chiller" | "boiler" | "duct_split" | "fancoil";
  tabLabel: string;
  category: string;
  title: string;
  badge: string;
  image: string;
  specs: {
    label: string;
    value: string;
    sub: string;
  }[];
  highlight: string;
}

const SHOWCASE_EQUIPMENT: ShowcaseEquipment[] = [
  {
    id: "mini_chiller",
    tabLabel: "مینی‌چیلر اینورتر",
    category: "سرمایش و گرمایش هیدرونیک مسکونی",
    title: "مینی‌چیلر مسکونی فول‌اینورتر سایلنت",
    badge: "تراز صدا: ۳۴ dB(A)",
    image: "/src/assets/images/mini_chiller_residential_1793017115813.jpg",
    specs: [
      { label: "راندمان فصلی", value: "COP 4.85", sub: "رده مصرف انرژی A+++" },
      { label: "سطح نویز", value: "۳۴ dB(A)", sub: "مناسب بالکن و بام" },
      { label: "پمپ و هیدرونیک", value: "Wilo آلمان", sub: "مبدل صفحه‌ای استیل ۳۱۶" },
      { label: "ضمانت شرکتی", value: "۲۴ ماه", sub: "تعویض قطعات بدون شرط" },
    ],
    highlight: "مناسب پنت‌هاوس‌ها و ویلاهای شمیرانات با قابلیت اتصال به سیستم مدیریت ساختمان (BMS).",
  },
  {
    id: "boiler",
    tabLabel: "پکیج چگالشی",
    category: "گرمایش هوشمند و آبگرم دائم",
    title: "پکیج دیواری تمام چگالشی هوشمند",
    badge: "راندمان حرارتی: ۱۰۸٪",
    image: "/src/assets/images/wall_condensing_boiler_1793017116591.jpg",
    specs: [
      { label: "راندمان حرارتی", value: "۱۰۸٪", sub: "کاهش ۳۵٪ مصرف گاز" },
      { label: "دبی آبگرم دائم", value: "۱۶.۵ L/min", sub: "پایدار در چند مصرف همزمان" },
      { label: "کنترل هوشمند", value: "Wi-Fi", sub: "نمایشگر لمسی و اپلیکیشن" },
      { label: "ضمانت شرکتی", value: "۲۴ ماه", sub: "به همراه فیلتر مغناطیسی" },
    ],
    highlight: "گزینه استاندارد برای گرمایش از کف و رادیاتورها با مبدل یکپارچه استنلس استیل ضد رسوب.",
  },
  {
    id: "duct_split",
    tabLabel: "داکت‌اسپلیت تروپیکال",
    category: "تهویه مطبوع مستقل",
    title: "داکت‌اسپلیت Full DC اینورتر حاره‌ای",
    badge: "مبرد R410a | کمپرسور ژاپنی",
    image: "/src/assets/images/inverter_duct_split_1793017117054.jpg",
    specs: [
      { label: "کاهش مصرف برق", value: "۴۰٪", sub: "کمپرسور Twin Rotary" },
      { label: "تحمل حرارتی", value: "تا +۵۵°C", sub: "کارکرد پایدار تابستانی" },
      { label: "توزیع هوا", value: "آکوستیک", sub: "جریان یکنواخت بدون باد تند" },
      { label: "ضمانت موتور", value: "۳۶ ماه", sub: "۱۰ سال تامین قطعات" },
    ],
    highlight: "یونیت خارجی فشرده مناسب تراس با ترموستات دیواری لمسی و فیلترهای آنتی‌باکتریال.",
  },
  {
    id: "fancoil",
    tabLabel: "فن‌کویل اولترااسلیم",
    category: "پایانه حرارتی سقف کاذب",
    title: "فن‌کویل سقفی توکار فوق‌باریک ۱۹cm",
    badge: "موتور BLDC براش‌لس",
    image: "/src/assets/images/slim_fancoil_unit_1793017117223.jpg",
    specs: [
      { label: "ارتفاع یونیت", value: "۱۹ سانتی‌متر", sub: "نصب در سقف کاذب کم‌ارتفاع" },
      { label: "تراز صوتی", value: "۲۶ dB(A)", sub: "مناسب اتاق خواب" },
      { label: "کویل هیدرولیک", value: "مس بدون درز", sub: "فین آلومینیومی هیدروفیلی" },
      { label: "ضمانت شرکتی", value: "۲۴ ماه", sub: "همراه بالانس هوادهی" },
    ],
    highlight: "مجهز به تشت درین یکپارچه ضد تعریق با پمپ تخلیه و فیلتر قابل شستشوی سریع.",
  },
];

interface HomeViewProps {
  setCurrentTab: (tab: string) => void;
}

export default function HomeView({ setCurrentTab }: HomeViewProps) {
  const [selectedEquipId, setSelectedEquipId] = useState<
    "mini_chiller" | "boiler" | "duct_split" | "fancoil"
  >("mini_chiller");

  const currentEquip =
    SHOWCASE_EQUIPMENT.find((item) => item.id === selectedEquipId) || SHOWCASE_EQUIPMENT[0];

  return (
    <div className="space-y-16 pb-16">
      {/* 1. Architectural Editorial Hero */}
      <section className="relative bg-[#112532] rounded-2xl overflow-hidden border border-slate-700/80 mx-3 sm:mx-6 lg:mx-8 mt-4 sm:mt-6 p-5 sm:p-8 lg:p-12">
        <div className="absolute inset-0 pointer-events-none">
          <img
            src={HERO_IMAGE_PATH}
            alt="تاسیسات خانگی و ویلایی شمرون تاسیسات"
            className="w-full h-full object-cover object-center opacity-20 mix-blend-luminosity"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-l from-[#112532] via-[#112532]/92 to-[#0B1720]/85" />
        </div>

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch min-w-0">
          {/* Editorial Copy */}
          <div className="lg:col-span-6 min-w-0 flex flex-col justify-center space-y-5 text-white text-right">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#F4B044]">
              <Home className="w-4 h-4 shrink-0" />
              <span>مهندسی تهویه مطبوع منازل، پنت‌هاوس‌ها و ویلاهای شمیرانات</span>
            </div>

            <h1 className="text-[clamp(1.6rem,1.2rem+1.8vw,3rem)] font-extrabold leading-tight tracking-tight text-white">
              تأمین، نصب و پشتیبانی تجهیزات حرارتی و برودتی{" "}
              <span className="text-[#F4B044] block mt-1">شمرون تاسیسات</span>
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
              ارائه مینی‌چیلرهای اینورتر بی‌صدا، پکیج‌های چگالشی، زنت کوپل مستقیم، فن‌کویل‌های سقفی و سیستم‌های گرمایش از کف با محاسبه دقیق بار حرارتی و گارانتی ۲۴ ماهه.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                onClick={() => setCurrentTab("store")}
                className="px-6 py-3 rounded-lg bg-[#E0680E] hover:bg-[#C6580A] font-bold text-xs sm:text-sm text-white transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <span>مشاهده تجهیزات و لیست قیمت</span>
                <ArrowLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setCurrentTab("calculator")}
                className="px-6 py-3 rounded-lg bg-[#183142] hover:bg-[#234358] border border-slate-600 font-bold text-xs sm:text-sm text-slate-100 transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <Thermometer className="w-4 h-4 text-[#F4B044]" />
                <span>محاسبه آنلاین ظرفیت (CFM / BTU)</span>
              </button>
            </div>

            {/* Clean inline architectural trust strip */}
            <div className="pt-5 border-t border-slate-700/70 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#F4B044] shrink-0" />
                <span>گارانتی ۲۴ ماهه تعویض قطعات</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#F4B044] shrink-0" />
                <span>اعزام تکنسین مجاز در تهران</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#F4B044] shrink-0" />
                <span>طراحی و بالانس هیدرونیک</span>
              </div>
            </div>
          </div>

          {/* Flat Single-Elevation Equipment Showcase */}
          <div className="lg:col-span-6 min-w-0 bg-[#0B1720] rounded-xl border border-slate-700/80 p-4 sm:p-5 flex flex-col justify-between space-y-4">
            {/* Switcher Tabs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 bg-[#112532] p-1 rounded-lg border border-slate-700/70">
              {SHOWCASE_EQUIPMENT.map((item) => {
                const isSelected = selectedEquipId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedEquipId(item.id)}
                    className={`py-2 px-2 rounded-md text-[11px] font-bold transition-colors cursor-pointer truncate ${
                      isSelected
                        ? "bg-[#E0680E] text-white"
                        : "text-slate-300 hover:text-white hover:bg-[#183142]"
                    }`}
                  >
                    {item.tabLabel}
                  </button>
                );
              })}
            </div>

            {/* Clean Media Frame */}
            <div className="relative rounded-lg overflow-hidden border border-slate-700/70 aspect-[16/9] bg-[#112532]">
              <AnimatePresence mode="wait">
                <motion.img
                  key={currentEquip.id}
                  src={currentEquip.image}
                  alt={currentEquip.title}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="w-full h-full object-cover object-center"
                />
              </AnimatePresence>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B1720] via-[#0B1720]/75 to-transparent p-3.5 text-right">
                <div className="text-[11px] text-[#F4B044] font-semibold">
                  {currentEquip.category} · <span className="font-mono">{currentEquip.badge}</span>
                </div>
                <div className="text-sm font-extrabold text-white mt-0.5">
                  {currentEquip.title}
                </div>
              </div>
            </div>

            {/* Flat Tabular Specs Grid (Hairline dividers, zero nested cards) */}
            <div className="grid grid-cols-2 border border-slate-700/70 rounded-lg overflow-hidden bg-[#0E1E29]">
              {currentEquip.specs.map((sp, idx) => (
                <div
                  key={idx}
                  className={`p-3 text-right ${
                    idx % 2 === 0 ? "border-l border-slate-700/70" : ""
                  } ${idx < 2 ? "border-b border-slate-700/70" : ""}`}
                >
                  <div className="text-[11px] text-slate-400">{sp.label}</div>
                  <div className="text-xs sm:text-sm font-mono font-bold text-white mt-0.5">
                    {sp.value}
                  </div>
                  <div className="text-[10px] text-slate-400 truncate mt-0.5">{sp.sub}</div>
                </div>
              ))}
            </div>

            {/* Concise Note + Direct Actions */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <p className="text-[11px] text-slate-300 flex items-start gap-1.5 min-w-0">
                <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span className="line-clamp-2">{currentEquip.highlight}</span>
              </p>
              <button
                type="button"
                onClick={() => setCurrentTab("store")}
                className="px-4 py-2 rounded-lg bg-[#183142] hover:bg-[#E0680E] text-white border border-slate-600 hover:border-[#E0680E] text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap"
              >
                <span>مشاهده در فروشگاه</span>
                <ArrowLeft className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Architectural Value Propositions (Asymmetric Split + Numbered Hairline Grid) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4 space-y-3 text-right">
            <span className="text-xs font-bold text-[#E0680E] dark:text-[#F4B044] block">
              چرا شمرون تاسیسات
            </span>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white leading-snug">
              استاندارد مهندسی در طراحی، اجرا و خدمات پس از فروش
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              تجهیزات انتخاب‌شده متناسب با اقلیم و فشار کاری ساختمان‌های مسکونی و ویلایی، همراه با اجرای دقیق و پشتیبانی دائمی.
            </p>
          </div>

          <div className="lg:col-span-8 bg-white dark:bg-[#0E1E29] border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-200 dark:divide-slate-800">
            <div className="p-5 sm:p-6 flex items-start gap-4">
              <span className="font-mono text-sm font-bold text-[#E0680E] dark:text-[#F4B044] shrink-0 mt-0.5">
                ۰۱
              </span>
              <div className="space-y-1">
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-[#E0680E] shrink-0" />
                  <span>عملکرد فوق بی‌صدا (Super Silent) مناسب محیط‌های مسکونی</span>
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  مینی‌چیلرها، زنت‌های کوپل مستقیم و فن‌کویل‌های سقفی شمرون تاسیسات با عایق صوتی سه‌لایه و الکتروموتورهای بالانس‌شده، حداقل تراز صوتی را در بالکن و فضای داخلی تضمین می‌کنند.
                </p>
              </div>
            </div>

            <div className="p-5 sm:p-6 flex items-start gap-4">
              <span className="font-mono text-sm font-bold text-[#E0680E] dark:text-[#F4B044] shrink-0 mt-0.5">
                ۰۲
              </span>
              <div className="space-y-1">
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-[#E0680E] shrink-0" />
                  <span>مدیریت هوشمند دما و بهینه‌سازی مصرف انرژی</span>
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  تنظیم دقیق برنامه زمانی سرمایش و گرمایش از طریق ترموستات‌های لمسی وای‌فای و کاهش تا ۳۰ درصدی مصرف برق و گاز ساختمان.
                </p>
              </div>
            </div>

            <div className="p-5 sm:p-6 flex items-start gap-4">
              <span className="font-mono text-sm font-bold text-[#E0680E] dark:text-[#F4B044] shrink-0 mt-0.5">
                ۰۳
              </span>
              <div className="space-y-1">
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#E0680E] shrink-0" />
                  <span>گارانتی ۲۴ ماهه کتبی و اعزام تکنسین مقیم تهران</span>
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  پوشش ۲۲ منطقه تهران، شمیرانات و لواسانات با قطعات فابریک شرکتی، ضمانت کتبی تعمیرات و برنامه نگهداری پیشگیرانه (PM).
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Emergency Dispatch Callout */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#112532] rounded-xl p-5 sm:p-8 text-white border border-slate-700/80 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 text-right min-w-0">
            <h3 className="text-base sm:text-lg font-extrabold flex items-center gap-2.5">
              <PhoneCall className="w-5 h-5 text-[#F4B044] shrink-0" />
              <span>امداد فوری تاسیسات منزل (تعمیرات پکیج، پمپ، زنت و چیلر)</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
              خاموشی ناگهانی پکیج، افت فشار آب یا خطای عملکرد چیلر دارید؟ تکنسین‌های مقیم شمرون تاسیسات با تجهیزات کامل عیب‌یابی و قطعات فابریک آماده اعزام فوری هستند.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setCurrentTab("maintenance")}
              className="px-5 py-2.5 rounded-lg bg-[#E0680E] hover:bg-[#C6580A] transition-colors font-bold text-xs text-white cursor-pointer whitespace-nowrap"
            >
              سامانه تعمیر و نگهداری (PM)
            </button>
            <button
              type="button"
              onClick={() => setCurrentTab("services")}
              className="px-5 py-2.5 rounded-lg bg-[#183142] hover:bg-[#234358] transition-colors font-semibold text-xs border border-slate-600 text-white cursor-pointer whitespace-nowrap"
            >
              ثبت درخواست سرویس
            </button>
          </div>
        </div>
      </section>

      {/* 4. Residential Service Highlights */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-3">
          <div className="text-right">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              خدمات تخصصی منازل و ساختمان‌ها
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              نصب، راه‌اندازی، اسیدشویی کویل و سرویس دوره‌ای با تعرفه شفاف.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCurrentTab("services")}
            className="text-xs font-bold text-[#E0680E] dark:text-[#F4B044] hover:underline flex items-center gap-1 cursor-pointer shrink-0"
          >
            <span>مشاهده تمام خدمات فنی</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {SERVICE_TYPES.slice(0, 3).map((svc) => (
            <div
              key={svc.id}
              className="bg-white dark:bg-[#0E1E29] p-6 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-[#E0680E]/50 transition-colors flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="text-xs font-mono font-bold text-[#E0680E] dark:text-[#F4B044]">
                  {svc.estimatedCost}
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  {svc.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {svc.description}
                </p>
              </div>

              <div className="pt-4 mt-5 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setCurrentTab("services")}
                  className="text-xs font-bold text-slate-700 dark:text-slate-200 hover:text-[#E0680E] dark:hover:text-[#F4B044] transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <span>ثبت آنلاین درخواست سرویس</span>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Tabular Execution Metrics */}
      <section className="bg-[#112532] py-10 border-y border-slate-700/70 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center divide-y lg:divide-y-0 lg:divide-x lg:divide-x-reverse divide-slate-700/70">
            <div className="space-y-1 pt-2 lg:pt-0">
              <span className="block font-mono text-[clamp(1.65rem,1.3rem+1.4vw,2.4rem)] font-extrabold text-[#F4B044] tabular-nums">
                ۳,۲۰۰+
              </span>
              <span className="block text-xs text-slate-300 font-medium">
                پکیج و مینی‌چیلر فعال خانگی
              </span>
            </div>

            <div className="space-y-1 pt-2 lg:pt-0">
              <span className="block font-mono text-[clamp(1.65rem,1.3rem+1.4vw,2.4rem)] font-extrabold text-white tabular-nums">
                ۱,۵۰۰+
              </span>
              <span className="block text-xs text-slate-300 font-medium">
                پروژه اجراشده گرمایش از کف و ویلایی
              </span>
            </div>

            <div className="space-y-1 pt-4 lg:pt-0">
              <span className="block font-mono text-[clamp(1.65rem,1.3rem+1.4vw,2.4rem)] font-extrabold text-[#F4B044] tabular-nums">
                ۲۴ ساعته
              </span>
              <span className="block text-xs text-slate-300 font-medium">
                پاسخ‌گویی و اعزام فوری پشتیبانی
              </span>
            </div>

            <div className="space-y-1 pt-4 lg:pt-0">
              <span className="block font-mono text-[clamp(1.65rem,1.3rem+1.4vw,2.4rem)] font-extrabold text-emerald-400 tabular-nums">
                ۹۹.۴٪
              </span>
              <span className="block text-xs text-slate-300 font-medium">
                رضایت کارفرمایان و ساکنین
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Knowledge & Warranty Guide Redirect (Eliminates duplicate Q&A accordion) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white dark:bg-[#0E1E29] border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 text-right max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-bold text-[#E0680E] dark:text-[#F4B044]">
              <HelpCircle className="w-4 h-4" />
              <span>راهنمای مهندسی، نصب و ضمانت</span>
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
              پرسشی درباره انتخاب ظرفیت، شرایط گارانتی یا ابعاد کانال‌کشی دارید؟
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              پاسخ پرسش‌های فنی درباره مینی‌چیلر، زنت کوپل مستقیم، پکیج چگالشی و ضوابط گارانتی ۲۴ ماهه در بخش سوالات متداول و آکادمی گردآوری شده است.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setCurrentTab("faq")}
              className="px-5 py-2.5 rounded-lg bg-[#E0680E] hover:bg-[#C6580A] text-white text-xs font-bold cursor-pointer transition-colors flex items-center gap-2 whitespace-nowrap"
            >
              <span>سوالات متداول و گارانتی</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setCurrentTab("education")}
              className="px-5 py-2.5 rounded-lg bg-slate-100 dark:bg-[#183142] hover:bg-slate-200 dark:hover:bg-[#234358] text-slate-800 dark:text-white text-xs font-bold border border-slate-200 dark:border-slate-700 cursor-pointer transition-colors whitespace-nowrap"
            >
              مقالات آکادمی فنی
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
