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
  Download,
  Smartphone,
  ChevronLeft,
  GraduationCap,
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
  const [isInstalledSuccess, setIsInstalledSuccess] = useState(false);

  const isAdmin = user?.role === "admin" || user?.role === "seo_admin";

  // Listen for PWA installation prompt on Android / Chrome
  useEffect(() => {
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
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
      {/* Mobile Bottom Navigation Bar (Visible on < md viewports) */}
      <nav
        aria-label="ناوبری سریع موبایل"
        className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-[#0E1E29] border-t border-slate-700/80 text-white shadow-[0_-6px_24px_rgba(0,0,0,0.45)]"
        style={{ paddingBottom: "max(env(safe-area-inset-bottom, 0px), 6px)" }}
      >
        <div className="grid grid-cols-5 h-16 items-center px-1 max-w-lg mx-auto">
          {/* 1. Home */}
          <button
            type="button"
            onClick={() => handleNavClick("home")}
            className={`flex flex-col items-center justify-center h-full cursor-pointer transition-colors ${
              currentTab === "home" ? "text-[#F4B044] font-bold" : "text-slate-400 hover:text-white"
            }`}
          >
            <Home className="w-5 h-5" />
            <span className="text-[10px] mt-1">صفحه اصلی</span>
          </button>

          {/* 2. Store */}
          <button
            type="button"
            onClick={() => handleNavClick("store")}
            className={`flex flex-col items-center justify-center h-full cursor-pointer transition-colors ${
              currentTab === "store" ? "text-[#F4B044] font-bold" : "text-slate-400 hover:text-white"
            }`}
          >
            <ShoppingBag className="w-5 h-5" />
            <span className="text-[10px] mt-1">فروشگاه</span>
          </button>

          {/* 3. Maintenance (PM) */}
          <button
            type="button"
            onClick={() => handleNavClick("maintenance")}
            className="flex flex-col items-center justify-center h-full cursor-pointer relative"
          >
            <div
              className={`w-11 h-11 -mt-4 rounded-xl flex items-center justify-center border transition-colors ${
                currentTab === "maintenance"
                  ? "bg-[#E0680E] text-white border-[#F4B044] ring-4 ring-[#0E1E29]"
                  : "bg-[#183142] text-[#F4B044] border-slate-600 ring-4 ring-[#0E1E29]"
              }`}
            >
              <Wrench className="w-5 h-5" />
            </div>
            <span
              className={`text-[10px] font-bold mt-1 ${
                currentTab === "maintenance" ? "text-[#F4B044]" : "text-slate-300"
              }`}
            >
              تعمیرات PM
            </span>
          </button>

          {/* 4. Cart */}
          <button
            type="button"
            onClick={() => handleNavClick("cart")}
            className={`flex flex-col items-center justify-center h-full cursor-pointer relative transition-colors ${
              currentTab === "cart" ? "text-[#F4B044] font-bold" : "text-slate-400 hover:text-white"
            }`}
          >
            <div className="relative">
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-2 bg-[#E0680E] text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center border border-[#0E1E29] tabular-nums">
                  {cartCount}
                </span>
              )}
            </div>
            <span className="text-[10px] mt-1">سبد خرید</span>
          </button>

          {/* 5. Drawer */}
          <button
            type="button"
            onClick={() => setIsDrawerOpen(!isDrawerOpen)}
            className={`flex flex-col items-center justify-center h-full cursor-pointer transition-colors ${
              isDrawerOpen ? "text-[#F4B044] font-bold" : "text-slate-400 hover:text-white"
            }`}
          >
            {isDrawerOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            <span className="text-[10px] mt-1">منو</span>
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
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 md:hidden bg-black/70 flex flex-col justify-end"
            onClick={() => setIsDrawerOpen(false)}
          >
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 32, stiffness: 320 }}
              className="bg-[#0E1E29] text-white rounded-t-2xl border-t border-slate-700 p-4 sm:p-6 space-y-4 max-h-[88dvh] overflow-y-auto shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-10 h-1 bg-slate-600 rounded-full mx-auto -mt-1 mb-1" />

              {/* User Header */}
              <div className="flex items-center justify-between gap-2 border-b border-slate-700/80 pb-3">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-10 h-10 rounded-xl bg-[#E0680E] text-white font-bold flex items-center justify-center text-sm shrink-0">
                    {user ? user.displayName.slice(0, 1).toUpperCase() : <UserIcon className="w-5 h-5" />}
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs font-extrabold text-white block truncate">
                      {user ? user.displayName : "کاربر مهمان"}
                    </span>
                    <span className="text-[11px] text-slate-400 block font-mono truncate">
                      {user ? user.email : "ورود برای پیگیری سفارش‌ها و سرویس‌ها"}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsDrawerOpen(false)}
                  className="p-2 rounded-lg bg-[#183142] text-slate-300 hover:text-white cursor-pointer shrink-0"
                  aria-label="بستن منو"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* PWA Install Row */}
              {!isInstalledSuccess && (
                <div className="p-3 rounded-xl bg-[#183142] border border-slate-700 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <Smartphone className="w-5 h-5 text-[#F4B044] shrink-0" />
                    <div className="min-w-0">
                      <strong className="text-xs font-bold text-white block truncate">
                        نصب نسخه وب‌اپلیکیشن
                      </strong>
                      <span className="text-[11px] text-slate-300 block truncate">
                        دسترسی سریع از صفحه اصلی گوشی
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleInstallApp}
                    className="px-3 py-1.5 rounded-lg bg-[#F4B044] hover:bg-[#e09c30] text-[#112532] text-xs font-bold shrink-0 cursor-pointer flex items-center gap-1"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>نصب</span>
                  </button>
                </div>
              )}

              {/* Account Actions */}
              <div className="grid grid-cols-2 gap-2">
                {user ? (
                  <>
                    <button
                      type="button"
                      onClick={() => handleNavClick(isAdmin ? "admin" : "customer")}
                      className="p-2.5 rounded-xl bg-[#183142] hover:bg-[#234358] border border-slate-700 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer text-[#F4B044]"
                    >
                      {isAdmin ? <ShieldCheck className="w-4 h-4" /> : <UserIcon className="w-4 h-4" />}
                      <span>{isAdmin ? "پنل مدیریت" : "پنل کاربری من"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onLogout();
                        setIsDrawerOpen(false);
                      }}
                      className="p-2.5 rounded-xl bg-rose-950/50 hover:bg-rose-900/60 border border-rose-500/30 text-rose-300 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>خروج از حساب</span>
                    </button>

                    {isAdmin && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleNavClick("seo_panel")}
                          className="p-2.5 rounded-xl bg-[#112532] hover:bg-[#183142] border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center justify-center cursor-pointer"
                        >
                          پنل سئو (AI+MCP)
                        </button>
                        <button
                          type="button"
                          onClick={() => handleNavClick("connections_panel")}
                          className="p-2.5 rounded-xl bg-[#112532] hover:bg-[#183142] border border-sky-500/30 text-sky-300 text-xs font-bold flex items-center justify-center cursor-pointer"
                        >
                          پنل اتصالات API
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
                    className="col-span-2 py-3 rounded-xl bg-[#E0680E] hover:bg-[#C6580A] text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <UserIcon className="w-4 h-4" />
                    <span>ورود یا عضویت در سامانه</span>
                  </button>
                )}
              </div>

              {/* Navigation Links */}
              <div className="space-y-2">
                <span className="text-[11px] font-bold text-slate-400 block">
                  بخش‌ها و خدمات
                </span>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleNavClick("maintenance")}
                    className="col-span-2 p-3 rounded-xl bg-[#183142] border border-slate-700 text-xs font-bold flex items-center justify-between text-right cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5">
                      <BellRing className="w-4 h-4 text-[#F4B044] shrink-0" />
                      <span>یادآور هوشمند سرویس دوره‌ای (پیامک)</span>
                    </span>
                    <ChevronLeft className="w-4 h-4 text-slate-400" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleNavClick("education")}
                    className="col-span-2 p-3 rounded-xl bg-[#183142] border border-slate-700 text-xs font-bold flex items-center justify-between text-right cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5">
                      <GraduationCap className="w-4 h-4 text-sky-400 shrink-0" />
                      <span>آکادمی و آموزش‌های فنی</span>
                    </span>
                    <ChevronLeft className="w-4 h-4 text-slate-400" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleNavClick("services")}
                    className="p-3 rounded-xl bg-[#183142] hover:bg-[#234358] border border-slate-700 text-xs font-bold flex items-center gap-2 text-right cursor-pointer"
                  >
                    <Wrench className="w-4 h-4 text-[#F4B044] shrink-0" />
                    <span>خدمات و سرویسکار</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleNavClick("calculator")}
                    className="p-3 rounded-xl bg-[#183142] hover:bg-[#234358] border border-slate-700 text-xs font-bold flex items-center gap-2 text-right cursor-pointer"
                  >
                    <Calculator className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>محاسبه‌گر ظرفیت</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleNavClick("track")}
                    className="p-3 rounded-xl bg-[#183142] hover:bg-[#234358] border border-slate-700 text-xs font-bold flex items-center gap-2 text-right cursor-pointer"
                  >
                    <Search className="w-4 h-4 text-sky-400 shrink-0" />
                    <span>پیگیری سفارش</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleNavClick("faq")}
                    className="p-3 rounded-xl bg-[#183142] hover:bg-[#234358] border border-slate-700 text-xs font-bold flex items-center gap-2 text-right cursor-pointer"
                  >
                    <HelpCircle className="w-4 h-4 text-slate-300 shrink-0" />
                    <span>سوالات و گارانتی</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleNavClick("supervisor")}
                    className="col-span-2 p-3 rounded-xl bg-[#183142] hover:bg-[#234358] border border-slate-700 text-xs font-bold flex items-center justify-between text-right cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5">
                      <Building2 className="w-4 h-4 text-[#F4B044] shrink-0" />
                      <span>دریافت نمایندگی رسمی فروش و نصب</span>
                    </span>
                    <ChevronLeft className="w-4 h-4 text-slate-400" />
                  </button>
                </div>
              </div>

              {/* Hotline & Theme */}
              <div className="pt-2 border-t border-slate-700/80 flex items-center justify-between gap-2.5">
                <a
                  href="tel:02128424135"
                  className="flex-1 py-2.5 px-4 rounded-xl bg-[#E0680E] hover:bg-[#C6580A] text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Phone className="w-4 h-4 text-[#F4B044] shrink-0" />
                  <span>تماس فوری: ۰۲۱-۲۸۴۲۴۱۳۵</span>
                </a>

                <button
                  type="button"
                  onClick={() => setDarkMode(!darkMode)}
                  className="p-2.5 rounded-xl bg-[#183142] text-slate-200 border border-slate-700 hover:bg-[#234358] cursor-pointer shrink-0"
                  title="تغییر حالت شب و روز"
                  aria-label="تغییر حالت شب و روز"
                >
                  {darkMode ? (
                    <Sun className="w-5 h-5 text-[#F4B044]" />
                  ) : (
                    <Moon className="w-5 h-5 text-slate-300" />
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* iOS Safari PWA Installation Modal */}
      <AnimatePresence>
        {showIosInstallModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/75 flex items-end sm:items-center justify-center p-3 sm:p-4 text-right"
            onClick={() => setShowIosInstallModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-sm max-h-[90dvh] overflow-y-auto bg-[#0E1E29] border border-slate-700 rounded-2xl p-5 text-white space-y-4 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-slate-700 pb-3">
                <div className="flex items-center gap-2.5">
                  <Smartphone className="w-5 h-5 text-[#F4B044]" />
                  <div>
                    <h4 className="text-sm font-bold text-white">نصب وب‌اپلیکیشن روی آیفون</h4>
                    <span className="text-[11px] text-slate-400">مرورگر Safari</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowIosInstallModal(false)}
                  className="p-1.5 rounded-lg bg-[#183142] text-slate-300 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2.5 text-xs leading-relaxed text-slate-200">
                <div className="flex items-start gap-2.5 bg-[#183142] p-3 rounded-xl border border-slate-700">
                  <span className="font-mono font-bold text-[#F4B044]">۱.</span>
                  <p>در نوار پایین مرورگر سافاری روی دکمه اشتراک‌گذاری <strong>(Share)</strong> بزنید.</p>
                </div>
                <div className="flex items-start gap-2.5 bg-[#183142] p-3 rounded-xl border border-slate-700">
                  <span className="font-mono font-bold text-[#F4B044]">۲.</span>
                  <p>گزینه <strong>Add to Home Screen</strong> را انتخاب کنید.</p>
                </div>
                <div className="flex items-start gap-2.5 bg-[#183142] p-3 rounded-xl border border-slate-700">
                  <span className="font-mono font-bold text-emerald-400">۳.</span>
                  <p>دکمه <strong>Add</strong> را لمس کنید تا میانبر برنامه اضافه شود.</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowIosInstallModal(false)}
                className="w-full py-2.5 rounded-xl bg-[#E0680E] hover:bg-[#C6580A] text-white font-bold text-xs cursor-pointer"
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
