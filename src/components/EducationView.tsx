import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  BookOpen,
  GraduationCap,
  Flame,
  Snowflake,
  Droplets,
  Wrench,
  AlertTriangle,
  CheckCircle,
  HelpCircle,
  Search,
  FileText,
  ArrowLeft,
  ChevronDown,
  Sparkles,
  Thermometer,
  ShieldAlert,
  PlayCircle,
  Clock,
  Layers,
  Cpu
} from "lucide-react";

interface EducationViewProps {
  onNavigateTab: (tab: string) => void;
}

interface Article {
  id: string;
  category: "boiler" | "chiller" | "underfloor" | "pumps" | "general";
  categoryLabel: string;
  title: string;
  summary: string;
  readTime: string;
  level: "مقدماتی (خانگی)" | "متوسط (کاربردی)" | "پیشرفته (تخصصی)";
  icon: React.ComponentType<{ className?: string }>;
  accentColor: string;
  content: {
    overview: string;
    steps: { title: string; desc: string }[];
    tips: string[];
    warning?: string;
  };
}

const ARTICLES: Article[] = [
  {
    id: "boiler-pressure-drop",
    category: "boiler",
    categoryLabel: "پکیج و رادیاتور",
    title: "علت افت فشار پکیج دیواری و آموزش گام‌به‌گام بالا بردن بار",
    summary: "اگر عقربه فشار پکیج به زیر ۱ بار آمده و پکیج ارور می‌دهد، این مراحل ساده را برای تنظیم ایمن فشار انجام دهید.",
    readTime: "۳ دقیقه",
    level: "مقدماتی (خانگی)",
    icon: Flame,
    accentColor: "#E0680E",
    content: {
      overview: "فشار استاندارد مدار گرمایش پکیج در حالت سرد باید بین ۱ تا ۱.۵ بار باشد. افت فشار تدریجی معمولاً به دلیل هواگیری رادیاتورها، نشتی‌های ریز در اتصالات یا باز ماندن جزئی شیر تخلیه رخ می‌دهد.",
      steps: [
        { title: "۱. خاموش کردن دستگاه", desc: "ابتدا پکیج را در حالت خاموش یا استندبای قرار دهید تا آب سیستم کمی خنک شود." },
        { title: "۲. یافتن شیر پرکن (تغذیه)", desc: "در قسمت زیرین پکیج، یک شیر گرد کوچک مشکی یا آبی رنگ با شیارهای دندانه‌دار تعبیه شده است." },
        { title: "۳. باز کردن آرام شیر در جهت پاد ساعتگرد", desc: "شیر را به آرامی به سمت چپ بچرخانید تا صدای ورود آب شنیده شود و عقربه مانومتر شروع به حرکت کند." },
        { title: "۴. بستن محکم در مرز ۱.۵ بار", desc: "به محض رسیدن عقربه به عدد ۱.۵ بار، شیر پرکن را در جهت عقربه‌های ساعت کاملاً محکم ببندید." },
      ],
      tips: [
        "هرگز اجازه ندهید فشار به بالای ۲.۵ بار برسد، در غیر این صورت شیر اطمینان ۳ بار باز شده و آب تخلیه خواهد شد.",
        "اگر فشار پکیج هر ۲۴ تا ۴۸ ساعت افت می‌کند، به احتمال قوی منبع انبساط نیاز به شارژ باد دارد یا نشتی زیرکار وجود دارد.",
      ],
      warning: "فراموش نکنید شیر پرکن را پس از تنظیم حتماً کامل ببندید، باز ماندن آن باعث افزایش فشار خودکار به بالای ۳ بار و آب‌گرفتگی می‌شود.",
    },
  },
  {
    id: "radiator-air-bleeding",
    category: "boiler",
    categoryLabel: "پکیج و رادیاتور",
    title: "نحوه هواگیری اصولی رادیاتورها و حل مشکل سرد بودن پایین رادیاتور",
    summary: "آموزش حل مشکل نیمی سرد و نیمی گرم بودن پره‌های رادیاتور با آچار مخصوص هواگیری بدون کثیف‌کاری محیط منزل.",
    readTime: "۴ دقیقه",
    level: "مقدماتی (خانگی)",
    icon: Thermometer,
    accentColor: "#F4B044",
    content: {
      overview: "وجود حباب‌های هوا در مدار بسته‌ی گرمایش مانع گردش صحیح آبگرم می‌شود. علامت اصلی آن سرد ماندن قسمت بالایی رادیاتورها و ایجاد صدای شرشر آب در لوله‌هاست.",
      steps: [
        { title: "۱. پکیج را خاموش کنید", desc: "خاموش کردن پمپ پکیج مانع گردش گردابی هوا شده و حباب‌ها در بالای رادیاتور جمع می‌شوند." },
        { title: "۲. قرار دادن ظرف زیر پیچ هواگیری", desc: "پیچ خروجی هوا در انتهای سمت چپ یا راست بالای رادیاتور قرار دارد." },
        { title: "۳. چرخاندن پیچ با آچار هواگیری یا پیچ‌گوشتی", desc: "پیچ را نیم‌دور بچرخانید تا صدای خارج شدن فشرده هوا شنیده شود." },
        { title: "۴. خروج آب پیوسته و بستن پیچ", desc: "به محض اینکه آب به صورت یکدست و بدون پاشش هوا خارج شد، پیچ را محکم کنید." },
        { title: "۵. تنظیم مجدد فشار بار پکیج", desc: "با هواگیری، فشار پکیج افت خواهد کرد. شیر پرکن را باز کرده و فشار را به ۱.۵ بار برسانید." },
      ],
      tips: [
        "هواگیری را همیشه از دورترین رادیاتور نسبت به پکیج شروع کنید و به سمت نزدیک‌ترین رادیاتور پیش بروید.",
        "اگر پایین رادیاتور سرد است و بالا گرم، مشکل از هوا نیست بلکه رسوب‌گرفتگی مدار یا خرابی پمپ سیرکولاسیون است.",
      ],
    },
  },
  {
    id: "chiller-summer-prep",
    category: "chiller",
    categoryLabel: "چیلر و فن‌کویل",
    title: "چک‌لیست آماده‌سازی و راه‌اندازی مینی‌چیلر و داکت‌اسپلیت برای تابستان",
    summary: "پیش از روشن کردن سیستم سرمایش در خردادماه، این ۵ تست حیاتی را انجام دهید تا از سوختن کمپرسور جلوگیری شود.",
    readTime: "۵ دقیقه",
    level: "متوسط (کاربردی)",
    icon: Snowflake,
    accentColor: "#38bdf8",
    content: {
      overview: "روشن کردن ناگهانی چیلر یا داکت‌اسپلیت بدون بررسی فشار گاز، وکیوم خطوط و تمیزی کویل‌ها می‌تواند به سوختن کمپرسور یا کاهش شدید راندمان خنک‌کنندگی منجر شود.",
      steps: [
        { title: "۱. شستشوی کندانسور بیرونی", desc: "گرد و غبار و پرزهای چسبیده به فین‌های یونیت خارجی را با فشار ملایم آب تمیز کنید." },
        { title: "۲. بررسی فشار شارژ مبرد R410a", desc: "فشار گاز و دمای سوپرهیت باید توسط تکنسین مجاز اندازه‌گیری شود." },
        { title: "۳. تمیزکاری فیلترهای فن‌کویل و داکت", desc: "فیلترهای نایلونی را خارج کرده و با آب گرم و مایع شوینده بدون بو بشویید." },
        { title: "۴. تست مسیر لوله درین (تخلیه آب تقطیر)", desc: "مقداری آب در تشتک تقطیر بریزید تا از مسدود نبودن خروجی آب و عدم نشتی روی سقف کاذب اطمینان یابید." },
        { title: "۵. فعال‌سازی گرمکن کارتل (Crankcase Heater)", desc: "برق یونیت چیلر را حداقل ۱۲ ساعت قبل از استارت کمپرسور متصل نگه دارید تا روغن کمپرسور گرم شود." },
      ],
      tips: [
        "هرگز از کارواش با فشار بسیار بالا برای فین‌های آلومینیومی استفاده نکنید زیرا فین‌ها خم شده و مسیر هوا مسدود می‌شود.",
        "سرویس سالانه پیشگیرانه باعث کاهش حداقل ۲۵ درصد در قبض برق اوج تابستان خواهد شد.",
      ],
      warning: "از استارت زدن چیلر در سرمای ناگهانی شب‌های اردیبهشت خودداری کنید، دمای محیط برای تست سرمایش باید بالای ۱۸ درجه سانتی‌گراد باشد.",
    },
  },
  {
    id: "underfloor-heating-guide",
    category: "underfloor",
    categoryLabel: "گرمایش از کف",
    title: "اصول کاربری و تنظیم دمای سیستم‌های گرمایش از کف لوکس",
    summary: "چرا گرمایش از کف دیر گرم می‌شود؟ نحوه تنظیم فلومترهای کلکتور و جلوگیری از آسیب به پارکت و سرامیک.",
    readTime: "۶ دقیقه",
    level: "متوسط (کاربردی)",
    icon: Layers,
    accentColor: "#a78bfa",
    content: {
      overview: "سیستم گرمایش از کف بر پایه‌ی اینرسی حرارتی عمل می‌کند. زمان رسیدن به دمای مطلوب بین ۶ تا ۱۲ ساعت است، بنابراین نباید مانند رادیاتور مرتباً آن را خاموش و روشن کرد.",
      steps: [
        { title: "۱. تنظیم دمای آب ورودی روی کلکتور", desc: "حداکثر دمای آب ورودی به لوله‌های پنج لایه پکس نباید از ۴۵ تا ۵۰ درجه سانتی‌گراد تجاوز کند." },
        { title: "۲. بالانس کردن فلومترها (Flowmeters)", desc: "مدارهای طولانی‌تر (سالن پذیرایی) نیاز به دبی بالاتر و مدارهای کوتاه (اتاق خواب) به دبی کمتر دارند." },
        { title: "۳. استفاده از ترموستات‌های هوشمند با سنسور کف", desc: "ترموستات محیطی به تنهایی کافی نیست؛ سنسور کف مانع از داغ شدن سطح چوب یا سنگ می‌شود." },
        { title: "۴. عدم قرار دادن فرش‌های ضخیم سرتاسری", desc: "فرش مانند عایق حرارتی عمل کرده و مانع انتقال تابشی گرما به فضای اتاق می‌شود." },
      ],
      tips: [
        "در ابتدای فصل سرما، دمای سیستم را روزی ۵ درجه افزایش دهید تا شوک حرارتی به ملات و کفپوش وارد نشود.",
        "سیستم گرمایش از کف سالم نباید هیچ‌گونه بوی داغی یا خشکی آزاردهنده در هوای اتاق ایجاد کند.",
      ],
    },
  },
  {
    id: "water-pump-hammer",
    category: "pumps",
    categoryLabel: "پمپ و آبرسانی",
    title: "علت تق‌تق لوله‌ها و ضربه قوچ هنگام خاموش و روشن شدن پمپ آب",
    summary: "ضربه قوچ (Water Hammer) چیست و چگونه با نصب شیر خودکار مرغوب و منبع دیافراگمی از ترکیدن لوله‌ها جلوگیری کنیم؟",
    readTime: "۴ دقیقه",
    level: "پیشرفته (تخصصی)",
    icon: Droplets,
    accentColor: "#34d399",
    content: {
      overview: "وقتی شیر آب به سرعت بسته می‌شود یا پمپ تحت فشار خاموش می‌گردد، امواج شوک پرفشار در ستون آب به اتصالات ضربه می‌زنند که باعث ایجاد صدای کوبیدن مهیب می‌شود.",
      steps: [
        { title: "۱. بررسی باد منبع انبساط دیافراگمی", desc: "فشار باد منبع باید ۰.۲ بار کمتر از فشار استارت کلید اتوماتیک پمپ تنظیم شود." },
        { title: "۲. نصب شیر یکطرفه (چک‌ولو) فنری استاندارد", desc: "استفاده از شیر یکطرفه مرغوب با دیسک لاستیکی ضربه‌گیر درست بعد از پمپ الزامی است." },
        { title: "۳. استفاده از ضربه‌گیر ضربه قوچ (Water Hammer Arrestor)", desc: "نصب یک محفظه هوای فنری در انتهای خطوط طولانی، انرژی شوک سیال را جذب می‌کند." },
        { title: "۴. تبدیل پمپ به اینورتر دور متغیر (VFD)", desc: "پمپ‌های اینورتر با استارت و استاپ نرم، ضربه قوچ را کاملاً به صفر می‌رسانند." },
      ],
      tips: [
        "منبع‌های تحت فشار فاقد باد باعث استارت‌های پیاپی پمپ در هر باز شدن شیر و استهلاک شدید موتور می‌شوند.",
        "هر ۶ ماه یکبار باد مخزن را با فشارسنج تایر خودرو چک کنید.",
      ],
    },
  },
  {
    id: "smart-thermostat-tuning",
    category: "general",
    categoryLabel: "هوشمندسازی و مصرف انرژی",
    title: "بهینه‌سازی ترموستات لمسی و کاهش ۳۰ درصدی مصرف گاز و برق",
    summary: "راهنمای تنظیم سناریوهای زمانی، حالت اکو و شیب دمایی شبانه در ترموستات‌های هوشمند وای‌فای شمرون تاسیسات.",
    readTime: "۳ دقیقه",
    level: "مقدماتی (خانگی)",
    icon: Cpu,
    accentColor: "#F4B044",
    content: {
      overview: "کاهش تنها ۱ درجه سانتی‌گراد از دمای تنظیمی ترموستات در زمستان، مصرف گاز موتورخانه یا پکیج را تا ۷ درصد کاهش می‌دهد بدون اینکه احساس سرما کنید.",
      steps: [
        { title: "۱. تنظیم دمای آسایش بین ۲۰ تا ۲۲ درجه", desc: "دمای آسایش استاندارد فیزیولوژیک بدن در محیط مسکونی ۲۱ درجه سانتی‌گراد است." },
        { title: "۲. تعریف سناریوی خواب (Sleep Mode)", desc: "کاهش دما به ۱۹ درجه در طول ساعات نیمه‌شب باعث بهبود کیفیت خواب عمیق می‌شود." },
        { title: "۳. فعال‌سازی حالت خروج از خانه (Away Mode)", desc: "در ساعات اداری یا مسافرت، دما را روی ۱۶ درجه بگذارید تا از یخ‌زدگی لوله‌ها نیز جلوگیری شود." },
      ],
      tips: [
        "ترموستات دیواری را هرگز در معرض تابش مستقیم آفتاب، بالای رادیاتور یا روبروی پنجره نصب نکنید.",
        "با اتصال ترموستات به نرم‌افزار تلفن همراه، ۳۰ دقیقه قبل از رسیدن به ویلا یا منزل، سیستم را گرم یا خنک کنید.",
      ],
    },
  },
];

const FAQS_TROUBLESHOOTING = [
  {
    q: "چرا پکیج آب مصرفی را گرم می‌کند ولی رادیاتورها یخ هستند؟",
    a: "این ایراد معمولاً ناشی از گیرپاژ بودن شیر سه طرفه موتوری (Actuator Valve) یا خرابی سنسور NTC مدار گرمایش است. در این حالت پکیج در حالت تابستانه گیر کرده و جریان آبگرم را به سمت رادیاتورها هدایت نمی‌کند.",
  },
  {
    q: "علت بوی گاز یا دود در اطراف پکیج چیست؟",
    a: "فوری دستگاه را خاموش کرده و شیر اصلی گاز را ببندید! این مشکل ناشی از عدم هوابندی فلنج دودکش، گرفتگی مجرای خروجی، یا نقص در فن تخلیه احتراق است و خطر مسمومیت با مونوکسیدکربن دارد.",
  },
  {
    q: "چرا فن‌کویل باد گرم می‌زند ولی باد سرد تولید نمی‌کند؟",
    a: "در تابستان، یا چیلر مرکزی استارت نخورده و آب چیلد وارد مدار نشده، یا شیر برقی دو راهه فن‌کویل بسته مانده و فرمان باز شدن را از ترموستات دریافت نکرده است.",
  },
  {
    q: "فشار باد منبع انبساط پکیج چند بار باید باشد؟",
    a: "فشار باد منبع انبساط در زمانی که مدار آب پکیج کاملاً تخلیه و فشار مانومتر صفر است، باید بین ۰.۸ تا ۱.۰ بار (PSI ۱۲ تا ۱۵) باشد.",
  },
];

export default function EducationView({ onNavigateTab }: EducationViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeArticleId, setActiveArticleId] = useState<string | null>(null);
  const [activeFaqIdx, setActiveFaqIdx] = useState<number | null>(null);

  const filteredArticles = ARTICLES.filter((art) => {
    const matchesCategory = selectedCategory === "all" || art.category === selectedCategory;
    const matchesSearch =
      art.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      art.summary.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const activeArticle = ARTICLES.find((a) => a.id === activeArticleId);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8 sm:space-y-12 min-w-0 dir-rtl">
      
      {/* 1. Header Banner */}
      <div className="relative rounded-3xl bg-gradient-to-r from-[#112532] via-[#183142] to-[#112532] p-5 sm:p-10 border border-[#88A5B7]/25 shadow-2xl overflow-hidden text-right">
        <div className="absolute top-0 left-0 w-64 sm:w-96 h-64 sm:h-96 bg-[#F4B044]/10 rounded-full blur-3xl -translate-x-20 -translate-y-20 pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-64 sm:w-96 h-64 sm:h-96 bg-[#E0680E]/10 rounded-full blur-3xl translate-x-20 translate-y-20 pointer-events-none" />
        
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#183142] text-xs font-bold text-[#F4B044] border border-[#F4B044]/30 shadow-inner">
            <GraduationCap className="w-4 h-4 shrink-0" />
            <span>آکادمی و دانش‌نامه فنی شمرون تاسیسات</span>
          </div>

          <h1 className="text-[clamp(1.25rem,1.05rem+1.15vw,2.25rem)] font-extrabold text-white tracking-tight leading-tight">
            آموزش‌های تخصصی تاسیسات خانگی و ویلایی
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 font-light leading-relaxed">
            راهنمای گام‌به‌گام رفع ایرادات متداول پکیج و چیلر، نکات طلایی افزایش طول عمر تجهیزات، اصول نگهداری موتورخانه و آموزش‌های ویدئویی تاییدشده توسط مهندسین تاسیسات.
          </p>

          {/* Search bar */}
          <div className="pt-2 max-w-xl">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="جستجوی موضوع، خطا یا تجهیز (مثال: افت فشار، هواگیری، چیلر...)"
                className="w-full bg-[#0e1e29]/90 border border-[#88A5B7]/30 rounded-2xl py-3 px-4 pr-11 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-[#F4B044] transition-all shadow-inner"
              />
              <Search className="w-4 h-4 text-slate-400 absolute right-4 top-1/2 -translate-y-1/2" />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white"
                >
                  پاک کردن
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Category Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {[
          { id: "all", label: "همه آموزش‌ها" },
          { id: "boiler", label: "پکیج و رادیاتور" },
          { id: "chiller", label: "چیلر و داکت‌اسپلیت" },
          { id: "underfloor", label: "گرمایش از کف" },
          { id: "pumps", label: "پمپ و آبرسانی" },
          { id: "general", label: "ترموستات و انرژی" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSelectedCategory(tab.id)}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
              selectedCategory === tab.id
                ? "bg-[#E0680E] text-white shadow-lg shadow-[#E0680E]/25"
                : "bg-white dark:bg-[#0e1e29] text-slate-700 dark:text-[#88A5B7] border border-slate-200 dark:border-[#88A5B7]/20 hover:border-[#E0680E]/50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 3. Articles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredArticles.map((art) => {
          const Icon = art.icon;
          return (
            <motion.div
              key={art.id}
              whileHover={{ y: -4, scale: 1.01 }}
              transition={{ duration: 0.2 }}
              onClick={() => setActiveArticleId(art.id)}
              className="bg-white dark:bg-[#0e1e29] rounded-2xl p-6 border border-slate-200 dark:border-[#88A5B7]/20 shadow-sm hover:shadow-xl hover:border-[#F4B044]/50 transition-all cursor-pointer flex flex-col justify-between space-y-4 group text-right"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110"
                    style={{ backgroundColor: `${art.accentColor}20`, color: art.accentColor }}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-[#183142] text-slate-600 dark:text-[#88A5B7]">
                    {art.categoryLabel}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-[#E0680E] dark:group-hover:text-[#F4B044] transition-colors line-clamp-2">
                  {art.title}
                </h3>

                <p className="text-xs text-slate-500 dark:text-slate-400 font-light leading-relaxed line-clamp-3">
                  {art.summary}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-[#88A5B7]/15 flex items-center justify-between text-[11px] text-[#88A5B7]">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>{art.readTime} مطالعه</span>
                </div>
                <span className="text-[10px] font-semibold text-[#E0680E] dark:text-[#F4B044] flex items-center gap-1">
                  <span>مشاهده راهنما</span>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {filteredArticles.length === 0 && (
        <div className="text-center py-12 bg-white dark:bg-[#0e1e29] rounded-2xl border border-slate-200 dark:border-[#88A5B7]/20 p-8">
          <BookOpen className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h4 className="text-sm font-bold text-slate-800 dark:text-white">مقاله‌ای با این مشخصات یافت نشد</h4>
          <p className="text-xs text-slate-500 mt-1">لطفاً عبارت دیگری را جستجو کنید یا دسته‌بندی دیگری انتخاب نمایید.</p>
        </div>
      )}

      {/* 4. Troubleshooting FAQ Quick Accordion */}
      <div className="bg-white dark:bg-[#0e1e29] rounded-3xl p-4 sm:p-8 border border-slate-200 dark:border-[#88A5B7]/20 shadow-sm text-right space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-[#88A5B7]/20 pb-4">
          <div>
            <h2 className="text-lg font-black text-slate-900 dark:text-white">
              عیب‌یابی سریع متداول‌ترین ارورها و مشکلات منزل
            </h2>
            <p className="text-xs text-slate-500 dark:text-[#88A5B7] mt-1">
              پاسخ کوتاه مهندسین شمرون تاسیسات به شایع‌ترین سوالات اضطراری کاربران
            </p>
          </div>
          <HelpCircle className="w-6 h-6 text-[#F4B044] shrink-0" />
        </div>

        <div className="space-y-3">
          {FAQS_TROUBLESHOOTING.map((faq, idx) => {
            const isOpen = activeFaqIdx === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200 dark:border-[#88A5B7]/20 overflow-hidden bg-slate-50 dark:bg-[#112532]/70 transition-all"
              >
                <button
                  type="button"
                  onClick={() => setActiveFaqIdx(isOpen ? null : idx)}
                  className="w-full p-4 text-right flex items-center justify-between gap-3 text-xs sm:text-sm font-bold text-slate-900 dark:text-white hover:text-[#E0680E] transition-colors cursor-pointer"
                >
                  <span className="flex-1">{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-300 ${
                      isOpen ? "rotate-180 text-[#E0680E]" : ""
                    }`}
                  />
                </button>
                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="px-4 pb-4 text-xs text-slate-600 dark:text-slate-300 font-light leading-relaxed border-t border-slate-200/50 dark:border-[#88A5B7]/15 pt-3"
                    >
                      {faq.a}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. Callout Banner to Emergency Services / Calculator */}
      <div className="bg-gradient-to-r from-[#183142] to-[#112532] rounded-3xl p-5 sm:p-8 border border-[#F4B044]/30 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 text-right">
        <div className="space-y-2">
          <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#F4B044]" />
            <span>نیاز به حضور تکنسین متخصص در محل دارید؟</span>
          </h3>
          <p className="text-xs text-slate-300 font-light leading-relaxed max-w-xl">
            اگر با مطالعه آموزش‌ها مشکل برطرف نشد یا نیاز به تعویض قطعه فابریک دارید، سرویسکاران با ابزار کامل آماده اعزام فوری هستند.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigateTab("services")}
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#E0680E] to-[#c6580a] hover:from-[#c6580a] hover:to-[#a94805] text-white font-bold text-xs transition-all shadow-md shadow-[#E0680E]/25 cursor-pointer flex items-center gap-2"
          >
            <Wrench className="w-4 h-4" />
            <span>ثبت درخواست اعزام تکنسین</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab("calculator")}
            className="px-5 py-3 rounded-xl bg-[#0e1e29] hover:bg-[#183142] border border-[#88A5B7]/30 text-white font-bold text-xs transition-all cursor-pointer flex items-center gap-2"
          >
            <Thermometer className="w-4 h-4 text-[#F4B044]" />
            <span>محاسبه‌گر ظرفیت پکیج و چیلر</span>
          </button>
        </div>
      </div>

      {/* 6. Article Reader Modal */}
      <AnimatePresence>
        {activeArticle && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
            onClick={() => setActiveArticleId(null)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-[#0e1e29] text-slate-900 dark:text-white rounded-3xl border border-slate-200 dark:border-[#88A5B7]/30 w-full max-w-3xl max-h-[90dvh] overflow-y-auto p-4 sm:p-8 shadow-2xl space-y-6 text-right"
            >
              {/* Modal Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-[#88A5B7]/20 pb-4">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-[#183142] text-[10px] font-bold text-[#E0680E] dark:text-[#F4B044]">
                    {activeArticle.categoryLabel}
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">
                    سطح: {activeArticle.level}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveArticleId(null)}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                >
                  بستن ✕
                </button>
              </div>

              {/* Title & Overview */}
              <div className="space-y-3">
                <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white leading-tight">
                  {activeArticle.title}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-light bg-slate-50 dark:bg-[#112532] p-4 rounded-2xl border border-slate-200/50 dark:border-[#88A5B7]/20">
                  {activeArticle.content.overview}
                </p>
              </div>

              {/* Steps List */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  <span>مراحل اجرایی گام‌به‌گام:</span>
                </h3>

                <div className="space-y-2.5">
                  {activeArticle.content.steps.map((st, i) => (
                    <div
                      key={i}
                      className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#112532]/70 border border-slate-100 dark:border-[#88A5B7]/15 space-y-1"
                    >
                      <strong className="text-xs font-bold text-[#E0680E] dark:text-[#F4B044] block">
                        {st.title}
                      </strong>
                      <p className="text-xs text-slate-600 dark:text-slate-300 font-light leading-relaxed">
                        {st.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tips */}
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/25 space-y-2">
                <strong className="text-xs font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  <span>نکات کلیدی مهندسی:</span>
                </strong>
                <ul className="list-disc list-inside space-y-1 text-xs text-slate-700 dark:text-slate-300 font-light leading-relaxed">
                  {activeArticle.content.tips.map((tip, i) => (
                    <li key={i}>{tip}</li>
                  ))}
                </ul>
              </div>

              {/* Warning if any */}
              {activeArticle.content.warning && (
                <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-3">
                  <ShieldAlert className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <strong className="text-xs font-bold text-rose-500 block">هشدار ایمنی:</strong>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-light">
                      {activeArticle.content.warning}
                    </p>
                  </div>
                </div>
              )}

              {/* Footer CTA */}
              <div className="pt-4 border-t border-slate-100 dark:border-[#88A5B7]/20 flex flex-wrap items-center justify-between gap-3">
                <span className="text-[11px] text-slate-500 dark:text-[#88A5B7]">
                  آکادمی فنی تاسیسات شمرون
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setActiveArticleId(null);
                    onNavigateTab("services");
                  }}
                  className="px-4 py-2 rounded-xl bg-[#E0680E] hover:bg-[#c6580a] text-white text-xs font-bold transition-all shadow-md cursor-pointer"
                >
                  نیاز به کمک حضوری تکنسین دارید؟
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
