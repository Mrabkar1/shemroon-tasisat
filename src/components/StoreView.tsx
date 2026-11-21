import React, { useState, useEffect } from "react";
import { Search, Filter, ShoppingBag, Eye, CheckCircle, HelpCircle, X, Shield, RefreshCw, ThumbsUp, Flame, Clock } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { HVAC_PRODUCTS } from "../data";
import { Product } from "../types";
import { TimedProductDiscount } from "./AdminDiscountsManager";

interface StoreViewProps {
  addToCart: (product: Product) => void;
  setCurrentTab: (tab: string) => void;
}

export default function StoreView({ addToCart, setCurrentTab }: StoreViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showNotification, setShowNotification] = useState(false);
  const [notifiedProductName, setNotifiedProductName] = useState("");
  const [timedDiscounts, setTimedDiscounts] = useState<TimedProductDiscount[]>([]);
  const [catalogProducts, setCatalogProducts] = useState<Product[]>(HVAC_PRODUCTS);

  useEffect(() => {
    const loadLiveCatalog = async () => {
      try {
        const res = await fetch("/api/admin/products");
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.products) && data.products.length > 0) {
            setCatalogProducts(data.products);
            return;
          }
        }
      } catch {
        // Fallback to localStorage or default catalog
      }

      try {
        const cached = localStorage.getItem("behafarin_custom_products_catalog");
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setCatalogProducts(parsed);
          }
        }
      } catch {
        // Ignore parse error
      }
    };

    loadLiveCatalog();
    window.addEventListener("behafarin-products-updated", loadLiveCatalog);
    return () =>
      window.removeEventListener("behafarin-products-updated", loadLiveCatalog);
  }, []);

  useEffect(() => {
    const loadDiscounts = () => {
      try {
        const saved = localStorage.getItem("behafarin_timed_discounts_v1");
        if (saved) {
          setTimedDiscounts(JSON.parse(saved));
        }
      } catch {
        // Ignore parse error
      }
    };
    loadDiscounts();
    window.addEventListener("behafarin_timed_discounts_updated", loadDiscounts);
    return () => window.removeEventListener("behafarin_timed_discounts_updated", loadDiscounts);
  }, []);

  // Sync with Top Smart Search selections
  useEffect(() => {
    const handleSmartSearchSelect = (e: Event) => {
      const customEvent = e as CustomEvent<{
        query?: string;
        productId?: string;
        openModal?: boolean;
      }>;
      const detail = customEvent.detail;
      if (!detail) return;

      setSelectedCategory("all");
      if (typeof detail.query === "string") {
        setSearchQuery(detail.query);
      }
      if (detail.productId && detail.openModal) {
        const found = catalogProducts.find((p) => p.id === detail.productId);
        if (found) {
          setSelectedProduct(found);
        }
      }
    };

    window.addEventListener("behafarin-smart-search-select", handleSmartSearchSelect);
    return () => window.removeEventListener("behafarin-smart-search-select", handleSmartSearchSelect);
  }, [catalogProducts]);

  // Categories list
  const categories = [
    { id: "all", label: "همه تجهیزات" },
    { id: "zent", label: "دستگاه‌های زنت و هوارسان" },
    { id: "cooling", label: "سرمایش و چیلر" },
    { id: "heating", label: "گرمایش و پکیج" },
    { id: "ventilation", label: "تهویه و فن‌کویل" },
    { id: "automation", label: "ترموستات و هوشمندسازی" },
    { id: "water", label: "تصفیه آب و ممبران (RO)" }
  ];

  // Filter products based on search and category selection
  const filteredProducts = catalogProducts.filter((product) => {
    const matchesSearch =
      product.persianName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = selectedCategory === "all" || product.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const handleAddToCart = (product: Product) => {
    addToCart(product);
    setNotifiedProductName(product.persianName);
    setShowNotification(true);
    setTimeout(() => {
      setShowNotification(false);
    }, 3500);
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8 sm:space-y-10 animate-fade-in min-w-0">
      
      {/* Toast notification */}
      <AnimatePresence>
        {showNotification && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-24 md:bottom-6 left-3 right-3 sm:right-auto sm:left-6 z-50 bg-[#112532] border border-[#F4B044]/30 text-white rounded-2xl shadow-xl p-3.5 sm:p-4 flex items-center space-x-reverse space-x-3 max-w-[calc(100vw-1.5rem)] sm:max-w-sm"
          >
            <div className="w-8 h-8 rounded-full bg-[#F4B044]/15 text-[#F4B044] flex items-center justify-center shrink-0">
              <CheckCircle className="w-5 h-5" />
            </div>
            <div className="text-right min-w-0 flex-1">
              <span className="text-xs text-[#F4B044] block font-semibold">تجهیز با موفقیت اضافه شد</span>
              <span className="text-[11px] text-[#88A5B7] block leading-tight truncate">{notifiedProductName} به پیش‌فاکتور افزوده شد.</span>
            </div>
            <button
              onClick={() => setCurrentTab("cart")}
              className="text-[11px] text-[#F4B044] hover:text-[#E0680E] font-bold shrink-0 pr-2 border-r border-[#88A5B7]/20 cursor-pointer"
            >
              مشاهده پیش‌فاکتور
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Title Header */}
      <div className="text-right space-y-2 min-w-0">
        <h1 className="text-[clamp(1.25rem,1.05rem+1vw,1.875rem)] font-bold text-slate-900 dark:text-white leading-snug">فروشگاه تجهیزات سرمایشی، گرمایشی و تصفیه آب خانگی</h1>
        <p className="text-xs text-slate-500 dark:text-[#88A5B7] leading-relaxed font-light">
          تامین مستقیم انواع مینی‌چیلر، پکیج چگالشی، ترموستات هوشمند و پمپ‌های بی‌صدا با گارانتی معتبر شمرون تاسیسات.
        </p>
      </div>

      {/* Advanced Filter and Search Bar */}
      <div className="bg-white dark:bg-[#0e1e29] p-4 sm:p-5 rounded-2xl border border-slate-100 dark:border-[#88A5B7]/20 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-center min-w-0">
        
        {/* Search Input (7 columns) */}
        <div className="lg:col-span-6 relative min-w-0">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-[#88A5B7] w-5 h-5" />
          <input
            type="text"
            placeholder="جستجو در دستگاه‌های زنت، چیلر، پکیج، دستگاه‌های تصفیه آب RO و ممبران فیلمتک..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-4 pr-11 py-3 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 focus:border-[#E0680E] rounded-xl text-xs sm:text-sm font-medium focus:outline-none transition-colors text-right text-slate-900 dark:text-white"
          />
        </div>

        {/* Category Chips (6 columns) */}
        <div className="lg:col-span-6 min-w-0 max-w-full flex overflow-x-auto scrollbar-none pb-1.5 sm:pb-0 sm:flex-wrap gap-2 justify-start sm:justify-end">
          {categories.map((cat) => (
            <motion.button
              key={cat.id}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                selectedCategory === cat.id
                  ? "bg-[#E0680E] text-white shadow-md shadow-[#E0680E]/20"
                  : "bg-slate-50 dark:bg-[#112532] text-slate-600 dark:text-[#88A5B7] hover:bg-slate-100 dark:hover:bg-[#183142] border border-slate-200/50 dark:border-[#88A5B7]/20"
              }`}
            >
              {cat.label}
            </motion.button>
          ))}
        </div>

      </div>

      {/* Products Grid */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-100 py-16 text-center space-y-4 shadow-sm">
          <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto" />
          <p className="text-sm font-semibold text-slate-600">کالایی منطبق با جستجوی شما پیدا نشد.</p>
          <button
            onClick={() => { setSearchQuery(""); setSelectedCategory("all"); }}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 transition-all cursor-pointer"
          >
            مشاهده همه محصولات
          </button>
        </div>
      ) : (
        <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
          <AnimatePresence mode="popLayout">
            {filteredProducts.map((product) => (
              <motion.div
                key={product.id}
                layout
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                whileHover={{ y: -6 }}
                className="bg-white dark:bg-[#0e1e29] rounded-2xl border border-slate-150 dark:border-[#88A5B7]/20 hover:border-[#E0680E]/40 hover:dark:border-[#E0680E]/60 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden"
              >
              
              {/* Image & Badges area */}
              <div className="relative bg-slate-50 dark:bg-[#112532] h-52 flex items-center justify-center p-6 border-b border-slate-100 dark:border-[#88A5B7]/20">
                {/* Brand Logo & Rating badges */}
                <span className="absolute top-4 right-4 bg-white/90 dark:bg-[#183142]/90 backdrop-blur-sm px-2.5 py-1 rounded-lg text-[10px] font-extrabold text-[#E0680E] shadow-sm border border-slate-200/50 dark:border-[#88A5B7]/20">
                  {product.brand}
                </span>

                {(() => {
                  const activePromo = timedDiscounts.find(
                    (d) => d.productId === product.id && d.isActive && d.endsAtTimestamp > Date.now()
                  );
                  if (!activePromo) return null;
                  return (
                    <span className="absolute top-4 left-4 bg-[#E0680E] text-white px-2.5 py-1 rounded-lg text-[10px] font-black shadow-md flex items-center gap-1 animate-pulse">
                      <Flame className="w-3 h-3" />
                      <span>{activePromo.discountPercent}% تخفیف زمان‌دار</span>
                    </span>
                  );
                })()}

                <span className="absolute bottom-4 right-4 bg-[#112532]/90 backdrop-blur-sm px-2 py-1 rounded-lg text-[10px] font-bold text-[#F4B044] font-mono border border-[#88A5B7]/20">
                  {product.capacity}
                </span>

                {/* Product Photo or Dynamic SVG representation */}
                {product.image && (product.image.startsWith("/") || product.image.startsWith("data:") || product.image.startsWith("http://") || product.image.startsWith("https://") || product.image.includes("assets") || /\.(jpg|jpeg|png|webp|svg|gif)$/i.test(product.image)) ? (
                  <div className="w-full h-full flex items-center justify-center overflow-hidden rounded-xl bg-white/50 dark:bg-[#0c1820]">
                    <img
                      src={product.image}
                      alt={product.persianName}
                      className="max-h-44 max-w-full object-contain p-2 hover:scale-105 transition-transform duration-300 rounded-lg"
                      loading="lazy"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = "/src/assets/images/arun_zent_horizontal_1789981155787.jpg";
                      }}
                    />
                  </div>
                ) : (
                  <>
                    {product.image === "chiller" && (
                      <div className="w-32 h-32 text-[#E0680E] opacity-80 flex flex-col items-center justify-center border-2 border-dashed border-[#E0680E]/30 rounded-xl bg-[#E0680E]/10">
                        <span className="text-[10px] font-mono text-[#E0680E] font-bold block bg-[#E0680E]/20 px-2 py-0.5 rounded mb-2">WATER CHILLER</span>
                        <RefreshCw className="w-10 h-10 animate-spin-slow text-[#E0680E]" />
                      </div>
                    )}
                    {product.image === "mini-chiller" && (
                      <div className="w-28 h-28 text-[#F4B044] opacity-80 flex flex-col items-center justify-center border-2 border-dashed border-[#F4B044]/30 rounded-xl bg-[#F4B044]/10">
                        <span className="text-[10px] font-mono text-[#F4B044] font-bold block bg-[#F4B044]/20 px-2 py-0.5 rounded mb-2">MINI CHILLER</span>
                        <RefreshCw className="w-8 h-8 animate-pulse text-[#F4B044]" />
                      </div>
                    )}
                    {product.image === "vrf" && (
                      <div className="w-28 h-28 text-[#88A5B7] opacity-80 flex flex-col items-center justify-center border-2 border-dashed border-[#88A5B7]/30 rounded-xl bg-[#88A5B7]/10">
                        <span className="text-[10px] font-mono text-[#88A5B7] font-bold block bg-[#88A5B7]/20 px-2 py-0.5 rounded mb-2">VRF SYSTEM</span>
                        <RefreshCw className="w-8 h-8 text-[#88A5B7]" />
                      </div>
                    )}
                    {product.image === "fancoil" && (
                      <div className="w-28 h-28 text-[#F4B044] opacity-80 flex flex-col items-center justify-center border-2 border-dashed border-[#F4B044]/30 rounded-xl bg-[#F4B044]/10">
                        <span className="text-[10px] font-mono text-[#F4B044] font-bold block bg-[#F4B044]/20 px-2 py-0.5 rounded mb-2">FAN COIL</span>
                        <RefreshCw className="w-7 h-7 animate-spin-slow text-[#F4B044]" />
                      </div>
                    )}
                    {product.image === "boiler" && (
                      <div className="w-28 h-28 text-[#E0680E] opacity-80 flex flex-col items-center justify-center border-2 border-dashed border-[#E0680E]/30 rounded-xl bg-[#E0680E]/10">
                        <span className="text-[10px] font-mono text-[#E0680E] font-bold block bg-[#E0680E]/20 px-2 py-0.5 rounded mb-2">CAST IRON BOILER</span>
                        <RefreshCw className="w-8 h-8 text-[#E0680E]" />
                      </div>
                    )}
                    {product.image === "package" && (
                      <div className="w-28 h-28 text-[#88A5B7] opacity-80 flex flex-col items-center justify-center border-2 border-dashed border-[#88A5B7]/30 rounded-xl bg-[#88A5B7]/10">
                        <span className="text-[10px] font-mono text-[#88A5B7] font-bold block bg-[#88A5B7]/20 px-2 py-0.5 rounded mb-2">CONDENSING PKG</span>
                        <RefreshCw className="w-7 h-7 text-[#88A5B7]" />
                      </div>
                    )}
                    {product.image === "ahu" && (
                      <div className="w-32 h-32 text-[#E0680E] opacity-80 flex flex-col items-center justify-center border-2 border-dashed border-[#E0680E]/30 rounded-xl bg-[#E0680E]/10">
                        <span className="text-[10px] font-mono text-[#E0680E] font-bold block bg-[#E0680E]/20 px-2 py-0.5 rounded mb-2">HYGIENIC AHU</span>
                        <RefreshCw className="w-9 h-9 text-[#E0680E]" />
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Product Info */}
              <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                <div className="space-y-2">
                  <span className="text-[10px] font-semibold text-slate-400 dark:text-[#88A5B7] block">{product.categoryLabel}</span>
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm leading-snug hover:text-[#E0680E] transition-colors cursor-pointer" onClick={() => setSelectedProduct(product)}>
                    {product.persianName}
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-[#88A5B7] leading-relaxed font-light line-clamp-2">
                    {product.description}
                  </p>
                </div>

                {/* Specs overview (first 2) */}
                <div className="grid grid-cols-2 gap-2 py-3 border-y border-slate-50 dark:border-[#88A5B7]/15 text-[10px] text-slate-500 dark:text-[#88A5B7]">
                  {(Array.isArray(product.specs)
                    ? product.specs.slice(0, 2)
                    : product.specs && typeof product.specs === "object"
                    ? Object.entries(product.specs).slice(0, 2).map(([k, v]) => ({ label: k, value: String(v) }))
                    : []
                  ).map((s, i) => (
                    <div key={i} className="text-right">
                      <span className="text-slate-400 dark:text-[#88A5B7]/70 block">{s.label}:</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{s.value}</span>
                    </div>
                  ))}
                </div>

                {/* Price and CTA */}
                <div className="pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="text-right">
                    <span className="text-[11px] text-slate-400 dark:text-[#88A5B7]/80 block mb-0.5">بهای محصول با گارانتی:</span>
                    {(() => {
                      const activePromo = timedDiscounts.find(
                        (d) => d.productId === product.id && d.isActive && d.endsAtTimestamp > Date.now()
                      );
                      if (activePromo) {
                        return (
                          <div>
                            <span className="text-xs line-through text-slate-400 font-mono block">
                              {activePromo.originalPrice.toLocaleString("fa-IR")} تومان
                            </span>
                            <span className="text-base sm:text-lg font-black text-emerald-600 dark:text-emerald-400 font-mono block">
                              {activePromo.discountedPrice.toLocaleString("fa-IR")} تومان
                            </span>
                          </div>
                        );
                      }
                      return product.price > 100000000 ? (
                        <span className="text-sm sm:text-base font-extrabold text-[#E0680E] block">نیازمند استعلام پروژه</span>
                      ) : (
                        <span className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white font-mono block">{product.priceFormatted}</span>
                      );
                    })()}
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <motion.button
                      whileHover={{ scale: 1.08 }}
                      whileTap={{ scale: 0.94 }}
                      type="button"
                      onClick={() => setSelectedProduct(product)}
                      className="p-2.5 rounded-xl bg-slate-100 dark:bg-[#183142] hover:bg-slate-200 dark:hover:bg-[#234358] text-slate-600 dark:text-[#88A5B7] transition-colors cursor-pointer shrink-0"
                      title="مشخصات فنی دستگاه"
                    >
                      <Eye className="w-4 h-4" />
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.96 }}
                      type="button"
                      onClick={() => handleAddToCart(product)}
                      className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl bg-[#E0680E] hover:bg-[#c6580a] text-white font-bold text-xs transition-colors shadow-sm cursor-pointer text-center"
                    >
                      {product.price > 100000000 ? "استعلام قیمت" : "افزودن به پیش‌فاکتور"}
                    </motion.button>
                  </div>
                </div>

              </div>

            </motion.div>
          ))}
          </AnimatePresence>
        </motion.div>
      )}

      {/* 6. Technical Details Modal with fluid spring animation */}
      <AnimatePresence>
        {selectedProduct && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
            onClick={() => setSelectedProduct(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 16 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-[#0e1e29] rounded-3xl max-w-2xl w-full max-h-[92dvh] border border-slate-100 dark:border-[#88A5B7]/25 overflow-hidden shadow-2xl text-slate-900 dark:text-white flex flex-col"
            >
              
              {/* Modal Header */}
              <div className="bg-[#112532] text-white p-4 sm:p-6 flex justify-between items-center gap-3 border-b border-[#88A5B7]/20 shrink-0">
                <div className="text-right space-y-1 min-w-0">
                  <span className="text-[10px] text-[#F4B044] font-bold tracking-wider uppercase font-mono block truncate">{selectedProduct.brand}</span>
                  <h3 className="text-sm sm:text-base font-bold leading-snug">{selectedProduct.persianName}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProduct(null)}
                  className="p-2 rounded-xl bg-[#183142] text-slate-300 hover:text-white transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

            {/* Modal Content */}
            <div className="p-4 sm:p-6 overflow-y-auto flex-1 min-h-0 space-y-5">
              
              {/* Image banner if available */}
              {selectedProduct.image && (selectedProduct.image.startsWith("/") || selectedProduct.image.startsWith("data:") || selectedProduct.image.startsWith("http://") || selectedProduct.image.startsWith("https://") || selectedProduct.image.includes("assets") || /\.(jpg|jpeg|png|webp|svg|gif)$/i.test(selectedProduct.image)) && (
                <div className="w-full bg-slate-50 dark:bg-[#112532] rounded-2xl p-4 flex items-center justify-center border border-slate-100 max-h-56 overflow-hidden">
                  <img
                    src={selectedProduct.image}
                    alt={selectedProduct.persianName}
                    className="max-h-48 object-contain rounded-xl shadow-sm"
                  />
                </div>
              )}

              {/* Product Bio block */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-800">تشریح فنی دستگاه:</h4>
                <p className="text-xs text-slate-600 leading-relaxed font-normal text-right">
                  {selectedProduct.detailedDescription}
                </p>
              </div>

              {/* Technical Specifications Grid */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-800 border-r-2 border-blue-600 pr-2">جدول مشخصات مهندسی:</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-slate-50 p-4 rounded-xl border border-slate-200/50">
                  {(() => {
                    const specsList: { label: string; value: string }[] = Array.isArray(selectedProduct.specs)
                      ? selectedProduct.specs
                      : typeof selectedProduct.specs === "object" && selectedProduct.specs !== null
                      ? Object.entries(selectedProduct.specs).map(([label, value]) => ({ label, value: String(value) }))
                      : [];
                    if (specsList.length === 0) {
                      return <span className="text-xs text-slate-400 col-span-2">مشخصات مهندسی استاندارد کارخانه شمرون تاسیسات</span>;
                    }
                    return specsList.map((spec, index) => (
                      <div key={index} className="flex justify-between items-center text-xs py-1.5 border-b border-slate-100 last:border-0">
                        <span className="text-slate-400">{spec.label}</span>
                        <span className="font-semibold text-slate-800 font-sans text-left">{spec.value}</span>
                      </div>
                    ));
                  })()}
                </div>
              </div>

              {/* Features bullets */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-800 border-r-2 border-cyan-500 pr-2">ویژگی‌ها و تجهیزات جانبی:</h4>
                <ul className="space-y-2 text-xs text-slate-500 font-light">
                  {(() => {
                    const featuresList: string[] = Array.isArray(selectedProduct.features)
                      ? selectedProduct.features
                      : typeof selectedProduct.features === "string"
                      ? [selectedProduct.features]
                      : [];
                    if (featuresList.length === 0) {
                      return <li className="text-xs text-slate-400">دارای گارانتی رسمی ۲۴ ماهه و قطعات فابریک شرکتی</li>;
                    }
                    return featuresList.map((feature, idx) => (
                      <li key={idx} className="flex items-start space-x-reverse space-x-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 shrink-0 mt-2"></span>
                        <span>{feature}</span>
                      </li>
                    ));
                  })()}
                </ul>
              </div>

              {/* Service & Guarantee callouts */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 pt-4 border-t border-slate-100 text-[10px] text-slate-500">
                <div className="flex items-center space-x-reverse space-x-2 bg-blue-50/50 p-3 rounded-xl border border-blue-100/30">
                  <Shield className="w-6 h-6 text-blue-600 shrink-0" />
                  <div>
                    <span className="font-bold text-slate-800 block">ضمانت اصالت</span>
                    <span>100٪ ساخت ارجینال با فاکتور معتبر</span>
                  </div>
                </div>
                <div className="flex items-center space-x-reverse space-x-2 bg-emerald-50/50 p-3 rounded-xl border border-emerald-100/30">
                  <ThumbsUp className="w-6 h-6 text-emerald-600 shrink-0" />
                  <div>
                    <span className="font-bold text-slate-800 block">خدمات و گارانتی کتبی</span>
                    <span>24 ماه گارانتی شمرون تاسیسات</span>
                  </div>
                </div>
              </div>

            </div>

            {/* Modal Footer CTA */}
            <div className="bg-slate-50 dark:bg-[#112532] p-4 sm:p-6 flex flex-col sm:flex-row justify-between items-center gap-3 border-t border-slate-100 dark:border-[#88A5B7]/20 shrink-0">
              <div className="text-center sm:text-right w-full sm:w-auto">
                <span className="text-[10px] text-slate-400 dark:text-[#88A5B7] block">قیمت نهایی کالا:</span>
                <span className="text-sm font-bold text-slate-900 dark:text-white block font-mono">
                  {selectedProduct.price > 100000000 ? "نیازمند استعلام مهندسی" : selectedProduct.priceFormatted}
                </span>
              </div>
              <div className="flex items-center gap-2.5 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setSelectedProduct(null)}
                  className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl bg-white dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#234358] font-bold text-xs transition-colors cursor-pointer text-center"
                >
                  بازگشت
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleAddToCart(selectedProduct);
                    setSelectedProduct(null);
                  }}
                  className="flex-1 sm:flex-initial px-5 py-2.5 rounded-xl bg-[#E0680E] hover:bg-[#c6580a] text-white font-bold text-xs transition-colors cursor-pointer shadow-sm text-center"
                >
                  {selectedProduct.price > 100000000 ? "درخواست پیش‌فاکتور" : "افزودن به پیش‌فاکتور"}
                </button>
              </div>
            </div>

          </motion.div>
        </motion.div>
      )}
      </AnimatePresence>

    </div>
  );
}
