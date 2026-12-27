import React, { useState } from "react";
import { Search, MapPin, Calendar, AlertCircle, Package, User, FileText, Phone, ArrowRight, RefreshCw, Receipt } from "lucide-react";
import OrderTimeline from "./OrderTimeline";

interface TrackedBooking {
  id: string;
  fullName: string;
  phoneNumber: string;
  city: string;
  serviceType: string;
  serviceTypeLabel: string;
  preferredDate: string;
  preferredTime: string;
  address: string;
  description: string;
  trackingCode: string;
  status: "pending" | "scheduled" | "completed";
  createdAt: string;
}

interface TrackedOrder {
  id: string;
  orderId?: string;
  buyerName: string;
  nationalId: string;
  phone: string;
  address: string;
  items: Array<{
    productId: string;
    persianName: string;
    capacity: string;
    quantity: number;
    price: number;
  }>;
  totalAmount: number;
  status: "pending_review" | "in_production" | "shipped" | "delivered";
  createdAt: string;
}

export default function TrackView() {
  const [searchType, setSearchType] = useState<"code" | "phone">("code");
  const [searchValue, setSearchValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [searchAttempted, setSearchAttempted] = useState(false);

  const [foundBooking, setFoundBooking] = useState<TrackedBooking | null>(null);
  const [foundOrder, setFoundOrder] = useState<TrackedOrder | null>(null);
  const [phoneResults, setPhoneResults] = useState<{
    bookings: TrackedBooking[];
    orders: TrackedOrder[];
  } | null>(null);

  const formatToman = (amount: number) => {
    if (amount === 0) return "نیاز به استعلام فنی (پیش‌فاکتور رسمی)";
    return `${amount.toLocaleString("fa-IR-u-nu-latn")} تومان`;
  };

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!searchValue.trim()) return;

    setIsLoading(true);
    setErrorMsg("");
    setSearchAttempted(true);
    setFoundBooking(null);
    setFoundOrder(null);
    setPhoneResults(null);

    const term = searchValue.trim();

    try {
      if (searchType === "code") {
        const bookingRes = await fetch(`/api/service-booking/${term}`);
        if (bookingRes.ok) {
          const bookingData = await bookingRes.json();
          if (bookingData.success) {
            setFoundBooking(bookingData.booking);
            setIsLoading(false);
            return;
          }
        }

        const orderRes = await fetch(`/api/orders/${term}`);
        if (orderRes.ok) {
          const orderData = await orderRes.json();
          if (orderData.success) {
            setFoundOrder(orderData.order);
            setIsLoading(false);
            return;
          }
        }

        setErrorMsg("هیچ سفارش یا درخواستی با این کد رهگیری در سامانه شمرون تاسیسات یافت نشد.");
      } else {
        const phoneRes = await fetch(`/api/track-all/${term}`);
        if (phoneRes.ok) {
          const phoneData = await phoneRes.json();
          if (phoneData.success && (phoneData.bookings.length > 0 || phoneData.orders.length > 0)) {
            setPhoneResults({
              bookings: phoneData.bookings,
              orders: phoneData.orders
            });
          } else {
            setErrorMsg("هیچ پرونده فعال یا سابقه سفارشی برای این شماره همراه یافت نشد.");
          }
        } else {
          setErrorMsg("خطا در برقراری ارتباط با سرور مرکزی.");
        }
      }
    } catch (err) {
      console.error("Tracking lookup failed:", err);
      setErrorMsg("اختلال در اتصال به شبکه. لطفاً مجدداً تلاش کنید.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickDemoFill = (value: string, type: "code" | "phone") => {
    setSearchType(type);
    setSearchValue(value);
    setTimeout(() => {
      const btn = document.getElementById("track-submit-btn");
      if (btn) btn.click();
    }, 50);
  };

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-4 py-6 sm:py-10 text-right direction-rtl animate-fade-in min-w-0 text-slate-900 dark:text-white">
      {/* Title Header */}
      <div className="text-center mb-8 space-y-2">
        <span className="text-xs font-bold text-[#C6580A] dark:text-[#F4B044] block">
          سامانه متمرکز رهگیری شمرون تاسیسات
        </span>
        <h1 className="text-[clamp(1.25rem,1.05rem+1.1vw,1.875rem)] font-extrabold text-slate-900 dark:text-white">
          پیگیری سفارش خرید و نوبت سرویسکار
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
          با وارد کردن کد رهگیری پیش‌فاکتور (شروع با BF-ORD) یا شناسه خدمات (شروع با BF)، وضعیت زنده ساخت تجهیزات، ارسال کالا یا اعزام تکنسین را مشاهده کنید.
        </p>
      </div>

      {/* Main Container */}
      <div className="bg-white dark:bg-[#0E1E29] border border-slate-200/80 dark:border-slate-800/80 rounded-xl p-4 sm:p-8 space-y-7 min-w-0">
        {/* Toggle Search Type */}
        <div className="flex flex-wrap justify-center p-1 bg-slate-100 dark:bg-[#112532] rounded-xl max-w-sm w-full mx-auto border border-slate-200/70 dark:border-slate-800">
          <button
            type="button"
            onClick={() => {
              setSearchType("code");
              setSearchValue("");
              setSearchAttempted(false);
              setFoundBooking(null);
              setFoundOrder(null);
              setPhoneResults(null);
              setErrorMsg("");
            }}
            className={`flex-1 py-2.5 px-4 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
              searchType === "code"
                ? "bg-white dark:bg-[#0E1E29] text-slate-900 dark:text-white shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            پیگیری با کد رهگیری
          </button>
          <button
            type="button"
            onClick={() => {
              setSearchType("phone");
              setSearchValue("");
              setSearchAttempted(false);
              setFoundBooking(null);
              setFoundOrder(null);
              setPhoneResults(null);
              setErrorMsg("");
            }}
            className={`flex-1 py-2.5 px-4 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
              searchType === "phone"
                ? "bg-white dark:bg-[#0E1E29] text-slate-900 dark:text-white shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            پیگیری با شماره همراه
          </button>
        </div>

        {/* Input Form */}
        <form onSubmit={handleSearch} className="max-w-lg mx-auto">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <input
                type="text"
                required
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                onInvalid={(e) => {
                  const el = e.target as HTMLInputElement;
                  if (el.validity.valueMissing) {
                    el.setCustomValidity(
                      searchType === "code"
                        ? "لطفاً کد پیگیری سفارش یا سرویس را وارد فرمایید."
                        : "لطفاً شماره تلفن همراه را وارد فرمایید."
                    );
                  } else {
                    el.setCustomValidity("لطفاً این فیلد را تکمیل نمایید.");
                  }
                }}
                onInput={(e) => (e.target as HTMLInputElement).setCustomValidity("")}
                placeholder={
                  searchType === "code"
                    ? "نمونه: BF-554422 یا BF-ORD-44221"
                    : "نمونه: 09121234567"
                }
                className="w-full pr-11 pl-4 py-3.5 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-slate-700/70 rounded-lg text-sm font-semibold focus:outline-none focus:border-[#E0680E] text-slate-900 dark:text-white placeholder:text-slate-400"
              />
              <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                <Search className="w-4 h-4" />
              </div>
            </div>

            <button
              type="submit"
              id="track-submit-btn"
              disabled={isLoading}
              className="px-7 py-3.5 bg-[#E0680E] hover:bg-[#C6580A] text-white rounded-lg text-xs sm:text-sm font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shrink-0"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>در حال جستجو...</span>
                </>
              ) : (
                <span>استعلام وضعیت</span>
              )}
            </button>
          </div>
        </form>

        {/* Demo Quick Lookup */}
        <div className="bg-slate-50 dark:bg-[#112532] border border-slate-200/70 dark:border-slate-800 p-4 rounded-xl max-w-xl mx-auto space-y-2.5">
          <span className="text-[11px] text-slate-600 dark:text-slate-400 font-bold block">
            پرونده‌های نمونه جهت آزمایش استعلام وضعیت:
          </span>
          <div className="flex flex-wrap gap-2 justify-center">
            <button
              type="button"
              onClick={() => handleQuickDemoFill("BF-ORD-44221", "code")}
              className="bg-white dark:bg-[#0E1E29] hover:border-[#E0680E] text-[11px] text-slate-700 dark:text-slate-300 font-bold px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700/70 transition-colors cursor-pointer"
            >
              سفارش ساخت چیلر (BF-ORD-44221)
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemoFill("BF-ORD-88550", "code")}
              className="bg-white dark:bg-[#0E1E29] hover:border-[#E0680E] text-[11px] text-slate-700 dark:text-slate-300 font-bold px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700/70 transition-colors cursor-pointer"
            >
              سیستم مرکزی کیش (BF-ORD-88550)
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemoFill("BF-554422", "code")}
              className="bg-white dark:bg-[#0E1E29] hover:border-[#E0680E] text-[11px] text-slate-700 dark:text-slate-300 font-bold px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700/70 transition-colors cursor-pointer"
            >
              نوبت تعمیر و اسیدشویی (BF-554422)
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemoFill("09121234567", "phone")}
              className="bg-white dark:bg-[#0E1E29] hover:border-[#E0680E] text-[11px] text-slate-700 dark:text-slate-300 font-bold px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700/70 transition-colors cursor-pointer"
            >
              جستجو با شماره همراه
            </button>
          </div>
        </div>

        {/* Error / Not Found Message */}
        {errorMsg && (
          <div className="max-w-md mx-auto p-4 bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/50 rounded-xl flex items-start gap-3 text-xs leading-relaxed">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <div>
              <p className="font-bold">{errorMsg}</p>
              <p className="mt-1 opacity-90">
                لطفاً املای کد را بررسی نموده یا با تلفن همراهی که هنگام ثبت سفارش اعلام کرده‌اید مجدداً پیگیری کنید.
              </p>
            </div>
          </div>
        )}

        {/* Search Results Display Area */}
        {searchAttempted && !isLoading && !errorMsg && (
          <div className="border-t border-slate-200 dark:border-slate-800 pt-7 animate-fade-in">
            {/* A: SINGLE SERVICE BOOKING FOUND */}
            {foundBooking && (
              <div className="space-y-7">
                <div className="bg-slate-50 dark:bg-[#112532] p-4 sm:p-5 rounded-xl border border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <span className="text-[11px] font-bold text-[#C6580A] dark:text-[#F4B044] block">
                      پرونده خدمات مهندسی
                    </span>
                    <h2 className="text-base font-extrabold text-slate-900 dark:text-white mt-1">
                      درخواست فنی: {foundBooking.serviceTypeLabel}
                    </h2>
                  </div>
                  <div className="text-right sm:text-left">
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 block">کد پیگیری یکتا</span>
                    <span className="font-mono text-sm font-black text-[#C6580A] dark:text-[#F4B044] tracking-wider">
                      {foundBooking.trackingCode}
                    </span>
                  </div>
                </div>

                {/* Vertical Timeline */}
                <div className="relative border-r-2 border-slate-200 dark:border-slate-800 pr-5 sm:pr-6 mr-2 sm:mr-3 space-y-7">
                  <div className="relative">
                    <div className="absolute -right-[29px] sm:-right-[33px] top-1 w-4 h-4 rounded-full border-4 border-white dark:border-[#0E1E29] bg-emerald-500" />
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          درخواست با موفقیت ثبت شد
                        </span>
                        <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                          · {foundBooking.createdAt}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        درخواست عیب‌یابی شما در سامانه مرکزی شمرون تاسیسات ثبت و به کارگروه پشتیبانی فنی ارجاع داده شد.
                      </p>
                    </div>
                  </div>

                  <div className="relative">
                    <div
                      className={`absolute -right-[29px] sm:-right-[33px] top-1 w-4 h-4 rounded-full border-4 border-white dark:border-[#0E1E29] ${
                        foundBooking.status === "scheduled" || foundBooking.status === "completed"
                          ? "bg-emerald-500"
                          : "bg-slate-300 dark:bg-slate-700"
                      }`}
                    />
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-xs font-bold ${
                            foundBooking.status === "scheduled" || foundBooking.status === "completed"
                              ? "text-slate-900 dark:text-white"
                              : "text-slate-400 dark:text-slate-500"
                          }`}
                        >
                          برنامه‌ریزی اعزام تکنسین بومی
                        </span>
                        {foundBooking.status === "scheduled" && (
                          <span className="text-[11px] font-bold text-[#C6580A] dark:text-[#F4B044]">
                            · در نوبت اعزام
                          </span>
                        )}
                      </div>
                      <p
                        className={`text-xs ${
                          foundBooking.status === "scheduled" || foundBooking.status === "completed"
                            ? "text-slate-600 dark:text-slate-400"
                            : "text-slate-400 dark:text-slate-600"
                        }`}
                      >
                        تکنسین متخصص شعبه منطقه تعیین گردید. هماهنگی تلفنی نهایی جهت تطبیق زمان دقیق بازدید انجام خواهد شد.
                      </p>
                    </div>
                  </div>

                  <div className="relative">
                    <div
                      className={`absolute -right-[29px] sm:-right-[33px] top-1 w-4 h-4 rounded-full border-4 border-white dark:border-[#0E1E29] ${
                        foundBooking.status === "completed"
                          ? "bg-emerald-500"
                          : "bg-slate-300 dark:bg-slate-700"
                      }`}
                    />
                    <div className="space-y-1">
                      <span
                        className={`text-xs font-bold block ${
                          foundBooking.status === "completed"
                            ? "text-slate-900 dark:text-white"
                            : "text-slate-400 dark:text-slate-500"
                        }`}
                      >
                        انجام کامل عیب‌یابی و راه‌اندازی مجدد دستگاه
                      </span>
                      <p
                        className={`text-xs ${
                          foundBooking.status === "completed"
                            ? "text-slate-600 dark:text-slate-400"
                            : "text-slate-400 dark:text-slate-600"
                        }`}
                      >
                        سرویس یا تعمیر دستگاه به اتمام رسیده، برگه ضمانت ۶ ماهه خدمات فنی شمرون تاسیسات صادر و فاکتور نهایی تحویل گردید.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Details list card */}
                <div className="bg-slate-50 dark:bg-[#112532] rounded-xl border border-slate-200/80 dark:border-slate-800 p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 block font-bold">
                      نام مشتری و موقعیت
                    </span>
                    <div className="flex items-center gap-1.5 text-xs text-slate-900 dark:text-white font-bold">
                      <User className="w-4 h-4 text-slate-500" />
                      <span>
                        {foundBooking.fullName} (شهر {foundBooking.city})
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 block font-bold">
                      زمان ترجیحی اعزام
                    </span>
                    <div className="flex items-center gap-1.5 text-xs text-slate-900 dark:text-white font-bold">
                      <Calendar className="w-4 h-4 text-slate-500" />
                      <span>
                        {foundBooking.preferredDate} · {foundBooking.preferredTime}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1 md:col-span-2">
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 block font-bold">
                      آدرس دقیق کارگاه یا مجتمع مسکونی
                    </span>
                    <div className="flex items-start gap-1.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                      <span>{foundBooking.address}</span>
                    </div>
                  </div>

                  <div className="space-y-1 md:col-span-2 border-t border-slate-200/70 dark:border-slate-800 pt-3">
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 block font-bold">
                      شرح اشکال فنی دستگاه
                    </span>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {foundBooking.description || "توضیحات و جزئیات خاصی ثبت نشده است."}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* B: SINGLE ORDER FOUND */}
            {foundOrder && (
              <div className="space-y-7">
                <div className="bg-slate-50 dark:bg-[#112532] p-4 sm:p-5 rounded-xl border border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <span className="text-[11px] font-bold text-[#C6580A] dark:text-[#F4B044] block">
                      پیش‌فاکتور خرید تجهیزات
                    </span>
                    <h2 className="text-base font-extrabold text-slate-900 dark:text-white mt-1">
                      خریدار: {foundOrder.buyerName}
                    </h2>
                  </div>
                  <div className="text-right sm:text-left">
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
                      شماره پیش‌فاکتور رسمی
                    </span>
                    <span className="font-mono text-sm font-black text-[#C6580A] dark:text-[#F4B044] tracking-wider">
                      {foundOrder.orderId || foundOrder.id}
                    </span>
                  </div>
                </div>

                <OrderTimeline
                  status={foundOrder.status}
                  createdAt={foundOrder.createdAt}
                  orderId={foundOrder.id}
                />

                <div className="bg-slate-50 dark:bg-[#112532] rounded-xl border border-slate-200/80 dark:border-slate-800 p-5 space-y-4">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900 dark:text-white">
                    <Package className="w-4 h-4 text-[#E0680E]" />
                    <span>لیست اقلام پیش‌فاکتور</span>
                  </div>

                  <div className="divide-y divide-slate-200/70 dark:divide-slate-800">
                    {foundOrder.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex flex-wrap justify-between items-center gap-2 text-xs py-3 first:pt-0 last:pb-0"
                      >
                        <div className="space-y-0.5">
                          <span className="font-bold text-slate-900 dark:text-white block">
                            {item.persianName}
                          </span>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                            ظرفیت: {item.capacity}
                          </span>
                        </div>
                        <span className="font-bold text-slate-900 dark:text-white font-mono tabular-nums">
                          {item.quantity.toLocaleString("fa-IR-u-nu-latn")} دستگاه
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-slate-200 dark:border-slate-800 pt-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <div className="space-y-0.5">
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 block font-bold">
                        آدرس تخلیه و تحویل
                      </span>
                      <p className="text-xs text-slate-700 dark:text-slate-300 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{foundOrder.address}</span>
                      </p>
                    </div>

                    <div className="bg-white dark:bg-[#0E1E29] px-4 py-2.5 border border-slate-200 dark:border-slate-800 rounded-lg text-left">
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-bold text-right">
                        جمع کل پیش‌فاکتور
                      </span>
                      <span className="text-xs font-black text-slate-900 dark:text-white tabular-nums">
                        {formatToman(foundOrder.totalAmount)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* C: MULTIPLE RESULTS BY PHONE NUMBER SEARCH */}
            {phoneResults && (
              <div className="space-y-7">
                <div className="flex items-center gap-2 bg-[#112532] p-4 rounded-xl text-white border border-slate-800">
                  <Phone className="w-4 h-4 text-[#F4B044]" />
                  <span className="text-xs font-bold">
                    پرونده‌های یافت‌شده برای شماره همراه: <span className="font-mono">{searchValue}</span>
                  </span>
                </div>

                {phoneResults.bookings.length > 0 && (
                  <div className="space-y-3.5">
                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-[#E0680E]" />
                      <span>درخواست‌های خدمات فنی ({phoneResults.bookings.length})</span>
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {phoneResults.bookings.map((booking) => (
                        <div
                          key={booking.id}
                          className="bg-slate-50 dark:bg-[#112532] p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 space-y-3 hover:border-[#E0680E] transition-colors cursor-pointer flex flex-col justify-between"
                          onClick={() => {
                            setFoundBooking(booking);
                            setFoundOrder(null);
                            setSearchType("code");
                            setSearchValue(booking.trackingCode);
                          }}
                        >
                          <div className="flex justify-between items-start gap-2">
                            <div>
                              <span className="text-[11px] font-bold text-[#C6580A] dark:text-[#F4B044] block">
                                {booking.serviceTypeLabel}
                              </span>
                              <h4 className="text-xs font-extrabold text-slate-900 dark:text-white mt-1">
                                {booking.fullName} · شعبه {booking.city}
                              </h4>
                            </div>
                            <span className="font-mono text-[11px] font-black text-slate-700 dark:text-slate-200">
                              {booking.trackingCode}
                            </span>
                          </div>

                          <div className="text-[11px] text-slate-600 dark:text-slate-400 space-y-1">
                            <p>تاریخ ترجیحی: {booking.preferredDate}</p>
                            <p>
                              وضعیت کنونی:{" "}
                              <span className="font-bold text-slate-900 dark:text-white">
                                {booking.status === "pending" && "در انتظار بررسی اولیه"}
                                {booking.status === "scheduled" && "برنامه‌ریزی اعزام تکنسین"}
                                {booking.status === "completed" && "انجام شده"}
                              </span>
                            </p>
                          </div>

                          <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800 flex justify-end items-center gap-1 text-[11px] text-[#C6580A] dark:text-[#F4B044] font-bold">
                            <span>مشاهده وضعیت اعزام تکنسین</span>
                            <ArrowRight className="w-3.5 h-3.5 rotate-180" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {phoneResults.orders.length > 0 && (
                  <div className="space-y-3.5">
                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Receipt className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      <span>پیش‌فاکتورها و خریدهای تجهیزات ({phoneResults.orders.length})</span>
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {phoneResults.orders.map((order) => (
                        <div
                          key={order.id}
                          className="bg-slate-50 dark:bg-[#112532] p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 space-y-3 hover:border-emerald-500 transition-colors cursor-pointer flex flex-col justify-between"
                          onClick={() => {
                            setFoundOrder(order);
                            setFoundBooking(null);
                            setSearchType("code");
                            setSearchValue(order.id);
                          }}
                        >
                          <div className="flex justify-between items-start gap-2">
                            <div>
                              <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 block">
                                سفارش ساخت و خرید کالا
                              </span>
                              <h4 className="text-xs font-extrabold text-slate-900 dark:text-white mt-1">
                                {order.buyerName}
                              </h4>
                            </div>
                            <span className="font-mono text-[11px] font-black text-slate-700 dark:text-slate-200">
                              {order.id}
                            </span>
                          </div>

                          <div className="text-[11px] text-slate-600 dark:text-slate-400 space-y-1">
                            <p>تعداد اقلام: {order.items.length} ردیف</p>
                            <p>
                              وضعیت سفارش:{" "}
                              <span className="font-bold text-slate-900 dark:text-white">
                                {order.status === "pending_review" && "ثبت اولیه و بازبینی اسناد"}
                                {order.status === "in_production" && "در حال مونتاژ کارگاهی"}
                                {order.status === "shipped" && "بارگیری و ارسال کالا"}
                                {order.status === "delivered" && "تحویل نهایی در محل"}
                              </span>
                            </p>
                          </div>

                          <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800 flex justify-end items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-bold">
                            <span>نمایش جزئیات مونتاژ و کنترل کیفی کارخانه</span>
                            <ArrowRight className="w-3.5 h-3.5 rotate-180" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
