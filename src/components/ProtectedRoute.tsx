import React from "react";
import { User } from "../types";
import { ShieldAlert, LogIn, Sparkles, ChevronRight } from "lucide-react";

interface ProtectedRouteProps {
  user: User | null;
  onOpenAuth: () => void;
  children: React.ReactNode;
  requiredRole?: User["role"];
  onUnauthorizedRedirect?: () => void;
  title?: string;
  description?: string;
}

export default function ProtectedRoute({
  user,
  onOpenAuth,
  children,
  requiredRole,
  onUnauthorizedRedirect,
  title = "ورود به پنل همکاران تاسیساتی و نصاب‌های مجاز",
  description = "این بخش ویژه استادکاران تاسیسات، نصاب‌های پکیج و اسپلیت، تعمیرکاران موتورخانه و چیلر و مجریان لوله‌کشی همکار در استان تهران است. جهت مشاهده کارهای ارجاعی، لیست قیمت همکاری قطعات و دریافت پورسانت وارد حساب خود شوید."
}: ProtectedRouteProps) {
  const isAuthorized = Boolean(user && (!requiredRole || user.role === requiredRole));

  if (isAuthorized) {
    return <>{children}</>;
  }

  const isRoleMismatch = Boolean(user && requiredRole && user.role !== requiredRole);

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-4 py-10 sm:py-16 text-center animate-fade-in text-right min-w-0">
      <div className="bg-white dark:bg-[#0e1e29] border border-slate-200 dark:border-[#88A5B7]/20 rounded-3xl p-5 sm:p-12 shadow-xl space-y-6 relative overflow-hidden">
        
        {/* Glow background decoration */}
        <div className="absolute top-0 right-0 w-48 sm:w-64 h-48 sm:h-64 bg-[#E0680E]/10 rounded-full blur-3xl -z-10 pointer-events-none"></div>

        <div className="w-16 h-16 bg-[#183142] border border-[#88A5B7]/30 rounded-2xl flex items-center justify-center mx-auto text-[#F4B044] shadow-md">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <div className="space-y-3 max-w-lg mx-auto text-center">
          <h2 className="text-[clamp(1.125rem,1rem+0.9vw,1.5rem)] font-bold text-slate-900 dark:text-white flex flex-wrap items-center justify-center gap-2">
            <Sparkles className="w-5 h-5 text-[#E0680E] shrink-0" />
            <span>{isRoleMismatch ? "دسترسی محدود (ویژه مدیریت سیستم)" : title}</span>
          </h2>
          <p className="text-xs text-slate-600 dark:text-[#88A5B7] leading-relaxed font-light">
            {isRoleMismatch
              ? "حساب کاربری فعلی شما دارای سطح دسترسی مدیریت سامانه (Admin) نیست. این بخش صرفاً برای مدیران ارشد در دسترس است."
              : description}
          </p>
        </div>

        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
          {isRoleMismatch && onUnauthorizedRedirect ? (
            <button
              type="button"
              onClick={onUnauthorizedRedirect}
              className="w-full sm:w-auto px-8 py-3.5 bg-[#E0680E] hover:bg-[#c6580a] text-white font-extrabold text-xs sm:text-sm rounded-xl transition-all shadow-md shadow-[#E0680E]/20 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>بازگشت به پنل کاربری</span>
              <ChevronRight className="w-4 h-4 rotate-180" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="w-full sm:w-auto px-8 py-3.5 bg-[#E0680E] hover:bg-[#c6580a] text-white font-extrabold text-xs sm:text-sm rounded-xl transition-all shadow-md shadow-[#E0680E]/20 flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>{requiredRole === "admin" ? "ورود با حساب مدیر سیستم" : "ورود / ثبت‌نام در پنل همکاران"}</span>
            </button>
          )}
        </div>

        <div className="pt-6 border-t border-slate-100 dark:border-[#88A5B7]/15 grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
          <div className="bg-slate-50 dark:bg-[#112532] p-3 rounded-xl border border-slate-200/50 dark:border-[#88A5B7]/20">
            <span className="text-[10px] font-bold text-[#F4B044] block">لیست قیمت و تخفیف همکاری</span>
            <span className="text-[9px] text-slate-500 dark:text-[#88A5B7]">تامین مستقیم ویژه همکاران و نمایندگان</span>
          </div>
          <div className="bg-slate-50 dark:bg-[#112532] p-3 rounded-xl border border-slate-200/50 dark:border-[#88A5B7]/20">
            <span className="text-[10px] font-bold text-[#F4B044] block">ثبت پروژه و سفارش عمده</span>
            <span className="text-[9px] text-slate-500 dark:text-[#88A5B7]">پورسانت و شرایط تسویه ویژه پیمانکاران</span>
          </div>
          <div className="bg-slate-50 dark:bg-[#112532] p-3 rounded-xl border border-slate-200/50 dark:border-[#88A5B7]/20">
            <span className="text-[10px] font-bold text-[#F4B044] block">کاتالوگ و مستندات فنی</span>
            <span className="text-[9px] text-slate-500 dark:text-[#88A5B7]">دسترسی به دیتاشیت‌ها و نقشه‌های اجرایی</span>
          </div>
        </div>

      </div>
    </div>
  );
}
