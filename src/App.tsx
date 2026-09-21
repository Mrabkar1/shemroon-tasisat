import React, { useState, useEffect } from "react";
import Header from "./components/Header";
import Footer from "./components/Footer";
import HomeView from "./components/HomeView";
import StoreView from "./components/StoreView";
import ServiceView from "./components/ServiceView";
import CalculatorView from "./components/CalculatorView";
import CartView from "./components/CartView";
import SupportChat from "./components/SupportChat";
import TrackView from "./components/TrackView";
import SupervisorView from "./components/SupervisorView";
import AdminView from "./components/AdminView";
import ProtectedRoute from "./components/ProtectedRoute";
import AuthModal from "./components/AuthModal";
import Breadcrumbs from "./components/Breadcrumbs";
import ToastContainer, { ToastMessage } from "./components/ToastContainer";
import { CartItem, Product, User } from "./types";
import { ArrowUp } from "lucide-react";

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
    addToast("success", `خوش آمدید ${loggedInUser.displayName}`);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("behafarin_user");
    addToast("info", "از حساب کاربری خود خارج شدید");
  };

  // Scroll to top on tab change
  const handleSetCurrentTab = (tab: string) => {
    setCurrentTab(tab);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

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
    <div className="min-h-screen bg-transparent flex flex-col justify-between selection:bg-[#E0680E] selection:text-white">
      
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
      />

      {/* Breadcrumb Navigation Bar */}
      <Breadcrumbs
        currentTab={currentTab}
        setCurrentTab={handleSetCurrentTab}
        cartCount={totalCartCount}
      />

      {/* Main Viewport Content */}
      <main className="flex-grow">
        {currentTab === "home" && <HomeView setCurrentTab={handleSetCurrentTab} />}
        {currentTab === "store" && <StoreView addToCart={addToCart} setCurrentTab={handleSetCurrentTab} />}
        {currentTab === "services" && <ServiceView />}
        {currentTab === "calculator" && <CalculatorView />}
        {currentTab === "track" && <TrackView />}
        {currentTab === "supervisor" && (
          <ProtectedRoute user={user} onOpenAuth={() => setIsAuthModalOpen(true)}>
            <SupervisorView />
          </ProtectedRoute>
        )}
        {currentTab === "admin" && (
          <AdminView
            user={user}
            onOpenAuth={() => setIsAuthModalOpen(true)}
            onLoginAsAdmin={() => {
              const demoAdmin: User = {
                uid: "usr-01",
                email: "admin@shemron-tasisat.ir",
                displayName: "مهندس شمرونی (مدیریت کل)",
                role: "admin"
              };
              setUser(demoAdmin);
              localStorage.setItem("behafarin_user", JSON.stringify(demoAdmin));
              addToast("success", "ورود موفق به عنوان مدیر ارشد سیستم");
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
      </main>

      {/* Persistent Footer */}
      <Footer setCurrentTab={handleSetCurrentTab} />

      {/* Floating Technician Support Chat & FAB */}
      <SupportChat />

      {/* Toast Notification Container */}
      <ToastContainer toasts={toasts} onDismiss={removeToast} />

      {/* Back to Top Floating Button */}
      {showBackToTop && (
        <button
          type="button"
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 z-40 p-3 bg-[#112532] hover:bg-[#183142] text-[#F4B044] border border-[#88A5B7]/30 rounded-2xl shadow-xl transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer flex items-center justify-center group"
          title="بازگشت به بالای صفحه"
        >
          <ArrowUp className="w-5 h-5 group-hover:-translate-y-0.5 transition-transform" />
        </button>
      )}

      {/* Auth Modal for Login / Signup */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />

    </div>
  );
}
