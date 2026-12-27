import React, { useState, useEffect } from "react";
import { Search, ShoppingBag, Eye, CheckCircle, X, Shield, RefreshCw, ThumbsUp, Flame } from "lucide-react";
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
        const res = await fetch("/api/products");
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
    const loadDiscounts = async () => {
      try {
        const res = await fetch("/api/discounts/active");
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.timedDiscounts)) {
            setTimedDiscounts(data.timedDiscounts);
            return;
          }
        }
      } catch {
        // Fallback to localStorage
      }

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

  const categories = [
    { id: "all", label: "همه تجهیزات" },
    { id: "zent", label: "دستگاه‌های زنت و هوارسان" },
    { id: "cooling", label: "سرمایش و چیلر" },
    { id: "heating", label: "گرمایش و پکیج" },
    { id: "ventilation", label: "تهویه و فن‌کویل" },
    { id: "automation", label: "ترموستات و هوشمندسازی" },
    { id: "water", label: "تصفیه آب و ممبران (RO)" }
  ];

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
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8 animate-fade-in min-w-0 text-slate-900 dark:text-white">
      {/* Notification Banner */}
      <AnimatePresence>
        {showNotification && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 md:bottom-6 left-3 right-3 sm:right-auto sm:left-6 z-50 bg-[#112532] border border-[#E0680E]/50 text-white rounded-xl shadow-xl p-3.5 sm:p-4 flex items-center space-x-reverse space-x-3 max-w-[calc(100vw-1.5rem)] sm:max-w-sm"
          >
            <div className="w-8 h-8 rounded-lg bg-[#F4B044]/15 text-[#F4B044] flex items-center justify-center shrink-0">
              <CheckCircle className="w-4 h-4" />
            </div>
            <div className="text-right min-w-0 flex-1">
              <span className="text-xs text-[#F4B044] block font-bold">تجهیز با موفقیت اضافه شد</span>
              <span className="text-[11px] text-slate-300 block leading-tight truncate">
                {notifiedProductName} به پیش‌فاکتور افزوده شد.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setCurrentTab("cart")}
              className="text-[11px] text-[#F4B044] hover:text-[#E0680E] font-bold shrink-0 pr-2.5 border-r border-slate-700 cursor-pointer"
            >
              مشاهده پیش‌فاکتور
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Title Header */}
      <div className="text-right space-y-2 min-w-0 border-b border-slate-200 dark:border-slate-800 pb-5">
        <span className="text-[11px] font-bold text-[#C6580A] dark:text-[#F4B044] block">
          فروشگاه تجهیزات تاسیساتی شمرون
        </span>
        <h1 className="text-[clamp(1.25rem,1.05rem+1vw,1.875rem)] font-extrabold text-slate-900 dark:text-white leading-snug">
          تجهیزات سرمایشی، گرمایشی و تصفیه آب
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
          تامین مستقیم انواع زنت کوپل مستقیم، مینی‌چیلر، پکیج چگالشی، ترموستات هوشمند و دستگاه‌های تصفیه آب RO با گارانتی کتبی شمرون تاسیسات.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-[#0E1E29] p-4 sm:p-5 rounded-xl border border-slate-200/80 dark:border-slate-800/80 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center min-w-0">
        <div className="lg:col-span-5 relative min-w-0">
          <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-400 w-4 h-4" />
          <input
            type="text"
            placeholder="جستجو در زنت، چیلر، پکیج، تصفیه آب RO و ممبران..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-4 pr-10 py-2.5 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-slate-700/70 focus:border-[#E0680E] rounded-lg text-xs sm:text-sm font-medium focus:outline-none transition-colors text-right text-slate-900 dark:text-white placeholder:text-slate-400"
          />
        </div>

        <div className="lg:col-span-7 min-w-0 max-w-full flex overflow-x-auto scrollbar-none pb-1 lg:pb-0 lg:flex-wrap gap-1.5 justify-start lg:justify-end">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-colors cursor-pointer shrink-0 border ${
                selectedCategory === cat.id
                  ? "bg-[#E0680E] text-white border-[#E0680E]"
                  : "bg-slate-50 dark:bg-[#112532] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#183142] border-slate-200 dark:border-slate-700/60"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Products Grid */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white dark:bg-[#0E1E29] rounded-xl border border-slate-200/80 dark:border-slate-800/80 py-16 px-4 text-center space-y-4">
          <ShoppingBag className="w-10 h-10 text-slate-400 dark:text-slate-500 mx-auto" />
          <div className="space-y-1">
            <p className="text-sm font-bold text-slate-800 dark:text-white">
              کالایی منطبق با جستجوی شما پیدا نشد.
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              عبارت جستجو را تغییر دهید یا همه دسته‌بندی‌ها را نمایش دهید.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setSelectedCategory("all");
            }}
            className="px-4 py-2 rounded-lg bg-[#E0680E] hover:bg-[#C6580A] text-xs font-bold text-white transition-colors cursor-pointer"
          >
            مشاهده همه محصولات
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {filteredProducts.map((product) => {
            const activePromo = timedDiscounts.find(
              (d) => d.productId === product.id && d.isActive && d.endsAtTimestamp > Date.now()
            );

            const hasImageFile =
              product.image &&
              (product.image.startsWith("/") ||
                product.image.startsWith("data:") ||
                product.image.startsWith("http://") ||
                product.image.startsWith("https://") ||
                product.image.includes("assets") ||
                /\.(jpg|jpeg|png|webp|svg|gif)$/i.test(product.image));

            const specsPreview = Array.isArray(product.specs)
              ? product.specs.slice(0, 2)
              : product.specs && typeof product.specs === "object"
              ? Object.entries(product.specs)
                  .slice(0, 2)
                  .map(([k, v]) => ({ label: k, value: String(v) }))
              : [];

            return (
              <article
                key={product.id}
                className="bg-white dark:bg-[#0E1E29] rounded-xl border border-slate-200/80 dark:border-slate-800/80 hover:border-[#E0680E]/60 transition-colors flex flex-col justify-between overflow-hidden"
              >
                {/* Clean Image Frame */}
                <div className="relative bg-slate-50 dark:bg-[#112532] h-52 flex items-center justify-center p-5 border-b border-slate-200/70 dark:border-slate-800/80">
                  {activePromo && (
                    <div className="absolute top-3 left-3 bg-[#C6580A] text-white px-2.5 py-1 rounded-md text-[10px] font-extrabold flex items-center gap-1">
                      <Flame className="w-3 h-3" />
                      <span className="tabular-nums">{activePromo.discountPercent}٪ تخفیف</span>
                    </div>
                  )}

                  {hasImageFile ? (
                    <div className="w-full h-full flex items-center justify-center overflow-hidden rounded-lg bg-white dark:bg-[#0B1720]">
                      <img
                        src={product.image}
                        alt={product.persianName}
                        className="max-h-44 max-w-full object-contain p-2 transition-transform duration-300 hover:scale-105"
                        loading="lazy"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            "/src/assets/images/arun_zent_horizontal_1789981155787.jpg";
                        }}
                      />
                    </div>
                  ) : (
                    <div className="w-28 h-28 text-[#E0680E] flex flex-col items-center justify-center border border-dashed border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-[#0E1E29] p-3 text-center">
                      <RefreshCw className="w-7 h-7 text-[#E0680E] mb-2" />
                      <span className="text-[10px] font-mono text-slate-600 dark:text-slate-300 font-bold uppercase">
                        {product.image || product.category}
                      </span>
                    </div>
                  )}
                </div>

                {/* Product Body */}
                <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                  <div className="space-y-2 text-right">
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-1.5">
                      <span className="text-[#C6580A] dark:text-[#F4B044]">{product.categoryLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{product.brand}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono text-slate-700 dark:text-slate-300">{product.capacity}</span>
                    </div>

                    <h3
                      className="font-bold text-slate-900 dark:text-white text-sm leading-snug hover:text-[#E0680E] dark:hover:text-[#F4B044] transition-colors cursor-pointer"
                      onClick={() => setSelectedProduct(product)}
                    >
                      {product.persianName}
                    </h3>

                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
                      {product.description}
                    </p>
                  </div>

                  {/* Specs overview */}
                  <div className="grid grid-cols-2 gap-3 py-3 border-y border-slate-100 dark:border-slate-800/80 text-[11px]">
                    {specsPreview.map((s, i) => (
                      <div key={i} className="text-right min-w-0">
                        <span className="text-slate-400 dark:text-slate-500 block truncate">
                          {s.label}
                        </span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200 block truncate tabular-nums">
                          {s.value}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Price & Actions */}
                  <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="text-right">
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 block mb-0.5">
                        بهای دستگاه با گارانتی
                      </span>
                      {activePromo ? (
                        <div>
                          <span className="text-xs line-through text-slate-400 font-mono tabular-nums block">
                            {activePromo.originalPrice.toLocaleString("fa-IR")} تومان
                          </span>
                          <span className="text-base font-black text-emerald-600 dark:text-emerald-400 font-mono tabular-nums block">
                            {activePromo.discountedPrice.toLocaleString("fa-IR")} تومان
                          </span>
                        </div>
                      ) : product.price > 100000000 ? (
                        <span className="text-sm font-extrabold text-[#C6580A] dark:text-[#F4B044] block">
                          نیازمند استعلام پروژه
                        </span>
                      ) : (
                        <span className="text-base font-extrabold text-slate-900 dark:text-white font-mono tabular-nums block">
                          {product.priceFormatted}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <button
                        type="button"
                        onClick={() => setSelectedProduct(product)}
                        className="p-2.5 rounded-lg bg-slate-100 dark:bg-[#112532] hover:bg-slate-200 dark:hover:bg-[#183142] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700/60 transition-colors cursor-pointer shrink-0"
                        title="مشخصات فنی دستگاه"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAddToCart(product)}
                        className="flex-1 sm:flex-initial px-4 py-2.5 rounded-lg bg-[#E0680E] hover:bg-[#C6580A] text-white font-bold text-xs transition-colors cursor-pointer text-center whitespace-nowrap"
                      >
                        {product.price > 100000000 ? "استعلام قیمت" : "افزودن به پیش‌فاکتور"}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Technical Details Modal */}
      <AnimatePresence>
        {selectedProduct && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
            onClick={() => setSelectedProduct(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-[#0E1E29] rounded-xl max-w-2xl w-full max-h-[92dvh] border border-slate-200 dark:border-slate-700/80 overflow-hidden shadow-2xl text-slate-900 dark:text-white flex flex-col"
            >
              {/* Modal Header */}
              <div className="bg-[#112532] text-white p-4 sm:p-5 flex justify-between items-center gap-3 border-b border-slate-800 shrink-0">
                <div className="text-right space-y-1 min-w-0">
                  <div className="text-[11px] text-[#F4B044] font-bold flex items-center gap-1.5">
                    <span className="font-mono">{selectedProduct.brand}</span>
                    <span aria-hidden="true">·</span>
                    <span>{selectedProduct.categoryLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{selectedProduct.capacity}</span>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold leading-snug">
                    {selectedProduct.persianName}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProduct(null)}
                  className="p-2 rounded-lg bg-[#183142] text-slate-300 hover:text-white transition-colors cursor-pointer shrink-0"
                  aria-label="بستن جزئیات فنی"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Content */}
              <div className="p-4 sm:p-6 overflow-y-auto flex-1 min-h-0 space-y-6">
                {selectedProduct.image &&
                  (selectedProduct.image.startsWith("/") ||
                    selectedProduct.image.startsWith("data:") ||
                    selectedProduct.image.startsWith("http://") ||
                    selectedProduct.image.startsWith("https://") ||
                    selectedProduct.image.includes("assets") ||
                    /\.(jpg|jpeg|png|webp|svg|gif)$/i.test(selectedProduct.image)) && (
                    <div className="w-full bg-slate-50 dark:bg-[#112532] rounded-xl p-4 flex items-center justify-center border border-slate-200 dark:border-slate-800 max-h-56 overflow-hidden">
                      <img
                        src={selectedProduct.image}
                        alt={selectedProduct.persianName}
                        className="max-h-48 object-contain rounded-lg"
                      />
                    </div>
                  )}

                <div className="space-y-1.5 text-right">
                  <h4 className="text-xs font-extrabold text-slate-900 dark:text-white">
                    تشریح فنی دستگاه
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {selectedProduct.detailedDescription}
                  </p>
                </div>

                <div className="space-y-2.5 text-right">
                  <h4 className="text-xs font-extrabold text-slate-900 dark:text-white">
                    جدول مشخصات مهندسی
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 bg-slate-50 dark:bg-[#112532] p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                    {(() => {
                      const specsList: { label: string; value: string }[] = Array.isArray(
                        selectedProduct.specs
                      )
                        ? selectedProduct.specs
                        : typeof selectedProduct.specs === "object" && selectedProduct.specs !== null
                        ? Object.entries(selectedProduct.specs).map(([label, value]) => ({
                            label,
                            value: String(value),
                          }))
                        : [];
                      if (specsList.length === 0) {
                        return (
                          <span className="text-xs text-slate-500 dark:text-slate-400 col-span-2">
                            مشخصات مهندسی استاندارد کارخانه شمرون تاسیسات
                          </span>
                        );
                      }
                      return specsList.map((spec, index) => (
                        <div
                          key={index}
                          className="flex justify-between items-center gap-2 text-xs py-1.5 border-b border-slate-200/70 dark:border-slate-800 last:border-0"
                        >
                          <span className="text-slate-500 dark:text-slate-400">{spec.label}</span>
                          <span className="font-bold text-slate-900 dark:text-white text-left tabular-nums">
                            {spec.value}
                          </span>
                        </div>
                      ));
                    })()}
                  </div>
                </div>

                <div className="space-y-2.5 text-right">
                  <h4 className="text-xs font-extrabold text-slate-900 dark:text-white">
                    ویژگی‌ها و تجهیزات جانبی
                  </h4>
                  <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                    {(() => {
                      const featuresList: string[] = Array.isArray(selectedProduct.features)
                        ? selectedProduct.features
                        : typeof selectedProduct.features === "string"
                        ? [selectedProduct.features]
                        : [];
                      if (featuresList.length === 0) {
                        return (
                          <li className="text-xs text-slate-500 dark:text-slate-400">
                            دارای گارانتی رسمی ۲۴ ماهه و قطعات فابریک شرکتی
                          </li>
                        );
                      }
                      return featuresList.map((feature, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#E0680E] shrink-0 mt-1.5" />
                          <span>{feature}</span>
                        </li>
                      ));
                    })()}
                  </ul>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-slate-200 dark:border-slate-800 text-xs">
                  <div className="flex items-center gap-3 bg-slate-50 dark:bg-[#112532] p-3 rounded-lg border border-slate-200 dark:border-slate-800">
                    <Shield className="w-5 h-5 text-[#E0680E] shrink-0" />
                    <div className="text-right">
                      <span className="font-bold text-slate-900 dark:text-white block">
                        ضمانت اصالت کالا
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        ساخت فابریک کارخانه با فاکتور رسمی
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 bg-slate-50 dark:bg-[#112532] p-3 rounded-lg border border-slate-200 dark:border-slate-800">
                    <ThumbsUp className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <div className="text-right">
                      <span className="font-bold text-slate-900 dark:text-white block">
                        خدمات و گارانتی کتبی
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        ۲۴ ماه گارانتی معتبر شمرون تاسیسات
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Footer CTA */}
              <div className="bg-slate-50 dark:bg-[#112532] p-4 sm:p-5 flex flex-col sm:flex-row justify-between items-center gap-3 border-t border-slate-200 dark:border-slate-800 shrink-0">
                <div className="text-center sm:text-right w-full sm:w-auto">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
                    قیمت نهایی کالا
                  </span>
                  <span className="text-sm font-bold text-slate-900 dark:text-white block font-mono tabular-nums">
                    {selectedProduct.price > 100000000
                      ? "نیازمند استعلام مهندسی"
                      : selectedProduct.priceFormatted}
                  </span>
                </div>
                <div className="flex items-center gap-2.5 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(null)}
                    className="flex-1 sm:flex-initial px-4 py-2.5 rounded-lg bg-white dark:bg-[#0E1E29] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#183142] font-bold text-xs transition-colors cursor-pointer text-center"
                  >
                    بازگشت
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      handleAddToCart(selectedProduct);
                      setSelectedProduct(null);
                    }}
                    className="flex-1 sm:flex-initial px-5 py-2.5 rounded-lg bg-[#E0680E] hover:bg-[#C6580A] text-white font-bold text-xs transition-colors cursor-pointer text-center"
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
