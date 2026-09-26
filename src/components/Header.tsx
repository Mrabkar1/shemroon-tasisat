import React, { useState, useEffect } from "react";
import { ShoppingCart, Phone, Cpu, ShieldCheck, HelpCircle, Briefcase, Menu, X, Hammer, Sun, Moon, User as UserIcon, LogOut, LogIn } from "lucide-react";
import { User } from "../types";

interface HeaderProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  cartCount: number;
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  user: User | null;
  onOpenAuth: () => void;
  onLogout: () => void;
}

export default function Header({
  currentTab,
  setCurrentTab,
  cartCount,
  darkMode,
  setDarkMode,
  user,
  onOpenAuth,
  onLogout,
}: HeaderProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  // Silent background heartbeat to keep backend traffic and session metrics active
  useEffect(() => {
    const sendHeartbeat = async () => {
      try {
        const clientId = localStorage.getItem("behafarin_client_id") || "client-" + Math.random().toString(36).substring(2, 9);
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

  const isAdmin = user?.role === "admin" || user?.role === "seo_admin";
  const isSeoAdmin = user?.role === "seo_admin";

  const navItems = [
    { id: "home", label: "صفحه اصلی" },
    { id: "store", label: "فروشگاه تجهیزات خانگی" },
    { id: "services", label: "خدمات تاسیسات منزل" },
    { id: "calculator", label: "محاسبه‌گر آنلاین ظرفیت" },
    { id: "track", label: "پیگیری سفارش و سرویسکار" },
    { id: "faq", label: "سوالات متداول و گارانتی" },
    { id: "supervisor", label: "پنل همکاران" },
    ...(isAdmin
      ? [{ id: "admin", label: isSeoAdmin ? "پنل مدیریت سئو (SEO)" : "پنل مدیریت" }]
      : user
      ? [{ id: "customer", label: "پنل کاربری من" }]
      : []
    )
  ];

  return (
    <header className="sticky top-0 z-50 bg-[#112532]/95 backdrop-blur-md border-b border-[#88A5B7]/20 text-white shadow-lg">
      <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between py-2.5 xl:py-0 xl:h-22 gap-y-2.5">
          
          {/* Logo Section */}
          <div className="flex items-center gap-3 sm:gap-4 cursor-pointer shrink-0" onClick={() => setCurrentTab("home")}>
            <div className="w-11 h-11 lg:w-12 lg:h-12 rounded-2xl overflow-hidden shadow-md shadow-[#E0680E]/25 border border-[#F4B044]/30 bg-[#112532] shrink-0">
              <img 
                src="/src/assets/images/behafarin_hvac_logo_1786451713445.jpg" 
                alt="لوگوی شمرون تاسیسات" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="space-y-0.5">
              <span className="text-lg sm:text-xl lg:text-2xl font-bold tracking-tight text-white block whitespace-nowrap">
                مجموعه <span className="text-[#F4B044] font-extrabold">شمرون تاسیسات</span>
              </span>
              <span className="hidden sm:block xl:hidden 2xl:block text-[10px] text-[#88A5B7] font-light tracking-wide">
                ارائه‌دهنده تجهیزات و خدمات مهندسی تهویه مطبوع، سرمایش و گرمایش
              </span>
            </div>
          </div>

          {/* Main Navigation Headers - Always Visible on All Viewports */}
          <nav
            aria-label="منوی اصلی"
            className="order-3 xl:order-none w-full xl:w-auto flex items-center justify-start sm:justify-center gap-1 sm:gap-1.5 lg:gap-2 overflow-x-auto pt-2.5 pb-1 xl:p-0 border-t border-[#88A5B7]/15 xl:border-t-0"
          >
            {navItems.map((item) =>
              item.id === "admin" ? (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCurrentTab("admin")}
                  className={`p-1 rounded-xl text-xs lg:text-[13px] font-semibold transition-all duration-200 flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer border ${
                    currentTab === "admin" || currentTab === "seo_panel"
                      ? "bg-[#183142] border-[#E0680E]/60 shadow-md"
                      : "bg-[#183142]/70 border-[#88A5B7]/25 hover:border-[#88A5B7]/45"
                  }`}
                >
                  <span
                    onClick={(e) => {
                      e.stopPropagation();
                      setCurrentTab("admin");
                      window.dispatchEvent(new CustomEvent("behafarin-open-admin-gateway"));
                    }}
                    title="پنل ادمین و درگاه مدیریت محصولات (افزودن، ویرایش و حذف کالا)"
                    className={`px-2.5 py-1 rounded-lg transition-all ${
                      currentTab === "admin"
                        ? "bg-[#E0680E] text-white font-bold shadow-sm"
                        : "text-slate-200 hover:text-white hover:bg-[#88A5B7]/15"
                    }`}
                  >
                    پنل ادمین
                  </span>
                  <span className="w-px h-4 bg-[#88A5B7]/30" aria-hidden="true" />
                  <span
                    onClick={(e) => {
                      e.stopPropagation();
                      setCurrentTab("seo_panel");
                    }}
                    title="پنل سئو، اتصال به هوش مصنوعی مولد (Generative AI) و درگاه ابزارهای MCP"
                    className={`px-2.5 py-1 rounded-lg transition-all flex items-center gap-1.5 ${
                      currentTab === "seo_panel"
                        ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold shadow-md shadow-emerald-600/30 ring-1 ring-emerald-400/50"
                        : "text-[#F4B044] hover:text-white bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30"
                    }`}
                  >
                    <span>پنل سئو (SEO)</span>
                    <span className="px-1.5 py-0.5 rounded-md bg-emerald-400/20 text-emerald-300 border border-emerald-400/40 text-[9px] font-mono font-extrabold">
                      AI+MCP
                    </span>
                  </span>
                </button>
              ) : (
                <button
                  key={item.id}
                  onClick={() => setCurrentTab(item.id)}
                  className={`px-2.5 sm:px-3.5 py-2 rounded-xl text-xs lg:text-[13px] font-semibold transition-all duration-200 flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                    currentTab === item.id
                      ? "bg-[#E0680E] text-white shadow-md shadow-[#E0680E]/25"
                      : "text-slate-200 hover:text-white bg-[#183142]/60 xl:bg-transparent hover:bg-[#88A5B7]/15"
                  }`}
                >
                  {item.id === "calculator" && (
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-[#F4B044] text-[#112532] animate-pulse">
                      هوشمند
                    </span>
                  )}
                  {item.id === "supervisor" && (
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-[#88A5B7] text-[#112532] animate-pulse">
                      ویژه
                    </span>
                  )}
                  <span>{item.label}</span>
                </button>
              )
            )}
          </nav>

          {/* Left side contact, cart, theme & auth */}
          <div className="hidden md:flex items-center gap-2.5 lg:gap-3 shrink-0">
            {/* Quick Consultation Call */}
            <a
              href="tel:02133003658"
              title="خط ویژه مشاوره: 021-33003658"
              className="h-10 lg:h-11 px-3 lg:px-3.5 flex items-center gap-2 bg-[#183142] hover:bg-[#234358] text-slate-200 hover:text-white rounded-xl text-xs border border-[#88A5B7]/25 transition-all duration-150 cursor-pointer"
            >
              <Phone className="w-4 h-4 text-[#F4B044] shrink-0" />
              <div className="text-right hidden lg:block xl:hidden 2xl:block">
                <span className="text-[9px] text-[#88A5B7] block leading-tight">خط ویژه مشاوره</span>
                <span className="font-mono text-xs font-bold text-slate-200 block tracking-wider">021-33003658</span>
              </div>
            </a>

            {/* Shopping Cart Button */}
            <button
              onClick={() => setCurrentTab("cart")}
              className={`h-10 w-10 lg:h-11 lg:w-11 flex items-center justify-center relative rounded-xl transition-all duration-200 border cursor-pointer ${
                currentTab === "cart"
                  ? "bg-[#F4B044] text-[#112532] border-[#F4B044] shadow-md shadow-[#F4B044]/25"
                  : "bg-[#183142] text-slate-200 border-[#88A5B7]/25 hover:bg-[#234358] hover:text-white"
              }`}
              title="مشاهده سبد خرید"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-[#E0680E] text-white text-[10px] font-extrabold w-5 h-5 rounded-full flex items-center justify-center border-2 border-[#112532]">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Dark Mode Toggle Button */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="h-10 w-10 lg:h-11 lg:w-11 flex items-center justify-center rounded-xl bg-[#183142] text-slate-200 hover:text-white border border-[#88A5B7]/25 hover:bg-[#234358] transition-all duration-200 cursor-pointer"
              title={darkMode ? "فعال‌سازی حالت روز" : "فعال‌سازی حالت شب"}
            >
              {darkMode ? <Sun className="w-5 h-5 text-[#F4B044]" /> : <Moon className="w-5 h-5 text-[#88A5B7]" />}
            </button>

            {/* User Auth Profile / Login Button */}
            {user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="h-10 lg:h-11 px-3 flex items-center gap-2 bg-[#183142] hover:bg-[#234358] text-slate-200 rounded-xl text-xs border border-[#88A5B7]/25 transition-all duration-150 cursor-pointer"
                >
                  <div className="w-7 h-7 rounded-full bg-[#E0680E] text-white font-bold flex items-center justify-center text-xs shrink-0">
                    {user.displayName.slice(0, 1).toUpperCase()}
                  </div>
                  <span className="font-bold text-slate-200 max-w-[100px] truncate">{user.displayName}</span>
                </button>

                {showUserMenu && (
                  <div className="absolute left-0 mt-2 w-56 bg-[#0e1e29] border border-[#88A5B7]/30 rounded-2xl shadow-xl p-3 z-50 text-right animate-fade-in space-y-2">
                    <div className="pb-2 border-b border-[#88A5B7]/20">
                      <p className="font-bold text-xs text-white truncate">{user.displayName}</p>
                      <p className="text-[10px] text-[#88A5B7] font-mono truncate">{user.email}</p>
                    </div>
                    {isAdmin ? (
                      <button
                        type="button"
                        onClick={() => {
                          setCurrentTab("admin");
                          setShowUserMenu(false);
                        }}
                        className="w-full text-right px-3 py-2 text-xs text-[#F4B044] hover:bg-[#183142] rounded-xl flex items-center gap-2 transition-colors cursor-pointer font-bold"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>پنل مدیریت سیستم</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setCurrentTab("customer");
                          setShowUserMenu(false);
                        }}
                        className="w-full text-right px-3 py-2 text-xs text-emerald-400 hover:bg-[#183142] rounded-xl flex items-center gap-2 transition-colors cursor-pointer font-bold"
                      >
                        <UserIcon className="w-3.5 h-3.5 text-emerald-400" />
                        <span>پنل کاربری من</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        onLogout();
                        setShowUserMenu(false);
                      }}
                      className="w-full text-right px-3 py-2 text-xs text-red-400 hover:bg-red-950/30 rounded-xl flex items-center gap-2 transition-colors cursor-pointer font-bold"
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
                className="h-10 lg:h-11 px-3.5 flex items-center gap-2 bg-[#E0680E] hover:bg-[#c6580a] text-white rounded-xl text-xs font-bold transition-all duration-150 shadow-md shadow-[#E0680E]/20 cursor-pointer shrink-0"
              >
                <LogIn className="w-4 h-4" />
                <span>ورود / ثبت‌نام</span>
              </button>
            )}
          </div>

          {/* Mobile Menu Toggle & Cart */}
          <div className="flex md:hidden items-center gap-2.5">
            {/* Dark Mode Toggle Button (Mobile) */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2.5 rounded-xl bg-[#183142] text-slate-200 border border-[#88A5B7]/25"
              title={darkMode ? "حالت روز" : "حالت شب"}
            >
              {darkMode ? <Sun className="w-5 h-5 text-[#F4B044]" /> : <Moon className="w-5 h-5 text-[#88A5B7]" />}
            </button>

            <button
              onClick={() => setCurrentTab("cart")}
              className="relative p-2.5 rounded-xl bg-[#183142] text-slate-200 border border-[#88A5B7]/25"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#E0680E] text-white text-[9px] font-bold w-4.5 h-4.5 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-xl bg-[#183142] text-slate-300 hover:text-white border border-[#88A5B7]/25"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Navigation Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-[#112532] border-b border-[#88A5B7]/20 px-4 pt-2 pb-6 space-y-2 animate-fade-in">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setCurrentTab(item.id);
                setIsMobileMenuOpen(false);
              }}
              className={`w-full text-right px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                currentTab === item.id
                  ? "bg-[#E0680E] text-white"
                  : "text-slate-300 hover:bg-[#183142] hover:text-white"
              }`}
            >
              {item.label}
              {item.id === "calculator" && (
                <span className="mr-2 px-1.5 py-0.5 rounded-full text-[8px] font-bold bg-[#F4B044] text-[#112532] inline-block animate-pulse">
                  سیستم محاسب هوشمند
                </span>
              )}
              {item.id === "supervisor" && (
                <span className="mr-2 px-1.5 py-0.5 rounded-full text-[8px] font-bold bg-[#88A5B7] text-[#112532] inline-block animate-pulse">
                  ویژه نمایندگان و همکاران
                </span>
              )}
            </button>
          ))}
          <div className="pt-4 border-t border-[#88A5B7]/20 space-y-3 px-2">
            {user ? (
              <div className="flex items-center justify-between bg-[#183142] p-3 rounded-xl border border-[#88A5B7]/20">
                <div className="flex items-center space-x-reverse space-x-2">
                  <div className="w-8 h-8 rounded-full bg-[#E0680E] text-white font-bold flex items-center justify-center text-xs">
                    {user.displayName.slice(0, 1).toUpperCase()}
                  </div>
                  <div>
                    <span className="font-bold text-xs text-white block">{user.displayName}</span>
                    <span className="text-[10px] text-[#88A5B7] font-mono block">{user.email}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onLogout();
                    setIsMobileMenuOpen(false);
                  }}
                  className="px-3 py-1.5 bg-red-950/40 text-red-400 rounded-lg text-xs font-bold border border-red-900/30 flex items-center gap-1 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>خروج</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onOpenAuth();
                  setIsMobileMenuOpen(false);
                }}
                className="w-full py-3 bg-[#E0680E] hover:bg-[#c6580a] text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-[#E0680E]/20"
              >
                <LogIn className="w-4 h-4" />
                <span>ورود / ثبت‌نام</span>
              </button>
            )}

            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center space-x-reverse space-x-3">
                <Phone className="w-4 h-4 text-[#F4B044]" />
                <div>
                  <span className="text-[10px] text-[#88A5B7] block">پشتیبانی 24 ساعته شمرون تاسیسات</span>
                  <span className="font-mono text-xs text-slate-200 block tracking-wider">021-33003658</span>
                </div>
              </div>
              <a
                href="tel:02133003658"
                className="px-4 py-2 rounded-lg bg-[#F4B044] text-[#112532] font-bold text-xs"
              >
                تماس فوری
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
