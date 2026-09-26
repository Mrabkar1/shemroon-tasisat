import React, { useState } from "react";
import { Trash2, Plus, Minus, FileText, CheckCircle, RefreshCw, ShoppingBag, Printer, Sparkles, Building, User, Phone, MapPin } from "lucide-react";
import { CartItem, Product } from "../types";
import AlertBanner from "./common/AlertBanner";

interface CartViewProps {
  cartItems: CartItem[];
  updateCartQty: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
}

export default function CartView({ cartItems, updateCartQty, removeFromCart, clearCart }: CartViewProps) {
  const [buyerName, setBuyerName] = useState("");
  const [nationalId, setNationalId] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [isInvoiceGenerated, setIsInvoiceGenerated] = useState(false);
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [orderCode, setOrderCode] = useState("");
  const [cartError, setCartError] = useState<string | null>(null);

  // Math totals
  const totalAmount = cartItems.reduce((acc, item) => {
    // Treat "Request Quote" items as 0 in pricing or standard catalog price if below 100M
    const priceToSum = item.product.price > 100000000 ? 0 : item.product.price;
    return acc + (priceToSum * item.quantity);
  }, 0);

  const containsIndustrialItems = cartItems.some(item => item.product.price > 100000000);

  const handleGenerateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    setCartError(null);
    if (cartItems.length === 0) return;

    if (!buyerName.trim() || !phone.trim() || !address.trim()) {
      setCartError("لطفاً تمامی فیلدهای الزامی (نام، شماره تماس و نشانی) را وارد نمایید.");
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
          totalAmount
        }),
      });

      const data = await response.json();
      if (data.success && data.order) {
        setOrderCode(data.order.id);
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
        <h2 className="text-xl font-bold">پیش‌فاکتور شما خالی است</h2>
        <p className="text-xs text-slate-500 dark:text-[#88A5B7] max-w-sm mx-auto leading-relaxed">
          لطفاً به بخش فروشگاه مراجعه فرمایید و ماشین‌آلات یا تجهیزات مورد نیاز پروژه خود را انتخاب و به لیست اضافه نمایید.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 animate-fade-in text-slate-900 dark:text-white">
      
      {/* Title Header */}
      <div className="text-right space-y-2 no-print">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">لیست انتخاب و درخواست پیش‌فاکتور رسمی</h1>
        <p className="text-xs text-slate-500 dark:text-[#88A5B7] leading-relaxed font-light">
          تجهیزات انتخابی خود را بازبینی نموده و با پرکردن مشخصات پروژه، پیش‌فاکتور رسمی ممهور به مهر شمرون تاسیسات را به صورت زنده صادر کنید.
        </p>
      </div>

      {!isInvoiceGenerated ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 no-print">
          
          {/* Right Column: Item List (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white dark:bg-[#0e1e29] rounded-3xl border border-slate-100 dark:border-[#88A5B7]/20 overflow-hidden shadow-sm">
              <div className="p-6 border-b border-slate-100 dark:border-[#88A5B7]/20 text-right">
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">تجهیزات و متریال‌های برگزیده</h3>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-[#88A5B7]/20">
                {cartItems.map((item) => (
                  <div key={item.product.id} className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-right">
                    
                    {/* Item title & details */}
                    <div className="space-y-1 flex-1">
                      <span className="text-[10px] bg-slate-100 dark:bg-[#112532] text-slate-600 dark:text-[#88A5B7] px-2 py-0.5 rounded-md font-semibold font-mono border border-slate-200/50 dark:border-[#88A5B7]/20">
                        {item.product.capacity}
                      </span>
                      <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">{item.product.persianName}</h4>
                      <p className="text-[10px] text-slate-400 dark:text-[#88A5B7]/70 font-light">{item.product.brand}</p>
                    </div>

                    {/* Quantity Adjustment */}
                    <div className="flex items-center space-x-reverse space-x-2.5">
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
                    <div className="text-left shrink-0">
                      <span className="text-[10px] text-slate-400 dark:text-[#88A5B7]/70 block">بهای کل:</span>
                      {item.product.price > 100000000 ? (
                        <span className="text-xs font-bold text-[#E0680E]">نیازمند استعلام مهندسی</span>
                      ) : (
                        <span className="text-xs font-bold text-slate-800 dark:text-white font-mono block">
                          {((item.product.price > 100000000 ? 0 : item.product.price) * item.quantity).toLocaleString("en-US")} تومان
                        </span>
                      )}
                    </div>

                    {/* Remove Action */}
                    <button
                      onClick={() => removeFromCart(item.product.id)}
                      className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50/50 rounded-xl transition-colors shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                  </div>
                ))}
              </div>

              {/* Reset Clear Cart and Print Quick Receipt buttons */}
              <div className="p-4 bg-slate-50 dark:bg-[#112532] border-t border-slate-100 dark:border-[#88A5B7]/20 flex justify-between items-center">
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
          </div>

          {/* Left Column: Customer Form & Generation CTA (4 cols) */}
          <div className="lg:col-span-4">
            <div className="bg-white dark:bg-[#0e1e29] p-6 sm:p-8 rounded-3xl border border-slate-100 dark:border-[#88A5B7]/20 shadow-sm space-y-6">
              <div className="text-right border-b border-slate-150 dark:border-[#88A5B7]/20 pb-4">
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">مشخصات کارفرما و صدور پیش‌فاکتور</h3>
                <p className="text-[10px] text-slate-400 dark:text-[#88A5B7]">تکمیل فیلدهای کارفرمایی جهت ثبت فاکتور رسمی قانونی لازم است.</p>
              </div>

              <form onSubmit={handleGenerateInvoice} className="space-y-4 text-right">
                
                {/* Buyer Name */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center justify-end gap-1.5">
                    نام خریدار حقیقی / حقوقی (شرکت) *
                    <User className="w-3.5 h-3.5 text-slate-400" />
                  </label>
                  <input
                    type="text"
                    placeholder="مثال: شرکت توسعه ابنیه البرز"
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 focus:border-[#E0680E] rounded-xl text-xs focus:outline-none text-right font-medium text-slate-900 dark:text-white"
                    required
                  />
                </div>

                {/* Economic / National ID */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center justify-end gap-1.5">
                    شناسه ملی / کد ملی خریدار *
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

                {/* Telephone */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center justify-end gap-1.5">
                    شماره تماس هماهنگی پیش‌فاکتور *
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
                    نشانی پروژه ارسال تجهیزات *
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
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400 dark:text-[#88A5B7]">جمع کل برودتی کاتالوگی:</span>
                    <span className="font-mono font-bold text-slate-800 dark:text-white">{totalAmount.toLocaleString("en-US")} تومان</span>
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
                    title="خطا در صدور پیش‌فاکتور"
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
                    <RefreshCw className="w-4.5 h-4.5 animate-spin" />
                  ) : (
                    <FileText className="w-4.5 h-4.5" />
                  )}
                  {submittingOrder ? "در حال ثبت پیش‌فاکتور رسمی..." : "صدور پیش‌فاکتور رسمی و معتبر"}
                </button>

              </form>
            </div>
          </div>

        </div>
      ) : (
        /* II. Official Signed Legal Invoice layout for printing or saving */
        <div className="space-y-6">
          
          {/* Action buttons on top of invoice */}
          <div className="flex justify-between items-center no-print bg-slate-100 dark:bg-[#0e1e29] p-4 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/20">
            <span className="text-xs font-semibold text-slate-600 dark:text-[#88A5B7]">
              پیش‌فاکتور رسمی شما با شماره موقت <span className="font-mono text-[#F4B044] font-bold">{orderCode}</span> با موفقیت تنظیم گردید.
            </span>
            <div className="flex gap-3">
              <button
                onClick={() => setIsInvoiceGenerated(false)}
                className="px-5 py-2 rounded-xl bg-white dark:bg-[#112532] border border-slate-300 dark:border-[#88A5B7]/30 text-slate-600 dark:text-[#88A5B7] hover:bg-slate-50 text-xs font-bold transition-colors cursor-pointer"
              >
                اصلاح فیلدها و اطلاعات
              </button>
              <button
                onClick={handlePrint}
                className="px-5 py-2 rounded-xl bg-[#E0680E] hover:bg-[#c6580a] text-white text-xs font-bold transition-all shadow-md shadow-[#E0680E]/20 flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                چاپ یا ذخیره به صورت PDF
              </button>
            </div>
          </div>

          {/* Legal Invoice Box */}
          <div className="bg-white border-2 border-slate-800 p-8 sm:p-12 shadow-lg text-right text-slate-900 rounded-3xl print-container print:border-0 print:shadow-none font-sans">
            
            {/* Invoice Top Header */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 items-center border-b-2 border-slate-800 pb-6 mb-6">
              <div className="text-right space-y-1">
                <span className="text-[10px] text-slate-500 block">شماره پیش‌فاکتور: <span className="font-mono text-slate-900 font-bold">{orderCode}</span></span>
                <span className="text-[10px] text-slate-500 block">تاریخ صدور: <span className="font-mono text-slate-900 font-bold">1405/04/06</span></span>
                <span className="text-[10px] text-slate-500 block">اعتبار پیش‌فاکتور: <span className="font-mono text-slate-900 font-bold">7 روز کاری</span></span>
              </div>
              <div className="text-center space-y-1">
                <h2 className="text-lg sm:text-xl font-extrabold tracking-tight">پیش‌فاکتور رسمی فروش کالا</h2>
                <span className="text-[10px] text-slate-500 block">مجموعه شمرون تاسیسات</span>
                <span className="text-[9px] text-slate-400 block">شماره ثبت: 482319 • شناسه ملی: 1010483729</span>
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
              <div className="space-y-1 bg-slate-50 p-4 rounded-xl border border-slate-200/50">
                <h4 className="font-bold text-slate-900 text-xs border-r-2 border-slate-800 pr-1.5 mb-1.5">مشخصات فروشنده (شمرون تاسیسات):</h4>
                <p><span className="text-slate-500">نام حقیقی/حقوقی:</span> <span className="font-semibold text-slate-800">مجموعه شمرون تاسیسات</span></p>
                <p><span className="text-slate-500">شماره ثبت / شناسه ملی:</span> <span className="font-mono text-slate-800">482319 / 1010483729</span></p>
                <p><span className="text-slate-500">نشانی پستی:</span> <span className="text-slate-800">تهران، بلوار جردن، بالاتر از خیابان دستگردی، پلاک 19</span></p>
                <p><span className="text-slate-500">تلفن تماس:</span> <span className="font-mono text-slate-800">021-33003658</span></p>
              </div>

              {/* Buyer details */}
              <div className="space-y-1 bg-slate-50 p-4 rounded-xl border border-slate-200/50">
                <h4 className="font-bold text-slate-900 text-xs border-r-2 border-[#E0680E] pr-1.5 mb-1.5">مشخصات خریدار (کارفرمای محترم):</h4>
                <p><span className="text-slate-500">نام حقیقی/حقوقی:</span> <span className="font-semibold text-slate-800">{buyerName}</span></p>
                <p><span className="text-slate-500">شناسه ملی / کد ملی:</span> <span className="font-mono text-slate-800">{nationalId}</span></p>
                <p><span className="text-slate-500">نشانی پروژه:</span> <span className="text-slate-800">{address}</span></p>
                <p><span className="text-slate-500">تلفن تماس هماهنگی:</span> <span className="font-mono text-slate-800">{phone}</span></p>
              </div>
            </div>

            {/* Invoice Items Table */}
            <div className="overflow-x-auto mb-6">
              <table className="w-full border-collapse border border-slate-800 text-xs">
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
                        <span className="block text-[10px] text-slate-400 font-light mt-0.5">{item.product.description}</span>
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
              <div className="space-y-1.5 text-slate-500 font-light">
                <h5 className="font-bold text-slate-900 text-xs">شرایط و ضوابط رسمی پیش‌فاکتور:</h5>
                <p>1. تحویل تجهیزات حداکثر 14 روز کاری پس از واریز پیش‌پرداخت 50 درصدی و تاییدیه نقشه‌های ابعادی می‌باشد.</p>
                <p>2. کلیه ماشین‌آلات و دستگاه‌های برودتی مشمول خدمات راه‌اندازی مهندسی رایگان و 2 سال گارانتی کتبی می‌باشند.</p>
                <p>3. واریز مبالغ پیش‌فاکتور صرفاً به حساب جاری شماره <span className="font-mono font-bold text-slate-700">4890-8312-90</span> بانک تجارت شعبه جردن به نام شمرون تاسیسات صورت گیرد.</p>
              </div>

              {/* Signatures & Stamp */}
              <div className="flex justify-between items-center sm:pl-12 pt-8 sm:pt-0">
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
                    <span className="font-mono text-[7px] text-[#E0680E]/80 block mt-1">27 JUN 2026</span>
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
            تهران، بلوار جردن، بالاتر از خیابان دستگردی، پلاک 19 • تلفن تماس: 021-33003658 • وب‌سایت رسمی مجموعه شمرون تاسیسات
          </div>

        </div>
      )}

    </div>
  );
}
