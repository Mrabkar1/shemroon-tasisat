import React, { useState, useEffect } from "react";
import Header from "./components/Header";
import Footer from "./components/Footer";
import HomeView from "./components/HomeView";
import EducationView from "./components/EducationView";
import StoreView from "./components/StoreView";
import ServiceView from "./components/ServiceView";
import MaintenanceView from "./components/MaintenanceView";
import CalculatorView from "./components/CalculatorView";
import CartView from "./components/CartView";
import SupportChat from "./components/SupportChat";
import PublicSiteAiAssistant from "./components/PublicSiteAiAssistant";
import TrackView from "./components/TrackView";
import FAQView from "./components/FAQView";
import SupervisorView from "./components/SupervisorView";
import AdminView from "./components/AdminView";
import CustomerDashboard from "./components/CustomerDashboard";
import MobileBottomNav from "./components/MobileBottomNav";
import ProtectedRoute from "./components/ProtectedRoute";
import AuthModal from "./components/AuthModal";
import Breadcrumbs from "./components/Breadcrumbs";
import ToastContainer, { ToastMessage } from "./components/ToastContainer";
import TouchInterceptorProvider from "./components/common/TouchInterceptorProvider";
import { CartItem, Product, User } from "./types";
import { ArrowUp } from "lucide-react";
import { authFetch, clearAuthToken, getAuthToken } from "./utils/authClient";

import { AnimatePresence, motion } from "motion/react";

export default function App() {
  const [currentTab, setCurrentTab] = useState<string>("home");
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [showBackToTop, setShowBackToTop] = useState(false);

  const [user, setUser] = useState<User | null>(() => {
    const savedUser = localStorage.getItem("behafarin_user");
    if (savedUser) {
      try {
        return JSON.parse(savedUser);
      } catch (e) {
        return null;
      }
    }
    return null;
  });
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem("behafarin_dark_mode");
    return saved === "true";
  });

  const [siteSettings, setSiteSettings] = useState<any>(null);

  useEffect(() => {
    const fetchSiteSettings = async () => {
      try {
        const res = await fetch("/api/site-settings");
        if (res.ok) {
          const data = await res.json();
          if (data.settings) setSiteSettings(data.settings);
        }
      } catch {
        // Ignore
      }
    };
    fetchSiteSettings();

    const handleSettingsUpdated = (e: any) => {
      if (e?.detail) {
        setSiteSettings(e.detail);
      } else {
        fetchSiteSettings();
      }
    };
    window.addEventListener("behafarin-site-settings-updated", handleSettingsUpdated);
    return () => window.removeEventListener("behafarin-site-settings-updated", handleSettingsUpdated);
  }, []);

  const addToast = (
    type: "success" | "info" | "error" | "cart",
    message: string,
    actionLabel?: string,
    onAction?: () => void
  ) => {
    const newToast: ToastMessage = {
      id: "toast_" + Date.now() + "_" + Math.random().toString(36).substr(2, 4),
      type,
      message,
      actionLabel,
      onAction,
    };
    setToasts((prev) => [...prev.slice(-3), newToast]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const handleLoginSuccess = (loggedInUser: User) => {
    setUser(loggedInUser);
    localStorage.setItem("behafarin_user", JSON.stringify(loggedInUser));

    if (loggedInUser.role === "seo_admin") {
      addToast("success", "خوش آمدید، مدیر محترم سئو — پنل اختصاصی سئو و Agentic AI فعال شد");
      handleSetCurrentTab("seo_panel");
    } else if (loggedInUser.role === "admin") {
      addToast("success", `خوش آمدید، مدیر محترم سیستم`);
      handleSetCurrentTab("admin");
    } else {
      addToast("info", `خوش آمدید ${loggedInUser.displayName}. شما به پنل کاربری هدایت شدید.`);
      handleSetCurrentTab("customer");
    }
  };

  const handleLogout = () => {
    if (getAuthToken()) {
      authFetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    }
    clearAuthToken();
    setUser(null);
    localStorage.removeItem("behafarin_user");
    addToast("info", "از حساب کاربری خود خارج شدید");
  };

  // Scroll to top on tab change
  const handleSetCurrentTab = (tab: string) => {
    setCurrentTab(tab);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Guard: If someone attempts to view admin, seo_panel, or connections_panel tab without admin or seo_admin role & active token, redirect away.
  useEffect(() => {
    const hasAdminAccess = user?.role === "admin" || user?.role === "seo_admin";
    if (currentTab === "admin" || currentTab === "seo_panel" || currentTab === "connections_panel") {
      if (!hasAdminAccess) {
        setCurrentTab(user ? "customer" : "home");
      } else if (!getAuthToken()) {
        setCurrentTab("home");
        setIsAuthModalOpen(true);
        addToast("info", "برای حفظ امنیت، لطفاً مجدداً وارد پنل مدیریت شوید.");
      }
    }
  }, [currentTab, user]);

  // Track scroll for back to top button
  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 400);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Load cart state from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem("behafarin_cart");
    if (savedCart) {
      try {
        setCartItems(JSON.parse(savedCart));
      } catch (e) {
        console.error("Failed to load saved cart:", e);
      }
    }
  }, []);

  // Sync dark mode class on document root
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("behafarin_dark_mode", String(darkMode));
  }, [darkMode]);

  // Save cart state to localStorage whenever it changes
  const saveCart = (newCart: CartItem[]) => {
    setCartItems(newCart);
    localStorage.setItem("behafarin_cart", JSON.stringify(newCart));
  };

  const addToCart = (product: Product) => {
    const existing = cartItems.find((item) => item.product.id === product.id);
    if (existing) {
      const updated = cartItems.map((item) =>
        item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
      );
      saveCart(updated);
    } else {
      const updated = [...cartItems, { product, quantity: 1 }];
      saveCart(updated);
    }

    addToast(
      "cart",
      `«${product.persianName}» به سبد خرید اضافه شد`,
      "مشاهده سبد",
      () => handleSetCurrentTab("cart")
    );
  };

  const updateCartQty = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    const updated = cartItems.map((item) =>
      item.product.id === productId ? { ...item, quantity } : item
    );
    saveCart(updated);
  };

  const removeFromCart = (productId: string) => {
    const updated = cartItems.filter((item) => item.product.id !== productId);
    saveCart(updated);
    addToast("info", "محصول از سبد خرید حذف شد");
  };

  const clearCart = () => {
    saveCart([]);
    addToast("info", "سبد خرید خالی شد");
  };

  const totalCartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <TouchInterceptorProvider>
      <div className="min-h-screen bg-[#F4F6F8] dark:bg-[#0B1720] text-slate-900 dark:text-slate-100 flex flex-col justify-between selection:bg-[#E0680E] selection:text-white">
      {/* Live Site-Wide Announcement Banner (Controlled from Admin Support Panel) */}
      {siteSettings?.announcementBanner?.enabled && (
        <div
          className={`w-full min-h-[38px] py-1.5 px-4 text-xs font-semibold text-white flex flex-wrap items-center justify-center gap-x-3 gap-y-1 dir-rtl transition-colors border-b border-black/10 ${
            siteSettings.announcementBanner.type === "urgent"
              ? "bg-red-700"
              : siteSettings.announcementBanner.type === "warning"
              ? "bg-amber-700"
              : siteSettings.announcementBanner.type === "info"
              ? "bg-[#183142] border-b border-slate-700"
              : "bg-[#C6580A]"
          }`}
        >
          {siteSettings.announcementBanner.badge && (
            <>
              <span className="text-[11px] font-extrabold text-[#F4B044] tracking-tight">
                {siteSettings.announcementBanner.badge}
              </span>
              <span className="text-white/40" aria-hidden="true">·</span>
            </>
          )}
          <span className="text-center leading-snug">{siteSettings.announcementBanner.text}</span>
          {siteSettings.announcementBanner.actionLabel && (
            <button
              type="button"
              onClick={() =>
                handleSetCurrentTab(siteSettings.announcementBanner.targetTab || "store")
              }
              className="px-2.5 py-0.5 rounded bg-white text-[#112532] hover:bg-slate-100 text-[11px] font-bold transition-colors cursor-pointer shrink-0"
            >
              {siteSettings.announcementBanner.actionLabel}
            </button>
          )}
        </div>
      )}

      {/* Dynamic Header */}
      <Header
        currentTab={currentTab}
        setCurrentTab={handleSetCurrentTab}
        cartCount={totalCartCount}
        darkMode={darkMode}
        setDarkMode={(val) => {
          setDarkMode(val);
          addToast("info", val ? "حالت شب فعال شد" : "حالت روز فعال شد");
        }}
        user={user}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onLogout={handleLogout}
        addToCart={addToCart}
      />

      {/* Breadcrumb Navigation Bar */}
      <Breadcrumbs
        currentTab={currentTab}
        setCurrentTab={handleSetCurrentTab}
        cartCount={totalCartCount}
      />

      {/* Main Viewport Content - pb-28 gives comfortable breathing room above the fixed mobile dock on phones */}
      <main className="flex-grow pb-28 md:pb-8 relative min-w-0 w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentTab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="w-full min-w-0"
          >
            {currentTab === "home" && <HomeView setCurrentTab={handleSetCurrentTab} />}
            {currentTab === "education" && <EducationView onNavigateTab={handleSetCurrentTab} />}
            {currentTab === "store" && <StoreView addToCart={addToCart} setCurrentTab={handleSetCurrentTab} />}
            {currentTab === "maintenance" && (
              <MaintenanceView onNavigateTab={handleSetCurrentTab} onAddToCart={addToCart} />
            )}
            {currentTab === "services" && <ServiceView />}
            {currentTab === "calculator" && <CalculatorView onNavigateTab={handleSetCurrentTab} />}
            {currentTab === "track" && <TrackView />}
            {currentTab === "faq" && <FAQView setCurrentTab={handleSetCurrentTab} />}
            {currentTab === "supervisor" && <SupervisorView />}
            {currentTab === "customer" && (
              <CustomerDashboard
                user={user}
                setCurrentTab={handleSetCurrentTab}
                onLogout={handleLogout}
                addToCart={addToCart}
              />
            )}
            {(currentTab === "admin" || currentTab === "seo_panel" || currentTab === "connections_panel") && (
              <AdminView
                user={user}
                panelMode={
                  currentTab === "seo_panel"
                    ? "seo"
                    : currentTab === "connections_panel"
                    ? "connections"
                    : "admin"
                }
                onNavigateSiteTab={handleSetCurrentTab}
                onOpenAuth={() => setIsAuthModalOpen(true)}
                onRedirectToCustomer={() => {
                  handleSetCurrentTab("customer");
                  addToast("info", "شما به پنل کاربری خود هدایت شدید.");
                }}
                onLoginAsAdmin={(adminUser) => {
                  if (adminUser) {
                    setUser(adminUser);
                    localStorage.setItem("behafarin_user", JSON.stringify(adminUser));
                    addToast("success", "ورود موفق به عنوان مدیر سیستم");
                  }
                }}
              />
            )}
            {currentTab === "cart" && (
              <CartView
                cartItems={cartItems}
                updateCartQty={updateCartQty}
                removeFromCart={removeFromCart}
                clearCart={clearCart}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Persistent Footer */}
      <Footer setCurrentTab={handleSetCurrentTab} />

      {/* Dedicated Mobile Bottom Navigation Dock (< md viewports) */}
      <MobileBottomNav
        currentTab={currentTab}
        setCurrentTab={handleSetCurrentTab}
        cartCount={totalCartCount}
        user={user}
        darkMode={darkMode}
        setDarkMode={(val) => {
          setDarkMode(val);
          addToast("info", val ? "حالت شب فعال شد" : "حالت روز فعال شد");
        }}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onLogout={handleLogout}
      />

      {/* Floating Public Customer AI Circle ("هوش مصنوعی") for Site Search & Inventory */}
      <PublicSiteAiAssistant
        onNavigateTab={handleSetCurrentTab}
        onAddToCart={addToCart}
      />

      {/* Floating Technician Support Chat & FAB */}
      {siteSettings?.modules?.supportChatEnabled !== false && <SupportChat />}

      {/* Toast Notification Container */}
      <ToastContainer toasts={toasts} onDismiss={removeToast} />

      {/* Back to Top Floating Button */}
      {showBackToTop && (
        <button
          type="button"
          onClick={scrollToTop}
          className="fixed bottom-24 md:bottom-6 right-3.5 sm:right-6 z-30 w-10 h-10 bg-[#112532] hover:bg-[#183142] text-[#F4B044] border border-slate-700 rounded-xl shadow-md transition-colors cursor-pointer flex items-center justify-center group"
          title="بازگشت به بالای صفحه"
          aria-label="بازگشت به بالای صفحه"
        >
          <ArrowUp className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform" />
        </button>
      )}

      {/* Auth Modal for Login / Signup */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />

      </div>
    </TouchInterceptorProvider>
  );
}
