import React, { useState } from "react";
import {
  Wrench,
  ShieldCheck,
  Cpu,
  PhoneCall,
  CheckCircle,
  ArrowLeft,
  ChevronDown,
  HelpCircle,
  Home,
  Thermometer,
  Sparkles,
  Wind,
  Flame,
  Sun,
  Snowflake,
  Volume2,
  Activity,
  Gauge
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { SERVICE_TYPES } from "../data";

// Retrieve the generated image path
const HERO_IMAGE_PATH = "/src/assets/images/chiller_banner_1782567481885.jpg";

interface HomeViewProps {
  setCurrentTab: (tab: string) => void;
}

export default function HomeView({ setCurrentTab }: HomeViewProps) {
  const [activeFaqId, setActiveFaqId] = useState<string | null>(null);

  // Interactive Airflow / Climate simulation state
  const [climateMode, setClimateMode] = useState<"cooling" | "heating" | "purify">("cooling");
  const [fanSpeed, setFanSpeed] = useState<1 | 2 | 3>(2);

  const climatePresets = {
    cooling: {
      title: "سرمایش آرام و مینی‌چیلر اینورتر",
      targetTemp: "۲۱.۵°C",
      airPurity: "۹۹.۴٪",
      noiseLevel: "۲۲ dB",
      flowColor: "#38bdf8", // Sky blue
      flowGlow: "rgba(56, 189, 248, 0.25)",
      fanRpm: fanSpeed === 1 ? "۶۵۰ RPM" : fanSpeed === 2 ? "۹۲۰ RPM" : "۱۲۵۰ RPM",
      statusText: "جریان هوای مطبوع و خنک‌سازی بدون کوران باد مستقیم",
    },
    heating: {
      title: "گرمایش هوشمند و پکیج چگالشی",
      targetTemp: "۲۳.۸°C",
      airPurity: "۹۹.۲٪",
      noiseLevel: "۲۴ dB",
      flowColor: "#F4B044", // Warm gold
      flowGlow: "rgba(244, 176, 68, 0.28)",
      fanRpm: fanSpeed === 1 ? "۵۸۰ RPM" : fanSpeed === 2 ? "۸۵۰ RPM" : "۱۱۵۰ RPM",
      statusText: "توزیع حرارت یکنواخت از کف و رادیاتورهای کم‌مصرف",
    },
    purify: {
      title: "تهویه مطبوع و تصفیه هوای تازه (Fresh Air)",
      targetTemp: "۲۲.۰°C",
      airPurity: "۹۹.۹٪",
      noiseLevel: "۱۹ dB",
      flowColor: "#34d399", // Emerald green
      flowGlow: "rgba(52, 211, 153, 0.25)",
      fanRpm: fanSpeed === 1 ? "۵۰۰ RPM" : fanSpeed === 2 ? "۷۸۰ RPM" : "۱۰۵۰ RPM",
      statusText: "تصفیه چندمرحله‌ای ذرات معلق، حذف آلرژن‌ها و بوی نامطبوع",
    },
  };

  const activePreset = climatePresets[climateMode];

  return (
    <div className="space-y-16 pb-20">
      
      {/* 1. Dynamic Hero Banner Section with Interactive HVAC Climate & Airflow Simulator */}
      <section className="relative min-h-[640px] bg-[#112532] rounded-3xl overflow-hidden shadow-2xl border border-[#88A5B7]/20 mx-3 sm:mx-6 lg:mx-8 mt-3 sm:mt-6 flex flex-col justify-between p-6 sm:p-10 lg:p-12">
        {/* Background Image with elegant gradient overlay */}
        <div className="absolute inset-0 pointer-events-none">
          <img
            src={HERO_IMAGE_PATH}
            alt="تاسیسات خانگی و ویلایی شمرون تاسیسات"
            className="w-full h-full object-cover object-center opacity-25 mix-blend-luminosity scale-105 transition-all duration-1000"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-l from-[#112532] via-[#112532]/92 to-[#112532]/75"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-[#112532] via-transparent to-transparent"></div>
        </div>

        {/* Dynamic ambient air glow in hero background based on active climate mode */}
        <div
          className="absolute -top-24 -left-24 w-96 h-96 rounded-full blur-3xl pointer-events-none transition-all duration-700 opacity-40"
          style={{ background: activePreset.flowGlow }}
        />

        {/* Hero Top Grid: Content on Right + Interactive Airflow Simulator on Left */}
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center my-auto">
          
          {/* Main Copy (Col 1-7) */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 space-y-4 sm:space-y-6 text-white text-right"
          >
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#F4B044] tracking-wide">
              <span className="w-2.5 h-2.5 rounded-full bg-[#E0680E] animate-pulse"></span>
              <Home className="w-3.5 h-3.5 text-[#F4B044]" />
              <span>تخصص در آسایش حرارتی منازل، آپارتمان‌ها و ویلاهای لوکس</span>
            </div>
            
            <h1 className="text-2xl sm:text-5xl font-extrabold leading-tight tracking-tight text-right">
              تاسیسات خانگی و صنعتی <br />
              <span className="bg-gradient-to-r from-[#E0680E] via-[#F4B044] to-[#88A5B7] bg-clip-text text-transparent font-black text-3xl sm:text-6xl">
                شمرون تاسیسات
              </span>
            </h1>
            
            <p className="text-xs sm:text-base text-slate-300 leading-relaxed font-light text-right max-w-xl">
              ارائه‌دهنده مدرن‌ترین پکیج‌های دیواری، مینی‌چیلرهای آپارتمانی بی‌صدا، فن‌کویل‌های فوق‌باریک، ترموستات‌های لمسی وای‌فای و سیستم‌های گرمایش از کف با نصب مهندسی و تمیز.
            </p>

            {/* CTAs with hover lift and spring feedback */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <motion.button
                whileHover={{ scale: 1.025, y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setCurrentTab("store")}
                className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#E0680E] to-[#c6580a] hover:from-[#c6580a] hover:to-[#a94805] font-bold text-xs sm:text-sm text-white transition-all shadow-lg shadow-[#E0680E]/30 flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>تجهیزات و پکیج‌های خانگی</span>
                <ArrowLeft className="w-4 h-4" />
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.025, y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setCurrentTab("calculator")}
                className="px-6 py-3.5 rounded-xl bg-[#183142]/90 hover:bg-[#234358] border border-[#88A5B7]/30 hover:border-[#F4B044]/50 font-bold text-xs sm:text-sm text-slate-200 hover:text-white transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md"
              >
                <Thermometer className="w-4 h-4 text-[#F4B044]" />
                <span>محاسبه آنلاین ظرفیت پکیج و چیلر</span>
              </motion.button>
            </div>
          </motion.div>

          {/* Interactive HVAC Airflow & Climate Simulation Interactive Widget (Col 8-12) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 bg-[#0e1e29]/90 backdrop-blur-md rounded-2xl border border-[#88A5B7]/25 p-4 sm:p-5 shadow-2xl relative overflow-hidden space-y-4"
          >
            {/* Widget Header with live status */}
            <div className="flex items-center justify-between border-b border-[#88A5B7]/20 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#183142] flex items-center justify-center text-[#F4B044]">
                  <Activity className="w-4 h-4 animate-pulse" />
                </div>
                <div>
                  <span className="text-xs font-bold text-white block">شبیه‌ساز جریان هوای هوشمند</span>
                  <span className="text-[10px] text-[#88A5B7]">سیستم تنظیم آسایش اقلیمی واحد مسکونی</span>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-md bg-[#183142] text-[10px] font-mono font-semibold text-[#88A5B7] border border-[#88A5B7]/20">
                LIVE HVAC
              </span>
            </div>

            {/* Climate Mode Selector Tabs */}
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#112532] rounded-xl border border-[#88A5B7]/20">
              <button
                type="button"
                onClick={() => setClimateMode("cooling")}
                className={`py-2 px-1 rounded-lg text-[11px] font-bold flex flex-col items-center gap-1 transition-all cursor-pointer ${
                  climateMode === "cooling"
                    ? "bg-sky-500/20 text-sky-300 border border-sky-400/40 shadow-sm"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Snowflake className="w-3.5 h-3.5" />
                <span>سرمایش</span>
              </button>
              <button
                type="button"
                onClick={() => setClimateMode("heating")}
                className={`py-2 px-1 rounded-lg text-[11px] font-bold flex flex-col items-center gap-1 transition-all cursor-pointer ${
                  climateMode === "heating"
                    ? "bg-[#E0680E]/20 text-[#F4B044] border border-[#E0680E]/40 shadow-sm"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Flame className="w-3.5 h-3.5" />
                <span>گرمایش</span>
              </button>
              <button
                type="button"
                onClick={() => setClimateMode("purify")}
                className={`py-2 px-1 rounded-lg text-[11px] font-bold flex flex-col items-center gap-1 transition-all cursor-pointer ${
                  climateMode === "purify"
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 shadow-sm"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Wind className="w-3.5 h-3.5" />
                <span>تهویه پاک</span>
              </button>
            </div>

            {/* Visual Air Stream & Impeller Fan Chamber */}
            <div className="relative h-36 bg-[#112532]/90 rounded-xl border border-[#88A5B7]/20 p-3 overflow-hidden flex items-center justify-between">
              
              {/* Rotating Impeller / Blower Wheel */}
              <div className="relative flex flex-col items-center justify-center shrink-0 w-24">
                <div className="relative w-20 h-20 rounded-full border-2 border-dashed border-[#88A5B7]/30 flex items-center justify-center bg-[#183142]/80">
                  <Wind
                    className={`w-10 h-10 transition-colors duration-500 ${
                      fanSpeed === 3
                        ? "animate-fan-spin-fast"
                        : "animate-fan-spin"
                    }`}
                    style={{ color: activePreset.flowColor }}
                  />
                  {/* Center hub */}
                  <div className="absolute w-3.5 h-3.5 rounded-full bg-[#112532] border border-[#88A5B7]/40"></div>
                </div>
                <span className="text-[10px] font-mono text-[#88A5B7] mt-1">
                  {activePreset.fanRpm}
                </span>
              </div>

              {/* Dynamic Animated Air Stream Vector Graphic */}
              <div className="flex-1 h-full relative overflow-hidden pr-2">
                <svg className="w-full h-full" viewBox="0 0 200 100" fill="none" preserveAspectRatio="none">
                  {/* Air Stream Line 1 */}
                  <path
                    d="M 10 25 C 60 10, 120 40, 190 20"
                    stroke={activePreset.flowColor}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    className="animate-flow-air opacity-85"
                  />
                  {/* Air Stream Line 2 (Middle) */}
                  <path
                    d="M 5 50 C 70 35, 110 65, 195 50"
                    stroke={activePreset.flowColor}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    className="animate-flow-air opacity-95"
                    style={{ animationDuration: fanSpeed === 3 ? "1.2s" : "2s" }}
                  />
                  {/* Air Stream Line 3 */}
                  <path
                    d="M 15 75 C 55 90, 130 60, 190 80"
                    stroke={activePreset.flowColor}
                    strokeWidth="2"
                    strokeLinecap="round"
                    className="animate-flow-air opacity-75"
                    style={{ animationDuration: "2.4s" }}
                  />
                </svg>

                {/* Floating micro-particles */}
                <div
                  className="absolute top-4 left-6 w-1.5 h-1.5 rounded-full animate-float-gentle opacity-75"
                  style={{ background: activePreset.flowColor }}
                />
                <div
                  className="absolute bottom-6 left-16 w-2 h-2 rounded-full animate-float-gentle opacity-60"
                  style={{ background: activePreset.flowColor, animationDelay: "1.5s" }}
                />
              </div>

            </div>

            {/* Live Telemetry Gauges Strip */}
            <div className="grid grid-cols-3 gap-2 text-center text-white">
              <div className="bg-[#183142]/70 p-2 rounded-xl border border-[#88A5B7]/15">
                <span className="text-[10px] text-[#88A5B7] block">دمای مطلوب</span>
                <span className="text-xs font-mono font-bold text-white" style={{ color: activePreset.flowColor }}>
                  {activePreset.targetTemp}
                </span>
              </div>
              <div className="bg-[#183142]/70 p-2 rounded-xl border border-[#88A5B7]/15">
                <span className="text-[10px] text-[#88A5B7] block">شاخص فیلتراسیون</span>
                <span className="text-xs font-mono font-bold text-white">
                  {activePreset.airPurity}
                </span>
              </div>
              <div className="bg-[#183142]/70 p-2 rounded-xl border border-[#88A5B7]/15">
                <span className="text-[10px] text-[#88A5B7] block">سطح صدا</span>
                <span className="text-xs font-mono font-bold text-white flex items-center justify-center gap-0.5">
                  <Volume2 className="w-3 h-3 text-emerald-400" />
                  {activePreset.noiseLevel}
                </span>
              </div>
            </div>

            {/* Fan speed interactive switch */}
            <div className="flex items-center justify-between pt-1 text-[11px] text-[#88A5B7]">
              <span>شدت گردش فن اینورتر:</span>
              <div className="flex items-center gap-1">
                {([1, 2, 3] as const).map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => setFanSpeed(spd)}
                    className={`w-6 h-6 rounded-md font-mono text-[10px] font-bold transition-all cursor-pointer ${
                      fanSpeed === spd
                        ? "bg-[#E0680E] text-white shadow-sm"
                        : "bg-[#183142] text-slate-300 hover:bg-[#234358]"
                    }`}
                  >
                    {spd}
                  </button>
                ))}
              </div>
            </div>

          </motion.div>

        </div>

        {/* Core reassurance lines with animated checkmarks */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-4 pt-6 border-t border-[#88A5B7]/20 mt-6 text-xs text-[#88A5B7]"
        >
          <div className="flex items-center space-x-reverse space-x-2">
            <CheckCircle className="w-4 h-4 text-[#F4B044] shrink-0" />
            <span className="text-[11px] sm:text-xs">گارانتی طلایی ۲۴ ماهه تعویض قطعات</span>
          </div>
          <div className="flex items-center space-x-reverse space-x-2">
            <CheckCircle className="w-4 h-4 text-[#F4B044] shrink-0" />
            <span className="text-[11px] sm:text-xs">اعزام سرویسکار تمیزکار کمتر از ۶۰ دقیقه</span>
          </div>
          <div className="flex items-center space-x-reverse space-x-2">
            <CheckCircle className="w-4 h-4 text-[#F4B044] shrink-0" />
            <span className="text-[11px] sm:text-xs">نصب مهندسی بدون آسیب به دکوراسیون</span>
          </div>
        </motion.div>
      </section>

      {/* 2. Premium Features / Core Values for Homes with Interactive Hover Depth */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">مزایای انتخاب شمرون تاسیسات</h2>
          <p className="text-xs text-slate-500 dark:text-[#88A5B7] mt-2">ترکیبی از تکنولوژی روز دنیا، مصرف پایین انرژی و سکوت مطلق برای آرامش خانواده شما</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Pillar 1 */}
          <motion.div
            whileHover={{ y: -6, scale: 1.015 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="bg-white dark:bg-[#0e1e29] p-8 rounded-2xl border border-slate-100 dark:border-[#88A5B7]/20 shadow-sm hover:shadow-xl hover:border-[#E0680E]/50 transition-all duration-300 space-y-4 group cursor-default"
          >
            <div className="w-12 h-12 rounded-xl bg-[#E0680E]/15 text-[#E0680E] flex items-center justify-center group-hover:scale-110 group-hover:bg-[#E0680E] group-hover:text-white transition-all duration-300">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base group-hover:text-[#E0680E] transition-colors">
              سکوت مطلق و فناوری Super Silent
            </h3>
            <p className="text-xs text-slate-500 dark:text-[#88A5B7] leading-relaxed font-light">
              تمامی تجهیزات پکیج، فن‌کویل و مینی‌چیلرهای خانگی شمرون تاسیسات به عایق‌های آکوستیک و پمپ‌های اینورتر بی‌صدا مجهزند تا خوابی آرام برای ساکنین تضمین شود.
            </p>
          </motion.div>

          {/* Pillar 2 */}
          <motion.div
            whileHover={{ y: -6, scale: 1.015 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="bg-white dark:bg-[#0e1e29] p-8 rounded-2xl border border-slate-100 dark:border-[#88A5B7]/20 shadow-sm hover:shadow-xl hover:border-[#F4B044]/50 transition-all duration-300 space-y-4 group cursor-default"
          >
            <div className="w-12 h-12 rounded-xl bg-[#F4B044]/15 text-[#F4B044] flex items-center justify-center group-hover:scale-110 group-hover:bg-[#F4B044] group-hover:text-[#112532] transition-all duration-300">
              <Cpu className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base group-hover:text-[#F4B044] transition-colors">
              هوشمندسازی و کنترل از طریق موبایل
            </h3>
            <p className="text-xs text-slate-500 dark:text-[#88A5B7] leading-relaxed font-light">
              امکان تنظیم هوشمند دمای خانه قبل از ورود از طریق نرم‌افزار موبایل، ترموستات‌های لمسی وای‌فای و کاهش ۳۰ درصدی قبض گاز و برق.
            </p>
          </motion.div>

          {/* Pillar 3 */}
          <motion.div
            whileHover={{ y: -6, scale: 1.015 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="bg-white dark:bg-[#0e1e29] p-8 rounded-2xl border border-slate-100 dark:border-[#88A5B7]/20 shadow-sm hover:shadow-xl hover:border-[#88A5B7]/50 transition-all duration-300 space-y-4 group cursor-default"
          >
            <div className="w-12 h-12 rounded-xl bg-[#88A5B7]/15 text-[#88A5B7] flex items-center justify-center group-hover:scale-110 group-hover:bg-[#88A5B7] group-hover:text-white transition-all duration-300">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base group-hover:text-[#88A5B7] transition-colors">
              گارانتی معتبر و خدمات سریع در محل
            </h3>
            <p className="text-xs text-slate-500 dark:text-[#88A5B7] leading-relaxed font-light">
              سرویسکاران مجرب و متعهد ما با رعایت کامل بهداشت و پروتکل‌های خانگی، پشتیبانی و سرویس‌های دوره‌ای منزل شما را به بهترین شکل انجام می‌دهند.
            </p>
          </motion.div>

        </div>
      </section>

      {/* 3. Emergency & Special Callout banner with pulsating ring and tactile buttons */}
      <section className="bg-gradient-to-r from-[#112532] to-[#183142] mx-4 sm:mx-6 lg:mx-8 rounded-2xl p-8 text-white shadow-xl relative overflow-hidden border border-[#88A5B7]/20">
        <div className="absolute top-0 left-0 w-64 h-64 bg-[#F4B044]/10 rounded-full blur-3xl -translate-x-12 -translate-y-12"></div>
        
        <div className="relative flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-right">
            <h3 className="text-xl font-bold flex items-center gap-2.5">
              <span className="relative flex h-5 w-5 items-center justify-center">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#E0680E] opacity-75"></span>
                <PhoneCall className="relative inline-flex w-4 h-4 text-[#E0680E]" />
              </span>
              امداد سریع تاسیسات منزل (تعمیرات فوری پکیج، پمپ و چیلر)
            </h3>
            <p className="text-xs text-[#88A5B7] font-light leading-relaxed max-w-xl">
              پکیج خانگی خاموش شده یا افت فشار آب دارید؟ تکنسین‌های اعزامی شمرون تاسیسات با تجهیزات کامل نشت‌یابی و قطعات یدکی فابریک، در کوتاه‌ترین زمان مشکل منزل شما را برطرف می‌سازند.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3.5 sm:gap-4 shrink-0">
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setCurrentTab("maintenance")}
              className="px-6 py-3 rounded-xl bg-[#E0680E] hover:bg-[#c6580a] transition-all font-bold text-xs shadow-md shadow-[#E0680E]/25 text-white flex items-center justify-center text-center cursor-pointer"
            >
              سامانه تعمیر و نگهداری (PM)
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setCurrentTab("services")}
              className="px-5 py-3 rounded-xl bg-[#234358] hover:bg-[#183142] transition-all font-semibold text-xs border border-[#88A5B7]/30 text-white cursor-pointer flex items-center justify-center text-center"
            >
              رزرو زمان سرویس دوره‌ای
            </motion.button>
          </div>
        </div>
      </section>

      {/* 4. Service Categories Highlights with Staggered Hover Motion */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10">
          <div className="text-right">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">خدمات تخصصی منازل و آپارتمان‌ها</h2>
            <p className="text-xs text-slate-500 dark:text-[#88A5B7] mt-1">ارائه کلیه خدمات نصب، راه اندازی، گرمایش از کف و رسوب‌زدایی با ضمانت شفاف.</p>
          </div>
          <button
            onClick={() => setCurrentTab("services")}
            className="text-xs font-bold text-[#E0680E] hover:text-[#c6580a] transition-colors flex items-center gap-1 mt-3 sm:mt-0 cursor-pointer group"
          >
            <span>مشاهده تمام خدمات خانگی</span>
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SERVICE_TYPES.slice(0, 3).map((svc, idx) => (
            <motion.div
              key={svc.id}
              whileHover={{ y: -6 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="bg-white dark:bg-[#0e1e29] p-6 rounded-2xl border border-slate-100 dark:border-[#88A5B7]/20 hover:border-[#E0680E]/40 shadow-sm hover:shadow-lg transition-all flex flex-col justify-between group"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-semibold text-slate-400 font-mono">SERVICE 0{idx + 1}</span>
                  <span className="text-xs text-[#E0680E] font-bold tracking-tight">
                    {svc.estimatedCost}
                  </span>
                </div>
                
                <h3 className="font-bold text-slate-900 dark:text-white text-base group-hover:text-[#E0680E] transition-colors">
                  {svc.title}
                </h3>
                
                <p className="text-xs text-slate-500 dark:text-[#88A5B7] leading-relaxed font-light">
                  {svc.description}
                </p>
              </div>

              <div className="pt-6 mt-6 border-t border-slate-50 dark:border-[#88A5B7]/15 flex items-center justify-between">
                <button
                  onClick={() => setCurrentTab("services")}
                  className="text-xs font-semibold text-slate-600 dark:text-[#88A5B7] hover:text-[#E0680E] transition-colors flex items-center gap-1 cursor-pointer group-hover:translate-x-[-2px] transition-transform"
                >
                  ثبت آنلاین درخواست سرویس
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 5. Executive Residential Stats with Hover Zoom & Glow Badges */}
      <section className="bg-[#183142] py-12 border-y border-[#88A5B7]/20 text-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
            
            <motion.div whileHover={{ scale: 1.05 }} className="space-y-1 cursor-default">
              <span className="block font-mono text-4xl font-extrabold text-[#E0680E] tracking-tight">۳,۲۰۰+</span>
              <span className="block text-xs text-[#88A5B7] font-medium">پکیج و مینی‌چیلر فعال خانگی</span>
            </motion.div>

            <motion.div whileHover={{ scale: 1.05 }} className="space-y-1 cursor-default">
              <span className="block font-mono text-4xl font-extrabold text-[#F4B044] tracking-tight">۱,۵۰۰+</span>
              <span className="block text-xs text-[#88A5B7] font-medium">پروژه موفق گرمایش از کف و ویلایی</span>
            </motion.div>

            <motion.div whileHover={{ scale: 1.05 }} className="space-y-1 cursor-default">
              <span className="block font-mono text-4xl font-extrabold text-[#88A5B7] tracking-tight">۲۴</span>
              <span className="block text-xs text-[#88A5B7] font-medium">ساعت اعزام سریع پشتیبانی منزل</span>
            </motion.div>

            <motion.div whileHover={{ scale: 1.05 }} className="space-y-1 cursor-default">
              <span className="block font-mono text-4xl font-extrabold text-[#F4B044] tracking-tight">۹۹.۴٪</span>
              <span className="block text-xs text-[#88A5B7] font-medium">رضایت‌مندی خانواده‌ها و ساکنین</span>
            </motion.div>

          </div>
        </div>
      </section>

      {/* 6. FAQ Accordion Section for Residential HVAC with Fluid Spring Animation */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <div className="inline-flex items-center gap-1.5 bg-[#E0680E]/10 text-[#E0680E] px-3.5 py-1.5 rounded-full text-xs font-bold border border-[#E0680E]/20">
            <HelpCircle className="w-4 h-4 text-[#E0680E]" />
            <span>سوالات متداول تاسیسات خانگی</span>
          </div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white">راهنمای پکیج، مینی‌چیلر و گرمایش از کف منزل</h2>
          <p className="text-xs text-slate-500 dark:text-[#88A5B7] leading-relaxed font-light">
            پاسخ‌های مهندسی و کاربردی به رایج‌ترین پرسش‌های صاحبان آپارتمان‌ها و ویلاها.
          </p>
        </div>

        <div className="space-y-4">
          {[
            {
              id: "faq-1",
              question: "آیا مینی‌چیلر برای آپارتمان مسکونی بی‌صداست و موجب مزاحمت همسایه‌ها نمی‌شود؟",
              answer: "بله، مینی‌چیلرهای جدید اینورتر شمرون تاسیسات مجهز به کمپرسورهای اسکرال فوق‌العاده آرام و فن‌های آکسیال با بدنه عایق صدای سه لایه هستند. صدای کارکرد آن‌ها کمتر از ۴۰ دسی‌بل بوده که در تراس یا پشت‌بام کاملاً غیرقابل شنیدن است."
            },
            {
              id: "faq-2",
              question: "تفاوت پکیج‌های معمولی با پکیج دیواری چگالشی چیست و چقدر در قبض گاز موثر است؟",
              answer: "پکیج‌های چگالشی گرما و بخار آب حاصل از خروجی دودکش را مجدداً جذب می‌کنند و بازدهی را به ۱۰۸٪ می‌رسانند. این کار مصرف گاز خانوار را ۳۰ الی ۳۵ درصد کاهش داده و برای سیستم‌های گرمایش از کف و رادیاتور بسیار ایده‌آل است."
            },
            {
              id: "faq-3",
              question: "سیستم گرمایش از کف چه مزایایی نسبت به رادیاتور در خانه دارد؟",
              answer: "گرمایش از کف حرارت یکنواخت از پای ساکنین تا سر ایجاد می‌کند، فاقد هرگونه سیاه کردن دیوارهاست، هیچ فضایی از اتاق را اشغال نمی‌کند (بدون رادیاتور) و به علت دمای پایین‌تر آب چرخشی، مصرف سوخت پکیج را تا ۲۵ درصد کاهش می‌دهد."
            },
            {
              id: "faq-4",
              question: "برای جلوگیری از رسوب گرفتن پکیج دیواری و شیرآلات حمام چه کاری انجام دهیم؟",
              answer: "نصب سختی‌گیر رزینی یا فیلترهای پلی‌فسفات و مغناطیسی در ورودی آب پکیج و ورودی اصلی واحد، مانع تشکیل کریستال‌های آهک و گچ شده و عمر مبدل حرارتی پکیج و زیبایی شیرآلات شما را تضمین می‌کند."
            },
            {
              id: "faq-5",
              question: "چگونه ترموستات هوشمند وای‌فای می‌تواند مصرف برق و گاز منزل را کم کند؟",
              answer: "ترموستات هوشمند با اتصال به اینترنت، دمای منزل را در زمان‌هایی که در خانه حضور ندارید کاهش داده و ۳۰ دقیقه قبل از رسیدن شما، محیط را به دمای مطلوب می‌رساند. این تنظیم خودکار از کارکرد بیهوده پکیج و چیلر جلوگیری می‌کند."
            }
          ].map((faq, index) => {
            const isExpanded = activeFaqId === faq.id;
            return (
              <div
                key={faq.id}
                id={`faq-item-${index}`}
                className="bg-white dark:bg-[#0e1e29] border border-slate-100 dark:border-[#88A5B7]/20 rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-sm"
              >
                <button
                  type="button"
                  onClick={() => setActiveFaqId(isExpanded ? null : faq.id)}
                  className="w-full px-5 py-4 flex justify-between items-center text-right font-bold text-slate-800 dark:text-slate-100 text-xs sm:text-sm hover:bg-slate-50 dark:hover:bg-[#183142] transition-colors cursor-pointer gap-4"
                >
                  <span className="flex items-center gap-2 text-slate-900 dark:text-white leading-relaxed">
                    <span className="text-[10px] bg-[#E0680E]/15 text-[#E0680E] font-mono w-5 h-5 rounded-md flex items-center justify-center shrink-0">
                      Q{index + 1}
                    </span>
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-300 ${
                      isExpanded ? "rotate-180 text-[#E0680E]" : ""
                    }`}
                  />
                </button>
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden border-t border-slate-50 dark:border-[#88A5B7]/15"
                    >
                      <div className="px-5 py-4 bg-slate-50/50 dark:bg-[#112532]/50 text-[11px] sm:text-xs text-slate-600 dark:text-[#88A5B7] leading-relaxed font-light text-right">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

    </div>
  );
}
