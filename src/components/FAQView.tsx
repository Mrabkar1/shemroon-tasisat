import React, { useState, useMemo } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  HelpCircle,
  Search,
  Wrench,
  ShieldCheck,
  Settings,
  ChevronDown,
  CheckCircle2,
  PhoneCall,
  Calendar,
  ArrowLeft,
  Sparkles,
  FileCheck,
  Clock,
  AlertTriangle,
  ThumbsUp,
  Layers,
} from "lucide-react";

interface FAQViewProps {
  setCurrentTab?: (tab: string) => void;
}

type FAQCategory = "all" | "installation" | "maintenance" | "warranty";

interface FAQItem {
  id: string;
  category: Exclude<FAQCategory, "all">;
  categoryLabel: string;
  question: string;
  shortSummary: string;
  answer: string;
  technicalChecklist: string[];
  recommendedActionLabel?: string;
  recommendedActionTab?: string;
  popular?: boolean;
}

const FAQ_DATA: FAQItem[] = [
  // ==================== INSTALLATION (نصب و راه‌اندازی) ====================
  {
    id: "inst-1",
    category: "installation",
    categoryLabel: "نصب و راه‌اندازی",
    question: "شرایط و پیش‌نیازهای نصب دستگاه زنت (Zent) و مینی‌چیلر در ساختمان چیست؟",
    shortSummary: "بررسی زیرساخت برق سه‌فاز/تک‌فاز، شاسی‌کشی تراز، لوله‌کشی آب و کانال‌کشی استاندارد",
    answer:
      "برای نصب استاندارد دستگاه‌های زنت و مینی‌چیلرهای شمرون تاسیسات، ابتدا کارشناس فنی از محل پروژه (بام، تراس یا موتورخانه) بازدید می‌نماید. وجود شاسی فلزی تراز همراه با لرزه‌گیر لاستیکی، انشعاب آب شهری و فاضلاب در مجاورت دستگاه، برق تغذیه استاندارد با تابلو برق محافظ جان و کلید حرارتی، و همچنین عایق‌کاری لوله‌های رفت و برگشت آب گرم/سرد از الزامات اصلی پیش از راه‌اندازی اولیه است.",
    technicalChecklist: [
      "بازدید و ترازسنجی رایگان محل استقرار دستگاه توسط مهندس ناظر شمرون تاسیسات",
      "نصب لرزه‌گیرهای ارتعاشی زیر شاسی جهت حذف کامل انتقال صدا به طبقات",
      "اجرای لوله‌کشی درین (تخلیه) و نصب شیر فلکه و صافی برنجی در مسیر ورودی کویل",
      "تست آمپراژ الکتروموتور و کمپرسور در حضور کارفرما و صدور برگه تاییدیه راه‌اندازی",
    ],
    recommendedActionLabel: "درخواست اعزام نصاب مجاز",
    recommendedActionTab: "services",
    popular: true,
  },
  {
    id: "inst-2",
    category: "installation",
    categoryLabel: "نصب و راه‌اندازی",
    question: "آیا نصب و راه‌اندازی اولیه تجهیزات خریداری‌شده توسط تکنسین‌های شمرون تاسیسات انجام می‌شود؟",
    shortSummary: "اعزام تیم نصب مجاز ظرف ۲۴ تا ۴۸ ساعت پس از تحویل کالا جهت فعال‌سازی گارانتی",
    answer:
      "بله؛ تمامی تجهیزات سرمایشی، گرمایشی، زنت و تصفیه آب عرضه‌شده در فروشگاه شمرون تاسیسات دارای شناسنامه نصب هستند. به منظور حفظ ایمنی دستگاه و فعال‌سازی ضمانت‌نامه کتبی، فرآیند نصب، وکیوم مدار تبرید، شارژ تکمیلی مبرد و تنظیم ترموستات باید منحصراً توسط تکنسین‌های مجاز و دارای کارت شناسایی مجموعه انجام گیرد.",
    technicalChecklist: [
      "هماهنگی خودکار واحد اعزام بلافاصله پس از صدور فاکتور و تحویل بار",
      "استفاده از اتصالات، لوله‌های مسی و عایق‌های الاستومری استاندارد",
      "آموزش کامل نحوه کاربری با پنل دیجیتال و ترموستات هوشمند به خریدار",
      "ثبت کد رهگیری نصب در سامانه جهت فعال‌سازی گارانتی طلایی",
    ],
    recommendedActionLabel: "مشاهده تجهیزات فروشگاهی",
    recommendedActionTab: "store",
    popular: true,
  },
  {
    id: "inst-3",
    category: "installation",
    categoryLabel: "نصب و راه‌اندازی",
    question: "نصب دستگاه تصفیه آب خانگی RO و سختی‌گیر رزینی چه مراحلی دارد و چقدر زمان می‌برد؟",
    shortSummary: "نصب زیرسینکی یا ورودی ساختمان در کمتر از ۶۰ دقیقه به همراه تست رایگان سختی آب (TDS)",
    answer:
      "نصب دستگاه‌های تصفیه آب ۶ تا ۸ مرحله‌ای اسمز معکوس (RO) در زیر سینک ظرفشویی حدود ۴۵ تا ۶۰ دقیقه زمان می‌برد. تکنسین اعزامی شیر برداشت استیل روی سینک، سه‌راهی استیل ورودی آب سرد، مخزن تحت فشار آنتی‌باکتریال و اتصال فاضلاب را نصب کرده و پس از شستشوی اولیه فیلترهای کربنی (کربن‌گیری)، عدد سختی آب (TDS) را قبل و بعد از تصفیه با دستگاه دیجیتال اندازه‌گیری و تنظیم می‌نماید.",
    technicalChecklist: [
      "کربن‌گیری اولیه فیلترهای مراحل ۲ و ۳ جهت شفافیت و طعم مطلوب آب",
      "تنظیم شیر میکس (TDS Valve) بر روی محدوده استاندارد ۴۵ الی ۸۵ ppm",
      "تست نشتی تمامی اتصالات فیتینگی و تنظیم فشار باد مخزن ذخیره",
    ],
    recommendedActionLabel: "ثبت نوبت نصب تصفیه آب",
    recommendedActionTab: "services",
  },
  {
    id: "inst-4",
    category: "installation",
    categoryLabel: "نصب و راه‌اندازی",
    question: "چگونه قبل از خرید و نصب، ظرفیت دقیق چیلر، پکیج یا زنت مناسب متراژ ساختمان را محاسبه کنیم؟",
    shortSummary: "استفاده از محاسبه‌گر آنلاین بار برودتی و حرارتی بر پایه استاندارد ASHRAE",
    answer:
      "انتخاب ظرفیت کمتر یا بیشتر از نیاز واقعی ساختمان باعث افزایش استهلاک کمپرسور و مصرف بی‌رویه انرژی می‌شود. شما می‌توانید از ابزار «محاسبه‌گر آنلاین ظرفیت» در همین سامانه استفاده کنید تا بر اساس متراژ، کاربری، تعداد نفرات، اقلیم و جهت ساختمان، ظرفیت دقیق به تن تبرید (TR)، CFM یا کیلووات به شما پیشنهاد شود.",
    technicalChecklist: [
      "محاسبه بار سرمایشی و گرمایشی بر اساس استاندارد مهندسی ASHRAE",
      "پیشنهاد هوشمند مدل دستگاه متناسب با بودجه و ابعاد کانال‌کشی",
      "امکان دریافت مشاوره تلفنی رایگان با مهندسین مکانیک مجموعه",
    ],
    recommendedActionLabel: "ورود به محاسبه‌گر آنلاین ظرفیت",
    recommendedActionTab: "calculator",
  },

  // ==================== MAINTENANCE (سرویس و نگهداری) ====================
  {
    id: "maint-1",
    category: "maintenance",
    categoryLabel: "سرویس و نگهداری",
    question: "برنامه سرویس دوره‌ای زنت و کولرهای صنعتی در تغییر فصل (بهار و پاییز) شامل چه مواردی است؟",
    shortSummary: "تعویض پد سلولزی یا پوشال، رسوب‌زدایی تشتک و هواگیری کویل آبگرم پیش از زمستان",
    answer:
      "دستگاه زنت (Zent) یک سیستم چهارفصل است و سالانه به دو نوبت سرویس فصلی نیاز دارد: ۱) در ابتدای بهار: شستشوی تشتک، بررسی یا تعویض پد سلولزی/پوشال، تست الکتروپمپ آب و روانکاری یاتاقان‌های فن و بررسی تسمه. ۲) در ابتدای پاییز: تخلیه کامل آب مدار تبخیری، بستن شیر ورودی آب سرمایشی، باز کردن شیرهای کویل آبگرم، هواگیری کامل لوله‌ها و اسیدشویی کویل در صورت افت راندمان گرمایش.",
    technicalChecklist: [
      "تخلیه آب تشتک در فصل سرما جهت جلوگیری از یخ‌زدگی و ترکیدگی لوله‌ها",
      "هواگیری دقیق کویل آبگرم از طریق شیر هواگیری تعبیه‌شده در بالاترین نقطه",
      "بررسی کشش تسمه، تراز پولی‌ها و گریس‌کاری بلبرینگ‌های فن سانتریفیوژ",
      "تمیزکاری فیلترهای هوای قابل شستشو جهت جلوگیری از افت پرتاب باد",
    ],
    recommendedActionLabel: "رزرو سرویس فصلی زنت",
    recommendedActionTab: "services",
    popular: true,
  },
  {
    id: "maint-2",
    category: "maintenance",
    categoryLabel: "سرویس و نگهداری",
    question: "چه زمانی پکیج دیواری یا مینی‌چیلر نیاز به اسیدشویی مبدل و سرویس کامل دارد؟",
    shortSummary: "علائم رسوب‌گرفتگی مبدل: افت فشار آب گرم، سرد و گرم شدن متناوب، و کدهای خطای دما",
    answer:
      "در صورتی که فشار آب گرم مصرفی نسبت به آب سرد کاهش یافته، آب حمام به تناوب سرد و گرم می‌شود، صدای تق‌تق یا جوش آوردن از مبدل پکیج شنیده می‌شود یا فشار بار دستگاه مرتباً افت می‌کند، مبدل ثانویه یا اصلی دچار رسوب آهکی شده است. توصیه می‌شود هر ۱۲ ماه یک‌بار سرویس کامل شامل اسیدشویی با پمپ مخصوص، تنظیم شعله، تست سنسورهای NTC و شارژ باد منبع انبساط انجام شود.",
    technicalChecklist: [
      "شستشوی مدار مبدل با پمپ اسیدشویی و محلول دیسکیلر استاندارد بدون آسیب به مس",
      "تنظیم فشار باد منبع انبساط دیافراگمی بر روی ۱ بار (Bar)",
      "بررسی عملکرد پمپ سیرکولاتور، شیر سه‌طرفه برقی و فلومتر",
      "نصب فیلتر پلی‌فسفات و مغناطیسی در ورودی جهت پیشگیری از رسوب مجدد",
    ],
    recommendedActionLabel: "ثبت درخواست سرویس پکیج و چیلر",
    recommendedActionTab: "services",
    popular: true,
  },
  {
    id: "maint-3",
    category: "maintenance",
    categoryLabel: "سرویس و نگهداری",
    question: "زمان‌بندی استاندارد تعویض فیلترهای دستگاه تصفیه آب خانگی به چه صورت است؟",
    shortSummary: "فیلترهای پیش‌تصفیه (۱ تا ۳) هر ۶ ماه، فیلترهای تکمیلی سالانه و ممبران هر ۲ سال",
    answer:
      "رعایت زمان تعویض فیلترها علاوه بر حفظ سلامت آب آشامیدنی، از سوختن پمپ و کیپ شدن فیلتر گران‌قیمت ممبران جلوگیری می‌کند: فیلترهای مرحله ۱، ۲ و ۳ (الیافی و کربن فعال) باید هر ۶ ماه تعویض شوند. فیلترهای مرحله ۵ و ۶ (پست‌کربن و مینرال) هر ۱۲ ماه یک‌بار، و فیلتر مرحله ۴ (ممبران اسمز معکوس) بسته به سختی آب منطقه هر ۱۸ الی ۲۴ ماه تعویض می‌گردد.",
    technicalChecklist: [
      "فیلترهای مرحله ۱ تا ۳ (پایین دستگاه): هر ۶ ماه یک‌بار (حیاتی برای محافظت از ممبران)",
      "فیلترهای مرحله ۵، ۶ و قلیایی/اکسیژن‌ساز: هر ۱۲ ماه یک‌بار",
      "فیلتر ممبران (مرحله ۴): هر ۱۸ تا ۲۴ ماه یا در صورت افزایش TDS بالای ۱۰۰",
    ],
    recommendedActionLabel: "سفارش پک فیلتر یا اعزام سرویسکار",
    recommendedActionTab: "services",
  },
  {
    id: "maint-4",
    category: "maintenance",
    categoryLabel: "سرویس و نگهداری",
    question: "چگونه می‌توانیم وضعیت درخواست سرویس یا زمان رسیدن تکنسین اعزامی را پیگیری کنیم؟",
    shortSummary: "استعلام آنلاین و لحظه‌ای با کد رهگیری (مانند SHM-90412) در بخش پیگیری سامانه",
    answer:
      "پس از ثبت هرگونه درخواست نصب یا تعمیرات در سامانه شمرون تاسیسات، یک کد رهگیری اختصاصی برای شما صادر می‌شود. با وارد کردن این کد یا شماره همراه خود در تب «پیگیری سفارش و سرویسکار»، می‌توانید نام تکنسین تخصیص‌یافته، ساعت دقیق مراجعه و وضعیت فعلی پرونده را به صورت آنلاین مشاهده نمایید.",
    technicalChecklist: [
      "مشاهده لحظه‌ای وضعیت پرونده (در انتظار، هماهنگ‌شده، اعزام تکنسین، تکمیل‌شده)",
      "دسترسی به مشخصات کارشناس فنی اعزامی و خط ارتباطی مستقیم",
    ],
    recommendedActionLabel: "پیگیری آنلاین درخواست سرویس",
    recommendedActionTab: "track",
  },

  // ==================== WARRANTY (گارانتی و خدمات پس از فروش) ====================
  {
    id: "war-1",
    category: "warranty",
    categoryLabel: "گارانتی و ضمانت",
    question: "مدت زمان گارانتی و خدمات پس از فروش محصولات شمرون تاسیسات چقدر است؟",
    shortSummary: "۲۴ ماه گارانتی تعویض قطعات اصلی، ۵ سال ضمانت کمپرسور و ۱۰ سال خدمات پس از فروش",
    answer:
      "کلیه دستگاه‌های زنت، چیلر، مینی‌چیلر، پکیج و تصفیه آب ارائه‌شده توسط شمرون تاسیسات دارای ضمانت‌نامه معتبر شرکتی هستند. این پوشش شامل ۲۴ ماه گارانتی بی‌قید و شرط کلیه قطعات مکانیکی و الکترونیکی، ۶۰ ماه (۵ سال) ضمانت تعویض کمپرسور در چیلرها و مینی‌چیلرها، و ۱۰ سال تعهد تامین قطعات یدکی و پشتیبانی فنی در سراسر کشور می‌باشد.",
    technicalChecklist: [
      "۲۴ ماه ضمانت تعویض رایگان قطعات معیوب ناشی از نقص فنی کارخانه",
      "۵ سال ضمانت تخصصی کمپرسورهای اسکرال و اسکرو برندهای معتبر",
      "۱۰ سال تضمین تامین قطعات یدکی اورجینال و پشتیبانی فنی ۲۴ ساعته",
      "ثبت دیجیتال شماره سریال دستگاه در بانک اطلاعاتی گارانتی شمرون تاسیسات",
    ],
    recommendedActionLabel: "استعلام وضعیت گارانتی و سفارش",
    recommendedActionTab: "track",
    popular: true,
  },
  {
    id: "war-2",
    category: "warranty",
    categoryLabel: "گارانتی و ضمانت",
    question: "چه مواردی باعث ابطال گارانتی دستگاه‌های تهویه مطبوع، پکیج و تصفیه آب می‌شود؟",
    shortSummary: "نصب توسط افراد غیرمجاز، عدم استفاده از محافظ برق استاندارد و یخ‌زدگی کویل در زمستان",
    answer:
      "به منظور جلوگیری از خروج دستگاه از پوشش گارانتی، رعایت ۴ نکته الزامی است: ۱) بازگشایی کارتن و نصب اولیه صرفاً توسط تکنسین مجاز شمرون تاسیسات انجام شود. ۲) استفاده از محافظ نوسان برق (یا تابلو برق دارای کنترل فاز در دستگاه‌های سه‌فاز) الزامی است. ۳) در پکیج‌ها و مینی‌چیلرها نصب صافی و سختی‌گیر ورودی و در فصل سرما استفاده از ضدیخ استاندارد یا تخلیه کویل آب سرد ضروری است. ۴) مخدوش شدن هولوگرام یا شماره سریال فنی دستگاه.",
    technicalChecklist: [
      "نصب اولیه منحصراً توسط کارشناس مجاز و ثبت برگه راه‌اندازی در سیستم",
      "استفاده از ترانس یا محافظ برق استاندارد جهت جلوگیری از سوختگی برد و موتور",
      "رعایت دستورالعمل تخلیه آب کویل سرمایشی در دمای زیر صفر درجه",
      "عدم دستکاری یا تعمیر برد و قطعات توسط تعمیرکاران غیرمجاز",
    ],
    recommendedActionLabel: "ثبت درخواست سرویسکار مجاز",
    recommendedActionTab: "services",
  },
  {
    id: "war-3",
    category: "warranty",
    categoryLabel: "گارانتی و ضمانت",
    question: "در صورت بروز خرابی در دوره گارانتی، فرآیند اعزام کارشناس و تعویض قطعه چگونه است؟",
    shortSummary: "اعزام خارج از نوبت تکنسین و تعویض رایگان قطعه معیوب با قطعه اورجینال شرکتی",
    answer:
      "در صورتی که دستگاه شما در بازه زمانی گارانتی دچار هرگونه اختلال عملکرد یا کد خطا شود، کافیست از طریق بخش «خدمات تاسیسات منزل» یا شماره ۰۲۱-۳۳۰۰۳۶۵۸ کد اشتراک یا سریال گارانتی خود را اعلام نمایید. کارشناس فنی در اولویت اول (کمتر از ۲۴ ساعت) به محل اعزام شده و در صورت تایید نقص فنی قطعه، تعویض آن با قطعه فابریک شرکتی بدون دریافت هزینه قطعه انجام می‌پذیرد.",
    technicalChecklist: [
      "اولویت اعزام فوری (VIP) برای مشترکین دارای گارانتی فعال",
      "تامین ۱۰۰٪ قطعات فابریک و اورجینال از انبار مرکزی شمرون تاسیسات",
      "ارائه ضمانت ۶ ماهه مجزا بر روی تمامی خدمات تعمیراتی خارج از دوره گارانتی",
    ],
    recommendedActionLabel: "ثبت درخواست تعمیرات گارانتی",
    recommendedActionTab: "services",
  },
];

const CATEGORY_TABS: {
  id: FAQCategory;
  label: string;
  count: number;
  icon: React.ElementType;
  badgeColor: string;
}[] = [
  {
    id: "all",
    label: "همه سوالات متداول",
    count: FAQ_DATA.length,
    icon: Layers,
    badgeColor: "text-[#F4B044]",
  },
  {
    id: "installation",
    label: "نصب و راه‌اندازی",
    count: FAQ_DATA.filter((i) => i.category === "installation").length,
    icon: Settings,
    badgeColor: "text-cyan-400",
  },
  {
    id: "maintenance",
    label: "سرویس و نگهداری دوره‌ای",
    count: FAQ_DATA.filter((i) => i.category === "maintenance").length,
    icon: Wrench,
    badgeColor: "text-emerald-400",
  },
  {
    id: "warranty",
    label: "گارانتی و خدمات پس از فروش",
    count: FAQ_DATA.filter((i) => i.category === "warranty").length,
    icon: ShieldCheck,
    badgeColor: "text-amber-400",
  },
];

export default function FAQView({ setCurrentTab }: FAQViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<FAQCategory>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [openItemIds, setOpenItemIds] = useState<string[]>(["inst-1", "maint-1", "war-1"]);
  const [helpfulVotes, setHelpfulVotes] = useState<Record<string, boolean>>({});

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FAQ_DATA.filter((item) => {
      const matchesCategory =
        selectedCategory === "all" || item.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;

      return (
        item.question.toLowerCase().includes(q) ||
        item.shortSummary.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.technicalChecklist.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [selectedCategory, searchQuery]);

  const toggleItem = (id: string) => {
    setOpenItemIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const expandAll = () => {
    setOpenItemIds(filteredItems.map((i) => i.id));
  };

  const collapseAll = () => {
    setOpenItemIds([]);
  };

  const getCategoryBadgeStyle = (cat: Exclude<FAQCategory, "all">) => {
    switch (cat) {
      case "installation":
        return "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/30";
      case "maintenance":
        return "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30";
      case "warranty":
        return "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30";
    }
  };

  return (
    <div className="min-h-screen py-6 sm:py-10 px-3 sm:px-6 lg:px-8 text-right animate-fade-in min-w-0">
      <div className="max-w-6xl mx-auto space-y-8 min-w-0">
        {/* Hero Header Banner */}
        <div className="bg-gradient-to-br from-[#112532] via-[#152d3d] to-[#183142] text-white p-5 sm:p-10 rounded-3xl border border-[#88A5B7]/25 shadow-2xl relative overflow-hidden">
          <div className="absolute -top-24 -left-24 w-64 sm:w-80 h-64 sm:h-80 bg-[#E0680E]/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -right-24 w-56 sm:w-72 h-56 sm:h-72 bg-[#F4B044]/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-3 max-w-2xl min-w-0">
              <div className="inline-flex items-center gap-2 bg-[#E0680E]/20 text-[#F4B044] px-3.5 py-1.5 rounded-full text-xs font-bold border border-[#E0680E]/30">
                <HelpCircle className="w-4 h-4 shrink-0" />
                <span>مرکز راهنمای فنی، نصب، نگهداری و گارانتی شمرون تاسیسات</span>
              </div>
              <h1 className="text-[clamp(1.25rem,1.05rem+1.25vw,2.25rem)] font-black tracking-tight leading-snug">
                سوالات متداول و دانشنامه خدمات مشتریان
              </h1>
              <p className="text-xs sm:text-sm text-[#88A5B7] leading-relaxed font-light">
                پاسخ دقیق به پرسش‌های پرتکرار درباره استانداردهای نصب و راه‌اندازی زنت و چیلر، برنامه سرویس و رسوب‌زدایی دوره‌ای پکیج و تصفیه آب، و شرایط پوشش گارانتی طلایی شمرون تاسیسات.
              </p>
            </div>

            {/* Search Input Box */}
            <div className="w-full lg:w-[min(24rem,100%)] space-y-2 shrink-0 min-w-0">
              <label className="text-xs font-bold text-[#F4B044] block">
                جستجوی سریع در سوالات فنی:
              </label>
              <div className="relative">
                <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#88A5B7]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="جستجو: نصب زنت، اسیدشویی، گارانتی کمپرسور، فیلتر..."
                  className="w-full pr-10 pl-4 py-3 bg-[#0e1e29] border border-[#88A5B7]/35 rounded-2xl text-xs text-white placeholder:text-[#88A5B7]/70 focus:outline-none focus:border-[#F4B044] shadow-inner"
                />
              </div>
              <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-[#88A5B7]">
                <span>کلیدواژه‌های پرتکرار:</span>
                {["زنت", "اسیدشویی", "گارانتی", "تصفیه آب"].map((kw) => (
                  <button
                    key={kw}
                    type="button"
                    onClick={() => setSearchQuery(kw)}
                    className="px-2 py-0.5 rounded-lg bg-[#183142] hover:bg-[#E0680E] text-slate-200 hover:text-white border border-[#88A5B7]/25 transition-colors cursor-pointer"
                  >
                    {kw}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 3 Pillar Summary Cards: Installation, Maintenance, Warranty */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div
            onClick={() => setSelectedCategory("installation")}
            className={`p-5 rounded-3xl border transition-all cursor-pointer ${
              selectedCategory === "installation"
                ? "bg-white dark:bg-[#112532] border-[#E0680E] shadow-lg shadow-[#E0680E]/10"
                : "bg-white dark:bg-[#112532] border-slate-200 dark:border-[#88A5B7]/20 hover:border-[#E0680E]/50"
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-11 h-11 rounded-2xl bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 flex items-center justify-center">
                <Settings className="w-6 h-6" />
              </div>
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-cyan-500/10 text-cyan-600 dark:text-cyan-300">
                استاندارد نظام مهندسی
              </span>
            </div>
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
              ۱. نصب و راه‌اندازی اصولی
            </h3>
            <p className="text-xs text-slate-500 dark:text-[#88A5B7] mt-1.5 leading-relaxed">
              ترازسنجی شاسی، نصب لرزه‌گیر، تست آمپراژ و راه‌اندازی رسمی تجهیزات توسط تکنسین‌های مجاز.
            </p>
          </div>

          <div
            onClick={() => setSelectedCategory("maintenance")}
            className={`p-5 rounded-3xl border transition-all cursor-pointer ${
              selectedCategory === "maintenance"
                ? "bg-white dark:bg-[#112532] border-[#E0680E] shadow-lg shadow-[#E0680E]/10"
                : "bg-white dark:bg-[#112532] border-slate-200 dark:border-[#88A5B7]/20 hover:border-[#E0680E]/50"
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-11 h-11 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Wrench className="w-6 h-6" />
              </div>
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-300">
                سرویس چهارفصل
              </span>
            </div>
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
              ۲. سرویس و نگهداری دوره‌ای
            </h3>
            <p className="text-xs text-slate-500 dark:text-[#88A5B7] mt-1.5 leading-relaxed">
              برنامه سرویس فصلی زنت، اسیدشویی مبدل پکیج، هواگیری کویل‌ها و زمان‌بندی تعویض فیلترهای تصفیه آب.
            </p>
          </div>

          <div
            onClick={() => setSelectedCategory("warranty")}
            className={`p-5 rounded-3xl border transition-all cursor-pointer ${
              selectedCategory === "warranty"
                ? "bg-white dark:bg-[#112532] border-[#E0680E] shadow-lg shadow-[#E0680E]/10"
                : "bg-white dark:bg-[#112532] border-slate-200 dark:border-[#88A5B7]/20 hover:border-[#E0680E]/50"
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-11 h-11 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-300">
                ۲۴ ماه ضمانت + ۱۰ سال خدمات
              </span>
            </div>
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
              ۳. گارانتی و اصالت قطعات
            </h3>
            <p className="text-xs text-slate-500 dark:text-[#88A5B7] mt-1.5 leading-relaxed">
              شرایط پوشش ضمانت‌نامه بی‌قید و شرط قطعات، ۵ سال گارانتی کمپرسور و تامین قطعات اورجینال.
            </p>
          </div>
        </div>

        {/* Category Filter Tabs & Expand/Collapse Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-[#112532] p-3.5 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-sm">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            {CATEGORY_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = selectedCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedCategory(tab.id)}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                    isActive
                      ? "bg-[#E0680E] text-white shadow-md shadow-[#E0680E]/25"
                      : "bg-slate-100 dark:bg-[#183142] text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-[#234358]"
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? "text-white" : tab.badgeColor}`} />
                  <span>{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-slate-200 dark:bg-[#112532] text-slate-600 dark:text-[#88A5B7]"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button
              type="button"
              onClick={expandAll}
              className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-[#183142] hover:bg-slate-200 dark:hover:bg-[#234358] text-slate-700 dark:text-slate-300 font-bold transition-colors cursor-pointer"
            >
              باز کردن همه پاسخ‌ها
            </button>
            <button
              type="button"
              onClick={collapseAll}
              className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-[#183142] hover:bg-slate-200 dark:hover:bg-[#234358] text-slate-700 dark:text-slate-300 font-bold transition-colors cursor-pointer"
            >
              بستن همه
            </button>
          </div>
        </div>

        {/* FAQ Accordion Items List */}
        {filteredItems.length === 0 ? (
          <div className="bg-white dark:bg-[#112532] p-10 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 text-center space-y-3">
            <HelpCircle className="w-10 h-10 text-[#E0680E] mx-auto" />
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              پرسشی مطابق با عبارت جستجوشده یافت نشد
            </h3>
            <p className="text-xs text-slate-500 dark:text-[#88A5B7]">
              لطفاً عبارت دیگری را جستجو کنید یا دسته‌بندی را روی «همه سوالات متداول» قرار دهید.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("all");
              }}
              className="px-4 py-2 bg-[#E0680E] text-white rounded-xl text-xs font-bold cursor-pointer"
            >
              نمایش همه سوالات
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredItems.map((item) => {
              const isOpen = openItemIds.includes(item.id);
              const isVoted = Boolean(helpfulVotes[item.id]);

              return (
                <div
                  key={item.id}
                  className={`bg-white dark:bg-[#112532] rounded-3xl border transition-all overflow-hidden ${
                    isOpen
                      ? "border-[#E0680E]/60 shadow-lg shadow-[#E0680E]/5"
                      : "border-slate-200 dark:border-[#88A5B7]/20 shadow-sm hover:border-slate-300 dark:hover:border-[#88A5B7]/40"
                  }`}
                >
                  {/* Accordion Question Header */}
                  <button
                    type="button"
                    onClick={() => toggleItem(item.id)}
                    aria-expanded={isOpen}
                    className="w-full p-4 sm:p-6 text-right flex items-start justify-between gap-3 sm:gap-4 cursor-pointer min-w-0"
                  >
                    <div className="space-y-2 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getCategoryBadgeStyle(
                            item.category
                          )}`}
                        >
                          {item.categoryLabel}
                        </span>
                        {item.popular && (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#E0680E]/15 text-[#E0680E] flex items-center gap-1">
                            <Sparkles className="w-3 h-3" />
                            <span>پرسش پرتکرار</span>
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white leading-relaxed">
                        {item.question}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-[#88A5B7] font-light">
                        {item.shortSummary}
                      </p>
                    </div>

                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-all ${
                        isOpen
                          ? "bg-[#E0680E] text-white rotate-180"
                          : "bg-slate-100 dark:bg-[#183142] text-slate-600 dark:text-[#88A5B7]"
                      }`}
                    >
                      <ChevronDown className="w-5 h-5" />
                    </div>
                  </button>

                  {/* Accordion Expandable Answer Content */}
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.24, ease: "easeOut" }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 sm:px-6 pb-6 pt-2 border-t border-slate-100 dark:border-[#88A5B7]/15 space-y-4">
                          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-7">
                            {item.answer}
                          </p>

                          {/* Technical Checklist Box */}
                          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#183142]/70 border border-slate-200/80 dark:border-[#88A5B7]/20 space-y-2.5">
                            <div className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                              <FileCheck className="w-4 h-4 text-[#E0680E]" />
                              <span>نکات کلیدی و چک‌لیست اجرایی شمرون تاسیسات:</span>
                            </div>
                            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {item.technicalChecklist.map((point, idx) => (
                                <li
                                  key={idx}
                                  className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed"
                                >
                                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                                  <span>{point}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          {/* Action Bar inside Answer */}
                          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  setHelpfulVotes((prev) => ({
                                    ...prev,
                                    [item.id]: !prev[item.id],
                                  }))
                                }
                                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5 border transition-all cursor-pointer ${
                                  isVoted
                                    ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                                    : "bg-slate-100 dark:bg-[#183142] text-slate-600 dark:text-[#88A5B7] border-slate-200 dark:border-[#88A5B7]/20 hover:text-slate-900 dark:hover:text-white"
                                }`}
                              >
                                <ThumbsUp className="w-3.5 h-3.5" />
                                <span>
                                  {isVoted
                                    ? "ممنون از بازخورد شما!"
                                    : "آیا این پاسخ مفید بود؟"}
                                </span>
                              </button>
                            </div>

                            {item.recommendedActionLabel &&
                              item.recommendedActionTab &&
                              setCurrentTab && (
                                <button
                                  type="button"
                                  onClick={() => setCurrentTab(item.recommendedActionTab!)}
                                  className="px-4 py-2 bg-[#E0680E] hover:bg-[#c6580a] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                                >
                                  <span>{item.recommendedActionLabel}</span>
                                  <ArrowLeft className="w-3.5 h-3.5" />
                                </button>
                              )}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        )}

        {/* Bottom Direct Support & Technician Booking CTA */}
        <div className="bg-gradient-to-r from-[#112532] to-[#183142] text-white p-6 sm:p-8 rounded-3xl border border-[#88A5B7]/25 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-right">
            <div className="inline-flex items-center gap-2 text-[#F4B044] text-xs font-bold">
              <Clock className="w-4 h-4" />
              <span>پشتیبانی مهندسی و اعزام تکنسین ۲۴ ساعته در سراسر تهران و حومه</span>
            </div>
            <h3 className="text-lg sm:text-xl font-black">
              پاسخ پرسش فنی خود را پیدا نکردید یا نیاز به بازدید حضوری دارید؟
            </h3>
            <p className="text-xs text-[#88A5B7] leading-relaxed max-w-2xl">
              کارشناسان ارشد تاسیسات مکانیکی و تیم خدمات پس از فروش شمرون تاسیسات آماده ارائه مشاوره تلفنی رایگان یا اعزام فوری سرویسکار مجاز به محل شما هستند.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {setCurrentTab && (
              <button
                type="button"
                onClick={() => setCurrentTab("services")}
                className="px-5 py-3 bg-[#E0680E] hover:bg-[#c6580a] text-white rounded-2xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-[#E0680E]/25 transition-all cursor-pointer"
              >
                <Calendar className="w-4 h-4" />
                <span>ثبت درخواست اعزام سرویسکار</span>
              </button>
            )}
            <a
              href="tel:02128424135"
              className="px-5 py-3 bg-[#F4B044] hover:bg-[#e09a30] text-[#112532] rounded-2xl text-xs font-extrabold flex items-center gap-2 shadow-lg transition-all"
            >
              <PhoneCall className="w-4 h-4" />
              <span>تماس مستقیم: ۰۲۱-۲۸۴۲۴۱۳۵</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
