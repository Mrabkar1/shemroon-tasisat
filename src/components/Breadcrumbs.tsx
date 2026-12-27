import React from "react";
import {
  ChevronLeft,
  Home,
  Building2,
  Calculator,
  ShoppingBag,
  Wrench,
  Search,
  ShieldCheck,
  HelpCircle,
  GraduationCap,
  PlugZap,
} from "lucide-react";

interface BreadcrumbsProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  cartCount?: number;
}

const TAB_META: Record<string, { label: string; icon: React.ElementType; subtitle: string }> = {
  home: { label: "صفحه اصلی", icon: Home, subtitle: "سامانه جامع شمرون تاسیسات" },
  education: { label: "آموزش و آکادمی تخصصی", icon: GraduationCap, subtitle: "راهنمای عیب‌یابی، نگهداری پکیج و چیلر و بهینه‌سازی مصرف انرژی" },
  store: { label: "فروشگاه تجهیزات و قطعات", icon: ShoppingBag, subtitle: "تامین مستقیم چیلر، زنت، پکیج و فن‌کویل با گارانتی ۲۴ ماهه" },
  maintenance: { label: "تعمیر و نگهداری تخصصی", icon: Wrench, subtitle: "سرویس دوره‌ای زنت، چیلر و موتورخانه با قطعات فابریک" },
  services: { label: "خدمات فنی و اعزام کارشناس", icon: Wrench, subtitle: "ثبت درخواست سرویس، نگهداری دوره‌ای و راه‌اندازی موتورخانه" },
  calculator: { label: "محاسبه‌گر آنلاین ظرفیت", icon: Calculator, subtitle: "برآورد دقیق ظرفیت برودتی و هوادهی بر اساس استاندارد ASHRAE" },
  track: { label: "پیگیری سفارشات و خدمات", icon: Search, subtitle: "استعلام وضعیت فاکتور، مرسوله و تکنسین اعزامی" },
  faq: { label: "سوالات متداول، نصب و گارانتی", icon: HelpCircle, subtitle: "راهنمای جامع نصب تجهیزات، سرویس دوره‌ای و شرایط ضمانت" },
  supervisor: { label: "دریافت نمایندگی", icon: Wrench, subtitle: "اعطای نمایندگی فروش، نصب و خدمات پس از فروش استان تهران" },
  customer: { label: "پنل کاربری من", icon: Building2, subtitle: "مدیریت و پیگیری سفارشات، درخواست‌های سرویس و فاکتورها" },
  admin: { label: "پنل مدیریت سیستم", icon: ShieldCheck, subtitle: "مدیریت سفارشات، پیش‌فاکتورها، اعزام تکنسین و کاتالوگ" },
  seo_panel: { label: "پنل سئو (SEO)", icon: Search, subtitle: "مدیریت سئو، متا تگ‌ها و بهینه‌سازی ساختار صفحات" },
  connections_panel: { label: "پنل اتصالات و کنترل API", icon: PlugZap, subtitle: "مدیریت درگاه‌های API، توکن‌های امنیتی و وب‌هوک‌ها" },
  cart: { label: "سبد خرید و ثبت سفارش", icon: ShoppingBag, subtitle: "بررسی اقلام انتخابی و صدور پیش‌فاکتور رسمی" },
};

export default function Breadcrumbs({ currentTab, setCurrentTab, cartCount = 0 }: BreadcrumbsProps) {
  if (currentTab === "home") return null;

  const meta = TAB_META[currentTab] || { label: currentTab, icon: Building2, subtitle: "" };
  const Icon = meta.icon;

  return (
    <div className="bg-white dark:bg-[#0E1E29] border-b border-slate-200 dark:border-slate-800 py-3 px-4 sm:px-6 lg:px-8 text-right">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium min-w-0">
          <button
            type="button"
            onClick={() => setCurrentTab("home")}
            className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 hover:text-[#E0680E] dark:hover:text-[#F4B044] transition-colors cursor-pointer"
          >
            <Home className="w-3.5 h-3.5" />
            <span>صفحه اصلی</span>
          </button>
          <ChevronLeft className="w-3.5 h-3.5 text-slate-400 dark:text-slate-600" />
          <span className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-white">
            <Icon className="w-3.5 h-3.5 text-[#E0680E] dark:text-[#F4B044]" />
            <span>{meta.label}</span>
          </span>
        </div>

        <div className="hidden sm:flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
          <span>{meta.subtitle}</span>
          {currentTab === "cart" && cartCount > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono font-bold text-[#E0680E] dark:text-[#F4B044] tabular-nums">
                {cartCount} کالا
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
