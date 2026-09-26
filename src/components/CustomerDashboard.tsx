import React, { useState, useEffect } from "react";
import { User, Order, ServiceBooking } from "../types";
import {
  User as UserIcon,
  ShoppingBag,
  Wrench,
  Clock,
  CheckCircle2,
  AlertCircle,
  Truck,
  Phone,
  Calendar,
  MapPin,
  FileText,
  LogOut,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  ChevronRight,
  ExternalLink,
  Plus,
  RefreshCw,
  Eye,
  X
} from "lucide-react";

interface CustomerDashboardProps {
  user: User | null;
  setCurrentTab: (tab: string) => void;
  onLogout: () => void;
}

export default function CustomerDashboard({
  user,
  setCurrentTab,
  onLogout,
}: CustomerDashboardProps) {
  const [activeTab, setActiveTab] = useState<"orders" | "services" | "new_request">("orders");
  const [orders, setOrders] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);

  // New Service Request form in customer dashboard
  const [serviceFullName, setServiceFullName] = useState(user?.displayName || "");
  const [servicePhone, setServicePhone] = useState(user?.phoneNumber || "09121234567");
  const [serviceCity, setServiceCity] = useState("تهران");
  const [serviceType, setServiceType] = useState("maintenance");
  const [serviceAddress, setServiceAddress] = useState("");
  const [serviceDesc, setServiceDesc] = useState("");
  const [isSubmittingService, setIsSubmittingService] = useState(false);
  const [submitSuccessCode, setSubmitSuccessCode] = useState<string | null>(null);

  const fetchCustomerData = async () => {
    setIsLoading(true);
    try {
      const [ordersRes, bookingsRes] = await Promise.all([
        fetch("/api/admin/orders"),
        fetch("/api/admin/service-bookings"),
      ]);
      if (ordersRes.ok) {
        const data = await ordersRes.json();
        setOrders(data.orders || []);
      }
      if (bookingsRes.ok) {
        const data = await bookingsRes.json();
        setBookings(data.bookings || []);
      }
    } catch (err) {
      console.error("Failed to load customer data", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomerData();
  }, []);

  const handleCreateServiceRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingService(true);
    try {
      const res = await fetch("/api/service-booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: serviceFullName,
          phoneNumber: servicePhone,
          city: serviceCity,
          serviceType,
          serviceTypeLabel: serviceType === "maintenance" ? "سرویس دوره‌ای زنت / چیلر" : "تعمیرات فوری",
          address: serviceAddress,
          description: serviceDesc,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSubmitSuccessCode(data.booking.trackingCode);
        fetchCustomerData();
      }
    } catch (err) {
      console.error("Failed to submit service request", err);
    } finally {
      setIsSubmittingService(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#09151d] text-right dir-rtl py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">

        {/* Customer Portal Banner */}
        <div className="bg-gradient-to-r from-blue-900/30 via-slate-900/50 to-indigo-950/30 border border-blue-500/20 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-300 shadow-lg">
          <div className="flex items-center gap-3 text-right">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-400 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-white block text-sm">
                پنل اختصاصی مشتریان شمرون تاسیسات و آرون تهویه
              </span>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                در این بخش می‌توانید وضعیت سفارشات، درخواست‌های سرویس و فاکتورهای خود را مدیریت و پیگیری نمایید.
              </p>
            </div>
          </div>
        </div>

        {/* Customer Profile Card */}
        <div className="bg-[#112532] text-white p-6 sm:p-8 rounded-3xl border border-[#88A5B7]/25 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-64 h-64 bg-[#E0680E]/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#E0680E] to-[#F4B044] text-white font-black text-2xl flex items-center justify-center shadow-lg shadow-[#E0680E]/25">
                {user?.displayName ? user.displayName.slice(0, 1).toUpperCase() : "U"}
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-black text-white">
                    {user?.displayName || "مشتری گرامی"}
                  </h1>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    مشتری تاییدشده
                  </span>
                </div>
                <p className="text-xs text-[#88A5B7]">
                  {user?.email || "customer@shemron-tasisat.ir"} • دسترسی مشتری ویژه به خدمات و پیگیری سفارشات
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={onLogout}
                className="px-4 py-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>خروج از حساب</span>
              </button>
              <button
                onClick={() => setCurrentTab("store")}
                className="px-5 py-2.5 bg-[#E0680E] hover:bg-[#c6580a] text-white rounded-xl text-xs font-bold shadow-lg shadow-[#E0680E]/25 flex items-center gap-2 transition-all cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>خرید تجهیزات جدید</span>
              </button>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-[#88A5B7]/20 text-center">
            <div className="bg-[#183142] p-3 rounded-2xl border border-[#88A5B7]/20">
              <span className="text-[11px] text-[#88A5B7] block">سفارشات ثبت‌شده</span>
              <span className="text-xl font-bold font-mono text-emerald-400">{orders.length} فقره</span>
            </div>
            <div className="bg-[#183142] p-3 rounded-2xl border border-[#88A5B7]/20">
              <span className="text-[11px] text-[#88A5B7] block">نوبت‌های اعزام سرویس</span>
              <span className="text-xl font-bold font-mono text-indigo-400">{bookings.length} نوبت</span>
            </div>
            <div className="bg-[#183142] p-3 rounded-2xl border border-[#88A5B7]/20">
              <span className="text-[11px] text-[#88A5B7] block">پشتیبانی ۲۴ ساعته</span>
              <span className="text-xl font-bold text-[#F4B044]">فعال</span>
            </div>
            <div className="bg-[#183142] p-3 rounded-2xl border border-[#88A5B7]/20">
              <span className="text-[11px] text-[#88A5B7] block">گارانتی محصولات</span>
              <span className="text-xl font-bold text-cyan-400">۲۴ ماه طلایی</span>
            </div>
          </div>
        </div>

        {/* Customer Nav Tabs */}
        <div className="flex items-center gap-3 overflow-x-auto pb-2 border-b border-slate-200 dark:border-slate-800">
          <button
            onClick={() => setActiveTab("orders")}
            className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              activeTab === "orders"
                ? "bg-[#E0680E] text-white shadow-lg shadow-[#E0680E]/20"
                : "bg-white dark:bg-[#112532] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#183142]"
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>سفارشات و پیش‌فاکتورهای من ({orders.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("services")}
            className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              activeTab === "services"
                ? "bg-[#E0680E] text-white shadow-lg shadow-[#E0680E]/20"
                : "bg-white dark:bg-[#112532] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#183142]"
            }`}
          >
            <Wrench className="w-4 h-4" />
            <span>درخواست‌های اعزام تکنسین ({bookings.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("new_request")}
            className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              activeTab === "new_request"
                ? "bg-emerald-600 text-white shadow-lg shadow-emerald-600/20"
                : "bg-white dark:bg-[#112532] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#183142]"
            }`}
          >
            <Plus className="w-4 h-4" />
            <span>ثبت درخواست سرویس یا تعمیر جدید</span>
          </button>
        </div>

        {/* Tab 1: Orders */}
        {activeTab === "orders" && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="bg-white dark:bg-[#112532] p-12 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 text-center space-y-4">
                <ShoppingBag className="w-12 h-12 text-slate-400 mx-auto" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">هنوز سفارشی ثبت نکرده‌اید</h3>
                <p className="text-xs text-slate-500 dark:text-[#88A5B7]">
                  برای سفارش دستگاه زنت آرون تهویه، چیلر، پکیج یا قطعات مصرفی به فروشگاه مراجعه فرمایید.
                </p>
                <button
                  onClick={() => setCurrentTab("store")}
                  className="px-6 py-2.5 bg-[#E0680E] text-white text-xs font-bold rounded-xl shadow-md cursor-pointer hover:bg-[#c6580a]"
                >
                  مشاهده کاتالوگ و خرید
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {orders.map((order: any) => (
                  <div
                    key={order.id}
                    className="bg-white dark:bg-[#112532] p-6 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-md space-y-4"
                  >
                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                      <div>
                        <span className="font-mono font-bold text-xs text-[#F4B044] block">{order.id}</span>
                        <span className="text-[10px] text-slate-400 block">{order.createdAt}</span>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold ${
                        order.status === "delivered"
                          ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                          : order.status === "in_production"
                          ? "bg-blue-500/10 text-blue-500 border border-blue-500/20"
                          : "bg-amber-500/10 text-amber-500 border border-amber-500/20"
                      }`}>
                        {order.status === "delivered" ? "تحویل شده" : order.status === "in_production" ? "در خط مونتاژ کارخانه" : "در انتظار بررسی فروش"}
                      </span>
                    </div>

                    <div className="space-y-2">
                      {order.items?.map((item: any, idx: number) => (
                        <div key={idx} className="flex justify-between items-center text-xs">
                          <span className="font-bold text-slate-900 dark:text-white">{item.persianName}</span>
                          <span className="font-mono text-emerald-500 font-bold">{Number(item.price).toLocaleString("fa-IR-u-nu-latn")} ت</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                      <div>
                        <span className="text-slate-400 block text-[10px]">مبلغ کل:</span>
                        <span className="font-black text-sm text-slate-900 dark:text-white font-mono">
                          {Number(order.totalAmount).toLocaleString("fa-IR-u-nu-latn")} تومان
                        </span>
                      </div>
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="px-3.5 py-2 bg-slate-100 dark:bg-[#183142] hover:bg-slate-200 dark:hover:bg-[#234358] text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all"
                      >
                        <Eye className="w-3.5 h-3.5 text-[#F4B044]" />
                        <span>مشاهده پیش‌فاکتور</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Service Bookings */}
        {activeTab === "services" && (
          <div className="space-y-4">
            {bookings.length === 0 ? (
              <div className="bg-white dark:bg-[#112532] p-12 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 text-center space-y-4">
                <Wrench className="w-12 h-12 text-slate-400 mx-auto" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">درخواست سرویسی ثبت نشده است</h3>
                <p className="text-xs text-slate-500 dark:text-[#88A5B7]">
                  جهت اعزام کارشناس فنی، اسیدشویی، راه‌اندازی فصلی یا عیب‌یابی فرم اعزام را پر کنید.
                </p>
                <button
                  onClick={() => setActiveTab("new_request")}
                  className="px-6 py-2.5 bg-emerald-600 text-white text-xs font-bold rounded-xl shadow-md cursor-pointer hover:bg-emerald-700"
                >
                  ثبت نوبت اعزام سرویسکار
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {bookings.map((b: any) => (
                  <div
                    key={b.id}
                    className="bg-white dark:bg-[#112532] p-6 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-md space-y-4"
                  >
                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                      <div>
                        <span className="font-bold text-xs text-slate-900 dark:text-white block">{b.serviceTypeLabel}</span>
                        <span className="text-[10px] text-slate-400 font-mono block">کد رهگیری: {b.trackingCode}</span>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold ${
                        b.status === "completed"
                          ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                          : b.status === "scheduled"
                          ? "bg-blue-500/10 text-blue-500 border border-blue-500/20"
                          : "bg-amber-500/10 text-amber-500 border border-amber-500/20"
                      }`}>
                        {b.status === "completed" ? "انجام شد" : b.status === "scheduled" ? "تکنسین اعزام شد" : "در صف اعزام"}
                      </span>
                    </div>

                    <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-[#F4B044]" />
                        <span>تاریخ درخواستی: {b.preferredDate || "در اسرع وقت"} ({b.preferredTime})</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span className="truncate">{b.city} - {b.address}</span>
                      </div>
                      {b.assignedTechnician && (
                        <div className="p-2 bg-slate-50 dark:bg-[#183142] rounded-xl text-[11px] text-indigo-400 font-bold flex items-center gap-2">
                          <UserIcon className="w-3.5 h-3.5" />
                          <span>تکنسین مسئول: {b.assignedTechnician}</span>
                        </div>
                      )}
                    </div>

                    <div className="pt-2 flex justify-between items-center text-[11px] text-slate-400">
                      <span>ثبت شده در: {b.createdAt}</span>
                      <button
                        onClick={() => setCurrentTab("track")}
                        className="text-[#E0680E] hover:underline font-bold flex items-center gap-1"
                      >
                        <span>پیگیری آنلاین</span>
                        <ChevronRight className="w-3.5 h-3.5 rotate-180" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: New Service Request */}
        {activeTab === "new_request" && (
          <div className="bg-white dark:bg-[#112532] p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-xl space-y-6">
            <div className="space-y-1">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                ثبت درخواست جدید اعزام تکنسین و سرویسکار
              </h3>
              <p className="text-xs text-slate-500 dark:text-[#88A5B7]">
                کارشناسان فنی شمرون تاسیسات حداکثر ظرف ۲ ساعت با شما تماس حاصل خواهند نمود.
              </p>
            </div>

            {submitSuccessCode ? (
              <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-6 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
                <h4 className="text-base font-bold text-white">درخواست شما با موفقیت ثبت شد</h4>
                <p className="text-xs text-slate-300">
                  کد رهگیری اختصاصی شما:
                </p>
                <div className="inline-block px-5 py-2.5 bg-[#183142] text-[#F4B044] font-mono font-black text-lg rounded-xl border border-[#88A5B7]/30">
                  {submitSuccessCode}
                </div>
                <div className="pt-2">
                  <button
                    onClick={() => {
                      setSubmitSuccessCode(null);
                      setActiveTab("services");
                    }}
                    className="px-5 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold cursor-pointer hover:bg-emerald-700"
                  >
                    مشاهده در لیست درخواست‌های من
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleCreateServiceRequest} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-[#88A5B7] mb-1.5">
                      نام و نام خانوادگی متقاضی:
                    </label>
                    <input
                      type="text"
                      required
                      value={serviceFullName}
                      onChange={(e) => setServiceFullName(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-4 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F4B044]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-[#88A5B7] mb-1.5">
                      شماره تماس همراه:
                    </label>
                    <input
                      type="tel"
                      required
                      value={servicePhone}
                      onChange={(e) => setServicePhone(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-4 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F4B044] font-mono text-left dir-ltr"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-[#88A5B7] mb-1.5">
                      شهر / منطقه:
                    </label>
                    <input
                      type="text"
                      required
                      value={serviceCity}
                      onChange={(e) => setServiceCity(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-4 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F4B044]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-[#88A5B7] mb-1.5">
                      نوع خدمات مورد نیاز:
                    </label>
                    <select
                      value={serviceType}
                      onChange={(e) => setServiceType(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-4 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F4B044]"
                    >
                      <option value="maintenance">سرویس دوره‌ای زنت / چیلر / پکیج</option>
                      <option value="repair">تعمیرات و تعویض قطعات (فن کویل، پمپ)</option>
                      <option value="installation">نصب و راه‌اندازی دستگاه زنت جدید</option>
                      <option value="piping">لوله‌کشی و نصب فن‌کویل و رادیاتور</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-[#88A5B7] mb-1.5">
                    آدرس محل پروژه / ساختمان:
                  </label>
                  <input
                    type="text"
                    required
                    value={serviceAddress}
                    onChange={(e) => setServiceAddress(e.target.value)}
                    placeholder="تهران، خیابان، پلاک، واحد..."
                    className="w-full bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-4 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F4B044]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-[#88A5B7] mb-1.5">
                    توضیحات ایراد یا نیاز فنی:
                  </label>
                  <textarea
                    rows={3}
                    value={serviceDesc}
                    onChange={(e) => setServiceDesc(e.target.value)}
                    placeholder="مثلا: صدای ناهنجار فن، نیاز به تعویض پد سلولزی یا شستشوی کویل آبگرم..."
                    className="w-full bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl p-3 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F4B044]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmittingService}
                  className="w-full sm:w-auto px-8 py-3 bg-[#E0680E] hover:bg-[#c6580a] text-white font-bold text-xs rounded-xl shadow-lg shadow-[#E0680E]/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isSubmittingService ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Wrench className="w-4 h-4" />}
                  <span>ثبت و صدور کد رهگیری اعزام</span>
                </button>
              </form>
            )}
          </div>
        )}

      </div>

      {/* MODAL: VIEW ORDER PRE-INVOICE */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-3xl p-6 sm:p-8 w-full max-w-xl space-y-6 text-right dir-rtl shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                پیش‌فاکتور رسمی سفارش ({selectedOrder.id})
              </h3>
              <button onClick={() => setSelectedOrder(null)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-400">اقلام ثبت‌شده:</h4>
              {selectedOrder.items?.map((it: any, idx: number) => (
                <div key={idx} className="bg-slate-50 dark:bg-[#183142] p-3 rounded-xl flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-slate-900 dark:text-white block">{it.persianName}</span>
                    <span className="text-[10px] text-slate-400 font-mono block">ظرفیت: {it.capacity} • تعداد: {it.quantity || 1}</span>
                  </div>
                  <span className="font-mono font-bold text-emerald-500">{Number(it.price).toLocaleString("fa-IR-u-nu-latn")} تومان</span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800">
              <span className="text-xs text-slate-400">مبلغ کل قابل پرداخت:</span>
              <span className="text-lg font-black text-emerald-500 font-mono">
                {Number(selectedOrder.totalAmount).toLocaleString("fa-IR-u-nu-latn")} تومان
              </span>
            </div>

            <div className="text-center pt-2">
              <button
                onClick={() => setSelectedOrder(null)}
                className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold cursor-pointer"
              >
                بستن پنجره
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
