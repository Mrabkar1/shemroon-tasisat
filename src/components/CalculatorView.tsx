import React, { useState } from "react";
import { Cpu, RefreshCw, Layers, CheckCircle, Flame, Snowflake, Sparkles, ShieldAlert, ArrowLeft, BookOpen, BarChart2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { IRANIAN_CITIES } from "../data";
import { HvacCalculationResult } from "../types";

export default function CalculatorView() {
  const [area, setArea] = useState("120");
  const [usage, setUsage] = useState("مسکونی (آپارتمانی)");
  const [city, setCity] = useState("تهران");
  const [exposure, setExposure] = useState("جنوبی (آفتاب‌گیر متوسط)");
  const [windows, setWindows] = useState("دوجداره استاندارد با گاز آرگون");
  
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [result, setResult] = useState<HvacCalculationResult | null>(null);
  const [error, setError] = useState("");

  const loadingMessages = [
    "در حال اتصال به هسته محاسباتی شمرون تاسیسات...",
    "در حال واکشی داده‌های اقلیمی و دمای مرطوب شهر پروژه...",
    "محاسبه بار محسوس خارجی ساختمان بر اساس استانداردهای ASHRAE...",
    "برآورد ضریب ذخیره بار سرمایشی از جدار بازشوها و آفتاب‌گیری...",
    "آماده‌سازی مدل توزیع هوا و تجهیزات بهینه برودتی..."
  ];

  const handleCalculate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!area || isNaN(Number(area)) || Number(area) <= 0) {
      setError("لطفاً متراژ معتبر (بزرگتر از صفر) وارد کنید.");
      return;
    }

    setLoading(true);
    setResult(null);
    setError("");
    setLoadingStep(0);

    // Animation intervals for loading screens to make it highly immersive and premium
    const stepInterval = setInterval(() => {
      setLoadingStep((prev) => {
        if (prev >= loadingMessages.length - 1) {
          return prev;
        }
        return prev + 1;
      });
    }, 1000);

    try {
      const response = await fetch("/api/hvac-advisor", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          area: Number(area),
          usage,
          city,
          exposure,
          windows,
        }),
      });

      const data = await response.json();
      
      clearInterval(stepInterval);
      setTimeout(() => {
        if (data.success) {
          setResult(data);
        } else {
          setError(data.error || "خطایی در محاسبه رخ داده است.");
        }
        setLoading(false);
      }, 500);

    } catch (err) {
      console.error("Calculator calculation failed:", err);
      clearInterval(stepInterval);
      setError("اتصال به سرور محاسباتی برقرار نشد. لطفاً مجدداً تلاش کنید.");
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8 sm:space-y-12 animate-fade-in text-slate-900 min-w-0">
      
      {/* Title Header */}
      <div className="text-right space-y-2 min-w-0">
        <h1 className="text-[clamp(1.25rem,1.05rem+1vw,1.875rem)] font-bold text-slate-900 dark:text-white flex flex-wrap items-center justify-end gap-2.5 leading-snug">
          <span className="bg-gradient-to-r from-[#E0680E] to-[#F4B044] bg-clip-text text-transparent font-black">هوش مصنوعی شمرون تاسیسات</span>
          <span>محاسبه‌گر ظرفیت پکیج، مینی‌چیلر و سیستم‌های خانگی</span>
          <Cpu className="w-7 h-7 sm:w-8 sm:h-8 text-[#E0680E] shrink-0" />
        </h1>
        <p className="text-xs text-slate-500 dark:text-[#88A5B7] leading-relaxed font-light">
          با همکاری هوش مصنوعی، متراژ و مشخصات منزل یا ویلای خود را مشخص کنید تا ظرفیت دقیق پکیج دیواری، مینی‌چیلر و تعداد فن‌کویل‌های مورد نیاز محاسبه شود.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 min-w-0">
        
        {/* Right Column: Parameters Input Form (5 cols) */}
        <div className="lg:col-span-5 min-w-0">
          <div className="bg-white dark:bg-[#0e1e29] p-4 sm:p-6 lg:p-8 rounded-3xl border border-slate-100 dark:border-[#88A5B7]/20 shadow-sm space-y-6">
            <div className="text-right border-b border-slate-150 dark:border-[#88A5B7]/20 pb-4">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">پارامترهای ساختمانی پروژه</h3>
              <p className="text-[10px] text-slate-400 dark:text-[#88A5B7]">اطلاعات را با دقت وارد کنید تا محاسبات به بارهای واقعی ساختمان نزدیک‌تر باشد.</p>
            </div>

            <form onSubmit={handleCalculate} className="space-y-4 text-right">
              
              {/* Floor Area */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">متراژ مفید زیربنا (متر مربع) *</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400 font-sans">M²</span>
                  <input
                    type="number"
                    min="10"
                    max="5000"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="w-full pl-12 pr-4 py-2.5 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 focus:border-[#E0680E] rounded-xl text-xs font-mono font-bold focus:outline-none text-left text-slate-900 dark:text-white"
                    required
                  />
                </div>
              </div>

              {/* Usage Type */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">نوع کاربری فضا *</label>
                <select
                  value={usage}
                  onChange={(e) => setUsage(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 focus:border-[#E0680E] rounded-xl text-xs focus:outline-none text-right font-medium text-slate-900 dark:text-white"
                >
                  <option value="مسکونی (آپارتمانی)">مسکونی (آپارتمان مسکونی)</option>
                  <option value="ویلایی (دارای سقف شیروانی یا بتن آزاد)">ویلایی (مستقل)</option>
                  <option value="اداری (دفتر کار با سیستم توزیع متراکم)">اداری</option>
                  <option value="تجاری و فروشگاهی (با اتلاف بار ناشی از بازشو)">تجاری / فروشگاه</option>
                  <option value="رستوران، کافه و باشگاه ورزشی (بار محسوس شدید)">رستوران و ورزشی</option>
                  <option value="بهداشتی، درمانگاه و آزمایشگاه (نیازمند هوای تازه)">بیمارستانی / هایژنیک</option>
                </select>
              </div>

              {/* City Selection */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">شهر محل پروژه (شرایط اقلیمی) *</label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 focus:border-[#E0680E] rounded-xl text-xs focus:outline-none text-right font-medium text-slate-900 dark:text-white"
                >
                  {IRANIAN_CITIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              {/* Sun Exposure */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">میزان آفتاب‌گیر بودن / جهت ساختمان *</label>
                <select
                  value={exposure}
                  onChange={(e) => setExposure(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 focus:border-[#E0680E] rounded-xl text-xs focus:outline-none text-right font-medium text-slate-900 dark:text-white"
                >
                  <option value="جنوبی (آفتاب‌گیر متوسط)">جنوبی (پذیرایی آفتاب‌گیر - نور ایده آل)</option>
                  <option value="شمالی (آفتاب‌گیری کم و سایه بیشتر)">شمالی (سایه بیشتر - بار برودتی کمتر)</option>
                  <option value="غربی با آفتاب شدید بعد از ظهر">غربی (آفتاب تند مایل عصرگاهی - اتلاف زیاد)</option>
                  <option value="شرقی با نور ملایم صبحگاهی">شرقی (نور ملایم اول صبح)</option>
                  <option value="بسیار شدید (نورگیر از سه طرف یا طبقه آخر زیر سقف)">بسیار شدید (طبقه آخر پشت‌بام یا نورگیر 3 جهت)</option>
                </select>
              </div>

              {/* Windows specifications */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">نوع بازشوها و پنجره‌ها *</label>
                <select
                  value={windows}
                  onChange={(e) => setWindows(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 focus:border-[#E0680E] rounded-xl text-xs focus:outline-none text-right font-medium text-slate-900 dark:text-white"
                >
                  <option value="دوجداره استاندارد با گاز آرگون">دوجداره استاندارد با پروفیل UPVC</option>
                  <option value="تک‌جداره قدیمی با قاب آهنی یا آلومینیومی">تک‌جداره معمولی (آهنی/آلومینیومی)</option>
                  <option value="سه جداره مدرن با عایق لمینت و حرارتی">سه‌جداره فوق پیشرفته عایق حرارتی</option>
                  <option value="پنجره‌های بسیار بزرگ تمام قد شیشه‌ای (نمای شیشه‌ای)">نمای تمام شیشه‌ای (اتلاف بارهای تابشی شدید)</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-gradient-to-r from-[#E0680E] to-[#F4B044] hover:from-[#c6580a] hover:to-[#e09e30] text-white font-extrabold text-xs sm:text-sm rounded-xl disabled:opacity-50 transition-all shadow-md shadow-[#E0680E]/20 flex items-center justify-center gap-2 mt-6 cursor-pointer"
              >
                {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4.5 h-4.5" />}
                {loading ? "در حال پردازش محاسبات مهندسی..." : "شروع محاسبات و آنالیز هوشمند بار"}
              </button>

            </form>
          </div>
        </div>

        {/* Left Column: Calculation Output Dashboard (7 cols) */}
        <div className="lg:col-span-7 min-w-0 flex flex-col justify-center">
          <AnimatePresence mode="wait">
          {/* A. Idle State Display */}
          {!loading && !result && !error && (
            <motion.div
              key="idle"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.3 }}
              className="bg-[#112532] border border-[#88A5B7]/20 text-white rounded-3xl p-6 sm:p-8 text-center space-y-6 shadow-xl relative overflow-hidden py-12 sm:py-16"
            >
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-[#F4B044]/10 rounded-full blur-3xl bg-pulse-radial pointer-events-none"></div>
              
              <div className="relative space-y-4">
                <div className="w-16 h-16 bg-[#183142] rounded-2xl flex items-center justify-center mx-auto border border-[#88A5B7]/20">
                  <Cpu className="w-8 h-8 text-[#F4B044]" />
                </div>
                <h3 className="text-lg font-bold">منتظر دریافت پارامترها</h3>
                <p className="text-xs text-[#88A5B7] leading-relaxed max-w-sm mx-auto font-light">
                  لطفاً ویژگی‌های ساختمانی ملک خود را در فرم روبرو وارد کنید تا موتور شبیه‌ساز مهندسی شمرون تاسیسات، محاسبات ترمودینامیکی بار سرمایشی و گرمایشی را برای شما استخراج نماید.
                </p>
              </div>
            </motion.div>
          )}

          {/* B. Loading Screen */}
          {loading && (
            <motion.div
              key="loading"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.3 }}
              className="bg-[#112532] border border-[#88A5B7]/20 text-white rounded-3xl p-6 sm:p-8 text-center space-y-8 shadow-xl relative overflow-hidden py-14 sm:py-20"
            >
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-[#E0680E]/10 rounded-full blur-3xl pointer-events-none"></div>
              
              <div className="relative space-y-6">
                <div className="relative w-16 h-16 mx-auto">
                  <div className="absolute inset-0 rounded-2xl border-4 border-[#183142]"></div>
                  <div className="absolute inset-0 rounded-2xl border-4 border-t-[#F4B044] border-r-[#F4B044] animate-spin"></div>
                  <Cpu className="w-6 h-6 text-[#F4B044] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                </div>
                
                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-slate-200">فرآیند مهندسی هوش مصنوعی</h3>
                  <p className="text-xs text-[#F4B044] font-medium font-sans animate-pulse">{loadingMessages[loadingStep]}</p>
                </div>

                <div className="w-48 max-w-full bg-[#183142] h-1.5 rounded-full mx-auto overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-[#E0680E] to-[#F4B044] h-full rounded-full transition-all duration-1000"
                    style={{ width: `${((loadingStep + 1) / loadingMessages.length) * 100}%` }}
                  ></div>
                </div>
              </div>
            </motion.div>
          )}

          {/* C. Error Panel */}
          {error && (
            <motion.div
              key="error"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-red-50 border border-red-200 rounded-3xl p-6 text-center space-y-4 shadow-sm"
            >
              <ShieldAlert className="w-12 h-12 text-red-500 mx-auto" />
              <h4 className="font-bold text-red-800 text-sm">خطا در فرآیند محاسباتی</h4>
              <p className="text-xs text-red-600 leading-relaxed">{error}</p>
            </motion.div>
          )}

          {/* D. Elegant Calculation Result Dashboard */}
          {result && !loading && (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-6"
            >
              
              {/* Core load numbers (Cooling / Heating) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                
                {/* Cooling Ton of Refrigeration */}
                <div className="bg-gradient-to-b from-[#183142] to-[#112532] p-5 rounded-2xl border border-[#88A5B7]/20 text-right relative overflow-hidden text-white">
                  <Snowflake className="w-12 h-12 text-[#88A5B7] absolute -top-1 -left-1 opacity-20" />
                  <span className="text-[10px] text-[#88A5B7] font-bold block">ظرفیت برودتی تقریبی:</span>
                  <div className="flex items-baseline space-x-reverse space-x-1.5 mt-2">
                    <span className="font-mono text-3xl font-black text-[#F4B044] tracking-tight">{result.coolingLoadTon}</span>
                    <span className="text-xs font-bold text-slate-200">تن تبرید (TR)</span>
                  </div>
                  <span className="text-[9px] text-[#88A5B7] block mt-1.5 border-t border-[#88A5B7]/20 pt-1.5 font-mono">معادل تقریبی کمپرسور چیلر</span>
                </div>

                {/* Cooling BTU/h */}
                <div className="bg-gradient-to-b from-[#183142] to-[#112532] p-5 rounded-2xl border border-[#88A5B7]/20 text-right relative overflow-hidden text-white">
                  <BarChart2 className="w-12 h-12 text-[#88A5B7] absolute -top-1 -left-1 opacity-20" />
                  <span className="text-[10px] text-[#88A5B7] font-bold block">مجموع بار خنک‌سازی:</span>
                  <div className="flex items-baseline space-x-reverse space-x-1.5 mt-2">
                    <span className="font-mono text-2xl font-black text-[#F4B044] tracking-tight">{result.coolingLoadBtu.toLocaleString("en")}</span>
                    <span className="text-xs font-bold text-slate-200">BTU/h</span>
                  </div>
                  <span className="text-[9px] text-[#88A5B7] block mt-1.5 border-t border-[#88A5B7]/20 pt-1.5 font-mono">مبنای محاسبه ظرفیت اواپراتور</span>
                </div>

                {/* Heating kcal/h */}
                <div className="bg-gradient-to-b from-[#183142] to-[#112532] p-5 rounded-2xl border border-[#88A5B7]/20 text-right relative overflow-hidden text-white">
                  <Flame className="w-12 h-12 text-[#E0680E] absolute -top-1 -left-1 opacity-20" />
                  <span className="text-[10px] text-[#88A5B7] font-bold block">بار حرارتی گرمایش:</span>
                  <div className="flex items-baseline space-x-reverse space-x-1.5 mt-2">
                    <span className="font-mono text-2xl font-black text-[#E0680E] tracking-tight">{result.heatingLoadKcal.toLocaleString("en")}</span>
                    <span className="text-xs font-bold text-slate-200">kcal/h</span>
                  </div>
                  <span className="text-[9px] text-[#88A5B7] block mt-1.5 border-t border-[#88A5B7]/20 pt-1.5 font-mono">مبنای تعیین توان مشعل بویلر</span>
                </div>

              </div>

              {/* AI Expert analysis text */}
              <div className="bg-white dark:bg-[#0e1e29] p-5 sm:p-6 rounded-3xl border border-slate-150 dark:border-[#88A5B7]/20 shadow-sm text-right space-y-2.5 relative overflow-hidden">
                <div className="inline-flex sm:absolute sm:top-0 sm:left-0 bg-[#E0680E] text-white text-[9px] font-black px-3 py-1 rounded-lg sm:rounded-none sm:rounded-bl-xl tracking-wider uppercase items-center gap-1 mb-2 sm:mb-0">
                  <Sparkles className="w-3.5 h-3.5" />
                  AI Mechanical Advisor
                </div>
                
                <h4 className="text-xs font-extrabold text-slate-900 dark:text-white border-r-2 border-[#E0680E] pr-2">آنالیز فنی و مهندسی سیستم:</h4>
                <p className="text-xs text-slate-600 dark:text-[#88A5B7] leading-relaxed font-light text-justify pt-1.5">
                  {result.engineeringAnalysis}
                </p>
              </div>

              {/* Recommended Equipment */}
              <div className="space-y-3">
                <h4 className="text-xs font-extrabold text-slate-900 dark:text-white border-r-2 border-[#E0680E] pr-2 text-right">دستگاه‌های تهویه پیشنهادی شمرون تاسیسات برای این متراژ:</h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {result.recommendedEquipment.map((eq, i) => (
                    <div key={i} className="bg-white dark:bg-[#0e1e29] p-5 rounded-2xl border border-slate-100 dark:border-[#88A5B7]/20 shadow-sm text-right flex flex-col justify-between">
                      <div className="space-y-2">
                        <span className="inline-block bg-[#E0680E]/10 text-[#E0680E] text-[10px] font-extrabold px-2.5 py-1 rounded-lg">
                          ظرفیت پیشنهادی: {eq.capacity}
                        </span>
                        <h5 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">{eq.type}</h5>
                        <p className="text-[11px] text-slate-500 dark:text-[#88A5B7] leading-relaxed font-light">{eq.reason}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Energy Saving Tips */}
              <div className="bg-[#112532] text-slate-200 p-6 rounded-3xl border border-[#88A5B7]/20 shadow-sm text-right space-y-4">
                <h4 className="text-xs font-extrabold text-[#F4B044] flex items-center justify-end gap-2">
                  توصیه‌های بهینه‌سازی مصرف انرژی و گاز شمرون تاسیسات
                  <CheckCircle className="w-4.5 h-4.5 text-[#F4B044]" />
                </h4>
                
                <ul className="space-y-2.5 text-xs text-[#88A5B7] font-light list-none">
                  {result.energySavingTips.map((tip, idx) => (
                    <li key={idx} className="flex items-start space-x-reverse space-x-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#F4B044] shrink-0 mt-2"></span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>

            </motion.div>
          )}
          </AnimatePresence>
        </div>

      </div>

    </div>
  );
}
