import React, { useState, useEffect, useRef } from "react";
import {
  ShoppingCart,
  Phone,
  ShieldCheck,
  Menu,
  Sun,
  Moon,
  User as UserIcon,
  LogOut,
  LogIn,
  PlugZap,
  ChevronDown,
  Search,
} from "lucide-react";
import { Product, User } from "../types";
import TopSmartSearch from "./TopSmartSearch";

interface HeaderProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  cartCount: number;
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  user: User | null;
  onOpenAuth: () => void;
  onLogout: () => void;
  addToCart?: (product: Product) => void;
}

const PRIMARY_NAV = [
  { id: "home", label: "صفحه اصلی" },
  { id: "store", label: "فروشگاه تجهیزات" },
  { id: "maintenance", label: "تعمیر و نگهداری" },
  { id: "calculator", label: "محاسبه‌گر ظرفیت" },
  { id: "services", label: "خدمات فنی" },
];

const OVERFLOW_NAV = [
  { id: "education", label: "آموزش و آکادمی فنی" },
  { id: "track", label: "پیگیری سفارش و سرویسکار" },
  { id: "faq", label: "سوالات متداول و گارانتی" },
  { id: "supervisor", label: "دریافت نمایندگی رسمی" },
];

export default function Header({
  currentTab,
  setCurrentTab,
  cartCount,
  darkMode,
  setDarkMode,
  user,
  onOpenAuth,
  onLogout,
  addToCart,
}: HeaderProps) {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showAdminMenu, setShowAdminMenu] = useState(false);

  const moreMenuRef = useRef<HTMLDivElement>(null);
  const adminMenuRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Silent background heartbeat to keep backend traffic and session metrics active
  useEffect(() => {
    const sendHeartbeat = async () => {
      try {
        const clientId =
          localStorage.getItem("behafarin_client_id") ||
          "client-" + Math.random().toString(36).substring(2, 9);
        localStorage.setItem("behafarin_client_id", clientId);

        await fetch("/api/traffic/heartbeat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ clientId }),
        });
      } catch {
        // Silent failure in background
      }
    };

    sendHeartbeat();
    const interval = setInterval(sendHeartbeat, 20000);
    return () => clearInterval(interval);
  }, []);

  // Close dropdown menus on click outside or Escape
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target as Node)) {
        setShowMoreMenu(false);
      }
      if (adminMenuRef.current && !adminMenuRef.current.contains(e.target as Node)) {
        setShowAdminMenu(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowMoreMenu(false);
        setShowAdminMenu(false);
        setShowUserMenu(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, []);

  const isAdmin = user?.role === "admin" || user?.role === "seo_admin";
  const isOverflowActive = OVERFLOW_NAV.some((item) => item.id === currentTab);
  const isAdminTabActive =
    currentTab === "admin" ||
    currentTab === "seo_panel" ||
    currentTab === "connections_panel";

  const navigateTo = (tab: string) => {
    setCurrentTab(tab);
    setShowMoreMenu(false);
    setShowAdminMenu(false);
    setShowUserMenu(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-[#112532] border-b border-slate-700/70 text-white">
      <div className="w-full max-w-[1520px] mx-auto px-3 sm:px-5 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Zone 1: Brand Identity */}
          <button
            type="button"
            onClick={() => navigateTo("home")}
            className="flex items-center gap-2.5 shrink-0 cursor-pointer text-right focus:outline-none"
          >
            <div className="w-9 h-9 rounded-lg overflow-hidden border border-[#F4B044]/40 bg-[#0E1E29] shrink-0">
              <img
                src="/src/assets/images/behafarin_hvac_logo_1786451713445.jpg"
                alt="لوگوی شمرون تاسیسات"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <span className="text-base lg:text-lg font-extrabold tracking-tight text-white whitespace-nowrap">
              شمرون <span className="text-[#F4B044]">تاسیسات</span>
            </span>
          </button>

          {/* Zone 2: Desktop Single-Row Primary Navigation */}
          <nav
            aria-label="منوی اصلی"
            className="hidden lg:flex items-center gap-1 xl:gap-2 min-w-0"
          >
            {PRIMARY_NAV.map((item) => {
              const active = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  className={`relative px-2.5 xl:px-3 py-2 text-[13px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors rounded-lg ${
                    active
                      ? "text-[#F4B044] bg-[#183142]"
                      : "text-slate-200 hover:text-white hover:bg-[#183142]/60"
                  }`}
                >
                  <span>{item.label}</span>
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 right-2.5 left-2.5 h-0.5 bg-[#E0680E] rounded-full"
                    />
                  )}
                </button>
              );
            })}

            {/* Overflow "بیشتر" Dropdown */}
            <div ref={moreMenuRef} className="relative shrink-0">
              <button
                type="button"
                onClick={() => setShowMoreMenu((p) => !p)}
                aria-expanded={showMoreMenu}
                className={`px-2.5 xl:px-3 py-2 text-[13px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors rounded-lg flex items-center gap-1 ${
                  isOverflowActive || showMoreMenu
                    ? "text-[#F4B044] bg-[#183142]"
                    : "text-slate-200 hover:text-white hover:bg-[#183142]/60"
                }`}
              >
                <span>بیشتر</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    showMoreMenu ? "rotate-180" : ""
                  }`}
                />
              </button>

              {showMoreMenu && (
                <div className="absolute right-0 mt-2 w-56 bg-[#0E1E29] border border-slate-700 rounded-xl shadow-xl p-1.5 z-50 text-right animate-fade-in">
                  {OVERFLOW_NAV.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigateTo(item.id)}
                      className={`w-full text-right px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center justify-between ${
                        currentTab === item.id
                          ? "bg-[#E0680E] text-white"
                          : "text-slate-200 hover:bg-[#183142] hover:text-white"
                      }`}
                    >
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Admin / SEO / API Switcher Menu (valid sibling buttons, zero nested buttons) */}
            {isAdmin && (
              <div ref={adminMenuRef} className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setShowAdminMenu((p) => !p)}
                  aria-expanded={showAdminMenu}
                  className={`px-2.5 xl:px-3 py-2 text-[13px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors rounded-lg flex items-center gap-1.5 border ${
                    isAdminTabActive
                      ? "bg-[#E0680E] text-white border-[#E0680E]"
                      : "bg-[#183142] text-[#F4B044] border-slate-700 hover:border-[#F4B044]/50"
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>مدیریت</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${
                      showAdminMenu ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {showAdminMenu && (
                  <div className="absolute right-0 mt-2 w-60 bg-[#0E1E29] border border-slate-700 rounded-xl shadow-xl p-1.5 z-50 text-right animate-fade-in space-y-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        navigateTo("admin");
                        window.dispatchEvent(new CustomEvent("behafarin-open-admin-gateway"));
                      }}
                      className={`w-full text-right px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer ${
                        currentTab === "admin"
                          ? "bg-[#E0680E] text-white"
                          : "text-slate-200 hover:bg-[#183142] hover:text-white"
                      }`}
                    >
                      <ShieldCheck className="w-4 h-4 shrink-0" />
                      <span>پنل مدیریت سیستم و محصولات</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateTo("seo_panel")}
                      className={`w-full text-right px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer ${
                        currentTab === "seo_panel"
                          ? "bg-emerald-700 text-white"
                          : "text-slate-200 hover:bg-[#183142] hover:text-white"
                      }`}
                    >
                      <Search className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>پنل سئو (SEO)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateTo("connections_panel")}
                      className={`w-full text-right px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer ${
                        currentTab === "connections_panel"
                          ? "bg-sky-700 text-white"
                          : "text-slate-200 hover:bg-[#183142] hover:text-white"
                      }`}
                    >
                      <PlugZap className="w-4 h-4 text-sky-400 shrink-0" />
                      <span>پنل اتصالات و کنترل API</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </nav>

          {/* Zone 3: Desktop Utility Actions */}
          <div className="hidden md:flex items-center gap-2 shrink-0 min-w-0">
            <div className="w-48 xl:w-64 shrink-0">
              <TopSmartSearch setCurrentTab={setCurrentTab} addToCart={addToCart} />
            </div>

            <a
              href="tel:02128424135"
              title="خط ویژه مشاوره: ۰۲۱-۲۸۴۲۴۱۳۵"
              className="h-9 px-2.5 flex items-center gap-1.5 bg-[#183142] hover:bg-[#234358] text-slate-200 hover:text-white rounded-lg text-xs border border-slate-700 transition-colors cursor-pointer shrink-0"
            >
              <Phone className="w-3.5 h-3.5 text-[#F4B044] shrink-0" />
              <span className="hidden xl:inline font-mono text-xs font-bold whitespace-nowrap">
                ۰۲۱-۲۸۴۲۴۱۳۵
              </span>
            </a>

            <button
              type="button"
              onClick={() => navigateTo("cart")}
              className={`h-9 w-9 flex items-center justify-center relative rounded-lg transition-colors border cursor-pointer shrink-0 ${
                currentTab === "cart"
                  ? "bg-[#E0680E] text-white border-[#E0680E]"
                  : "bg-[#183142] text-slate-200 border-slate-700 hover:bg-[#234358] hover:text-white"
              }`}
              title="سبد خرید"
              aria-label="سبد خرید"
            >
              <ShoppingCart className="w-4 h-4" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-[#E0680E] text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center border border-[#112532] tabular-nums">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              className="h-9 w-9 flex items-center justify-center rounded-lg bg-[#183142] text-slate-200 hover:text-white border border-slate-700 hover:bg-[#234358] transition-colors cursor-pointer shrink-0"
              title={darkMode ? "فعال‌سازی حالت روز" : "فعال‌سازی حالت شب"}
              aria-label={darkMode ? "فعال‌سازی حالت روز" : "فعال‌سازی حالت شب"}
            >
              {darkMode ? (
                <Sun className="w-4 h-4 text-[#F4B044]" />
              ) : (
                <Moon className="w-4 h-4 text-slate-300" />
              )}
            </button>

            {user ? (
              <div ref={userMenuRef} className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setShowUserMenu((p) => !p)}
                  className="h-9 px-2.5 flex items-center gap-2 bg-[#183142] hover:bg-[#234358] text-slate-100 rounded-lg text-xs border border-slate-700 transition-colors cursor-pointer"
                >
                  <span className="w-6 h-6 rounded-md bg-[#E0680E] text-white font-bold flex items-center justify-center text-[11px] shrink-0">
                    {user.displayName.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="font-semibold max-w-[96px] truncate hidden xl:inline">
                    {user.displayName}
                  </span>
                </button>

                {showUserMenu && (
                  <div className="absolute left-0 mt-2 w-56 bg-[#0E1E29] border border-slate-700 rounded-xl shadow-xl p-2 z-50 text-right animate-fade-in space-y-1">
                    <div className="px-2 py-2 border-b border-slate-700/80 mb-1">
                      <p className="font-bold text-xs text-white truncate">
                        {user.displayName}
                      </p>
                      <p className="text-[11px] text-slate-400 font-mono truncate">
                        {user.email}
                      </p>
                    </div>
                    {isAdmin && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            navigateTo("admin");
                            window.dispatchEvent(new CustomEvent("behafarin-open-admin-gateway"));
                          }}
                          className="w-full text-right px-2.5 py-2 text-xs text-[#F4B044] hover:bg-[#183142] rounded-lg flex items-center gap-2 transition-colors cursor-pointer font-bold"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>پنل مدیریت سیستم</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => navigateTo("seo_panel")}
                          className="w-full text-right px-2.5 py-2 text-xs text-emerald-400 hover:bg-[#183142] rounded-lg flex items-center gap-2 transition-colors cursor-pointer font-bold"
                        >
                          <Search className="w-3.5 h-3.5" />
                          <span>پنل سئو (SEO)</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => navigateTo("connections_panel")}
                          className="w-full text-right px-2.5 py-2 text-xs text-sky-400 hover:bg-[#183142] rounded-lg flex items-center gap-2 transition-colors cursor-pointer font-bold"
                        >
                          <PlugZap className="w-3.5 h-3.5" />
                          <span>پنل اتصالات و کنترل API</span>
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => navigateTo("customer")}
                      className="w-full text-right px-2.5 py-2 text-xs text-slate-200 hover:bg-[#183142] hover:text-white rounded-lg flex items-center gap-2 transition-colors cursor-pointer font-semibold"
                    >
                      <UserIcon className="w-3.5 h-3.5 text-[#F4B044]" />
                      <span>پنل کاربری من</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onLogout();
                        setShowUserMenu(false);
                      }}
                      className="w-full text-right px-2.5 py-2 text-xs text-red-400 hover:bg-red-950/30 rounded-lg flex items-center gap-2 transition-colors cursor-pointer font-semibold"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>خروج از حساب</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="h-9 px-3 flex items-center gap-1.5 bg-[#E0680E] hover:bg-[#C6580A] text-white rounded-lg text-xs font-bold transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>ورود</span>
              </button>
            )}

            {/* Tablet Menu Trigger (md to lg) */}
            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(new CustomEvent("behafarin-toggle-mobile-drawer"))
              }
              className="lg:hidden h-9 w-9 rounded-lg bg-[#183142] text-slate-200 hover:text-white border border-slate-700 flex items-center justify-center cursor-pointer"
              aria-label="باز کردن منو"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>

          {/* Mobile Controls (< md) */}
          <div className="flex md:hidden items-center gap-1.5 shrink-0">
            <a
              href="tel:02128424135"
              className="w-9 h-9 rounded-lg bg-[#183142] text-[#F4B044] border border-slate-700 flex items-center justify-center cursor-pointer"
              title="تماس مستقیم: ۰۲۱-۲۸۴۲۴۱۳۵"
              aria-label="تماس مستقیم"
            >
              <Phone className="w-4 h-4" />
            </a>

            <button
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              className="w-9 h-9 rounded-lg bg-[#183142] text-slate-200 border border-slate-700 flex items-center justify-center cursor-pointer"
              title={darkMode ? "حالت روز" : "حالت شب"}
              aria-label={darkMode ? "حالت روز" : "حالت شب"}
            >
              {darkMode ? (
                <Sun className="w-4 h-4 text-[#F4B044]" />
              ) : (
                <Moon className="w-4 h-4 text-slate-300" />
              )}
            </button>

            {user ? (
              <button
                type="button"
                onClick={() => navigateTo(isAdmin ? "admin" : "customer")}
                className="w-9 h-9 rounded-lg bg-[#E0680E] text-white font-bold text-xs flex items-center justify-center cursor-pointer"
                title="پنل کاربری"
              >
                {user.displayName.slice(0, 1).toUpperCase()}
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="px-2.5 h-9 rounded-lg bg-[#E0680E] text-white font-bold text-[11px] flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <UserIcon className="w-3.5 h-3.5" />
                <span>ورود</span>
              </button>
            )}

            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(new CustomEvent("behafarin-toggle-mobile-drawer"))
              }
              className="w-9 h-9 rounded-lg bg-[#183142] text-slate-200 hover:text-white border border-slate-700 flex items-center justify-center cursor-pointer"
              title="منو و ناوبری"
              aria-label="باز کردن منو"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mobile Compact Search Strip */}
        <div className="md:hidden pb-2.5">
          <TopSmartSearch setCurrentTab={setCurrentTab} addToCart={addToCart} />
        </div>
      </div>
    </header>
  );
}
