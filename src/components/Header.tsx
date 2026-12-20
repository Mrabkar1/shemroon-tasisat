import React, { useState, useEffect } from "react";
import { ShoppingCart, Phone, Cpu, ShieldCheck, HelpCircle, Briefcase, Menu, X, Hammer, Sun, Moon, User as UserIcon, LogOut, LogIn, PlugZap } from "lucide-react";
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
    { id: "education", label: "آموزش" },
    { id: "store", label: "فروشگاه تجهیزات خانگی" },
    { id: "maintenance", label: "تعمیر و نگهداری" },
    { id: "services", label: "خدمات تاسیسات منزل" },
    { id: "calculator", label: "محاسبه‌گر آنلاین ظرفیت" },
    { id: "track", label: "پیگیری سفارش و سرویسکار" },
    { id: "faq", label: "سوالات متداول و گارانتی" },
    { id: "supervisor", label: "دریافت نمایندگی" },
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
        <div className="flex flex-wrap items-center justify-between py-2.5 gap-x-3 gap-y-2.5">
          
          {/* Logo Section */}
          <div className="order-1 flex items-center gap-2.5 sm:gap-3 cursor-pointer shrink-0 min-w-0" onClick={() => setCurrentTab("home")}>
            <div className="w-9 h-9 sm:w-10 sm:h-10 lg:w-11 lg:h-11 rounded-2xl overflow-hidden shadow-md shadow-[#E0680E]/25 border border-[#F4B044]/30 bg-[#112532] shrink-0">
              <img 
                src="/src/assets/images/behafarin_hvac_logo_1786451713445.jpg" 
                alt="لوگوی شمرون تاسیسات" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="space-y-0.5 min-w-0">
              <span className="text-sm sm:text-base lg:text-xl font-extrabold tracking-tight text-white block whitespace-nowrap">
                مجموعه <span className="text-[#F4B044] font-black">شمرون تاسیسات</span>
              </span>
              <span className="hidden xl:block text-[11px] text-[#88A5B7] font-medium">
                ارائه‌دهنده تجهیزات و خدمات مهندسی تهویه مطبوع، سرمایش و گرمایش
              </span>
            </div>
          </div>

          {/* Mobile Right Controls: Call, Theme, User & Drawer Toggle */}
          <div className="order-2 flex md:hidden items-center gap-1.5 shrink-0">
            <a
              href="tel:02128424135"
              className="w-9 h-9 rounded-xl bg-[#183142] text-[#F4B044] border border-[#88A5B7]/25 flex items-center justify-center cursor-pointer transition-transform active:scale-95"
              title="تماس مستقیم با خط ویژه شمرون تاسیسات: ۰۲۱-۲۸۴۲۴۱۳۵"
            >
              <Phone className="w-4 h-4" />
            </a>

            {/* Dark Mode Toggle Button (Mobile) */}
            <button
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              className="w-9 h-9 rounded-xl bg-[#183142] text-slate-200 border border-[#88A5B7]/25 flex items-center justify-center cursor-pointer transition-transform active:scale-95"
              title={darkMode ? "حالت روز" : "حالت شب"}
            >
              {darkMode ? <Sun className="w-4 h-4 text-[#F4B044]" /> : <Moon className="w-4 h-4 text-[#88A5B7]" />}
            </button>

            {user ? (
              <button
                type="button"
                onClick={() => setCurrentTab(isAdmin ? "admin" : "customer")}
                className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#E0680E] to-[#F4B044] text-white font-bold text-xs flex items-center justify-center shadow-sm cursor-pointer transition-transform active:scale-95"
                title="ورود به پنل کاربری"
              >
                {user.displayName.slice(0, 1).toUpperCase()}
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="px-2.5 h-9 rounded-xl bg-gradient-to-r from-[#E0680E] to-[#F4B044] text-white font-bold text-[11px] flex items-center gap-1 shadow-sm cursor-pointer transition-transform active:scale-95"
              >
                <UserIcon className="w-3.5 h-3.5" />
                <span>ورود</span>
              </button>
            )}

            {/* Hamburger Button: Smoothly triggers the mobile drawer */}
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("behafarin-toggle-mobile-drawer"))}
              className="w-9 h-9 rounded-xl bg-[#183142] text-slate-200 hover:text-white border border-[#88A5B7]/25 flex items-center justify-center cursor-pointer transition-transform active:scale-95"
              title="منو و ناوبری کامل"
              aria-label="باز کردن منو"
            >
              <Menu className="w-4.5 h-4.5" />
            </button>
          </div>

          {/* Smart Search Bar in Top Header */}
          <div className="order-3 md:order-2 w-full md:w-52 lg:w-64 xl:w-72 shrink-0 min-w-0">
            <TopSmartSearch setCurrentTab={setCurrentTab} addToCart={addToCart} />
          </div>

          {/* Main Navigation Headers - Hidden on mobile (< md) because MobileBottomNav provides bottom dock */}
          <nav
            aria-label="منوی اصلی"
            className="hidden md:flex order-4 w-full flex-wrap items-center justify-center gap-1.5 lg:gap-2 pt-2.5 pb-0.5 border-t border-[#88A5B7]/15"
          >
            {navItems.map((item) =>
              item.id === "admin" ? (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCurrentTab("admin")}
                  className={`p-1 rounded-xl text-xs lg:text-[13px] font-bold transition-all duration-200 flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer border ${
                    currentTab === "admin" || currentTab === "seo_panel" || currentTab === "connections_panel"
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
                    className={`px-2.5 py-1 rounded-lg transition-all whitespace-nowrap shrink-0 ${
                      currentTab === "admin"
                        ? "bg-[#E0680E] text-white font-bold shadow-sm"
                        : "text-slate-200 hover:text-white hover:bg-[#88A5B7]/15"
                    }`}
                  >
                    پنل ادمین
                  </span>
                  <span className="w-px h-4 bg-[#88A5B7]/30 shrink-0" aria-hidden="true" />
                  <span
                    onClick={(e) => {
                      e.stopPropagation();
                      setCurrentTab("seo_panel");
                    }}
                    title="پنل سئو، اتصال به هوش مصنوعی مولد (Generative AI) و درگاه ابزارهای MCP"
                    className={`px-2.5 py-1 rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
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
                  <span className="w-px h-4 bg-[#88A5B7]/30 shrink-0" aria-hidden="true" />
                  <span
                    onClick={(e) => {
                      e.stopPropagation();
                      setCurrentTab("connections_panel");
                    }}
                    title="پنل اتصالات و کنترل متمرکز API سایت، توکن‌ها، محدودیت ترافیک، کش و وب‌هوک‌ها"
                    className={`px-2.5 py-1 rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                      currentTab === "connections_panel"
                        ? "bg-sky-600 text-white font-bold shadow-md shadow-sky-600/30 ring-1 ring-sky-400/50"
                        : "text-sky-300 hover:text-white bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/30"
                    }`}
                  >
                    <span>پنل اتصالات</span>
                    <span className="px-1.5 py-0.5 rounded-md bg-sky-400/20 text-sky-200 border border-sky-400/40 text-[9px] font-mono font-extrabold">
                      API
                    </span>
                  </span>
                </button>
              ) : (
                <button
                  key={item.id}
                  onClick={() => setCurrentTab(item.id)}
                  className={`px-2.5 sm:px-3.5 py-1.5 rounded-xl text-xs lg:text-[13px] font-bold transition-all duration-200 flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer border ${
                    currentTab === item.id
                      ? "bg-[#E0680E] text-white border-[#E0680E] shadow-md shadow-[#E0680E]/25"
                      : "text-slate-200 hover:text-white bg-[#183142]/70 hover:bg-[#234358] border-[#88A5B7]/20 hover:border-[#88A5B7]/40"
                  }`}
                >
                  {item.id === "maintenance" && (
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-extrabold bg-[#F4B044] text-[#112532]">
                      PM تخصصی
                    </span>
                  )}
                  {item.id === "calculator" && (
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-extrabold bg-[#F4B044] text-[#112532]">
                      هوشمند
                    </span>
                  )}
                  <span>{item.label}</span>
                </button>
              )
            )}
          </nav>

          {/* Left side contact, cart, theme & auth */}
          <div className="order-2 md:order-3 hidden md:flex items-center justify-end gap-2 shrink-0">
            {/* Quick Consultation Call */}
            <a
              href="tel:02128424135"
              title="خط ویژه مشاوره و مهندسی: 021-28424135"
              className="h-10 px-3 lg:px-3.5 flex items-center gap-2 bg-[#183142] hover:bg-[#234358] text-slate-200 hover:text-white rounded-xl text-xs border border-[#88A5B7]/25 transition-all duration-200 cursor-pointer shrink-0 group shadow-sm hover:border-[#F4B044]/40"
            >
              <div className="relative flex items-center justify-center w-5 h-5">
                <span className="animate-ping absolute inline-flex h-3.5 w-3.5 rounded-full bg-[#F4B044] opacity-50"></span>
                <Phone className="w-4 h-4 text-[#F4B044] shrink-0 relative z-10 group-hover:scale-110 transition-transform" />
              </div>
              <div className="text-right hidden lg:block">
                <span className="text-[9px] text-[#88A5B7] block leading-tight">خط ویژه مشاوره</span>
                <span className="font-mono text-xs font-bold text-slate-200 block tracking-wider">021-28424135</span>
              </div>
            </a>

            {/* Shopping Cart Button */}
            <button
              onClick={() => setCurrentTab("cart")}
              className={`h-10 w-10 flex items-center justify-center relative rounded-xl transition-all duration-200 border cursor-pointer shrink-0 ${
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
              className="h-10 w-10 flex items-center justify-center rounded-xl bg-[#183142] text-slate-200 hover:text-white border border-[#88A5B7]/25 hover:bg-[#234358] transition-all duration-200 cursor-pointer shrink-0"
              title={darkMode ? "فعال‌سازی حالت روز" : "فعال‌سازی حالت شب"}
            >
              {darkMode ? <Sun className="w-5 h-5 text-[#F4B044]" /> : <Moon className="w-5 h-5 text-[#88A5B7]" />}
            </button>

            {/* User Auth Profile / Login Button */}
            {user ? (
              <div className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="h-10 px-3 flex items-center gap-2 bg-[#183142] hover:bg-[#234358] text-slate-200 rounded-xl text-xs border border-[#88A5B7]/25 transition-all duration-150 cursor-pointer"
                >
                  <div className="w-7 h-7 rounded-full bg-[#E0680E] text-white font-bold flex items-center justify-center text-xs shrink-0">
                    {user.displayName.slice(0, 1).toUpperCase()}
                  </div>
                  <span className="font-bold text-slate-200 max-w-[110px] truncate">{user.displayName}</span>
                </button>

                {showUserMenu && (
                  <div className="absolute left-0 mt-2 w-56 max-w-[calc(100vw-1.5rem)] bg-[#0e1e29] border border-[#88A5B7]/30 rounded-2xl shadow-xl p-3 z-50 text-right animate-fade-in space-y-2">
                    <div className="pb-2 border-b border-[#88A5B7]/20">
                      <p className="font-bold text-xs text-white truncate">{user.displayName}</p>
                      <p className="text-[10px] text-[#88A5B7] font-mono truncate">{user.email}</p>
                    </div>
                    {isAdmin && (
                      <>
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
                        <button
                          type="button"
                          onClick={() => {
                            setCurrentTab("connections_panel");
                            setShowUserMenu(false);
                          }}
                          className="w-full text-right px-3 py-2 text-xs text-sky-300 hover:bg-[#183142] rounded-xl flex items-center gap-2 transition-colors cursor-pointer font-bold"
                        >
                          <PlugZap className="w-3.5 h-3.5 text-sky-400" />
                          <span>پنل اتصالات و کنترل API</span>
                        </button>
                      </>
                    )}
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
                className="h-10 px-3.5 flex items-center gap-2 bg-[#E0680E] hover:bg-[#c6580a] text-white rounded-xl text-xs font-bold transition-all duration-150 shadow-md shadow-[#E0680E]/20 cursor-pointer shrink-0"
              >
                <LogIn className="w-4 h-4" />
                <span>ورود / ثبت‌نام</span>
              </button>
            )}
          </div>

        </div>
      </div>
    </header>
  );
}
