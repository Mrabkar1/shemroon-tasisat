import React, { useState, useEffect, useMemo } from "react";
import {
  Tag,
  Percent,
  Clock,
  Plus,
  Trash2,
  Copy,
  CheckCircle2,
  XCircle,
  Sparkles,
  Timer,
  Flame,
  Calendar,
  ToggleLeft,
  ToggleRight,
  Package,
} from "lucide-react";
import { Product } from "../types";
import { authFetch } from "../utils/authClient";

export interface DiscountCodeItem {
  id: string;
  code: string;
  title: string;
  type: "percent" | "fixed";
  value: number; // percent (1-90) or fixed amount in Tomans
  minOrderAmount: number;
  usageLimit: number;
  usedCount: number;
  expiresAtLabel: string;
  isActive: boolean;
}

export interface TimedProductDiscount {
  id: string;
  productId: string;
  productName: string;
  categoryLabel: string;
  originalPrice: number;
  discountPercent: number;
  discountedPrice: number;
  endsAtTimestamp: number; // epoch ms
  campaignTitle: string;
  isActive: boolean;
}

interface AdminDiscountsManagerProps {
  products: Product[];
}

const DEFAULT_DISCOUNT_CODES: DiscountCodeItem[] = [
  {
    id: "dc-1",
    code: "SHEMRON15",
    title: "تخفیف ویژه خرید تجهیزات خانگی",
    type: "percent",
    value: 15,
    minOrderAmount: 10000000,
    usageLimit: 100,
    usedCount: 34,
    expiresAtLabel: "۱۴۰۵/۰۷/۳۰",
    isActive: true,
  },
  {
    id: "dc-2",
    code: "ARUNZENT10",
    title: "تخفیف سفارش دستگاه‌های زنت شمرون تاسیسات",
    type: "percent",
    value: 10,
    minOrderAmount: 25000000,
    usageLimit: 50,
    usedCount: 19,
    expiresAtLabel: "۱۴۰۵/۰۸/۱۵",
    isActive: true,
  },
  {
    id: "dc-3",
    code: "WATER500",
    title: "تخفیف نقدی دستگاه تصفیه آب و ممبران RO",
    type: "fixed",
    value: 1500000,
    minOrderAmount: 8000000,
    usageLimit: 80,
    usedCount: 42,
    expiresAtLabel: "۱۴۰۵/۰۷/۱۵",
    isActive: true,
  },
  {
    id: "dc-4",
    code: "PARTNER20",
    title: "کد تخفیف همکاری ویژه پیمانکاران و نمایندگان",
    type: "percent",
    value: 20,
    minOrderAmount: 50000000,
    usageLimit: 30,
    usedCount: 12,
    expiresAtLabel: "۱۴۰۵/۱۲/۲۹",
    isActive: true,
  },
];

function formatRemainingTime(endsAtMs: number, nowMs: number): string {
  const diffSec = Math.max(0, Math.floor((endsAtMs - nowMs) / 1000));
  if (diffSec <= 0) return "منقضی شده";
  const hours = Math.floor(diffSec / 3600);
  const mins = Math.floor((diffSec % 3600) / 60);
  const secs = diffSec % 60;
  return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export default function AdminDiscountsManager({ products }: AdminDiscountsManagerProps) {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Discount Codes State
  const [discountCodes, setDiscountCodes] = useState<DiscountCodeItem[]>(() => {
    try {
      const saved = localStorage.getItem("behafarin_discount_codes_v1");
      if (saved) return JSON.parse(saved);
    } catch {
      // Ignore
    }
    return DEFAULT_DISCOUNT_CODES;
  });

  // Timed Product Discounts State
  const [timedDiscounts, setTimedDiscounts] = useState<TimedProductDiscount[]>(() => {
    try {
      const saved = localStorage.getItem("behafarin_timed_discounts_v1");
      if (saved) return JSON.parse(saved);
    } catch {
      // Ignore
    }
    const baseNow = Date.now();
    return [
      {
        id: "td-1",
        productId: "prod-zent-1",
        productName: "دستگاه زنت افقی ۴۰۰۰ تا ۱۶۰۰۰ شمرون تاسیسات (کوپل مستقیم)",
        categoryLabel: "دستگاه زنت (شمرون تاسیسات)",
        originalPrice: 68500000,
        discountPercent: 12,
        discountedPrice: Math.round(68500000 * 0.88),
        endsAtTimestamp: baseNow + 18 * 3600 * 1000 + 24 * 60 * 1000,
        campaignTitle: "فروش ویژه فصل سرمایش و گرمایش",
        isActive: true,
      },
      {
        id: "td-2",
        productId: "prod-water-3",
        productName: "دستگاه تصفیه آب ۶ مرحله‌ای اسمز معکوس (RO) مدل رویال پرستیژ",
        categoryLabel: "تصفیه آب و ممبران (RO)",
        originalPrice: 11800000,
        discountPercent: 15,
        discountedPrice: Math.round(11800000 * 0.85),
        endsAtTimestamp: baseNow + 9 * 3600 * 1000 + 45 * 60 * 1000,
        campaignTitle: "جشنواره تخفیف زمان‌دار تصفیه آب خانگی",
        isActive: true,
      },
      {
        id: "td-3",
        productId: "prod-water-4",
        productName: "دستگاه تصفیه آب هوشمند آکوا-ای (AQUA-e) با فیلتر نانوسیلور آنتی‌باکتریال",
        categoryLabel: "تصفیه آب و ممبران (RO)",
        originalPrice: 14900000,
        discountPercent: 10,
        discountedPrice: Math.round(14900000 * 0.9),
        endsAtTimestamp: baseNow + 32 * 3600 * 1000,
        campaignTitle: "پیشنهاد شگفت‌انگیز نانوسیلور SGS",
        isActive: true,
      },
    ];
  });

  // New Discount Code Form State
  const [newCode, setNewCode] = useState("");
  const [newCodeTitle, setNewCodeTitle] = useState("");
  const [newCodeType, setNewCodeType] = useState<"percent" | "fixed">("percent");
  const [newCodeValue, setNewCodeValue] = useState("10");
  const [newCodeMinOrder, setNewCodeMinOrder] = useState("5000000");
  const [newCodeLimit, setNewCodeLimit] = useState("50");
  const [newCodeExpiry, setNewCodeExpiry] = useState("۱۴۰۵/۰۹/۳۰");

  // New Timed Product Discount Form State
  const [selectedProductId, setSelectedProductId] = useState<string>(
    products[0]?.id || "arun-zent-horizontal-direct"
  );
  const [timedPercent, setTimedPercent] = useState<string>("15");
  const [timedDurationHours, setTimedDurationHours] = useState<string>("24");
  const [timedCampaignTitle, setTimedCampaignTitle] = useState<string>("فروش فوق‌العاده زمان‌دار");

  // Load authoritative discounts from backend API
  useEffect(() => {
    const loadServerDiscounts = async () => {
      try {
        const res = await authFetch("/api/admin/discounts");
        if (!res.ok) return;
        const data = await res.json();
        if (data.success && Array.isArray(data.coupons)) {
          setDiscountCodes(
            data.coupons.map((c: any) => ({
              id: c.id,
              code: c.code,
              title: c.description || c.code,
              type: c.type === "fixed" ? "fixed" : "percent",
              value: c.value,
              minOrderAmount: c.minPurchaseAmount || 0,
              usageLimit: c.maxUsage || 100,
              usedCount: c.usedCount || 0,
              expiresAtLabel: c.expiresAt || "۱۴۰۶/۱۲/۲۹",
              isActive: Boolean(c.active),
            }))
          );
        }
        if (data.success && Array.isArray(data.timedDiscounts)) {
          setTimedDiscounts(
            data.timedDiscounts.map((td: any) => {
              const prod = products.find((p) => p.id === td.productId) || products[0];
              const basePrice = prod ? (prod.price > 100000000 ? 85000000 : prod.price) : 50000000;
              return {
                id: td.id,
                productId: td.productId,
                productName: td.productId === "all" ? "همه تجهیزات فروشگاه" : prod?.persianName || td.productId,
                categoryLabel: prod?.categoryLabel || "تخفیف سراسری",
                originalPrice: basePrice,
                discountPercent: td.discountPercent,
                discountedPrice: Math.round(basePrice * (1 - td.discountPercent / 100)),
                endsAtTimestamp: td.endAt,
                campaignTitle: td.title,
                isActive: Boolean(td.active),
              };
            })
          );
        }
      } catch {
        // Keep local view if offline
      }
    };
    loadServerDiscounts();
  }, [products]);

  // Live 1-second ticker for countdown timers
  useEffect(() => {
    const timer = setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Persist mirror & notify same-tab storefront listeners
  useEffect(() => {
    try {
      localStorage.setItem("behafarin_discount_codes_v1", JSON.stringify(discountCodes));
    } catch {
      // Ignore
    }
  }, [discountCodes]);

  useEffect(() => {
    try {
      localStorage.setItem("behafarin_timed_discounts_v1", JSON.stringify(timedDiscounts));
      window.dispatchEvent(new Event("behafarin_timed_discounts_updated"));
    } catch {
      // Ignore
    }
  }, [timedDiscounts]);

  const handleAddDiscountCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode.trim() || !newCodeTitle.trim()) return;

    try {
      const res = await authFetch("/api/admin/discounts/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: newCode.trim().toUpperCase(),
          description: newCodeTitle.trim(),
          type: newCodeType === "fixed" ? "fixed" : "percentage",
          value: Math.max(1, Number(newCodeValue) || 10),
          minPurchaseAmount: Math.max(0, Number(newCodeMinOrder) || 0),
          maxUsage: Math.max(1, Number(newCodeLimit) || 50),
          expiresAt: newCodeExpiry.trim() || "1406-12-29",
        }),
      });
      const data = await res.json();
      if (res.ok && data.coupon) {
        const c = data.coupon;
        setDiscountCodes((prev) => [
          {
            id: c.id,
            code: c.code,
            title: c.description || c.code,
            type: c.type === "fixed" ? "fixed" : "percent",
            value: c.value,
            minOrderAmount: c.minPurchaseAmount || 0,
            usageLimit: c.maxUsage || 100,
            usedCount: c.usedCount || 0,
            expiresAtLabel: c.expiresAt || newCodeExpiry,
            isActive: Boolean(c.active),
          },
          ...prev,
        ]);
        setNewCode("");
        setNewCodeTitle("");
      }
    } catch {
      // Ignore
    }
  };

  const handleToggleCodeActive = async (id: string) => {
    const target = discountCodes.find((c) => c.id === id);
    if (!target) return;
    const nextActive = !target.isActive;
    setDiscountCodes((prev) => prev.map((c) => (c.id === id ? { ...c, isActive: nextActive } : c)));
    await authFetch(`/api/admin/discounts/coupons/${encodeURIComponent(id)}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: nextActive }),
    }).catch(() => {});
  };

  const handleDeleteCode = async (id: string) => {
    setDiscountCodes((prev) => prev.filter((c) => c.id !== id));
    await authFetch(`/api/admin/discounts/coupons/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }).catch(() => {});
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2500);
  };

  const handleAddTimedDiscount = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetProduct = products.find((p) => p.id === selectedProductId) || products[0];
    if (!targetProduct) return;

    const pct = Math.min(80, Math.max(1, Number(timedPercent) || 10));
    const hours = Math.max(1, Number(timedDurationHours) || 24);
    const basePrice = targetProduct.price > 100000000 ? 85000000 : targetProduct.price;

    try {
      const res = await authFetch("/api/admin/discounts/timed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: timedCampaignTitle.trim() || "تخفیف ویژه زمان‌دار",
          productId: targetProduct.id,
          discountPercent: pct,
          durationHours: hours,
          badgeText: "فروش ویژه",
        }),
      });
      const data = await res.json();
      const id = data?.timedDiscount?.id || "td-" + Date.now();
      const newTimed: TimedProductDiscount = {
        id,
        productId: targetProduct.id,
        productName: targetProduct.persianName,
        categoryLabel: targetProduct.categoryLabel || targetProduct.category,
        originalPrice: basePrice,
        discountPercent: pct,
        discountedPrice: Math.round(basePrice * (1 - pct / 100)),
        endsAtTimestamp: Date.now() + hours * 3600 * 1000,
        campaignTitle: timedCampaignTitle.trim() || "تخفیف ویژه زمان‌دار",
        isActive: true,
      };
      setTimedDiscounts((prev) => [newTimed, ...prev.filter((item) => item.productId !== targetProduct.id)]);
    } catch {
      // Ignore
    }
  };

  const handleExtendTimedDiscount = async (id: string, extraHours: number) => {
    const nextEnd = Math.max(
      Date.now(),
      timedDiscounts.find((item) => item.id === id)?.endsAtTimestamp || Date.now()
    ) + extraHours * 3600 * 1000;
    setTimedDiscounts((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              endsAtTimestamp: nextEnd,
              isActive: true,
            }
          : item
      )
    );
    await authFetch(`/api/admin/discounts/timed/${encodeURIComponent(id)}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ extraHours }),
    }).catch(() => {});
  };

  const handleDeleteTimedDiscount = async (id: string) => {
    setTimedDiscounts((prev) => prev.filter((item) => item.id !== id));
    await authFetch(`/api/admin/discounts/timed/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }).catch(() => {});
  };

  const selectedProductPreview = useMemo(
    () => products.find((p) => p.id === selectedProductId) || products[0],
    [products, selectedProductId]
  );

  const previewOriginalPrice = selectedProductPreview
    ? selectedProductPreview.price > 100000000
      ? 85000000
      : selectedProductPreview.price
    : 0;
  const previewDiscountedPrice = Math.round(
    previewOriginalPrice * (1 - Math.min(80, Math.max(1, Number(timedPercent) || 10)) / 100)
  );

  return (
    <div className="space-y-8 animate-fade-in min-w-0">
      {/* Top Summary Banner & Metrics */}
      <div className="bg-white dark:bg-[#112532] p-4 sm:p-7 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-sm space-y-6 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-[#E0680E] text-white flex items-center justify-center shadow-lg shadow-[#E0680E]/25 shrink-0">
              <Percent className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                مدیریت کدهای تخفیف و کمپین‌های تخفیف زمان‌دار محصولات
              </h2>
              <p className="text-xs text-slate-500 dark:text-[#88A5B7] font-light mt-0.5">
                تعریف کوپن‌های تخفیف درصدی و نقدی و اعمال تخفیف‌های شگفت‌انگیز زمان‌دار با شمارنده معکوس روی کالاهای فروشگاه
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="px-4 py-2 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-right">
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 block">کدهای تخفیف فعال</span>
              <span className="text-sm font-black font-mono text-emerald-600 dark:text-emerald-400">
                {discountCodes.filter((c) => c.isActive).length} کد فعال
              </span>
            </div>
            <div className="px-4 py-2 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-right">
              <span className="text-[10px] text-amber-600 dark:text-amber-400 block">تخفیف‌های زمان‌دار کالاها</span>
              <span className="text-sm font-black font-mono text-amber-600 dark:text-amber-400">
                {timedDiscounts.filter((t) => t.isActive && t.endsAtTimestamp > nowMs).length} کمپین زنده
              </span>
            </div>
          </div>
        </div>

        {/* PART 1: TIMED PRODUCT DISCOUNTS (تخفیف‌های زمان‌دار روی محصولات فروشگاه) */}
        <div className="pt-4 border-t border-slate-200/70 dark:border-[#88A5B7]/15 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Flame className="w-5 h-5 text-[#E0680E] shrink-0" />
              <span>۱. اعمال تخفیف زمان‌دار روی محصولات فروشگاه (Flash Sales)</span>
            </h3>
            <span className="text-[11px] text-slate-500 dark:text-[#88A5B7]">
              نمایش همزمان در کارت‌های محصولات و محاسبه خودکار قیمت پس از تخفیف
            </span>
          </div>

          {/* Timed Discount Form */}
          <form
            onSubmit={handleAddTimedDiscount}
            className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/25 grid grid-cols-1 md:grid-cols-12 gap-4 items-end min-w-0"
          >
            <div className="md:col-span-3 space-y-1.5 min-w-0">
              <label className="text-[11px] font-bold text-slate-700 dark:text-slate-200 block">
                انتخاب محصول از فروشگاه
              </label>
              <select
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:border-[#E0680E]"
              >
                {products.map((prod) => (
                  <option key={prod.id} value={prod.id}>
                    {prod.persianName} ({prod.priceFormatted})
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3 space-y-1.5 min-w-0">
              <label className="text-[11px] font-bold text-slate-700 dark:text-slate-200 block">
                عنوان جشنواره / کمپین تخفیف
              </label>
              <input
                type="text"
                value={timedCampaignTitle}
                onChange={(e) => setTimedCampaignTitle(e.target.value)}
                placeholder="مثلاً: پیشنهاد شگفت‌انگیز آخر هفته"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#E0680E]"
              />
            </div>

            <div className="md:col-span-2 space-y-1.5 min-w-0">
              <label className="text-[11px] font-bold text-slate-700 dark:text-slate-200 block">
                درصد تخفیف (%)
              </label>
              <input
                type="number"
                min={1}
                max={80}
                value={timedPercent}
                onChange={(e) => setTimedPercent(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 text-xs font-mono font-bold text-slate-900 dark:text-white focus:outline-none focus:border-[#E0680E]"
              />
            </div>

            <div className="md:col-span-2 space-y-1.5 min-w-0">
              <label className="text-[11px] font-bold text-slate-700 dark:text-slate-200 block">
                مدت (ساعت)
              </label>
              <input
                type="number"
                min={1}
                max={720}
                value={timedDurationHours}
                onChange={(e) => setTimedDurationHours(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 text-xs font-mono font-bold text-slate-900 dark:text-white focus:outline-none focus:border-[#E0680E]"
              />
            </div>

            <div className="md:col-span-2 min-w-0">
              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-xl bg-[#E0680E] hover:bg-[#c6580a] text-white text-xs font-extrabold shadow-md shadow-[#E0680E]/20 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <Timer className="w-4 h-4 shrink-0" />
                <span>اعمال تخفیف زمان‌دار</span>
              </button>
            </div>

            {/* Live Price Calculation Preview */}
            {selectedProductPreview && (
              <div className="md:col-span-12 pt-2 border-t border-slate-200/60 dark:border-[#88A5B7]/15 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-slate-500 dark:text-[#88A5B7]">
                  پیش‌نمایش قیمت پس از اعمال{" "}
                  <strong className="text-[#E0680E]">{timedPercent || 0}% تخفیف</strong> برای «
                  {selectedProductPreview.persianName}»:
                </span>
                <div className="flex items-center gap-3 font-mono">
                  <span className="line-through text-slate-400">
                    {previewOriginalPrice.toLocaleString("fa-IR")} تومان
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-black">
                    {previewDiscountedPrice.toLocaleString("fa-IR")} تومان
                  </span>
                </div>
              </div>
            )}
          </form>

          {/* Active Timed Product Discounts Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {timedDiscounts.map((item) => {
              const isExpired = item.endsAtTimestamp <= nowMs;
              const countdownText = formatRemainingTime(item.endsAtTimestamp, nowMs);

              return (
                <div
                  key={item.id}
                  className={`p-5 rounded-2xl border transition-all flex flex-col justify-between gap-4 min-w-0 ${
                    isExpired
                      ? "bg-slate-100/60 dark:bg-[#183142]/40 border-slate-300 dark:border-slate-700 opacity-75"
                      : "bg-gradient-to-br from-slate-50 to-orange-50/30 dark:from-[#183142] dark:to-[#1f3749] border-[#E0680E]/35 shadow-sm"
                  }`}
                >
                  <div className="space-y-3 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-[#E0680E] text-white flex items-center gap-1">
                        <Percent className="w-3 h-3" />
                        <span>{item.discountPercent}% تخفیف ویژه</span>
                      </span>

                      <span
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold flex items-center gap-1.5 ${
                          isExpired
                            ? "bg-red-500/15 text-red-500"
                            : "bg-[#112532] text-[#F4B044] border border-[#F4B044]/30"
                        }`}
                      >
                        <Clock className="w-3.5 h-3.5 animate-pulse" />
                        <span>{countdownText}</span>
                      </span>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-[#E0680E] block">
                        {item.campaignTitle} • {item.categoryLabel}
                      </span>
                      <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white leading-snug line-clamp-2">
                        {item.productName}
                      </h4>
                    </div>

                    <div className="p-3 rounded-xl bg-white/80 dark:bg-[#112532]/80 border border-slate-200/60 dark:border-[#88A5B7]/20 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-[10px] text-slate-400 block">قیمت اصلی:</span>
                        <span className="text-xs font-mono line-through text-slate-400">
                          {item.originalPrice.toLocaleString("fa-IR")} ت
                        </span>
                      </div>
                      <div className="text-left">
                        <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold block">
                          قیمت با تخفیف زمان‌دار:
                        </span>
                        <span className="text-sm font-mono font-black text-emerald-600 dark:text-emerald-400">
                          {item.discountedPrice.toLocaleString("fa-IR")} تومان
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-200/60 dark:border-[#88A5B7]/15 flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => handleExtendTimedDiscount(item.id, 24)}
                      className="px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500 text-amber-700 dark:text-[#F4B044] hover:text-[#112532] text-[11px] font-bold transition-colors cursor-pointer flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>تمدید ۲۴ ساعت</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteTimedDiscount(item.id)}
                      className="px-3 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white text-[11px] font-bold transition-colors cursor-pointer flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>حذف تخفیف</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* PART 2: DISCOUNT CODES MANAGEMENT (مدیریت کدهای تخفیف) */}
      <div className="bg-white dark:bg-[#112532] p-4 sm:p-7 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-sm space-y-6 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Tag className="w-5 h-5 text-[#F4B044] shrink-0" />
            <span>۲. تعریف و مدیریت کدهای تخفیف (کوپن‌های خرید)</span>
          </h3>
          <span className="text-[11px] text-slate-500 dark:text-[#88A5B7]">
            قابل استفاده در مرحله صدور پیش‌فاکتور و تسویه سبد خرید مشتریان
          </span>
        </div>

        {/* Create New Discount Code Form */}
        <form
          onSubmit={handleAddDiscountCode}
          className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/25 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end min-w-0"
        >
          <div className="lg:col-span-2 space-y-1.5 min-w-0">
            <label className="text-[11px] font-bold text-slate-700 dark:text-slate-200 block">
              کد تخفیف (لاتین)
            </label>
            <input
              type="text"
              value={newCode}
              onChange={(e) => setNewCode(e.target.value.toUpperCase())}
              placeholder="مثلاً: TABESTAN20"
              required
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 text-xs font-mono font-bold uppercase text-slate-900 dark:text-white focus:outline-none focus:border-[#E0680E]"
            />
          </div>

          <div className="lg:col-span-2 space-y-1.5 min-w-0">
            <label className="text-[11px] font-bold text-slate-700 dark:text-slate-200 block">
              عنوان و شرح کد تخفیف
            </label>
            <input
              type="text"
              value={newCodeTitle}
              onChange={(e) => setNewCodeTitle(e.target.value)}
              placeholder="مثلاً: تخفیف ویژه خریداران چیلر"
              required
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#E0680E]"
            />
          </div>

          <div className="lg:col-span-2 space-y-1.5 min-w-0">
            <label className="text-[11px] font-bold text-slate-700 dark:text-slate-200 block">
              نوع تخفیف
            </label>
            <select
              value={newCodeType}
              onChange={(e) => setNewCodeType(e.target.value as "percent" | "fixed")}
              className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:border-[#E0680E]"
            >
              <option value="percent">درصدی (%)</option>
              <option value="fixed">مبلغ ثابت (تومان)</option>
            </select>
          </div>

          <div className="lg:col-span-2 space-y-1.5 min-w-0">
            <label className="text-[11px] font-bold text-slate-700 dark:text-slate-200 block">
              {newCodeType === "percent" ? "درصد تخفیف" : "مبلغ تخفیف (تومان)"}
            </label>
            <input
              type="number"
              min={1}
              value={newCodeValue}
              onChange={(e) => setNewCodeValue(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 text-xs font-mono font-bold text-slate-900 dark:text-white focus:outline-none focus:border-[#E0680E]"
            />
          </div>

          <div className="lg:col-span-2 space-y-1.5 min-w-0">
            <label className="text-[11px] font-bold text-slate-700 dark:text-slate-200 block">
              سقف دفعات
            </label>
            <input
              type="number"
              min={1}
              value={newCodeLimit}
              onChange={(e) => setNewCodeLimit(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 text-xs font-mono font-bold text-slate-900 dark:text-white focus:outline-none focus:border-[#E0680E]"
            />
          </div>

          <div className="lg:col-span-2 min-w-0">
            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-md shadow-emerald-600/20 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>ایجاد کد تخفیف</span>
            </button>
          </div>
        </form>

        {/* Discount Codes Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {discountCodes.map((dc) => (
            <div
              key={dc.id}
              className={`p-5 rounded-2xl border transition-all flex flex-col justify-between gap-4 min-w-0 ${
                dc.isActive
                  ? "bg-slate-50 dark:bg-[#183142] border-slate-200 dark:border-[#88A5B7]/30"
                  : "bg-slate-100/60 dark:bg-[#183142]/40 border-slate-200/50 dark:border-slate-800 opacity-65"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-3 py-1 rounded-xl bg-[#112532] text-[#F4B044] font-mono font-black text-xs tracking-wider border border-[#F4B044]/30">
                      {dc.code}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyCode(dc.code)}
                      className="p-1.5 rounded-lg bg-slate-200/70 dark:bg-[#112532] hover:bg-[#E0680E] hover:text-white text-slate-600 dark:text-[#88A5B7] transition-colors cursor-pointer"
                      title="کپی کد تخفیف"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    {copiedCode === dc.code && (
                      <span className="text-[10px] font-bold text-emerald-500">کپی شد!</span>
                    )}
                  </div>
                  <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">
                    {dc.title}
                  </h4>
                </div>

                <span
                  className={`px-3 py-1 rounded-full text-xs font-black font-mono shrink-0 ${
                    dc.type === "percent"
                      ? "bg-[#E0680E]/15 text-[#E0680E]"
                      : "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                  }`}
                >
                  {dc.type === "percent"
                    ? `${dc.value.toLocaleString("fa-IR")}% تخفیف`
                    : `${dc.value.toLocaleString("fa-IR")} تومان`}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-3 border-t border-slate-200/70 dark:border-[#88A5B7]/15 text-[11px]">
                <div>
                  <span className="text-slate-400 dark:text-[#88A5B7] block text-[10px]">دفعات استفاده:</span>
                  <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                    {dc.usedCount} از {dc.usageLimit}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 dark:text-[#88A5B7] block text-[10px]">حداقل سفارش:</span>
                  <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                    {(dc.minOrderAmount / 1000000).toLocaleString("fa-IR")} میلیون ت
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 dark:text-[#88A5B7] block text-[10px]">تاریخ انقضا:</span>
                  <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                    {dc.expiresAtLabel}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => handleToggleCodeActive(dc.id)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                    dc.isActive
                      ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                      : "bg-slate-200 dark:bg-slate-800 text-slate-500"
                  }`}
                >
                  {dc.isActive ? (
                    <>
                      <ToggleRight className="w-4 h-4" />
                      <span>فعال (آماده استفاده)</span>
                    </>
                  ) : (
                    <>
                      <ToggleLeft className="w-4 h-4" />
                      <span>غیرفعال شده</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleDeleteCode(dc.id)}
                  className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white transition-colors cursor-pointer"
                  title="حذف کد تخفیف"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
