import React from "react";
import { User } from "../types";
import { ShieldAlert, LogIn, Sparkles, Cpu } from "lucide-react";

interface ProtectedRouteProps {
  user: User | null;
  onOpenAuth: () => void;
  children: React.ReactNode;
  title?: string;
  description?: string;
}

export default function ProtectedRoute({
  user,
  onOpenAuth,
  children,
  title = "احراز هویت کارشناسان و ناظرین تاسیسات",
  description = "دسترسی به دستیار هوشمند هوش ناظر (RAG)، پایگاه استانداردهای ASHRAE و تحلیل نقشه مکانیکی نیازمند ورود به حساب کاربری است."
}: ProtectedRouteProps) {
  if (user) {
    return <>{children}</>;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-16 text-center animate-fade-in text-right">
      <div className="bg-white dark:bg-[#0e1e29] border border-slate-200 dark:border-[#88A5B7]/20 rounded-3xl p-8 sm:p-12 shadow-xl space-y-6 relative overflow-hidden">
        
        {/* Glow background decoration */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#E0680E]/10 rounded-full blur-3xl -z-10 pointer-events-none"></div>

        <div className="w-16 h-16 bg-[#183142] border border-[#88A5B7]/30 rounded-2xl flex items-center justify-center mx-auto text-[#F4B044] shadow-md">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <div className="space-y-3 max-w-lg mx-auto text-center">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center justify-center gap-2">
            <Sparkles className="w-5 h-5 text-[#E0680E]" />
            {title}
          </h2>
          <p className="text-xs text-slate-600 dark:text-[#88A5B7] leading-relaxed font-light">
            {description}
          </p>
        </div>

        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            type="button"
            onClick={onOpenAuth}
            className="w-full sm:w-auto px-8 py-3.5 bg-[#E0680E] hover:bg-[#c6580a] text-white font-extrabold text-xs sm:text-sm rounded-xl transition-all shadow-md shadow-[#E0680E]/20 flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            <span>ورود / ثبت‌نام حساب مهندسی</span>
          </button>
        </div>

        <div className="pt-6 border-t border-slate-100 dark:border-[#88A5B7]/15 grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
          <div className="bg-slate-50 dark:bg-[#112532] p-3 rounded-xl border border-slate-200/50 dark:border-[#88A5B7]/20">
            <span className="text-[10px] font-bold text-[#F4B044] block">استانداردهای ASHRAE</span>
            <span className="text-[9px] text-slate-500 dark:text-[#88A5B7]">جستجو در الزامات HVAC</span>
          </div>
          <div className="bg-slate-50 dark:bg-[#112532] p-3 rounded-xl border border-slate-200/50 dark:border-[#88A5B7]/20">
            <span className="text-[10px] font-bold text-[#F4B044] block">پاسخ‌دهی بر اساس RAG</span>
            <span className="text-[9px] text-slate-500 dark:text-[#88A5B7]">ارجاع دقیق به بندهای آیین‌نامه</span>
          </div>
          <div className="bg-slate-50 dark:bg-[#112532] p-3 rounded-xl border border-slate-200/50 dark:border-[#88A5B7]/20">
            <span className="text-[10px] font-bold text-[#F4B044] block">ثبت پرونده ناظر</span>
            <span className="text-[9px] text-slate-500 dark:text-[#88A5B7]">ذخیره چک‌لیست‌های نظارتی</span>
          </div>
        </div>

      </div>
    </div>
  );
}
