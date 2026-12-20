import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Home,
  ShoppingBag,
  Wrench,
  Calculator,
  ShoppingCart,
  Menu,
  X,
  Phone,
  Search,
  HelpCircle,
  Building2,
  User as UserIcon,
  Sun,
  Moon,
  ShieldCheck,
  BellRing,
  ArrowRight,
  Download,
  Sparkles,
  Flame,
  CheckCircle2,
  Smartphone,
  ChevronLeft,
  GraduationCap
} from "lucide-react";
import { User } from "../types";

interface MobileBottomNavProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  cartCount: number;
  user: User | null;
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  onOpenAuth: () => void;
  onLogout: () => void;
}

export default function MobileBottomNav({
  currentTab,
  setCurrentTab,
  cartCount,
  user,
  darkMode,
  setDarkMode,
  onOpenAuth,
  onLogout,
}: MobileBottomNavProps) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [showIosInstallModal, setShowIosInstallModal] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstallable, setIsInstallable] = useState(false);
  const [isInstalledSuccess, setIsInstalledSuccess] = useState(false);

  const isAdmin = user?.role === "admin" || user?.role === "seo_admin";
  const isSeoAdmin = user?.role === "seo_admin";

  // Listen for PWA installation prompt on Android / Chrome
  useEffect(() => {
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    return () => window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
  }, []);

  // Listen for global open/toggle events for mobile drawer
  useEffect(() => {
    const handleToggle = () => setIsDrawerOpen((prev) => !prev);
    const handleOpen = () => setIsDrawerOpen(true);

    window.addEventListener("behafarin-toggle-mobile-drawer", handleToggle);
    window.addEventListener("behafarin-open-mobile-drawer", handleOpen);

    return () => {
      window.removeEventListener("behafarin-toggle-mobile-drawer", handleToggle);
      window.removeEventListener("behafarin-open-mobile-drawer", handleOpen);
    };
  }, []);

  // Prevent background scroll when mobile drawer or modal is open
  useEffect(() => {
    if (isDrawerOpen || showIosInstallModal) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isDrawerOpen, showIosInstallModal]);

  const handleInstallApp = async () => {
    if (!deferredPrompt) {
      setShowIosInstallModal(true);
      return;
    }
    try {
      deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setIsInstalledSuccess(true);
        setIsInstallable(false);
      }
      setDeferredPrompt(null);
    } catch {
      setShowIosInstallModal(true);
    }
  };

  const handleNavClick = (tab: string) => {
    setCurrentTab(tab);
    setIsDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      {/* Mobile Bottom Navigation Bar (Visible only on <md viewports) */}
      <nav
        aria-label="ناوبری سریع موبایل"
        className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-[#0e1e29]/95 backdrop-blur-2xl border-t border-[#F4B044]/25 text-white shadow-[0_-8px_30px_rgba(0,0,0,0.6)]"
        style={{ paddingBottom: "max(env(safe-area-inset-bottom, 0px), 6px)" }}
      >
        <div className="grid grid-cols-5 h-16 items-center px-1 max-w-lg mx-auto">
          
          {/* 1. Home */}
          <button
            type="button"
            onClick={() => handleNavClick("home")}
            className={`flex flex-col items-center justify-center h-full transition-transform active:scale-90 cursor-pointer ${
              currentTab === "home" ? "text-[#F4B044] font-black" : "text-slate-400 hover:text-white"
            }`}
          >
            <div className={`p-1.5 rounded-xl transition-all relative ${currentTab === "home" ? "bg-[#F4B044]/15" : ""}`}>
              <Home className="w-5 h-5" />
              {currentTab === "home" && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#F4B044] absolute -bottom-1 left-1/2 -translate-x-1/2" />
              )}
            </div>
            <span className="text-[10px] tracking-tight mt-0.5">صفحه اصلی</span>
          </button>

          {/* 2. Store */}
          <button
            type="button"
            onClick={() => handleNavClick("store")}
            className={`flex flex-col items-center justify-center h-full transition-transform active:scale-90 cursor-pointer ${
              currentTab === "store" ? "text-[#F4B044] font-black" : "text-slate-400 hover:text-white"
            }`}
          >
            <div className={`p-1.5 rounded-xl transition-all relative ${currentTab === "store" ? "bg-[#F4B044]/15" : ""}`}>
              <ShoppingBag className="w-5 h-5" />
              {currentTab === "store" && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#F4B044] absolute -bottom-1 left-1/2 -translate-x-1/2" />
              )}
            </div>
            <span className="text-[10px] tracking-tight mt-0.5">فروشگاه</span>
          </button>

          {/* 3. Maintenance (PM) - Central Elevated Action Button */}
          <button
            type="button"
            onClick={() => handleNavClick("maintenance")}
            className="flex flex-col items-center justify-center h-full transition-transform active:scale-90 cursor-pointer relative group"
          >
            <div
              className={`w-12 h-12 -mt-5 rounded-2xl flex items-center justify-center shadow-xl border-2 transition-all ${
                currentTab === "maintenance"
                  ? "bg-gradient-to-tr from-[#E0680E] to-[#F4B044] text-white border-white scale-105 shadow-[#E0680E]/60 ring-4 ring-[#0e1e29]"
                  : "bg-[#183142] text-[#F4B044] border-[#F4B044]/40 hover:bg-[#234358] ring-4 ring-[#0e1e29]"
              }`}
            >
              <Wrench className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#0e1e29] animate-pulse" />
            </div>
            <span
              className={`text-[10px] font-bold mt-1 ${
                currentTab === "maintenance" ? "text-[#F4B044] font-black" : "text-slate-300"
              }`}
            >
              تعمیرات PM
            </span>
          </button>

          {/* 4. Cart */}
          <button
            type="button"
            onClick={() => handleNavClick("cart")}
            className={`flex flex-col items-center justify-center h-full transition-transform active:scale-90 cursor-pointer relative ${
              currentTab === "cart" ? "text-[#F4B044] font-black" : "text-slate-400 hover:text-white"
            }`}
          >
            <div className={`p-1.5 rounded-xl transition-all relative ${currentTab === "cart" ? "bg-[#F4B044]/15" : ""}`}>
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#E0680E] text-white text-[9px] font-black w-4.5 h-4.5 rounded-full flex items-center justify-center border-2 border-[#112532] shadow-sm animate-bounce">
                  {cartCount}
                </span>
              )}
              {currentTab === "cart" && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#F4B044] absolute -bottom-1 left-1/2 -translate-x-1/2" />
              )}
            </div>
            <span className="text-[10px] tracking-tight mt-0.5">سبد خرید</span>
          </button>

          {/* 5. More / Menu Drawer */}
          <button
            type="button"
            onClick={() => setIsDrawerOpen(!isDrawerOpen)}
            className={`flex flex-col items-center justify-center h-full transition-transform active:scale-90 cursor-pointer ${
              isDrawerOpen ? "text-[#F4B044] font-black" : "text-slate-400 hover:text-white"
            }`}
          >
            <div className={`p-1.5 rounded-xl transition-all ${isDrawerOpen ? "bg-[#F4B044]/15" : ""}`}>
              {isDrawerOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </div>
            <span className="text-[10px] tracking-tight mt-0.5">منو و امکانات</span>
          </button>

        </div>
      </nav>

      {/* Mobile Drawer Overlay Sheet */}
      <AnimatePresence>
        {isDrawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 md:hidden bg-black/65 backdrop-blur-xs flex flex-col justify-end"
            onClick={() => setIsDrawerOpen(false)}
          >
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="bg-[#0e1e29] text-white rounded-t-3xl border-t border-[#88A5B7]/30 p-4 sm:p-6 space-y-4 max-h-[88dvh] overflow-y-auto shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
            {/* Drawer Handle */}
            <div className="w-12 h-1.5 bg-slate-600 rounded-full mx-auto -mt-2 mb-2" />

            {/* Header & User Profile Info */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#88A5B7]/20 pb-3">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#E0680E] to-[#F4B044] text-white font-black flex items-center justify-center text-sm shadow-md shrink-0">
                  {user ? user.displayName.slice(0, 1).toUpperCase() : <UserIcon className="w-5 h-5" />}
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-black text-white block truncate">
                    {user ? user.displayName : "کاربر مهمان"}
                  </span>
                  <span className="text-[10px] text-[#88A5B7] block font-mono truncate">
                    {user ? user.email : "برای مشاهده فاکتورها و سوابق سرویس وارد شوید"}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsDrawerOpen(false)}
                className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* PWA Mobile App Install Card */}
            {!isInstalledSuccess && (
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-[#183142] to-[#112532] border border-[#F4B044]/30 flex flex-wrap items-center justify-between gap-3 shadow-md">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <div className="w-9 h-9 rounded-xl bg-[#E0680E]/20 text-[#F4B044] flex items-center justify-center shrink-0">
                    <Smartphone className="w-5 h-5" />
                  </div>
                  <div>
                    <strong className="text-xs font-black text-white block">
                      نصب اپلیکیشن شمرون تاسیسات
                    </strong>
                    <span className="text-[10px] text-slate-300 font-light block">
                      دسترسی آفلاین و بدون فیلتر روی صفحه اصلی گوشی
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleInstallApp}
                  className="px-3 py-1.5 rounded-xl bg-[#F4B044] hover:bg-[#e09c30] text-[#112532] text-[11px] font-black shrink-0 transition-transform active:scale-95 cursor-pointer shadow-sm flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>نصب اپ</span>
                </button>
              </div>
            )}

            {/* User Account / Auth Actions */}
            <div className="grid grid-cols-2 gap-2">
              {user ? (
                <>
                  <button
                    type="button"
                    onClick={() => handleNavClick(isAdmin ? "admin" : "customer")}
                    className="p-3 rounded-2xl bg-[#183142] hover:bg-[#234358] border border-[#88A5B7]/25 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer text-[#F4B044]"
                  >
                    {isAdmin ? <ShieldCheck className="w-4 h-4" /> : <UserIcon className="w-4 h-4" />}
                    <span>{isAdmin ? "پنل مدیریت سیستم" : "پنل کاربری من"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onLogout();
                      setIsDrawerOpen(false);
                    }}
                    className="p-3 rounded-2xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-400 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>خروج از حساب</span>
                  </button>

                  {isAdmin && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleNavClick("seo_panel")}
                        className="p-2.5 rounded-2xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <span>پنل سئو (AI+MCP)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleNavClick("connections_panel")}
                        className="p-2.5 rounded-2xl bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/30 text-sky-300 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <span>پنل اتصالات API</span>
                      </button>
                    </>
                  )}
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setIsDrawerOpen(false);
                    onOpenAuth();
                  }}
                  className="col-span-2 py-3 rounded-2xl bg-gradient-to-r from-[#E0680E] to-[#F4B044] text-white text-xs font-black flex items-center justify-center gap-2 shadow-lg cursor-pointer"
                >
                  <UserIcon className="w-4 h-4" />
                  <span>ورود یا عضویت در سامانه</span>
                </button>
              )}
            </div>

            {/* Quick Service Links Grid */}
            <div className="space-y-2">
              <span className="text-[11px] font-black text-[#88A5B7] block pr-1">بخش‌ها و خدمات پرکاربرد:</span>
              
              <div className="grid grid-cols-2 gap-2">
                {/* Smart Maintenance Reminders Banner Link */}
                <button
                  type="button"
                  onClick={() => handleNavClick("maintenance")}
                  className="col-span-2 p-3 rounded-2xl bg-gradient-to-r from-[#183142] to-[#234358] border border-[#F4B044]/35 text-xs font-bold flex items-center justify-between text-right cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <BellRing className="w-4 h-4 text-[#F4B044] shrink-0" />
                    <span>سامانه یادآور هوشمند زمان سرویس دوره‌ای (پیامک SMS)</span>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-[#F4B044] text-[#112532] text-[10px] font-black">
                    SMS
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleNavClick("education")}
                  className="col-span-2 p-3 rounded-2xl bg-gradient-to-r from-[#183142] to-[#1a384d] border border-[#38bdf8]/35 text-xs font-bold flex items-center justify-between text-right cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <GraduationCap className="w-4 h-4 text-[#38bdf8] shrink-0" />
                    <span>آکادمی و آموزش‌های فنی (عیب‌یابی پکیج و چیلر)</span>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-[#38bdf8]/20 text-[#38bdf8] text-[10px] font-black border border-[#38bdf8]/30">
                    آموزش
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleNavClick("services")}
                  className="p-3 rounded-2xl bg-[#183142]/80 hover:bg-[#234358] border border-[#88A5B7]/20 text-xs font-bold flex items-center gap-2.5 text-right cursor-pointer"
                >
                  <Wrench className="w-4 h-4 text-[#F4B044] shrink-0" />
                  <span>خدمات و سرویسکار</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleNavClick("calculator")}
                  className="p-3 rounded-2xl bg-[#183142]/80 hover:bg-[#234358] border border-[#88A5B7]/20 text-xs font-bold flex items-center gap-2.5 text-right cursor-pointer"
                >
                  <Calculator className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>محاسبه‌گر ظرفیت</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleNavClick("track")}
                  className="p-3 rounded-2xl bg-[#183142]/80 hover:bg-[#234358] border border-[#88A5B7]/20 text-xs font-bold flex items-center gap-2.5 text-right cursor-pointer"
                >
                  <Search className="w-4 h-4 text-blue-400 shrink-0" />
                  <span>پیگیری سفارش و اعزام</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleNavClick("faq")}
                  className="p-3 rounded-2xl bg-[#183142]/80 hover:bg-[#234358] border border-[#88A5B7]/20 text-xs font-bold flex items-center gap-2.5 text-right cursor-pointer"
                >
                  <HelpCircle className="w-4 h-4 text-purple-400 shrink-0" />
                  <span>سوالات و گارانتی</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleNavClick("supervisor")}
                  className="col-span-2 p-3 rounded-2xl bg-[#183142]/80 hover:bg-[#234358] border border-[#88A5B7]/20 text-xs font-bold flex items-center justify-between text-right cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <Building2 className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>دریافت نمایندگی رسمی فروش و نصب</span>
                  </div>
                  <ChevronLeft className="w-4 h-4 text-slate-400" />
                </button>
              </div>
            </div>

            {/* Quick Equipment Category Chips */}
            <div className="space-y-1.5 pt-1">
              <span className="text-[10px] font-bold text-[#88A5B7] block pr-1">دسته‌بندی تجهیزات کاتالوگ:</span>
              <div className="flex flex-wrap gap-1.5">
                {["زنت کوپل مستقیم", "مینی چیلر و چیلر", "پکیج و موتورخانه", "فن‌کویل بی‌صدا", "تصفیه آب تایوانی"].map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleNavClick("store")}
                    className="px-2.5 py-1 rounded-lg bg-[#183142] hover:bg-[#234358] text-[11px] text-slate-300 font-medium border border-[#88A5B7]/20 cursor-pointer"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            {/* Emergency Hotline & Theme Switcher */}
            <div className="pt-2 border-t border-[#88A5B7]/20 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
              <a
                href="tel:02128424135"
                className="flex-1 min-w-[200px] py-3 px-4 rounded-2xl bg-gradient-to-r from-[#E0680E] to-[#c6580a] text-white text-xs font-black flex items-center justify-center gap-2 shadow-lg cursor-pointer transition-transform active:scale-95"
              >
                <Phone className="w-4 h-4 text-[#F4B044] animate-pulse shrink-0" />
                <span>تماس فوری کارشناسی: ۰۲۱-۲۸۴۲۴۱۳۵</span>
              </a>

              <button
                type="button"
                onClick={() => setDarkMode(!darkMode)}
                className="p-3 rounded-2xl bg-[#183142] text-slate-200 border border-[#88A5B7]/25 hover:bg-[#234358] cursor-pointer shrink-0 transition-transform active:scale-95"
                title="تغییر حالت شب/روز"
              >
                {darkMode ? <Sun className="w-5 h-5 text-[#F4B044]" /> : <Moon className="w-5 h-5 text-[#88A5B7]" />}
              </button>
            </div>

          </motion.div>
        </motion.div>
      )}
      </AnimatePresence>

      {/* iOS Safari PWA Installation Guidance Modal */}
      <AnimatePresence>
        {showIosInstallModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-3 sm:p-4 text-right"
            onClick={() => setShowIosInstallModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 16 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-sm max-h-[90dvh] overflow-y-auto bg-[#0e1e29] border border-[#F4B044]/40 rounded-3xl p-5 sm:p-6 text-white space-y-4 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-[#88A5B7]/20 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-[#E0680E]/20 text-[#F4B044] flex items-center justify-center">
                    <Smartphone className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-white">نصب وب‌اپلیکیشن روی آیفون (iOS)</h4>
                    <span className="text-[10px] text-[#88A5B7]">مرورگر سافاری (Safari)</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowIosInstallModal(false)}
                  className="p-1.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs leading-relaxed text-slate-200">
                <div className="flex items-start gap-2.5 bg-[#183142] p-3 rounded-2xl border border-[#88A5B7]/15">
                  <span className="w-6 h-6 rounded-full bg-[#E0680E] text-white font-black text-xs flex items-center justify-center shrink-0">
                    ۱
                  </span>
                  <p>در نوار پایین مرورگر سافاری روی دکمه اشتراک‌گذاری <strong>(Share / آیکون فلش به بالا)</strong> بزنید.</p>
                </div>

                <div className="flex items-start gap-2.5 bg-[#183142] p-3 rounded-2xl border border-[#88A5B7]/15">
                  <span className="w-6 h-6 rounded-full bg-[#F4B044] text-[#112532] font-black text-xs flex items-center justify-center shrink-0">
                    ۲
                  </span>
                  <p>منو را کمی بالا بکشید و گزینه <strong>«Add to Home Screen»</strong> (افزودن به صفحه اصلی) را انتخاب کنید.</p>
                </div>

                <div className="flex items-start gap-2.5 bg-[#183142] p-3 rounded-2xl border border-[#88A5B7]/15">
                  <span className="w-6 h-6 rounded-full bg-emerald-500 text-white font-black text-xs flex items-center justify-center shrink-0">
                    ۳
                  </span>
                  <p>در گوشه بالا سمت راست دکمه <strong>«Add»</strong> را لمس کنید تا آیکون شمرون تاسیسات به صفحه گوشی اضافه شود.</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowIosInstallModal(false)}
                className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#E0680E] to-[#F4B044] text-[#112532] font-black text-xs flex items-center justify-center cursor-pointer shadow-md"
              >
                متوجه شدم
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
