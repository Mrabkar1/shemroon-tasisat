import React, { useState } from "react";
import { Cpu, RefreshCw, CheckCircle, Flame, Snowflake, ShieldAlert, ArrowLeft, BarChart2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { IRANIAN_CITIES } from "../data";
import { HvacCalculationResult } from "../types";

interface CalculatorViewProps {
  onNavigateTab?: (tab: string) => void;
}

export default function CalculatorView({ onNavigateTab }: CalculatorViewProps) {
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

    const stepInterval = setInterval(() => {
      setLoadingStep((prev) => {
        if (prev >= loadingMessages.length - 1) {
          return prev;
        }
        return prev + 1;
      });
    }, 900);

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
      }, 400);
    } catch (err) {
      console.error("Calculator calculation failed:", err);
      clearInterval(stepInterval);
      setError("اتصال به سرور محاسباتی برقرار نشد. لطفاً مجدداً تلاش کنید.");
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8 animate-fade-in text-slate-900 dark:text-white min-w-0">
      {/* Title Header */}
      <div className="text-right space-y-2 min-w-0 border-b border-slate-200 dark:border-slate-800 pb-5">
        <span className="text-[11px] font-bold text-[#C6580A] dark:text-[#F4B044] block">
          مهندسی محاسبه بار حرارتی و برودتی (ASHRAE)
        </span>
        <h1 className="text-[clamp(1.25rem,1.05rem+1vw,1.875rem)] font-extrabold text-slate-900 dark:text-white leading-snug">
          محاسبه‌گر ظرفیت پکیج، مینی‌چیلر و سیستم‌های تهویه
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
          متراژ، موقعیت اقلیمی و مشخصات بازشوهای ساختمان را وارد کنید تا ظرفیت دقیق سرمایش (TR / BTU) و گرمایش (kcal/h) به همراه پیشنهاد تجهیز محاسبه شود.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 min-w-0 items-start">
        {/* Right Column: Parameters Input Form (5 cols) */}
        <div className="lg:col-span-5 min-w-0">
          <div className="bg-white dark:bg-[#0E1E29] p-5 sm:p-6 rounded-xl border border-slate-200/80 dark:border-slate-800/80 space-y-5">
            <div className="text-right border-b border-slate-200 dark:border-slate-800 pb-3.5">
              <h2 className="font-bold text-sm text-slate-900 dark:text-white">
                پارامترهای ساختمانی پروژه
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                اطلاعات را با دقت وارد کنید تا محاسبات به بارهای واقعی ساختمان نزدیک‌تر باشد.
              </p>
            </div>

            <form onSubmit={handleCalculate} className="space-y-4 text-right">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                  متراژ مفید زیربنا (متر مربع) *
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400 font-mono">
                    m²
                  </span>
                  <input
                    type="number"
                    min="10"
                    max="5000"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="w-full pl-11 pr-3.5 py-2.5 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-slate-700/70 focus:border-[#E0680E] rounded-lg text-xs font-mono font-bold tabular-nums focus:outline-none text-left text-slate-900 dark:text-white"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                  نوع کاربری فضا *
                </label>
                <select
                  value={usage}
                  onChange={(e) => setUsage(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-slate-700/70 focus:border-[#E0680E] rounded-lg text-xs focus:outline-none text-right font-medium text-slate-900 dark:text-white"
                >
                  <option value="مسکونی (آپارتمانی)">مسکونی (آپارتمان مسکونی)</option>
                  <option value="ویلایی (دارای سقف شیروانی یا بتن آزاد)">ویلایی (مستقل)</option>
                  <option value="اداری (دفتر کار با سیستم توزیع متراکم)">اداری</option>
                  <option value="تجاری و فروشگاهی (با اتلاف بار ناشی از بازشو)">تجاری / فروشگاه</option>
                  <option value="رستوران، کافه و باشگاه ورزشی (بار محسوس شدید)">رستوران و ورزشی</option>
                  <option value="بهداشتی، درمانگاه و آزمایشگاه (نیازمند هوای تازه)">بیمارستانی / هایژنیک</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                  شهر محل پروژه (شرایط اقلیمی) *
                </label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-slate-700/70 focus:border-[#E0680E] rounded-lg text-xs focus:outline-none text-right font-medium text-slate-900 dark:text-white"
                >
                  {IRANIAN_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                  میزان آفتاب‌گیر بودن / جهت ساختمان *
                </label>
                <select
                  value={exposure}
                  onChange={(e) => setExposure(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-slate-700/70 focus:border-[#E0680E] rounded-lg text-xs focus:outline-none text-right font-medium text-slate-900 dark:text-white"
                >
                  <option value="جنوبی (آفتاب‌گیر متوسط)">جنوبی (پذیرایی آفتاب‌گیر - نور ایده آل)</option>
                  <option value="شمالی (آفتاب‌گیری کم و سایه بیشتر)">شمالی (سایه بیشتر - بار برودتی کمتر)</option>
                  <option value="غربی با آفتاب شدید بعد از ظهر">غربی (آفتاب تند مایل عصرگاهی - اتلاف زیاد)</option>
                  <option value="شرقی با نور ملایم صبحگاهی">شرقی (نور ملایم اول صبح)</option>
                  <option value="بسیار شدید (نورگیر از سه طرف یا طبقه آخر زیر سقف)">بسیار شدید (طبقه آخر پشت‌بام یا نورگیر ۳ جهت)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                  نوع بازشوها و پنجره‌ها *
                </label>
                <select
                  value={windows}
                  onChange={(e) => setWindows(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-slate-700/70 focus:border-[#E0680E] rounded-lg text-xs focus:outline-none text-right font-medium text-slate-900 dark:text-white"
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
                className="w-full py-3 bg-[#E0680E] hover:bg-[#C6580A] text-white font-bold text-xs sm:text-sm rounded-lg disabled:opacity-50 transition-colors flex items-center justify-center gap-2 mt-4 cursor-pointer"
              >
                {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Cpu className="w-4 h-4" />}
                <span>{loading ? "در حال پردازش محاسبات مهندسی..." : "محاسبه ظرفیت و پیشنهاد تجهیزات"}</span>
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
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="bg-[#112532] border border-slate-800 text-white rounded-xl p-8 text-center space-y-4 py-14 sm:py-20"
              >
                <div className="w-14 h-14 bg-[#183142] rounded-xl flex items-center justify-center mx-auto border border-slate-700/80">
                  <Cpu className="w-7 h-7 text-[#F4B044]" />
                </div>
                <h3 className="text-base sm:text-lg font-bold">منتظر دریافت پارامترهای پروژه</h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-md mx-auto">
                  مشخصات ملک را در فرم مقابل وارد کنید تا ظرفیت دقیق سرمایش، بار گرمایش و مدل پیشنهادی سیستم‌های شمرون تاسیسات محاسبه شود.
                </p>
              </motion.div>
            )}

            {/* B. Loading Screen */}
            {loading && (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="bg-[#112532] border border-slate-800 text-white rounded-xl p-8 text-center space-y-6 py-16 sm:py-20"
              >
                <div className="relative w-14 h-14 mx-auto">
                  <div className="absolute inset-0 rounded-xl border-4 border-[#183142]" />
                  <div className="absolute inset-0 rounded-xl border-4 border-t-[#F4B044] border-r-[#E0680E] animate-spin" />
                  <Cpu className="w-5 h-5 text-[#F4B044] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-sm font-bold text-white">در حال محاسبه بارهای حرارتی و برودتی</h3>
                  <p className="text-xs text-[#F4B044] font-medium">{loadingMessages[loadingStep]}</p>
                </div>

                <div className="w-56 max-w-full bg-[#183142] h-1.5 rounded-full mx-auto overflow-hidden">
                  <div
                    className="bg-[#E0680E] h-full rounded-full transition-all duration-700"
                    style={{ width: `${((loadingStep + 1) / loadingMessages.length) * 100}%` }}
                  />
                </div>
              </motion.div>
            )}

            {/* C. Error Panel */}
            {error && (
              <motion.div
                key="error"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/50 rounded-xl p-6 text-center space-y-3"
              >
                <ShieldAlert className="w-10 h-10 text-rose-500 mx-auto" />
                <h4 className="font-bold text-rose-800 dark:text-rose-200 text-sm">خطا در فرآیند محاسباتی</h4>
                <p className="text-xs text-rose-700 dark:text-rose-300 leading-relaxed">{error}</p>
              </motion.div>
            )}

            {/* D. Calculation Result Dashboard */}
            {result && !loading && (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="space-y-5"
              >
                {/* Core load numbers */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-[#112532] p-5 rounded-xl border border-slate-800 text-right text-white">
                    <div className="flex items-center justify-between text-slate-400 mb-2">
                      <span className="text-[11px] font-bold">ظرفیت برودتی تقریبی</span>
                      <Snowflake className="w-4 h-4 text-[#F4B044]" />
                    </div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-mono text-3xl font-black text-[#F4B044] tabular-nums">
                        {result.coolingLoadTon}
                      </span>
                      <span className="text-xs font-bold text-slate-200">تن تبرید (TR)</span>
                    </div>
                    <span className="text-[10px] text-slate-400 block mt-2 pt-2 border-t border-slate-800">
                      معادل تقریبی کمپرسور چیلر
                    </span>
                  </div>

                  <div className="bg-[#112532] p-5 rounded-xl border border-slate-800 text-right text-white">
                    <div className="flex items-center justify-between text-slate-400 mb-2">
                      <span className="text-[11px] font-bold">مجموع بار خنک‌سازی</span>
                      <BarChart2 className="w-4 h-4 text-[#F4B044]" />
                    </div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-mono text-2xl font-black text-[#F4B044] tabular-nums">
                        {result.coolingLoadBtu.toLocaleString("en")}
                      </span>
                      <span className="text-xs font-bold text-slate-200">BTU/h</span>
                    </div>
                    <span className="text-[10px] text-slate-400 block mt-2 pt-2 border-t border-slate-800">
                      مبنای محاسبه ظرفیت اواپراتور
                    </span>
                  </div>

                  <div className="bg-[#112532] p-5 rounded-xl border border-slate-800 text-right text-white">
                    <div className="flex items-center justify-between text-slate-400 mb-2">
                      <span className="text-[11px] font-bold">بار حرارتی گرمایش</span>
                      <Flame className="w-4 h-4 text-[#E0680E]" />
                    </div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-mono text-2xl font-black text-[#E0680E] tabular-nums">
                        {result.heatingLoadKcal.toLocaleString("en")}
                      </span>
                      <span className="text-xs font-bold text-slate-200">kcal/h</span>
                    </div>
                    <span className="text-[10px] text-slate-400 block mt-2 pt-2 border-t border-slate-800">
                      مبنای تعیین توان مشعل بویلر
                    </span>
                  </div>
                </div>

                {/* Engineering analysis */}
                <div className="bg-white dark:bg-[#0E1E29] p-5 rounded-xl border border-slate-200/80 dark:border-slate-800/80 text-right space-y-2">
                  <h4 className="text-xs font-extrabold text-slate-900 dark:text-white">
                    آنالیز فنی و مهندسی سیستم
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed text-justify">
                    {result.engineeringAnalysis}
                  </p>
                </div>

                {/* Recommended Equipment */}
                <div className="space-y-3">
                  <h4 className="text-xs font-extrabold text-slate-900 dark:text-white text-right">
                    دستگاه‌های تهویه پیشنهادی برای این پروژه
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {result.recommendedEquipment.map((eq, i) => (
                      <div
                        key={i}
                        className="bg-white dark:bg-[#0E1E29] p-4 rounded-xl border border-slate-200/80 dark:border-slate-800/80 text-right flex flex-col justify-between space-y-2"
                      >
                        <span className="text-[11px] font-bold text-[#C6580A] dark:text-[#F4B044] block">
                          ظرفیت پیشنهادی: {eq.capacity}
                        </span>
                        <h5 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">
                          {eq.type}
                        </h5>
                        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                          {eq.reason}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Energy Saving Tips */}
                <div className="bg-[#112532] text-slate-200 p-5 rounded-xl border border-slate-800 text-right space-y-3">
                  <h4 className="text-xs font-extrabold text-[#F4B044] flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-[#F4B044]" />
                    <span>توصیه‌های بهینه‌سازی مصرف انرژی و گاز</span>
                  </h4>

                  <ul className="space-y-2 text-xs text-slate-300 list-none">
                    {result.energySavingTips.map((tip, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#F4B044] shrink-0 mt-1.5" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Next Step CTAs */}
                {onNavigateTab && (
                  <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => onNavigateTab("services")}
                      className="px-4 py-2.5 rounded-lg bg-white dark:bg-[#0E1E29] border border-slate-200 dark:border-slate-700 hover:border-[#E0680E] text-slate-800 dark:text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      درخواست بازدید فنی و مشاوره مهندس
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigateTab("store")}
                      className="px-5 py-2.5 rounded-lg bg-[#E0680E] hover:bg-[#C6580A] text-white text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>مشاهده تجهیزات متناسب در فروشگاه</span>
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
