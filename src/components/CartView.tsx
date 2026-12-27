import React, { useState, useEffect, useMemo } from "react";
import { Trash2, Plus, Minus, FileText, CheckCircle, RefreshCw, ShoppingBag, Printer, Building, User, Phone, MapPin, Truck, Scale, Navigation } from "lucide-react";
import { CartItem, Product } from "../types";
import AlertBanner from "./common/AlertBanner";

interface CartViewProps {
  cartItems: CartItem[];
  updateCartQty: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
}

interface IndustrialHub {
  id: string;
  name: string;
  shortName: string;
  locationLabel: string;
  baseExtraKm: number;
}

const INDUSTRIAL_HUBS: IndustrialHub[] = [
  {
    id: "shamsabad",
    name: "شهرک صنعتی شمس‌آباد (کارخانه مرکزی شمرون تاسیسات)",
    shortName: "شهرک صنعتی شمس‌آباد",
    locationLabel: "اتوبان تهران-قم، کیلومتر ۳۵",
    baseExtraKm: 38,
  },
  {
    id: "chahardangeh",
    name: "شهرک صنعتی چهاردانگه (انبار مرکزی دستگاه‌های تهویه و چیلر)",
    shortName: "شهرک صنعتی چهاردانگه",
    locationLabel: "بزرگراه آزادگان، جنوب غرب تهران",
    baseExtraKm: 18,
  },
  {
    id: "abbasabad",
    name: "شهرک صنعتی عباس‌آباد (خط تولید کانال، زنت و هواساز)",
    shortName: "شهرک صنعتی عباس‌آباد",
    locationLabel: "محور خاوران، پاکدشت",
    baseExtraKm: 32,
  },
];

const ADDRESS_DISTANCE_KEYWORDS: { keywords: string[]; kmFromCenter: number; zoneLabel: string }[] = [
  { keywords: ["تجریش", "نیاوران", "فرمانیه", "اقدسیه", "زعفرانیه", "ولنجک", "الهیه", "شمیران", "قیطریه", "کامرانیه"], kmFromCenter: 26, zoneLabel: "شمال تهران و شمیرانات" },
  { keywords: ["جردن", "ونک", "میرداماد", "ظفر", "شریعتی", "پاسداران", "دروس", "هروی", "سیدخندان"], kmFromCenter: 20, zoneLabel: "شمال و شمال‌شرق تهران" },
  { keywords: ["سعادت‌آباد", "سعادت آباد", "شهرک غرب", "پونک", "جنت‌آباد", "جنت آباد", "مرزداران", "صادقیه", "ستارخان"], kmFromCenter: 22, zoneLabel: "غرب تهران" },
  { keywords: ["چیتگر", "منطقه ۲۲", "منطقه 22", "دریاچه", "دهکده المپیک", "گرمدره", "وردآورد"], kmFromCenter: 28, zoneLabel: "غرب تهران (منطقه ۲۲)" },
  { keywords: ["تهرانپارس", "نارمک", "پیروزی", "نیروهوایی", "رسالت", "حکیمیه", "شرق"], kmFromCenter: 21, zoneLabel: "شرق تهران" },
  { keywords: ["یوسف‌آباد", "یوسف آباد", "امیرآباد", "مطهری", "بهشتی", "ولیعصر", "انقلاب", "طالقانی", "سهروردی", "فاطمی", "مرکز"], kmFromCenter: 15, zoneLabel: "مرکز تهران" },
  { keywords: ["بازار", "سعدی", "لاله‌زار", "شوش", "مولوی", "نازی‌آباد", "خزانه", "جنوب"], kmFromCenter: 10, zoneLabel: "جنوب و بازار تهران" },
  { keywords: ["شهرری", "ری", "باقرشهر", "کهریزک"], kmFromCenter: 8, zoneLabel: "شهرری و جنوب تهران" },
  { keywords: ["لواسان", "فشم", "میگون", "اوشان", "رودبار قصران"], kmFromCenter: 48, zoneLabel: "لواسانات و رودبار قصران" },
  { keywords: ["دماوند", "رودهن", "بومهن", "گیلاوند", "آبسرد"], kmFromCenter: 65, zoneLabel: "شرق استان (دماوند و رودهن)" },
  { keywords: ["پردیس", "جاجرود", "کمرد"], kmFromCenter: 38, zoneLabel: "شرق استان (پردیس و جاجرود)" },
  { keywords: ["شهریار", "اندیشه", "ملارد", "قدس", "شهرقدس"], kmFromCenter: 27, zoneLabel: "غرب استان (شهریار و اندیشه)" },
  { keywords: ["اسلامشهر", "واوان", "چهاردانگه", "احمدآباد مستوفی"], kmFromCenter: 14, zoneLabel: "جنوب‌غرب استان (اسلامشهر)" },
  { keywords: ["رباط‌کریم", "رباط کریم", "پرند", "نصیرشهر"], kmFromCenter: 32, zoneLabel: "جنوب‌غرب استان (رباط‌کریم و پرند)" },
  { keywords: ["ورامین", "پاکدشت", "قرچک", "پیشوا", "شریف‌آباد"], kmFromCenter: 34, zoneLabel: "جنوب‌شرق استان (ورامین و پاکدشت)" },
];

export function getProductWeightKg(product: Product): number {
  const weightsById: Record<string, number> = {
    "zent-direct-horizontal": 240,
    "zent-direct-vertical": 210,
    "cellulose-pad-replacement": 14,
    "mini-chiller-inv-5": 185,
    "condensing-boiler-32": 38,
    "fancoil-concealed-600": 22,
    "smart-thermostat-wifi": 1.2,
    "home-water-purifier-uv": 28,
    "silent-booster-pump-home": 18,
    "floor-heating-system-kit": 35,
    "vrf-residential-multi": 145,
    "doulton-ceramic-candle-filters": 0.8,
    "dupont-filmtec-ro-membrane": 3.5,
    "anmax-ro-6stage-system": 14.5,
    "aquae-nanosilver-ro-system": 16,
  };

  if (weightsById[product.id] !== undefined) {
    return weightsById[product.id];
  }

  if (product.category === "zent" || product.category === "cooling") return 180;
  if (product.category === "heating") return 42;
  if (product.category === "ventilation") return 25;
  if (product.category === "water") return 15;
  return 5;
}

export default function CartView({ cartItems, updateCartQty, removeFromCart, clearCart }: CartViewProps) {
  const [buyerName, setBuyerName] = useState("");
  const [invoiceType, setInvoiceType] = useState<"regular" | "official">("regular");
  const [nationalId, setNationalId] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [isInvoiceGenerated, setIsInvoiceGenerated] = useState(false);
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [orderCode, setOrderCode] = useState("");
  const [cartError, setCartError] = useState<string | null>(null);
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discountAmount: number; title?: string } | null>(null);
  const [couponMessage, setCouponMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [checkingCoupon, setCheckingCoupon] = useState(false);

  // Delivery Estimation State
  const [selectedHubId, setSelectedHubId] = useState<string>("shamsabad");
  const [distanceKm, setDistanceKm] = useState<number>(45);
  const [isManualDistance, setIsManualDistance] = useState<boolean>(false);
  const [detectedZoneLabel, setDetectedZoneLabel] = useState<string>("تهران (میانگین مسافت از شهرک صنعتی)");
  const [needsCraneUnloading, setNeedsCraneUnloading] = useState<boolean>(false);
  const [includeShippingInInvoice, setIncludeShippingInInvoice] = useState<boolean>(true);

  const selectedHub = useMemo(
    () => INDUSTRIAL_HUBS.find((h) => h.id === selectedHubId) || INDUSTRIAL_HUBS[0],
    [selectedHubId]
  );

  // Auto-estimate distance from industrial zone whenever user types an address or switches industrial hub
  useEffect(() => {
    if (isManualDistance) return;
    const trimmed = address.trim();
    if (!trimmed) {
      setDistanceKm(selectedHub.baseExtraKm + 15);
      setDetectedZoneLabel("پیش‌فرض کلان‌شهر تهران");
      return;
    }

    const matched = ADDRESS_DISTANCE_KEYWORDS.find((entry) =>
      entry.keywords.some((kw) => trimmed.includes(kw))
    );

    if (matched) {
      const estimated = Math.max(8, selectedHub.baseExtraKm + matched.kmFromCenter);
      setDistanceKm(estimated);
      setDetectedZoneLabel(matched.zoneLabel);
    } else {
      // Deterministic estimate based on address length so typing feels responsive
      const fallbackExtra = 18 + (trimmed.length % 18);
      setDistanceKm(selectedHub.baseExtraKm + fallbackExtra);
      setDetectedZoneLabel("محدوده نشانی واردشده در استان تهران");
    }
  }, [address, selectedHub, isManualDistance]);

  // Calculate total weight and vehicle class
  const totalWeightKg = useMemo(() => {
    return Number(
      cartItems
        .reduce((acc, item) => acc + getProductWeightKg(item.product) * item.quantity, 0)
        .toFixed(1)
    );
  }, [cartItems]);

  const deliveryEstimate = useMemo(() => {
    // Vehicle selection and rate structure based on total weight (kg) and distance (km) from Industrial Zone
    let vehicleType = "پیک موتوری / اکسپرس شهری";
    let baseFare = 180000;
    let perKmRate = 4500;
    let perKgRate = 2500;
    let estimatedTime = "۳ الی ۵ ساعت کاری";

    if (totalWeightKg > 1200) {
      vehicleType = "کامیون تک / تریلی کفی سنگین شهرک صنعتی";
      baseFare = 2800000;
      perKmRate = 36000;
      perKgRate = 1600;
      estimatedTime = "۱ روز کاری (هماهنگی بارنامه صنعتی)";
    } else if (totalWeightKg > 300) {
      vehicleType = "خاور مسقف / نیسان صنعتی مخصوص تجهیزات تهویه";
      baseFare = 1350000;
      perKmRate = 22000;
      perKgRate = 2100;
      estimatedTime = "۴ الی ۸ ساعت پس از بارگیری";
    } else if (totalWeightKg > 25) {
      vehicleType = "وانت‌بار کفی‌دار ایمن (ویژه حمل پکیج، فن‌کویل و تصفیه آب)";
      baseFare = 620000;
      perKmRate = 13500;
      perKgRate = 2400;
      estimatedTime = "۳ الی ۶ ساعت پس از بارگیری";
    }

    const distanceCost = Math.round(distanceKm * perKmRate);
    const weightCost = Math.round(totalWeightKg * perKgRate);
    const craneFee = needsCraneUnloading ? (totalWeightKg > 150 ? 1850000 : 850000) : 0;
    const insuranceFee = Math.round((baseFare + distanceCost + weightCost) * 0.05);
    const totalShippingCost = Math.round((baseFare + distanceCost + weightCost + craneFee + insuranceFee) / 10000) * 10000;

    return {
      vehicleType,
      baseFare,
      perKmRate,
      perKgRate,
      distanceCost,
      weightCost,
      craneFee,
      insuranceFee,
      totalShippingCost,
      estimatedTime,
    };
  }, [totalWeightKg, distanceKm, needsCraneUnloading]);

  // Math totals
  const catalogSubtotal = cartItems.reduce((acc, item) => {
    // Treat "Request Quote" items as 0 in pricing or standard catalog price if below 100M
    const priceToSum = item.product.price > 100000000 ? 0 : item.product.price;
    return acc + (priceToSum * item.quantity);
  }, 0);

  const discountAmount = appliedCoupon ? appliedCoupon.discountAmount : 0;
  const totalAmount = Math.max(0, catalogSubtotal - discountAmount) + (includeShippingInInvoice ? deliveryEstimate.totalShippingCost : 0);

  const handleApplyCoupon = async () => {
    const clean = couponCode.trim().toUpperCase();
    if (!clean) return;
    setCheckingCoupon(true);
    setCouponMessage(null);
    try {
      const res = await fetch("/api/discounts/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: clean, orderTotal: catalogSubtotal, subtotal: catalogSubtotal }),
      });
      const data = await res.json();
      if (res.ok && data.valid) {
        setAppliedCoupon({
          code: data.code || clean,
          discountAmount: Number(data.discountAmount) || 0,
          title: data.title,
        });
        setCouponMessage({
          tone: "success",
          text: `کد تخفیف ${data.code || clean} اعمال شد (${(Number(data.discountAmount) || 0).toLocaleString("fa-IR")} تومان کسر گردید).`,
        });
      } else {
        setAppliedCoupon(null);
        setCouponMessage({
          tone: "error",
          text: data.error || data.reason || "کد تخفیف واردشده معتبر نیست یا حداقل مبلغ خرید رعایت نشده است.",
        });
      }
    } catch {
      setCouponMessage({ tone: "error", text: "خطا در بررسی کد تخفیف با سرور." });
    } finally {
      setCheckingCoupon(false);
    }
  };

  const containsIndustrialItems = cartItems.some(item => item.product.price > 100000000);

  const handleGenerateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    setCartError(null);
    if (cartItems.length === 0) return;

    if (!buyerName.trim() || !phone.trim() || !address.trim()) {
      setCartError("لطفاً فیلدهای الزامی (نام، شماره تماس و نشانی تحویل) را وارد نمایید.");
      return;
    }

    if (invoiceType === "official" && !nationalId.trim()) {
      setCartError("برای صدور پیش‌فاکتور رسمی، وارد کردن کد ملی یا شناسه ملی شرکت الزامی است.");
      return;
    }

    if (phone.trim() && !/^09\d{9}$/.test(phone.trim())) {
      setCartError("شماره همراه نامعتبر است. لطفاً شماره را ۱۱ رقمی و با ۰۹ وارد فرمایید.");
      return;
    }

    setSubmittingOrder(true);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          buyerName,
          nationalId,
          phone,
          address,
          items: cartItems.map(item => ({
            productId: item.product.id,
            persianName: item.product.persianName,
            capacity: item.product.capacity,
            quantity: item.quantity,
            price: item.product.price
          })),
          totalAmount,
          couponCode: appliedCoupon?.code || undefined,
        }),
      });

      const data = await response.json();
      if (data.success && data.order) {
        setOrderCode(data.order.orderId || data.order.id || data.order.order_id || `BF-ORD-${Math.floor(10000 + Math.random() * 90000)}`);
        setIsInvoiceGenerated(true);
      } else {
        setCartError(data.error || "خطایی در صدور پیش‌فاکتور رخ داد.");
      }
    } catch (err) {
      console.error("Failed to submit order to server:", err);
      // Local fallback
      setOrderCode(`BF-ORD-${Math.floor(10000 + Math.random() * 90000)}`);
      setIsInvoiceGenerated(true);
    } finally {
      setSubmittingOrder(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (cartItems.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-6 animate-fade-in text-slate-900 dark:text-white">
        <div className="w-20 h-20 bg-slate-100 dark:bg-[#112532] rounded-full flex items-center justify-center mx-auto text-slate-400 dark:text-[#88A5B7]">
          <ShoppingBag className="w-10 h-10 text-[#E0680E]" />
        </div>
        <h2 className="text-xl font-bold">سبد خرید شما خالی است</h2>
        <p className="text-xs text-slate-500 dark:text-[#88A5B7] max-w-sm mx-auto leading-relaxed">
          لطفاً به بخش فروشگاه مراجعه فرمایید و تجهیزات یا قطعات مورد نیاز خود را انتخاب و به سبد خرید اضافه نمایید.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8 sm:space-y-10 min-w-0 animate-fade-in text-slate-900 dark:text-white">
      
      {/* Title Header */}
      <div className="text-right space-y-2 no-print border-b border-slate-200 dark:border-slate-800 pb-5">
        <span className="text-[11px] font-bold text-[#C6580A] dark:text-[#F4B044] block">
          تکمیل سفارش و پیش‌فاکتور
        </span>
        <h1 className="text-[clamp(1.25rem,1.05rem+1.1vw,1.875rem)] font-extrabold text-slate-900 dark:text-white">سبد خرید و صدور پیش‌فاکتور</h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          تجهیزات انتخابی خود را بازبینی نموده و به صورت <strong className="text-slate-900 dark:text-white">فاکتور عادی فروشگاهی</strong> یا <strong className="text-slate-900 dark:text-white">پیش‌فاکتور رسمی شرکتی</strong> ثبت نمایید.
        </p>
      </div>

      {!isInvoiceGenerated ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 min-w-0 no-print">
          
          {/* Right Column: Item List (8 cols) */}
          <div className="lg:col-span-8 min-w-0 space-y-6">
            <div className="bg-white dark:bg-[#0E1E29] rounded-xl border border-slate-200/80 dark:border-slate-800/80 overflow-hidden">
              <div className="p-4 sm:p-6 border-b border-slate-100 dark:border-[#88A5B7]/20 flex flex-wrap items-center justify-between gap-2 text-right">
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">تجهیزات و متریال‌های برگزیده</h3>
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-[#88A5B7]">
                  <Scale className="w-3.5 h-3.5 text-[#E0680E]" />
                  <span>مجموع وزن محموله:</span>
                  <strong className="font-mono text-slate-900 dark:text-white">{totalWeightKg.toLocaleString("fa-IR")} کیلوگرم</strong>
                </div>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-[#88A5B7]/20">
                {cartItems.map((item) => {
                  const unitWeight = getProductWeightKg(item.product);
                  const rowWeight = Number((unitWeight * item.quantity).toFixed(1));
                  return (
                  <div key={item.product.id} className="p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 text-right">
                    
                    {/* Item title & details */}
                    <div className="space-y-1 flex-1 w-full">
                      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-[10px] text-slate-500 dark:text-[#88A5B7]">
                        <span className="font-semibold font-mono">{item.product.capacity}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">وزن واحد: {unitWeight} kg</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono font-bold text-slate-700 dark:text-slate-200">وزن کل: {rowWeight} kg</span>
                      </div>
                      <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">{item.product.persianName}</h4>
                      <p className="text-[10px] text-slate-400 dark:text-[#88A5B7]/70 font-normal">{item.product.brand}</p>
                    </div>

                    {/* Bottom strip on mobile: Quantity, Pricing & Remove */}
                    <div className="flex flex-wrap items-center justify-between sm:justify-end w-full sm:w-auto gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-[#88A5B7]/10">
                      {/* Quantity Adjustment */}
                      <div className="flex items-center space-x-reverse space-x-2">
                        <button
                          onClick={() => updateCartQty(item.product.id, item.quantity - 1)}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-[#88A5B7]/30 hover:bg-slate-50 dark:hover:bg-[#183142] text-slate-500 dark:text-[#88A5B7] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-mono font-bold text-xs sm:text-sm text-slate-800 dark:text-slate-200 w-6 text-center">{item.quantity}</span>
                        <button
                          onClick={() => updateCartQty(item.product.id, item.quantity + 1)}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-[#88A5B7]/30 hover:bg-slate-50 dark:hover:bg-[#183142] text-slate-500 dark:text-[#88A5B7] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Pricing */}
                      <div className="text-left">
                        <span className="text-[9px] sm:text-[10px] text-slate-400 dark:text-[#88A5B7]/70 block">بهای کل:</span>
                        {item.product.price > 100000000 ? (
                          <span className="text-xs font-bold text-[#E0680E]">استعلام مهندسی</span>
                        ) : (
                          <span className="text-xs font-bold text-slate-800 dark:text-white font-mono block">
                            {((item.product.price > 100000000 ? 0 : item.product.price) * item.quantity).toLocaleString("fa-IR")} تومان
                          </span>
                        )}
                      </div>

                      {/* Remove Action */}
                      <button
                        onClick={() => removeFromCart(item.product.id)}
                        className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50/50 rounded-xl transition-colors shrink-0 cursor-pointer"
                        title="حذف از سبد"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                  </div>
                  );
                })}
              </div>

              {/* Reset Clear Cart and Print Quick Receipt buttons */}
              <div className="p-4 bg-slate-50 dark:bg-[#112532] border-t border-slate-100 dark:border-[#88A5B7]/20 flex flex-wrap justify-between items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrint}
                  className="px-4 py-2 bg-[#E0680E] hover:bg-[#c6580a] text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-[#E0680E]/20 flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  چاپ سریع رسید خرید
                </button>
                <button
                  type="button"
                  onClick={clearCart}
                  className="px-4 py-2 text-xs font-semibold text-slate-500 dark:text-[#88A5B7] hover:text-red-500 transition-colors cursor-pointer"
                >
                  پاک کردن کل لیست
                </button>
              </div>

            </div>

            {/* Delivery & Freight Cost Estimation Component */}
            <div className="bg-white dark:bg-[#0E1E29] rounded-xl border border-slate-200/80 dark:border-slate-800/80 p-4 sm:p-6 space-y-6 text-right min-w-0">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-[#88A5B7]/20">
                <div className="space-y-1">
                  <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white flex items-center gap-2">
                    <Truck className="w-5 h-5 text-[#E0680E]" />
                    <span>محاسبه‌گر هزینه حمل و ارسال از شهرک صنعتی</span>
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-[#88A5B7] leading-relaxed">
                    برآورد دقیق کرایه حمل بار بر اساس مجموع وزن تجهیزات ({totalWeightKg.toLocaleString("fa-IR")} کیلوگرم) و مسافت از شهرک صنعتی مبدأ تا نشانی پروژه شما.
                  </p>
                </div>
                <div className="text-left sm:text-right shrink-0">
                  <span className="text-[10px] text-slate-400 dark:text-[#88A5B7] block">زمان تخمینی تحویل:</span>
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">{deliveryEstimate.estimatedTime}</span>
                </div>
              </div>

              {/* 1. Industrial Zone Origin Selection */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                  ۱. انتخاب شهرک صنعتی مبدأ بارگیری:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {INDUSTRIAL_HUBS.map((hub) => {
                    const isSelected = selectedHubId === hub.id;
                    return (
                      <button
                        key={hub.id}
                        type="button"
                        onClick={() => {
                          setSelectedHubId(hub.id);
                          setIsManualDistance(false);
                        }}
                        className={`p-3 rounded-2xl border text-right transition-all cursor-pointer ${
                          isSelected
                            ? "bg-[#E0680E]/10 border-[#E0680E] text-slate-900 dark:text-white"
                            : "bg-slate-50 dark:bg-[#112532] border-slate-200/70 dark:border-[#88A5B7]/20 text-slate-600 dark:text-[#88A5B7] hover:border-slate-300"
                        }`}
                      >
                        <div className="font-bold text-xs text-slate-900 dark:text-white">{hub.shortName}</div>
                        <div className="text-[10px] text-slate-500 dark:text-[#88A5B7] mt-1">{hub.locationLabel}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Destination Address & Distance Control */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#E0680E]" />
                    <span>۲. نشانی مقصد جهت تخمین خودکار مسافت:</span>
                  </label>
                  <input
                    type="text"
                    placeholder="مثال: تهران، نیاوران، خیابان باهنر یا شهرک غرب..."
                    value={address}
                    onChange={(e) => {
                      setAddress(e.target.value);
                      setIsManualDistance(false);
                    }}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 focus:border-[#E0680E] rounded-xl text-xs focus:outline-none text-right font-medium text-slate-900 dark:text-white"
                  />
                  {/* Quick Zone Selector Buttons */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="text-[10px] text-slate-400 ml-1">مناطق پرتردد:</span>
                    {[
                      { label: "شمیرانات و نیاوران", sample: "تهران، نیاوران" },
                      { label: "سعادت‌آباد و غرب", sample: "تهران، سعادت‌آباد" },
                      { label: "پاسداران و شرق", sample: "تهران، پاسداران" },
                      { label: "چیتگر و منطقه ۲۲", sample: "تهران، چیتگر منطقه ۲۲" },
                      { label: "لواسانات", sample: "استان تهران، لواسان" },
                      { label: "دماوند و پردیس", sample: "استان تهران، دماوند" },
                    ].map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          setAddress(preset.sample);
                          setIsManualDistance(false);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#112532] hover:bg-[#E0680E]/15 hover:text-[#E0680E] text-[10px] font-semibold text-slate-600 dark:text-[#88A5B7] transition-colors cursor-pointer"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Distance Slider & Manual Adjustment */}
                <div className="space-y-2 bg-slate-50 dark:bg-[#112532] p-4 rounded-2xl border border-slate-200/60 dark:border-[#88A5B7]/20 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                      <Navigation className="w-3.5 h-3.5 text-blue-600 dark:text-cyan-400" />
                      <span>مسافت از شهرک صنعتی تا مقصد:</span>
                    </span>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min={5}
                        max={200}
                        value={distanceKm}
                        onChange={(e) => {
                          const val = Math.max(5, Math.min(200, Number(e.target.value) || 5));
                          setDistanceKm(val);
                          setIsManualDistance(true);
                        }}
                        className="w-16 px-2 py-1 text-center font-mono font-bold text-xs rounded-lg bg-white dark:bg-[#0e1e29] border border-slate-200 dark:border-[#88A5B7]/30 text-slate-900 dark:text-white"
                      />
                      <span className="text-xs font-bold text-slate-600 dark:text-[#88A5B7]">کیلومتر</span>
                    </div>
                  </div>

                  <input
                    type="range"
                    min={5}
                    max={150}
                    step={1}
                    value={Math.min(150, distanceKm)}
                    onChange={(e) => {
                      setDistanceKm(Number(e.target.value));
                      setIsManualDistance(true);
                    }}
                    className="w-full accent-[#E0680E] cursor-pointer"
                  />

                  <div className="flex flex-wrap justify-between items-center gap-2 text-[10px] text-slate-500 dark:text-[#88A5B7]">
                    <span>محدوده تشخیص‌داده‌شده: <strong className="text-slate-700 dark:text-slate-200">{detectedZoneLabel}</strong></span>
                    {isManualDistance && (
                      <button
                        type="button"
                        onClick={() => setIsManualDistance(false)}
                        className="text-blue-600 dark:text-cyan-400 font-bold hover:underline cursor-pointer"
                      >
                        بازگشت به محاسبه خودکار
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* 3. Weight & Vehicle Breakdown */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 pt-2 border-t border-slate-100 dark:border-[#88A5B7]/20">
                <div className="md:col-span-6 min-w-0 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-1 text-xs">
                    <span className="text-slate-500 dark:text-[#88A5B7]">ناوگان حمل پیشنهادی:</span>
                    <span className="font-bold text-slate-900 dark:text-white">{deliveryEstimate.vehicleType}</span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-1 text-xs">
                    <span className="text-slate-500 dark:text-[#88A5B7]">مجموع وزن خالص بار:</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">{totalWeightKg.toLocaleString("fa-IR")} کیلوگرم</span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-1 text-xs">
                    <span className="text-slate-500 dark:text-[#88A5B7]">مسافت حمل از {selectedHub.shortName}:</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">{distanceKm} کیلومتر</span>
                  </div>

                  {/* Crane Unloading Option */}
                  <label className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-[#88A5B7]/15 cursor-pointer">
                    <div className="space-y-0.5 min-w-0">
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                        اعزام جرثقیل / تخلیه تخصصی در محل پروژه
                      </span>
                      <span className="text-[10px] text-slate-400 dark:text-[#88A5B7] block">
                        مناسب انتقال زنت، چیلر و دیگ به پشت‌بام یا موتورخانه
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={needsCraneUnloading}
                      onChange={(e) => setNeedsCraneUnloading(e.target.checked)}
                      className="w-4 h-4 accent-[#E0680E] rounded cursor-pointer shrink-0"
                    />
                  </label>
                </div>

                {/* Cost Breakdown Summary */}
                <div className="md:col-span-6 min-w-0 bg-slate-50 dark:bg-[#112532] p-4 rounded-2xl border border-slate-200/70 dark:border-[#88A5B7]/20 space-y-2">
                  <div className="flex flex-wrap justify-between gap-1 text-[11px] text-slate-600 dark:text-[#88A5B7]">
                    <span>کرایه پایه ناوگان ({deliveryEstimate.vehicleType.split(" ")[0]}):</span>
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                      {deliveryEstimate.baseFare.toLocaleString("fa-IR")} تومان
                    </span>
                  </div>
                  <div className="flex flex-wrap justify-between gap-1 text-[11px] text-slate-600 dark:text-[#88A5B7]">
                    <span>هزینه مسافت ({distanceKm} کیلومتر × {deliveryEstimate.perKmRate.toLocaleString("fa-IR")}):</span>
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                      {deliveryEstimate.distanceCost.toLocaleString("fa-IR")} تومان
                    </span>
                  </div>
                  <div className="flex flex-wrap justify-between gap-1 text-[11px] text-slate-600 dark:text-[#88A5B7]">
                    <span>هزینه تناژ و وزن ({totalWeightKg} کیلوگرم × {deliveryEstimate.perKgRate.toLocaleString("fa-IR")}):</span>
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                      {deliveryEstimate.weightCost.toLocaleString("fa-IR")} تومان
                    </span>
                  </div>
                  <div className="flex flex-wrap justify-between gap-1 text-[11px] text-slate-600 dark:text-[#88A5B7]">
                    <span>بیمه باربری و بسته‌بندی ضربه‌گیر صنعتی:</span>
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                      {deliveryEstimate.insuranceFee.toLocaleString("fa-IR")} تومان
                    </span>
                  </div>
                  {needsCraneUnloading && (
                    <div className="flex flex-wrap justify-between gap-1 text-[11px] text-amber-700 dark:text-[#F4B044]">
                      <span>هزینه جرثقیل و تخلیه تخصصی در محل:</span>
                      <span className="font-mono font-semibold">
                        {deliveryEstimate.craneFee.toLocaleString("fa-IR")} تومان
                      </span>
                    </div>
                  )}

                  <div className="pt-2.5 border-t border-slate-200 dark:border-[#88A5B7]/25 flex flex-wrap items-center justify-between gap-1">
                    <span className="text-xs font-extrabold text-slate-900 dark:text-white">برآورد نهایی هزینه ارسال:</span>
                    <span className="text-sm font-mono font-black text-[#E0680E]">
                      {deliveryEstimate.totalShippingCost.toLocaleString("fa-IR")} تومان
                    </span>
                  </div>

                  <label className="flex items-center justify-between pt-2 text-[11px] text-slate-600 dark:text-[#88A5B7] cursor-pointer">
                    <span>منظور شدن هزینه حمل در جمع کل فاکتور</span>
                    <input
                      type="checkbox"
                      checked={includeShippingInInvoice}
                      onChange={(e) => setIncludeShippingInInvoice(e.target.checked)}
                      className="w-4 h-4 accent-[#E0680E] rounded cursor-pointer"
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Left Column: Customer Form & Generation CTA (4 cols) */}
          <div className="lg:col-span-4 min-w-0">
            <div className="bg-white dark:bg-[#0E1E29] p-5 sm:p-6 rounded-xl border border-slate-200/80 dark:border-slate-800/80 space-y-6">
              <div className="text-right border-b border-slate-200 dark:border-slate-800 pb-4">
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">مشخصات خریدار و نوع فاکتور</h3>
                <p className="text-[10px] text-slate-400 dark:text-[#88A5B7]">
                  می‌توانید سفارش خود را به صورت عادی (فروشگاهی) یا فاکتور رسمی شرکتی ثبت کنید.
                </p>
              </div>

              {/* Invoice Type Selector: Regular (Non-official) vs Official */}
              <div className="space-y-2 text-right">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                  نوع فاکتور درخواستی:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setInvoiceType("regular")}
                    className={`p-3 rounded-2xl border text-right transition-all cursor-pointer ${
                      invoiceType === "regular"
                        ? "bg-[#E0680E]/15 border-[#E0680E] text-slate-900 dark:text-white shadow-sm"
                        : "bg-slate-50 dark:bg-[#112532] border-slate-200 dark:border-[#88A5B7]/25 text-slate-600 dark:text-[#88A5B7]"
                    }`}
                  >
                    <div className="font-black text-xs flex items-center justify-between">
                      <span>فاکتور عادی (غیررسمی)</span>
                      {invoiceType === "regular" && <CheckCircle className="w-3.5 h-3.5 text-[#E0680E]" />}
                    </div>
                    <span className="text-[10px] text-slate-500 dark:text-[#88A5B7] block mt-1">
                      خرید شخصی بدون نیاز به شناسه ملی و تشریفات مالیاتی
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setInvoiceType("official")}
                    className={`p-3 rounded-2xl border text-right transition-all cursor-pointer ${
                      invoiceType === "official"
                        ? "bg-[#E0680E]/15 border-[#E0680E] text-slate-900 dark:text-white shadow-sm"
                        : "bg-slate-50 dark:bg-[#112532] border-slate-200 dark:border-[#88A5B7]/25 text-slate-600 dark:text-[#88A5B7]"
                    }`}
                  >
                    <div className="font-black text-xs flex items-center justify-between">
                      <span>پیش‌فاکتور رسمی</span>
                      {invoiceType === "official" && <CheckCircle className="w-3.5 h-3.5 text-[#E0680E]" />}
                    </div>
                    <span className="text-[10px] text-slate-500 dark:text-[#88A5B7] block mt-1">
                      ویژه شرکت‌ها و اشخاص حقوقی (با شناسه ملی)
                    </span>
                  </button>
                </div>
              </div>

              <form onSubmit={handleGenerateInvoice} className="space-y-4 text-right">
                
                {/* Buyer Name */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center justify-end gap-1.5">
                    {invoiceType === "official" ? "نام خریدار حقیقی / حقوقی (شرکت) *" : "نام و نام خانوادگی خریدار *"}
                    <User className="w-3.5 h-3.5 text-slate-400" />
                  </label>
                  <input
                    type="text"
                    placeholder={invoiceType === "official" ? "مثال: شرکت توسعه ابنیه البرز" : "مثال: علی رضایی"}
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 focus:border-[#E0680E] rounded-xl text-xs focus:outline-none text-right font-medium text-slate-900 dark:text-white"
                    required
                  />
                </div>

                {/* Economic / National ID - Only shown/required if Official Invoice is selected */}
                {invoiceType === "official" && (
                  <div className="space-y-1 animate-fade-in">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center justify-end gap-1.5">
                      شناسه ملی شرکت / کد ملی خریدار *
                      <Building className="w-3.5 h-3.5 text-slate-400" />
                    </label>
                    <input
                      type="text"
                      maxLength={11}
                      placeholder="مثال: 10108938219"
                      value={nationalId}
                      onChange={(e) => setNationalId(e.target.value)}
                      className="w-full px-4 py-2 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 focus:border-[#E0680E] rounded-xl text-xs focus:outline-none text-left font-mono text-slate-900 dark:text-white"
                      required
                    />
                  </div>
                )}

                {/* Telephone */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center justify-end gap-1.5">
                    شماره موبایل هماهنگی و تحویل *
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                  </label>
                  <input
                    type="tel"
                    placeholder="مثال: 09123456789"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 focus:border-[#E0680E] rounded-xl text-xs focus:outline-none text-left font-mono text-slate-900 dark:text-white"
                    required
                  />
                </div>

                {/* Project Address */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center justify-end gap-1.5">
                    نشانی تحویل سفارش در استان تهران *
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  </label>
                  <input
                    type="text"
                    placeholder="مثال: تهران، نیاوران، بعد از سه راه یاسر"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 focus:border-[#E0680E] rounded-xl text-xs focus:outline-none text-right font-medium text-slate-900 dark:text-white"
                    required
                  />
                </div>

                {/* Invoice Totals Panel */}
                <div className="bg-slate-50 dark:bg-[#112532] p-4 rounded-xl border border-slate-200 dark:border-[#88A5B7]/20 text-right space-y-2.5">
                  <div className="flex flex-wrap justify-between gap-1 text-xs">
                    <span className="text-slate-400 dark:text-[#88A5B7]">نوع فاکتور انتخابی:</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">
                      {invoiceType === "official" ? "پیش‌فاکتور رسمی شرکتی" : "فاکتور عادی فروشگاهی (غیررسمی)"}
                    </span>
                  </div>
                  <div className="flex flex-wrap justify-between gap-1 text-xs">
                    <span className="text-slate-400 dark:text-[#88A5B7]">جمع کالاها:</span>
                    <span className="font-mono font-bold text-slate-800 dark:text-white">{catalogSubtotal.toLocaleString("fa-IR")} تومان</span>
                  </div>
                  <div className="flex flex-wrap justify-between gap-1 text-xs">
                    <span className="text-slate-400 dark:text-[#88A5B7]">
                      هزینه حمل ({totalWeightKg} کیلوگرم · {distanceKm} کیلومتر):
                    </span>
                    <span className="font-mono font-bold text-slate-800 dark:text-white">
                      {includeShippingInInvoice
                        ? `${deliveryEstimate.totalShippingCost.toLocaleString("fa-IR")} تومان`
                        : "جداگانه (پس‌کرایه)"}
                    </span>
                  </div>
                  {/* Coupon Code Input */}
                  <div className="pt-2 border-t border-slate-200 dark:border-[#88A5B7]/20 space-y-1.5">
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                        placeholder="کد تخفیف (اختیاری، مثلاً SHEMRON15)"
                        className="flex-1 min-w-0 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#88A5B7]/30 bg-white dark:bg-[#0e1e29] text-[11px] font-mono dir-ltr text-left text-slate-900 dark:text-white focus:outline-none focus:border-[#E0680E]"
                      />
                      <button
                        type="button"
                        disabled={checkingCoupon || !couponCode.trim()}
                        onClick={handleApplyCoupon}
                        className="px-3 py-1.5 rounded-lg bg-[#183142] hover:bg-[#E0680E] text-white text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {checkingCoupon ? "..." : "اعمال"}
                      </button>
                    </div>
                    {couponMessage && (
                      <div
                        className={`text-[10px] font-bold ${
                          couponMessage.tone === "success" ? "text-emerald-600 dark:text-emerald-400" : "text-rose-500"
                        }`}
                      >
                        {couponMessage.text}
                      </div>
                    )}
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex flex-wrap justify-between gap-1 text-xs text-emerald-600 dark:text-emerald-400 font-bold">
                      <span>تخفیف اعمال‌شده ({appliedCoupon?.code}):</span>
                      <span className="font-mono">−{discountAmount.toLocaleString("fa-IR")} تومان</span>
                    </div>
                  )}
                  <div className="flex flex-wrap justify-between gap-1 text-xs pt-2 border-t border-slate-200 dark:border-[#88A5B7]/20">
                    <span className="font-extrabold text-slate-700 dark:text-slate-200">مبلغ کل قابل پرداخت:</span>
                    <span className="font-mono font-black text-[#E0680E]">{totalAmount.toLocaleString("fa-IR")} تومان</span>
                  </div>
                  {containsIndustrialItems && (
                    <div className="text-[10px] text-[#E0680E] font-bold leading-normal bg-[#E0680E]/10 p-2 rounded-lg border border-[#E0680E]/20">
                      * توجه: لیست انتخابی شما شامل اقلام سنگین صنعتی (چیلر، هواساز) است که مشمول قیمت نهایی پس از مشاوره فنی مهندسین شمرون تاسیسات می‌باشد.
                    </div>
                  )}
                </div>

                {cartError && (
                  <AlertBanner
                    type="error"
                    title="خطا در ثبت سفارش"
                    message={cartError}
                    onClose={() => setCartError(null)}
                  />
                )}

                <button
                  type="submit"
                  disabled={submittingOrder}
                  className="w-full py-3 bg-[#E0680E] hover:bg-[#c6580a] text-white font-extrabold text-xs sm:text-sm rounded-xl transition-all shadow-md shadow-[#E0680E]/20 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {submittingOrder ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <FileText className="w-4 h-4" />
                  )}
                  {submittingOrder
                    ? "در حال ثبت سفارش..."
                    : invoiceType === "official"
                    ? "صدور پیش‌فاکتور رسمی شرکتی"
                    : "ثبت سفارش و صدور فاکتور عادی"}
                </button>

              </form>
            </div>
          </div>

        </div>
      ) : (
        /* II. Official Signed Legal Invoice layout for printing or saving */
        <div className="space-y-6">
          
          {/* Action buttons on top of invoice */}
          <div className="flex flex-wrap justify-between items-center gap-3 no-print bg-slate-100 dark:bg-[#0e1e29] p-4 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/20">
            <span className="text-xs font-semibold text-slate-600 dark:text-[#88A5B7]">
              {invoiceType === "official" ? "پیش‌فاکتور رسمی شما" : "فاکتور عادی خرید شما"} با کد پیگیری <span className="font-mono text-[#F4B044] font-bold">{orderCode}</span> با موفقیت صادر گردید.
            </span>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => setIsInvoiceGenerated(false)}
                className="px-4 sm:px-5 py-2 rounded-xl bg-white dark:bg-[#112532] border border-slate-300 dark:border-[#88A5B7]/30 text-slate-600 dark:text-[#88A5B7] hover:bg-slate-50 text-xs font-bold transition-colors cursor-pointer"
              >
                اصلاح فیلدها و اطلاعات
              </button>
              <button
                onClick={handlePrint}
                className="px-4 sm:px-5 py-2 rounded-xl bg-[#E0680E] hover:bg-[#c6580a] text-white text-xs font-bold transition-all shadow-md shadow-[#E0680E]/20 flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                چاپ یا ذخیره به صورت PDF
              </button>
            </div>
          </div>

          {/* Legal Invoice Box */}
          <div className="bg-white border-2 border-slate-800 p-4 sm:p-8 lg:p-12 shadow-lg text-right text-slate-900 rounded-3xl print-container print:border-0 print:shadow-none font-sans min-w-0">
            
            {/* Invoice Top Header */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 items-center border-b-2 border-slate-800 pb-6 mb-6">
              <div className="text-right space-y-1">
                <span className="text-[10px] text-slate-500 block">شماره پیش‌فاکتور: <span className="font-mono text-slate-900 font-bold">{orderCode}</span></span>
                <span className="text-[10px] text-slate-500 block">تاریخ صدور: <span className="font-mono text-slate-900 font-bold">{new Date().toLocaleDateString("fa-IR-u-nu-latn")}</span></span>
                <span className="text-[10px] text-slate-500 block">اعتبار پیش‌فاکتور: <span className="font-mono text-slate-900 font-bold">7 روز کاری</span></span>
              </div>
              <div className="text-center space-y-1">
                <h2 className="text-lg sm:text-xl font-extrabold tracking-tight">
                  {invoiceType === "official" ? "پیش‌فاکتور رسمی فروش کالا" : "فاکتور فروشگاهی و رسید سفارش کالا"}
                </h2>
                <span className="text-[10px] text-slate-500 block">مجموعه شمرون تاسیسات (استان تهران)</span>
                {invoiceType === "official" && (
                  <span className="text-[9px] text-slate-400 block">شماره ثبت: 482319 • شناسه ملی: 1010483729</span>
                )}
              </div>
              <div className="flex justify-end items-center space-x-reverse space-x-2.5">
                <div className="text-left">
                  <span className="text-xs font-black text-slate-900 block tracking-wider uppercase font-mono">SHEMRON</span>
                  <span className="text-[9px] text-slate-400 block">TASISAT HVAC & Plumbing</span>
                </div>
                <div className="w-10 h-10 bg-slate-900 rounded-lg flex items-center justify-center text-white font-mono text-sm font-black">ST</div>
              </div>
            </div>

            {/* Corporate Vendor & Buyer Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 border-b border-slate-800 pb-6 mb-6 text-xs leading-relaxed">
              {/* Seller details */}
              <div className="space-y-1 bg-slate-50 p-4 rounded-xl border border-slate-200/70">
                <h4 className="font-bold text-slate-900 text-xs mb-1.5">مشخصات فروشنده (شمرون تاسیسات):</h4>
                <p><span className="text-slate-500">نام حقیقی/حقوقی:</span> <span className="font-semibold text-slate-800">مجموعه شمرون تاسیسات</span></p>
                <p><span className="text-slate-500">شماره ثبت / شناسه ملی:</span> <span className="font-mono text-slate-800">482319 / 1010483729</span></p>
                <p><span className="text-slate-500">نشانی پستی:</span> <span className="text-slate-800">تهران، بلوار جردن، بالاتر از خیابان دستگردی، پلاک 19</span></p>
                <p><span className="text-slate-500">تلفن تماس:</span> <span className="font-mono text-slate-800">021-28424135</span></p>
              </div>

              {/* Buyer details */}
              <div className="space-y-1 bg-slate-50 p-4 rounded-xl border border-slate-200/70">
                <h4 className="font-bold text-slate-900 text-xs mb-1.5">مشخصات خریدار:</h4>
                <p><span className="text-slate-500">نام خریدار:</span> <span className="font-semibold text-slate-800">{buyerName}</span></p>
                {invoiceType === "official" && nationalId && (
                  <p><span className="text-slate-500">شناسه ملی / کد ملی:</span> <span className="font-mono text-slate-800">{nationalId}</span></p>
                )}
                <p><span className="text-slate-500">نشانی تحویل:</span> <span className="text-slate-800">{address}</span></p>
                <p><span className="text-slate-500">تلفن تماس هماهنگی:</span> <span className="font-mono text-slate-800">{phone}</span></p>
              </div>
            </div>

            {/* Invoice Items Table */}
            <div className="overflow-x-auto mb-6">
              <table className="w-full min-w-[640px] border-collapse border border-slate-800 text-xs">
                <thead>
                  <tr className="bg-slate-900 text-white">
                    <th className="border border-slate-800 p-2.5 text-center w-12">ردیف</th>
                    <th className="border border-slate-800 p-2.5 text-right">شرح و مشخصات فنی کالای تاسیساتی</th>
                    <th className="border border-slate-800 p-2.5 text-center w-28">ظرفیت مهندسی</th>
                    <th className="border border-slate-800 p-2.5 text-center w-20">تعداد</th>
                    <th className="border border-slate-800 p-2.5 text-left w-36">مبلغ واحد (تومان)</th>
                    <th className="border border-slate-800 p-2.5 text-left w-36">جمع کل (تومان)</th>
                  </tr>
                </thead>
                <tbody>
                  {cartItems.map((item, index) => (
                    <tr key={item.product.id} className="hover:bg-slate-50">
                      <td className="border border-slate-800 p-2.5 text-center font-mono">{index + 1}</td>
                      <td className="border border-slate-800 p-2.5 font-bold text-right">
                        {item.product.persianName}
                        <span className="block text-[10px] text-slate-400 font-normal mt-0.5">{item.product.description}</span>
                      </td>
                      <td className="border border-slate-800 p-2.5 text-center font-mono text-[10px] text-slate-600">{item.product.capacity}</td>
                      <td className="border border-slate-800 p-2.5 text-center font-mono">{item.quantity}</td>
                      <td className="border border-slate-800 p-2.5 text-left font-mono">
                        {item.product.price > 100000000 ? "استعلام مهندسی" : item.product.price.toLocaleString("en-US")}
                      </td>
                      <td className="border border-slate-800 p-2.5 text-left font-mono">
                        {item.product.price > 100000000 ? "نیازمند تایید نقشه" : ((item.product.price) * item.quantity).toLocaleString("en-US")}
                      </td>
                    </tr>
                  ))}

                  {/* Pricing summaries rows */}
                  {includeShippingInInvoice && (
                    <tr className="bg-slate-50/70">
                      <td colSpan={4} className="border border-slate-800 p-2.5 text-left text-[11px] text-slate-700">
                        هزینه حمل و بیمه باربری از {selectedHub.shortName} ({totalWeightKg} کیلوگرم - مسافت {distanceKm} کیلومتر - {deliveryEstimate.vehicleType}):
                      </td>
                      <td colSpan={2} className="border border-slate-800 p-2.5 text-left font-mono text-xs font-bold text-slate-800">
                        {deliveryEstimate.totalShippingCost.toLocaleString("en-US")} تومان
                      </td>
                    </tr>
                  )}
                  <tr className="bg-slate-50 font-bold">
                    <td colSpan={4} className="border border-slate-800 p-3 text-left">جمع کل ناخالص پیش‌فاکتور (بدون احتساب مالیات ارزش افزوده):</td>
                    <td colSpan={2} className="border border-slate-800 p-3 text-left font-mono text-sm text-slate-800">
                      {totalAmount.toLocaleString("en-US")} تومان
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Payment advice and legal instructions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-4 items-end text-[11px] leading-relaxed">
              
              {/* Payment conditions */}
              <div className="space-y-1.5 text-slate-500 font-normal">
                <h5 className="font-bold text-slate-900 text-xs">شرایط و ضوابط رسمی پیش‌فاکتور:</h5>
                <p>1. تحویل تجهیزات حداکثر 14 روز کاری پس از واریز پیش‌پرداخت 50 درصدی و تاییدیه نقشه‌های ابعادی می‌باشد.</p>
                <p>2. کلیه ماشین‌آلات و دستگاه‌های برودتی مشمول خدمات راه‌اندازی مهندسی رایگان و 2 سال گارانتی کتبی می‌باشند.</p>
                <p>3. واریز مبالغ پیش‌فاکتور صرفاً به حساب جاری شماره <span className="font-mono font-bold text-slate-700">4890-8312-90</span> بانک تجارت شعبه جردن به نام شمرون تاسیسات صورت گیرد.</p>
              </div>

              {/* Signatures & Stamp */}
              <div className="flex flex-wrap justify-between items-center gap-4 sm:pl-12 pt-6 sm:pt-0">
                <div className="text-center space-y-10">
                  <span className="text-xs font-bold text-slate-400 block">امضا و تایید خریدار</span>
                  <div className="w-24 h-6 border-b border-dashed border-slate-300"></div>
                </div>

                {/* Company official seal section */}
                <div className="text-center space-y-2 relative">
                  <span className="text-xs font-bold text-slate-400 block">مهر و امضای مهندس ناظر فروشگاه</span>
                  
                  {/* Decorative stamp representation to make it extremely premium */}
                  <div className="w-28 h-28 border-2 border-dashed border-[#E0680E]/80 rounded-full flex flex-col items-center justify-center p-2 text-[#E0680E] select-none bg-[#E0680E]/10 rotate-12 mx-auto shadow-inner">
                    <span className="font-bold text-[8px] tracking-widest block font-mono text-[#E0680E]">SHEMRON TASISAT</span>
                    <span className="text-[10px] font-extrabold block my-0.5">شمرون تاسیسات</span>
                    <span className="text-[8px] font-bold block">مهر تایید مالی</span>
                    <span className="font-mono text-[7px] text-[#E0680E]/80 block mt-1">{new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }).toUpperCase()}</span>
                  </div>
                </div>
              </div>

            </div>

          </div>
        </div>
      )}

      {/* III. Beautiful print-only receipt for quick printing (only when official invoice is not shown) */}
      {!isInvoiceGenerated && (
        <div className="hidden print:block print-container font-sans text-slate-950 p-8 text-right direction-rtl space-y-6">
          
          {/* Print Header */}
          <div className="border-b-2 border-slate-900 pb-4 flex justify-between items-center">
            <div className="text-right">
              <h1 className="text-xl font-extrabold text-slate-900">رسید اقلام انتخاب‌شده (پیش‌فاکتور موقت)</h1>
              <p className="text-[10px] text-slate-500">تامین‌کننده تخصصی سیستم‌های تهویه مطبوع و تاسیسات شمرون تاسیسات</p>
            </div>
            <div className="text-left">
              <p className="text-[10px] text-slate-600 font-mono">تاریخ چاپ: {new Date().toLocaleDateString("fa-IR-u-nu-latn")}</p>
              <p className="text-[10px] text-slate-600 font-mono">ساعت: {new Date().toLocaleTimeString("en-US", { hour12: false })}</p>
              <p className="text-[10px] text-slate-600 font-mono">وضعیت: پیش‌نویس استعلام اولیه</p>
            </div>
          </div>

          {/* Quick Notice */}
          <div className="bg-slate-100 p-3 rounded-lg border border-slate-300 text-xs text-slate-800 leading-relaxed">
            کارفرمای گرامی، مشخصات زیر شامل لیست کالاها و برآورد اولیه قیمت کاتالوگی است. این سند فاقد ارزش قانونی مالیاتی بوده و جهت دریافت پیش‌فاکتور ممهور رسمی با شماره ثبت، لطفاً فرم خریدار حقیقی/حقوقی را تکمیل و دکمه صدور پیش‌فاکتور رسمی را کلیک فرمایید.
          </div>

          {/* Product list table */}
          <table className="w-full text-xs border-collapse border border-slate-300">
            <thead>
              <tr className="bg-slate-100 text-slate-900 border-b border-slate-300">
                <th className="p-2 border border-slate-300 text-center w-12">ردیف</th>
                <th className="p-2 border border-slate-300 text-right">نام کالا و مدل فنی</th>
                <th className="p-2 border border-slate-300 text-center">ظرفیت فنی</th>
                <th className="p-2 border border-slate-300 text-center w-16">تعداد</th>
                <th className="p-2 border border-slate-300 text-left">قیمت واحد (تومان)</th>
                <th className="p-2 border border-slate-300 text-left">جمع کل (تومان)</th>
              </tr>
            </thead>
            <tbody>
              {cartItems.map((item, idx) => {
                const isHeavy = item.product.price > 100000000;
                return (
                  <tr key={item.product.id} className="border-b border-slate-200">
                    <td className="p-2 border border-slate-300 text-center font-mono">{idx + 1}</td>
                    <td className="p-2 border border-slate-300 font-bold text-slate-900">{item.product.persianName}</td>
                    <td className="p-2 border border-slate-300 text-center font-mono">{item.product.capacity}</td>
                    <td className="p-2 border border-slate-300 text-center font-mono">{item.quantity}</td>
                    <td className="p-2 border border-slate-300 text-left font-mono">
                      {isHeavy ? "نیازمند استعلام" : item.product.price.toLocaleString("en-US")}
                    </td>
                    <td className="p-2 border border-slate-300 text-left font-mono font-bold">
                      {isHeavy ? "نیازمند استعلام" : (item.product.price * item.quantity).toLocaleString("en-US")}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* Totals & Signature layout */}
          <div className="flex flex-col sm:flex-row justify-between items-start gap-6 pt-4">
            <div className="w-full sm:w-1/2 space-y-2 text-xs">
              <div className="flex justify-between p-2 bg-slate-50 rounded border border-slate-200">
                <span className="font-bold text-slate-700">جمع کل برآورد کاتالوگی:</span>
                <span className="font-mono font-black text-slate-900">{totalAmount.toLocaleString("en-US")} تومان</span>
              </div>
              {containsIndustrialItems && (
                <p className="text-[10px] text-amber-700 bg-amber-50 p-2 rounded border border-amber-200 leading-relaxed font-bold">
                  * توجه: به دلیل وجود دستگاه‌های سرمایشی سنگین کاتالوگ (چیلر / هواساز)، قیمت نهایی پس از ارزیابی نقشه‌های مکانیکی و محاسبات مهندسین شمرون تاسیسات اعلام می‌گردد.
                </p>
              )}
            </div>

            <div className="w-full sm:w-1/2 flex justify-between items-center pt-6">
              <div className="text-center space-y-8">
                <span className="text-[10px] font-bold text-slate-400 block">مهر فروشگاه شمرون تاسیسات</span>
                <div className="w-20 h-20 border border-dashed border-slate-300 rounded-full flex items-center justify-center text-[8px] text-slate-300 rotate-12">
                  Draft Copy
                </div>
              </div>
              <div className="text-center space-y-12">
                <span className="text-[10px] font-bold text-slate-400 block">امضای کارشناس واحد فنی</span>
                <div className="w-20 h-0.5 border-b border-dashed border-slate-300"></div>
              </div>
            </div>
          </div>

          <div className="text-center text-[10px] text-slate-400 pt-16 border-t border-slate-200">
            تهران، بلوار جردن، بالاتر از خیابان دستگردی، پلاک 19 • تلفن تماس: 021-28424135 • وب‌سایت رسمی مجموعه شمرون تاسیسات
          </div>

        </div>
      )}

    </div>
  );
}
