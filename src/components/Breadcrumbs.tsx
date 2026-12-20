import React from "react";
import { ChevronLeft, Home, Sparkles, Building2, Calculator, ShoppingBag, Wrench, Search, ShieldCheck, HelpCircle, GraduationCap, PlugZap } from "lucide-react";

interface BreadcrumbsProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  cartCount?: number;
}

const TAB_META: Record<string, { label: string; icon: React.ElementType; subtitle: string }> = {
  home: { label: "صفحه اصلی", icon: Home, subtitle: "سامانه جامع شمرون تاسیسات" },
  education: { label: "آموزش و آکادمی تخصصی", icon: GraduationCap, subtitle: "راهنمای گام‌به‌گام عیب‌یابی خانگی، مقالات نگهداری پکیج و چیلر و نکات صرفه‌جویی انرژی" },
  store: { label: "فروشگاه چیلر و تجهیزات", icon: ShoppingBag, subtitle: "تامین مستقیم چیلرهای تراکمی، جذبی و فن‌کویل با گارانتی" },
  maintenance: { label: "تعمیر و نگهداری تخصصی", icon: Wrench, subtitle: "سرویس دوره‌ای زنت، چیلر، اورهال موتورخانه و پایش پیشگیرانه PM با قطعات فابریک" },
  services: { label: "خدمات فنی و اعزام کارشناس", icon: Wrench, subtitle: "ثبت درخواست سرویس، نگهداری دوره‌ای و راه‌اندازی موتورخانه" },
  calculator: { label: "محاسبه‌گر آنلاین بار سرمایشی (AI)", icon: Calculator, subtitle: "محاسبه دقیق ظرفیت برودتی بر اساس استانداردهای ASHRAE" },
  track: { label: "پیگیری سفارشات و خدمات", icon: Search, subtitle: "استعلام وضعیت فاکتور، مرسوله‌ها و تکنسین‌های اعزامی" },
  faq: { label: "سوالات متداول، نصب و گارانتی", icon: HelpCircle, subtitle: "راهنمای جامع نصب تجهیزات، سرویس دوره‌ای و شرایط گارانتی شمرون تاسیسات" },
  supervisor: { label: "دریافت نمایندگی", icon: Wrench, subtitle: "اعطای نمایندگی فروش، نصب و خدمات پس از فروش ویژه تاسیساتی‌ها، نصاب‌ها و پیمانکاران استان تهران" },
  customer: { label: "پنل کاربری من", icon: Building2, subtitle: "مدیریت و پیگیری سفارشات، درخواست‌های سرویس و فاکتورها" },
  admin: { label: "پنل مدیریت اتوماسیون", icon: ShieldCheck, subtitle: "مدیریت سفارشات، پیش‌فاکتورها، اعزام تکنسین و پایگاه دانش فنی" },
  seo_panel: { label: "پنل سئو و هوش مصنوعی (AI+MCP)", icon: Sparkles, subtitle: "مدیریت سئو، ابزارهای MCP و اتصال مدل‌های هوش مصنوعی به سایت" },
  connections_panel: { label: "پنل اتصالات و کنترل API", icon: PlugZap, subtitle: "مدیریت درگاه‌های API سایت، توکن‌های امنیتی، محدودیت ترافیک و وب‌هوک‌ها" },
  cart: { label: "سبد خرید و ثبت سفارش", icon: ShoppingBag, subtitle: "بررسی اقلام انتخابی، خرید عادی فروشگاهی یا صدور پیش‌فاکتور شمرون تاسیسات" },
};

export default function Breadcrumbs({ currentTab, setCurrentTab, cartCount = 0 }: BreadcrumbsProps) {
  if (currentTab === "home") return null;

  const meta = TAB_META[currentTab] || { label: currentTab, icon: Building2, subtitle: "" };
  const Icon = meta.icon;

  return (
    <div className="bg-white/60 dark:bg-[#0e1e29]/60 backdrop-blur-md border-b border-slate-200/80 dark:border-[#88A5B7]/15 py-3.5 px-4 sm:px-6 lg:px-8 text-right transition-all">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        
        {/* Left/Right RTL pathing */}
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium min-w-0">
          <button
            type="button"
            onClick={() => setCurrentTab("home")}
            className="flex items-center gap-1.5 text-slate-500 dark:text-[#88A5B7] hover:text-[#E0680E] dark:hover:text-[#F4B044] transition-colors cursor-pointer"
          >
            <Home className="w-3.5 h-3.5" />
            <span>صفحه اصلی</span>
          </button>
          <ChevronLeft className="w-3.5 h-3.5 text-slate-400 dark:text-[#88A5B7]/50" />
          <span className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-white bg-slate-100 dark:bg-[#183142] px-2.5 py-1 rounded-lg border border-slate-200/60 dark:border-[#88A5B7]/20">
            <Icon className="w-3.5 h-3.5 text-[#E0680E] dark:text-[#F4B044]" />
            <span>{meta.label}</span>
          </span>
        </div>

        {/* Dynamic page badge / info */}
        <div className="hidden sm:flex items-center gap-3 text-[11px] text-slate-500 dark:text-[#88A5B7]">
          <span className="flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-[#F4B044]" />
            <span>{meta.subtitle}</span>
          </span>
          {currentTab === "cart" && cartCount > 0 && (
            <span className="bg-[#E0680E] text-white px-2 py-0.5 rounded-full text-[10px] font-bold font-mono">
              {cartCount} کالا
            </span>
          )}
        </div>

      </div>
    </div>
  );
}
