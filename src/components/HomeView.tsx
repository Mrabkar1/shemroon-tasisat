import React, { useState } from "react";
import { Wrench, ShieldCheck, Cpu, PhoneCall, CheckCircle, ArrowLeft, Award, ChevronDown, HelpCircle, Home, Thermometer, Droplets, Sparkles } from "lucide-react";
import { SERVICE_TYPES } from "../data";

// Retrieve the generated image path
const HERO_IMAGE_PATH = "/src/assets/images/chiller_banner_1782567481885.jpg";

interface HomeViewProps {
  setCurrentTab: (tab: string) => void;
}

export default function HomeView({ setCurrentTab }: HomeViewProps) {
  const [activeFaqId, setActiveFaqId] = useState<string | null>(null);

  return (
    <div className="space-y-16 pb-20 animate-fade-in">
      
      {/* 1. Hero Banner Section - Home & Residential Focus */}
      <section className="relative min-h-[600px] sm:min-h-[540px] bg-[#112532] rounded-3xl overflow-hidden shadow-2xl border border-[#88A5B7]/20 mx-3 sm:mx-6 lg:mx-8 mt-3 sm:mt-6 flex flex-col justify-between p-6 sm:p-12">
        {/* Background Image with elegant gradient overlay */}
        <div className="absolute inset-0 pointer-events-none">
          <img
            src={HERO_IMAGE_PATH}
            alt="تاسیسات خانگی و ویلایی شمرون تاسیسات"
            className="w-full h-full object-cover object-center opacity-30 mix-blend-luminosity scale-105 transition-all duration-1000"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-l from-[#112532] via-[#112532]/90 to-transparent"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-[#112532] via-transparent to-transparent"></div>
        </div>

        {/* Content container */}
        <div className="relative z-10 max-w-2xl space-y-4 sm:space-y-6 my-auto text-white">
          <span className="inline-flex items-center px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-bold bg-[#E0680E]/20 text-[#F4B044] border border-[#E0680E]/40">
            <Home className="w-3.5 h-3.5 ml-1.5 text-[#F4B044]" />
            تخصص در آسایش حرارتی منازل، آپارتمان‌ها و ویلاهای لوکس
          </span>
          
          <h1 className="text-2xl sm:text-5xl font-extrabold leading-tight tracking-tight text-right">
            تاسیسات خانگی و صنعتی <br />
            <span className="bg-gradient-to-r from-[#E0680E] via-[#F4B044] to-[#88A5B7] bg-clip-text text-transparent font-black text-3xl sm:text-6xl">
              شمرون تاسیسات
            </span>
          </h1>
          
          <p className="text-xs sm:text-base text-slate-300 leading-relaxed font-light text-right">
            ارائه‌دهنده مدرن‌ترین پکیج‌های دیواری، مینی‌چیلرهای آپارتمانی بی‌صدا، فن‌کویل‌های فوق‌باریک، ترموستات‌های لمسی وای‌فای و سیستم‌های گرمایش از کف با نصب مهندسی و تمیز.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              onClick={() => setCurrentTab("store")}
              className="px-5 py-3 sm:px-6 sm:py-3.5 rounded-xl bg-[#E0680E] hover:bg-[#c6580a] font-bold text-xs sm:text-sm text-white transition-all shadow-lg shadow-[#E0680E]/25 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>تجهیزات و پکیج‌های خانگی</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
            
            <button
              onClick={() => setCurrentTab("calculator")}
              className="px-5 py-3 sm:px-6 sm:py-3.5 rounded-xl bg-[#183142] hover:bg-[#234358] border border-[#88A5B7]/30 font-bold text-xs sm:text-sm text-slate-200 hover:text-white transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Thermometer className="w-4 h-4 text-[#F4B044]" />
              <span>محاسبه آنلاین ظرفیت پکیج و چیلر</span>
            </button>
          </div>
        </div>

        {/* Core reassurance lines */}
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-4 pt-6 border-t border-[#88A5B7]/20 mt-6 text-xs text-[#88A5B7]">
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
        </div>
      </section>

      {/* 2. Premium Features / Core Values for Homes */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">مزایای انتخاب شمرون تاسیسات</h2>
          <p className="text-xs text-slate-500 dark:text-[#88A5B7] mt-2">ترکیبی از تکنولوژی روز دنیا، مصرف پایین انرژی و سکوت مطلق برای آرامش خانواده شما</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Pillar 1 */}
          <div className="bg-white dark:bg-[#0e1e29] p-8 rounded-2xl border border-slate-100 dark:border-[#88A5B7]/20 shadow-sm hover:shadow-md hover:border-[#E0680E]/40 transition-all duration-200 space-y-4">
            <div className="w-12 h-12 rounded-xl bg-[#E0680E]/15 text-[#E0680E] flex items-center justify-center">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base">سکوت مطلق و فناوری Super Silent</h3>
            <p className="text-xs text-slate-500 dark:text-[#88A5B7] leading-relaxed font-light">
              تمامی تجهیزات پکیج، فن‌کویل و مینی‌چیلرهای خانگی شمرون تاسیسات به عایق‌های آکوستیک و پمپ‌های اینورتر بی‌صدا مجهزند تا خوابی آرام برای ساکنین تضمین شود.
            </p>
          </div>

          {/* Pillar 2 */}
          <div className="bg-white dark:bg-[#0e1e29] p-8 rounded-2xl border border-slate-100 dark:border-[#88A5B7]/20 shadow-sm hover:shadow-md hover:border-[#F4B044]/40 transition-all duration-200 space-y-4">
            <div className="w-12 h-12 rounded-xl bg-[#F4B044]/15 text-[#F4B044] flex items-center justify-center">
              <Cpu className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base">هوشمندسازی و کنترل از طریق موبایل</h3>
            <p className="text-xs text-slate-500 dark:text-[#88A5B7] leading-relaxed font-light">
              امکان تنظیم هوشمند دمای خانه قبل از ورود از طریق نرم‌افزار موبایل، ترموستات‌های لمسی وای‌فای و کاهش ۳۰ درصدی قبض گاز و برق.
            </p>
          </div>

          {/* Pillar 3 */}
          <div className="bg-white dark:bg-[#0e1e29] p-8 rounded-2xl border border-slate-100 dark:border-[#88A5B7]/20 shadow-sm hover:shadow-md hover:border-[#88A5B7]/40 transition-all duration-200 space-y-4">
            <div className="w-12 h-12 rounded-xl bg-[#88A5B7]/15 text-[#88A5B7] flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base">گارانتی معتبر و خدمات سریع در محل</h3>
            <p className="text-xs text-slate-500 dark:text-[#88A5B7] leading-relaxed font-light">
              سرویسکاران مجرب و متعهد ما با رعایت کامل بهداشت و پروتکل‌های خانگی، پشتیبانی و سرویس‌های دوره‌ای منزل شما را به بهترین شکل انجام می‌دهند.
            </p>
          </div>

        </div>
      </section>

      {/* 3. Emergency & Special Callout banner */}
      <section className="bg-gradient-to-r from-[#112532] to-[#183142] mx-4 sm:mx-6 lg:mx-8 rounded-2xl p-8 text-white shadow-xl relative overflow-hidden border border-[#88A5B7]/20">
        <div className="absolute top-0 left-0 w-64 h-64 bg-[#F4B044]/10 rounded-full blur-3xl -translate-x-12 -translate-y-12"></div>
        
        <div className="relative flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-right">
            <h3 className="text-xl font-bold flex items-center gap-2.5">
              <PhoneCall className="w-5 h-5 text-[#E0680E] animate-bounce" />
              امداد سریع تاسیسات منزل (تعمیرات فوری پکیج، پمپ و چیلر)
            </h3>
            <p className="text-xs text-[#88A5B7] font-light leading-relaxed max-w-xl">
              پکیج خانگی خاموش شده یا افت فشار آب دارید؟ تکنسین‌های اعزامی شمرون تاسیسات با تجهیزات کامل نشت‌یابی و قطعات یدکی فابریک، در کوتاه‌ترین زمان مشکل منزل شما را برطرف می‌سازند.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3.5 sm:gap-4 shrink-0">
            <button
              type="button"
              onClick={() => setCurrentTab("maintenance")}
              className="px-6 py-3 rounded-xl bg-[#E0680E] hover:bg-[#c6580a] transition-all font-bold text-xs shadow-md shadow-[#E0680E]/25 text-white flex items-center justify-center text-center cursor-pointer"
            >
              سامانه تعمیر و نگهداری (PM)
            </button>
            <button
              type="button"
              onClick={() => setCurrentTab("services")}
              className="px-5 py-3 rounded-xl bg-[#234358] hover:bg-[#183142] transition-all font-semibold text-xs border border-[#88A5B7]/30 text-white cursor-pointer flex items-center justify-center text-center"
            >
              رزرو زمان سرویس دوره‌ای
            </button>
          </div>
        </div>
      </section>

      {/* 4. Service Categories Highlights */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10">
          <div className="text-right">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">خدمات تخصصی منازل و آپارتمان‌ها</h2>
            <p className="text-xs text-slate-500 dark:text-[#88A5B7] mt-1">ارائه کلیه خدمات نصب، راه اندازی، گرمایش از کف و رسوب‌زدایی با ضمانت شفاف.</p>
          </div>
          <button
            onClick={() => setCurrentTab("services")}
            className="text-xs font-bold text-[#E0680E] hover:text-[#c6580a] transition-colors flex items-center gap-1 mt-3 sm:mt-0 cursor-pointer"
          >
            مشاهده تمام خدمات خانگی
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SERVICE_TYPES.slice(0, 3).map((svc, idx) => (
            <div
              key={svc.id}
              className="bg-white dark:bg-[#0e1e29] p-6 rounded-2xl border border-slate-100 dark:border-[#88A5B7]/20 hover:border-[#E0680E]/30 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-semibold text-slate-400 font-mono">SERVICE 0{idx + 1}</span>
                  <span className="text-xs text-[#E0680E] bg-[#E0680E]/10 px-2.5 py-1 rounded-full font-medium">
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
                  className="text-xs font-semibold text-slate-600 dark:text-[#88A5B7] hover:text-[#E0680E] transition-colors flex items-center gap-1 cursor-pointer"
                >
                  ثبت آنلاین درخواست سرویس
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Executive Residential Stats */}
      <section className="bg-[#183142] py-12 border-y border-[#88A5B7]/20 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
            
            <div className="space-y-1">
              <span className="block font-mono text-4xl font-extrabold text-[#E0680E] tracking-tight">۳,۲۰۰+</span>
              <span className="block text-xs text-[#88A5B7] font-medium">پکیج و مینی‌چیلر فعال خانگی</span>
            </div>

            <div className="space-y-1">
              <span className="block font-mono text-4xl font-extrabold text-[#F4B044] tracking-tight">۱,۵۰۰+</span>
              <span className="block text-xs text-[#88A5B7] font-medium">پروژه موفق گرمایش از کف و ویلایی</span>
            </div>

            <div className="space-y-1">
              <span className="block font-mono text-4xl font-extrabold text-[#88A5B7] tracking-tight">۲۴</span>
              <span className="block text-xs text-[#88A5B7] font-medium">ساعت اعزام سریع پشتیبانی منزل</span>
            </div>

            <div className="space-y-1">
              <span className="block font-mono text-4xl font-extrabold text-[#F4B044] tracking-tight">۹۹.۴٪</span>
              <span className="block text-xs text-[#88A5B7] font-medium">رضایت‌مندی خانواده‌ها و ساکنین</span>
            </div>

          </div>
        </div>
      </section>

      {/* 6. FAQ Accordion Section for Residential HVAC */}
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
                <div
                  className={`transition-all duration-300 ease-in-out overflow-hidden ${
                    isExpanded ? "max-h-[300px] border-t border-slate-50 dark:border-[#88A5B7]/15" : "max-h-0"
                  }`}
                >
                  <div className="px-5 py-4 bg-slate-50/50 dark:bg-[#112532]/50 text-[11px] sm:text-xs text-slate-600 dark:text-[#88A5B7] leading-relaxed font-light text-right">
                    {faq.answer}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

    </div>
  );
}

