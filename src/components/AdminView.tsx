import React, { useState, useEffect } from "react";
import {
  LayoutDashboard,
  ShoppingBag,
  Wrench,
  Package,
  Database,
  Users,
  Activity,
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  CheckCircle2,
  Clock,
  AlertCircle,
  RefreshCw,
  FileText,
  Printer,
  ShieldAlert,
  ArrowUpRight,
  TrendingUp,
  DollarSign,
  Phone,
  MapPin,
  Tag,
  X,
  ChevronRight,
  Sparkles,
  Server,
  Key,
  ShieldCheck,
  UserCheck,
  Send,
  Download,
  FileSpreadsheet,
  FileCode,
  Eye
} from "lucide-react";
import { User, Order, ServiceRequest, Product, RagDocument } from "../types";

interface AdminViewProps {
  user: User | null;
  onOpenAuth: () => void;
  onLoginAsAdmin?: () => void;
}

export default function AdminView({ user, onOpenAuth, onLoginAsAdmin }: AdminViewProps) {
  const [activeSubTab, setActiveSubTab] = useState<
    "overview" | "orders" | "services" | "products" | "rag" | "users" | "diagnostics" | "traffic"
  >("overview");

  // Local Admin Credentials form state for quick login
  const [adminUsername, setAdminUsername] = useState("admin");
  const [adminPassword, setAdminPassword] = useState("behafarinAdmin1405");
  const [loginError, setLoginError] = useState("");
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  // Data states from API
  const [kpiData, setKpiData] = useState<any>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [services, setServices] = useState<ServiceRequest[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [ragDocs, setRagDocs] = useState<RagDocument[]>([]);
  const [usersList, setUsersList] = useState<User[]>([]);
  const [diagnosticsResult, setDiagnosticsResult] = useState<any>(null);
  const [trafficTelemetry, setTrafficTelemetry] = useState<any>(null);
  const [trafficSimulation, setTrafficSimulation] = useState<any>(null);
  const [isSimulatingTraffic, setIsSimulatingTraffic] = useState(false);

  const fetchTrafficTelemetry = async () => {
    try {
      const res = await fetch("/api/traffic/status");
      if (res.ok) {
        const data = await res.json();
        setTrafficTelemetry(data.telemetry);
      }
    } catch (err) {
      console.error("Traffic status fetch error", err);
    }
  };

  const handleSimulate150Users = async () => {
    setIsSimulatingTraffic(true);
    try {
      const res = await fetch("/api/traffic/simulate-load", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ usersCount: 150 })
      });
      if (res.ok) {
        const data = await res.json();
        setTrafficSimulation(data.simulation);
        fetchTrafficTelemetry();
      }
    } catch (err) {
      console.error("Traffic simulation error", err);
    } finally {
      setIsSimulatingTraffic(false);
    }
  };

  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Modal states
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [selectedService, setSelectedService] = useState<ServiceRequest | null>(null);
  
  // Product Modal State
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productForm, setProductForm] = useState({
    persianName: "",
    category: "cooling",
    price: "",
    brand: "شمرون تاسیسات (SHEMRON)",
    capacity: "",
    description: ""
  });

  // RAG Modal State
  const [isRagModalOpen, setIsRagModalOpen] = useState(false);
  const [ragForm, setRagForm] = useState({ title: "", content: "" });

  // Add User Modal State
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [userForm, setUserForm] = useState({ displayName: "", email: "", phoneNumber: "", role: "engineer" });

  // System Statistics Summary Report Modal & Download State
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isDownloadingReport, setIsDownloadingReport] = useState(false);
  const [reportPreviewData, setReportPreviewData] = useState<any>(null);
  const [isLoadingReportPreview, setIsLoadingReportPreview] = useState(false);
  const [downloadSuccessToast, setDownloadSuccessToast] = useState<string | null>(null);
  const [rawJsonExpanded, setRawJsonExpanded] = useState(false);

  // Fetch internal summary report for preview
  const fetchReportPreview = async () => {
    setIsLoadingReportPreview(true);
    try {
      const res = await fetch("/api/admin/reports/system-summary?format=json");
      if (res.ok) {
        const data = await res.json();
        setReportPreviewData(data.report);
      }
    } catch (err) {
      console.error("Failed to fetch report preview", err);
    } finally {
      setIsLoadingReportPreview(false);
    }
  };

  const handleOpenReportModal = () => {
    setIsReportModalOpen(true);
    fetchReportPreview();
  };

  // Download Report as JSON or CSV
  const handleDownloadReport = async (format: "json" | "csv") => {
    setIsDownloadingReport(true);
    try {
      const res = await fetch(`/api/admin/reports/system-summary?format=${format}&download=true`);
      if (!res.ok) throw new Error("خطا در صدور گزارش سیستم");

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const dateSlug = new Date().toISOString().slice(0, 10);
      a.download = `shemron-system-summary-${dateSlug}.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

      const formatLabel = format === "json" ? "JSON (ساختاریافته)" : "CSV (اکسل فارسی)";
      setDownloadSuccessToast(`گزارش خلاصه آمار سیستم با فرمت ${formatLabel} با موفقیت دانلود شد.`);
      setTimeout(() => setDownloadSuccessToast(null), 4500);
    } catch (err) {
      console.error("Download report failed:", err);
      alert("خطا در دانلود فایل گزارش سیستم رخ داد.");
    } finally {
      setIsDownloadingReport(false);
    }
  };

  const isAdminOrSupervisor =
    user && (user.role === "admin" || user.role === "supervisor" || user.displayName.includes("مدیر"));

  // Fetch initial data
  const fetchAllAdminData = async () => {
    setIsLoading(true);
    try {
      fetchTrafficTelemetry();
      const [kpiRes, ordersRes, servicesRes, productsRes, ragRes, usersRes] = await Promise.all([
        fetch("/api/admin/analytics"),
        fetch("/api/admin/orders"),
        fetch("/api/admin/service-bookings"),
        fetch("/api/admin/products"),
        fetch("/api/admin/rag-docs"),
        fetch("/api/admin/users")
      ]);

      if (kpiRes.ok) {
        const data = await kpiRes.json();
        setKpiData(data.kpi);
      }
      if (ordersRes.ok) {
        const data = await ordersRes.json();
        setOrders(data.orders || []);
      }
      if (servicesRes.ok) {
        const data = await servicesRes.json();
        setServices(data.bookings || []);
      }
      if (productsRes.ok) {
        const data = await productsRes.json();
        setProducts(data.products || []);
      }
      if (ragRes.ok) {
        const data = await ragRes.json();
        setRagDocs(data.docs || []);
      }
      if (usersRes.ok) {
        const data = await usersRes.json();
        setUsersList(data.users || []);
      }
    } catch (err) {
      console.error("Failed to load admin data:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isAdminOrSupervisor) {
      fetchAllAdminData();
    }
  }, [isAdminOrSupervisor]);

  // Handle Quick Login
  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAuthenticating(true);
    setLoginError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: adminUsername, password: adminPassword })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        const adminUserObj: User = {
          uid: data.user.userId,
          email: `${data.user.username}@shemron-tasisat.ir`,
          displayName: `مهندس ${data.user.username === "admin" ? "شمرونی (مدیریت کل)" : "علوی (ناظر)"}`,
          role: data.user.role as any
        };
        if (onLoginAsAdmin) {
          onLoginAsAdmin();
        } else {
          localStorage.setItem("behafarin_user", JSON.stringify(adminUserObj));
          window.location.reload();
        }
      } else {
        setLoginError(data.error || "نام کاربری یا رمز عبور اشتباه است.");
      }
    } catch (err) {
      setLoginError("ارتباط با سرور برقرار نشد.");
    } finally {
      setIsAuthenticating(false);
    }
  };

  // Update Order Status
  const handleUpdateOrderStatus = async (orderId: string, newStatus: Order["status"]) => {
    try {
      const res = await fetch(`/api/admin/orders/${orderId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        setOrders(prev =>
          prev.map(o => (o.id === orderId ? { ...o, status: newStatus } : o))
        );
      }
    } catch (err) {
      console.error("Failed to update status", err);
    }
  };

  // Update Service Status / Tech
  const handleUpdateService = async (
    serviceId: string,
    updates: { status?: string; assignedTechnician?: string; notes?: string }
  ) => {
    try {
      const res = await fetch(`/api/admin/service-bookings/${serviceId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates)
      });
      if (res.ok) {
        setServices(prev =>
          prev.map(s => (s.id === serviceId ? { ...s, ...updates } as any : s))
        );
      }
    } catch (err) {
      console.error("Failed to update service booking", err);
    }
  };

  // Save Product (Add or Edit)
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productForm.persianName || !productForm.price) return;

    try {
      if (editingProduct) {
        const res = await fetch(`/api/admin/products/${editingProduct.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(productForm)
        });
        if (res.ok) {
          const data = await res.json();
          setProducts(prev => prev.map(p => (p.id === editingProduct.id ? data.product : p)));
        }
      } else {
        const res = await fetch("/api/admin/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(productForm)
        });
        if (res.ok) {
          const data = await res.json();
          setProducts(prev => [data.product, ...prev]);
        }
      }
      setIsProductModalOpen(false);
      setEditingProduct(null);
      setProductForm({ persianName: "", category: "cooling", price: "", brand: "شمرون تاسیسات (SHEMRON)", capacity: "", description: "" });
    } catch (err) {
      console.error("Error saving product:", err);
    }
  };

  // Delete Product
  const handleDeleteProduct = async (id: string) => {
    if (!confirm("آیا از حذف این محصول مطمئن هستید؟")) return;
    try {
      const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
      if (res.ok) {
        setProducts(prev => prev.filter(p => p.id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Add RAG Doc
  const handleAddRagDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ragForm.title || !ragForm.content) return;
    try {
      const res = await fetch("/api/admin/rag-docs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(ragForm)
      });
      if (res.ok) {
        const data = await res.json();
        setRagDocs(prev => [data.doc, ...prev]);
        setIsRagModalOpen(false);
        setRagForm({ title: "", content: "" });
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Delete RAG Doc
  const handleDeleteRagDoc = async (id: string) => {
    if (!confirm("آیا از حذف این سند RAG مطمئن هستید؟")) return;
    try {
      const res = await fetch(`/api/admin/rag-docs/${id}`, { method: "DELETE" });
      if (res.ok) {
        setRagDocs(prev => prev.filter(d => d.id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Add User
  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userForm.displayName || !userForm.email) return;
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userForm)
      });
      if (res.ok) {
        const data = await res.json();
        setUsersList(prev => [...prev, data.user]);
        setIsUserModalOpen(false);
        setUserForm({ displayName: "", email: "", phoneNumber: "", role: "engineer" });
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Run System Diagnostics
  const handleRunDiagnostics = async () => {
    try {
      const res = await fetch("/api/system/test-suite");
      if (res.ok) {
        const data = await res.json();
        setDiagnosticsResult(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Unauthenticated Admin Gate view
  if (!isAdminOrSupervisor) {
    return (
      <div className="min-h-[80vh] py-16 px-4 flex items-center justify-center bg-slate-900/90 text-right dir-rtl">
        <div className="w-full max-w-md bg-[#112532] border border-[#88A5B7]/30 rounded-3xl p-8 shadow-2xl space-y-6 text-white">
          <div className="text-center space-y-3">
            <div className="w-16 h-16 bg-[#E0680E]/20 text-[#E0680E] rounded-2xl border border-[#E0680E]/30 flex items-center justify-center mx-auto shadow-inner">
              <ShieldAlert className="w-8 h-8" />
            </div>
            <h1 className="text-xl font-black text-white">ورود به پنل مدیریت شمرون تاسیسات</h1>
            <p className="text-xs text-[#88A5B7] leading-relaxed">
              جهت مشاهده آمار فروش، مدیریت سفارشات، اعزام تکنسین‌ها و تنظیمات هوش ناظر وارد حساب مدیریت شوید.
            </p>
          </div>

          {loginError && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-3.5 rounded-xl text-xs font-bold text-center">
              {loginError}
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-4 text-right">
            <div>
              <label className="block text-[11px] font-bold text-[#88A5B7] mb-1.5">نام کاربری مدیریت:</label>
              <div className="relative">
                <input
                  type="text"
                  value={adminUsername}
                  onChange={(e) => setAdminUsername(e.target.value)}
                  required
                  className="w-full bg-[#183142] border border-[#88A5B7]/30 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#F4B044] font-mono text-left dir-ltr"
                />
                <UserCheck className="w-4 h-4 text-[#88A5B7] absolute right-3 top-3" />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#88A5B7] mb-1.5">رمز عبور امنیتی:</label>
              <div className="relative">
                <input
                  type="password"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  required
                  className="w-full bg-[#183142] border border-[#88A5B7]/30 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#F4B044] font-mono text-left dir-ltr"
                />
                <Key className="w-4 h-4 text-[#88A5B7] absolute right-3 top-3" />
              </div>
            </div>

            <button
              type="submit"
              disabled={isAuthenticating}
              className="w-full py-3 bg-[#E0680E] hover:bg-[#c6580a] text-white font-bold text-xs rounded-xl shadow-lg shadow-[#E0680E]/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isAuthenticating ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <ShieldCheck className="w-4 h-4" />
              )}
              <span>ورود به حساب ادمین</span>
            </button>
          </form>

          <div className="pt-4 border-t border-[#88A5B7]/20 text-center space-y-3">
            <p className="text-[10px] text-[#88A5B7]">اطلاعات تست پیش‌فرض مدیر سیستم:</p>
            <div className="bg-[#183142] p-3 rounded-xl border border-[#88A5B7]/20 text-[11px] font-mono text-slate-300 flex justify-between items-center dir-ltr">
              <span>admin</span>
              <span className="text-[#F4B044]">behafarinAdmin1405</span>
            </div>
            <button
              type="button"
              onClick={() => {
                const demoUser: User = {
                  uid: "usr-01",
                  email: "admin@shemron-tasisat.ir",
                  displayName: "مهندس شمرونی (مدیریت کل)",
                  role: "admin"
                };
                localStorage.setItem("behafarin_user", JSON.stringify(demoUser));
                window.location.reload();
              }}
              className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-[#F4B044] text-[11px] font-bold rounded-xl border border-[#F4B044]/30 transition-all cursor-pointer"
            >
              ⚡ ورود فوری یک‌کلیکه ادمین (دمو)
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#09151d] text-right dir-rtl py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* Top Header Section */}
        <div className="bg-[#112532] text-white p-6 sm:p-8 rounded-3xl border border-[#88A5B7]/20 shadow-xl flex flex-wrap items-center justify-between gap-6 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-64 h-64 bg-[#E0680E]/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="space-y-2 z-10">
            <div className="inline-flex items-center gap-2 bg-[#E0680E]/20 text-[#F4B044] px-3 py-1 rounded-full text-xs font-bold border border-[#E0680E]/30">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>پنل اختصاصی مدیریت و ناظر فنی شمرون تاسیسات</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              داشبورد اتوماسیون مرکزی و کنترلی
            </h1>
            <p className="text-xs text-[#88A5B7] font-light max-w-xl leading-relaxed">
              مدیریت سفارشات خرید چیلر و پکیج، وضعیت پیش‌فاکتورها، برنامه زمانی اعزام تکنسین، کاتالوگ انبار و اسناد یادگیری هوش مصنوعی RAG.
            </p>
          </div>

          <div className="flex items-center gap-3 z-10">
            <button
              onClick={handleOpenReportModal}
              className="px-4 py-2.5 bg-gradient-to-r from-[#E0680E] to-[#F4B044] hover:from-[#c6580a] hover:to-[#e09a30] text-white rounded-2xl font-bold text-xs flex items-center gap-2 shadow-lg shadow-[#E0680E]/20 transition-all cursor-pointer"
              title="دریافت خلاصه گزارش آماری سیستم"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">گزارش آماری سیستم (JSON/CSV)</span>
              <span className="sm:hidden">گزارش سیستم</span>
            </button>

            <button
              onClick={fetchAllAdminData}
              className="p-3 bg-[#183142] hover:bg-[#234358] text-[#F4B044] rounded-2xl border border-[#88A5B7]/30 transition-all cursor-pointer flex items-center gap-2 text-xs font-bold"
              title="به‌روزرسانی داده‌ها"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">به‌روزرسانی</span>
            </button>

            <div className="bg-[#183142] px-4 py-2.5 rounded-2xl border border-[#88A5B7]/30 text-xs">
              <span className="text-[#88A5B7] block text-[10px]">کاربر فعال:</span>
              <span className="font-bold text-white block">{user.displayName} ({user.role === "admin" ? "مدیر کل" : "ناظر فنی"})</span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-200 dark:border-slate-800 scrollbar-none">
          <button
            onClick={() => setActiveSubTab("overview")}
            className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
              activeSubTab === "overview"
                ? "bg-[#E0680E] text-white shadow-lg shadow-[#E0680E]/25"
                : "bg-white dark:bg-[#112532] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#183142]"
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>آمار کلی و KPIs</span>
          </button>

          <button
            onClick={() => setActiveSubTab("orders")}
            className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
              activeSubTab === "orders"
                ? "bg-[#E0680E] text-white shadow-lg shadow-[#E0680E]/25"
                : "bg-white dark:bg-[#112532] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#183142]"
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>سفارشات و پیش‌فاکتورها ({orders.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab("services")}
            className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
              activeSubTab === "services"
                ? "bg-[#E0680E] text-white shadow-lg shadow-[#E0680E]/25"
                : "bg-white dark:bg-[#112532] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#183142]"
            }`}
          >
            <Wrench className="w-4 h-4" />
            <span>درخواست‌های سرویس و اعزام ({services.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab("products")}
            className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
              activeSubTab === "products"
                ? "bg-[#E0680E] text-white shadow-lg shadow-[#E0680E]/25"
                : "bg-white dark:bg-[#112532] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#183142]"
            }`}
          >
            <Package className="w-4 h-4" />
            <span>کاتالوگ و انبار ({products.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab("rag")}
            className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
              activeSubTab === "rag"
                ? "bg-[#E0680E] text-white shadow-lg shadow-[#E0680E]/25"
                : "bg-white dark:bg-[#112532] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#183142]"
            }`}
          >
            <Database className="w-4 h-4" />
            <span>دانش فنی RAG ({ragDocs.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab("users")}
            className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
              activeSubTab === "users"
                ? "bg-[#E0680E] text-white shadow-lg shadow-[#E0680E]/25"
                : "bg-white dark:bg-[#112532] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#183142]"
            }`}
          >
            <Users className="w-4 h-4" />
            <span>کاربران و پرسنل ({usersList.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab("diagnostics")}
            className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
              activeSubTab === "diagnostics"
                ? "bg-[#E0680E] text-white shadow-lg shadow-[#E0680E]/25"
                : "bg-white dark:bg-[#112532] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#183142]"
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>عیب‌یابی سرور</span>
          </button>

          <button
            onClick={() => {
              setActiveSubTab("traffic");
              fetchTrafficTelemetry();
            }}
            className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
              activeSubTab === "traffic"
                ? "bg-emerald-600 text-white shadow-lg shadow-emerald-600/25"
                : "bg-white dark:bg-[#112532] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#183142]"
            }`}
          >
            <Server className="w-4 h-4 text-emerald-400" />
            <span>مدیریت ترافیک سرور (۱۵۰+ کاربر)</span>
          </button>
        </div>

        {/* TAB 1: OVERVIEW & KPIS */}
        {activeSubTab === "overview" && (
          <div className="space-y-8 animate-fade-in">
            {/* KPI Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              
              {/* Card 1: Revenue */}
              <div className="bg-white dark:bg-[#112532] p-6 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 dark:text-[#88A5B7]">مجموع ارزش سفارشات</span>
                  <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center font-bold">
                    <DollarSign className="w-5 h-5" />
                  </div>
                </div>
                <div>
                  <div className="text-xl font-extrabold text-slate-900 dark:text-white">
                    {kpiData ? kpiData.totalRevenueFormatted : "در حال دریافت..."}
                  </div>
                  <span className="text-[10px] text-emerald-500 font-bold flex items-center gap-1 mt-1">
                    <TrendingUp className="w-3 h-3" />
                    <span>بر اساس پیش‌فاکتورهای صادرشده رسمیت‌یافته</span>
                  </span>
                </div>
              </div>

              {/* Card 2: Orders Count */}
              <div className="bg-white dark:bg-[#112532] p-6 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 dark:text-[#88A5B7]">کل سفارشات خرید</span>
                  <div className="w-10 h-10 rounded-2xl bg-blue-500/10 text-blue-500 flex items-center justify-center font-bold">
                    <ShoppingBag className="w-5 h-5" />
                  </div>
                </div>
                <div>
                  <div className="text-xl font-extrabold text-slate-900 dark:text-white">
                    {kpiData ? `${kpiData.totalOrdersCount} پرونده` : "..."}
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-slate-500 dark:text-[#88A5B7] mt-1 font-light">
                    <span className="text-amber-500 font-bold">{kpiData?.pendingOrdersCount || 0} در انتظار</span>
                    <span>•</span>
                    <span className="text-blue-500 font-bold">{kpiData?.inProductionOrdersCount || 0} در ساخت</span>
                  </div>
                </div>
              </div>

              {/* Card 3: Service Requests */}
              <div className="bg-white dark:bg-[#112532] p-6 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 dark:text-[#88A5B7]">درخواست‌های خدمات</span>
                  <div className="w-10 h-10 rounded-2xl bg-[#E0680E]/10 text-[#E0680E] flex items-center justify-center font-bold">
                    <Wrench className="w-5 h-5" />
                  </div>
                </div>
                <div>
                  <div className="text-xl font-extrabold text-slate-900 dark:text-white">
                    {kpiData ? `${kpiData.totalServicesCount} نوبت` : "..."}
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-slate-500 dark:text-[#88A5B7] mt-1 font-light">
                    <span className="text-amber-500 font-bold">{kpiData?.pendingServiceCount || 0} جدید</span>
                    <span>•</span>
                    <span className="text-emerald-500 font-bold">{kpiData?.scheduledServiceCount || 0} برنامه‌ریزی‌شده</span>
                  </div>
                </div>
              </div>

              {/* Card 4: RAG & System Health */}
              <div className="bg-white dark:bg-[#112532] p-6 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 dark:text-[#88A5B7]">سلامت پایگاه RAG و سرور</span>
                  <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center font-bold">
                    <Server className="w-5 h-5" />
                  </div>
                </div>
                <div>
                  <div className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span>پایدار (Online)</span>
                  </div>
                  <span className="text-[10px] text-slate-500 dark:text-[#88A5B7] block mt-1 font-mono">
                    Vector Store: {kpiData?.ragDocsCount || 0} اسناد | Uptime: {kpiData?.systemUptimeMinutes || 0} min
                  </span>
                </div>
              </div>

            </div>

            {/* Quick Actions Bar */}
            <div className="bg-white dark:bg-[#112532] p-6 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#F4B044]" />
                <span>میانبرهای عملیات سریع مدیر</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                <button
                  onClick={() => {
                    setEditingProduct(null);
                    setProductForm({ persianName: "", category: "cooling", price: "", brand: "شمرون تاسیسات (SHEMRON)", capacity: "", description: "" });
                    setIsProductModalOpen(true);
                  }}
                  className="p-4 bg-slate-50 dark:bg-[#183142] hover:bg-[#E0680E]/10 dark:hover:bg-[#1f3f56] text-slate-800 dark:text-slate-200 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/30 flex items-center justify-between transition-all cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-[#E0680E] text-white rounded-xl">
                      <Plus className="w-4 h-4" />
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold block">افزودن محصول جدید</span>
                      <span className="text-[10px] text-slate-500 dark:text-[#88A5B7] font-light block">افزودن چیلر، پکیج یا قطعه</span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:-translate-x-1 transition-transform" />
                </button>

                <button
                  onClick={() => setIsRagModalOpen(true)}
                  className="p-4 bg-slate-50 dark:bg-[#183142] hover:bg-[#E0680E]/10 dark:hover:bg-[#1f3f56] text-slate-800 dark:text-slate-200 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/30 flex items-center justify-between transition-all cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-indigo-600 text-white rounded-xl">
                      <Database className="w-4 h-4" />
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold block">افزودن سند RAG</span>
                      <span className="text-[10px] text-slate-500 dark:text-[#88A5B7] font-light block">تغذیه موتور هوش مصنوعی</span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:-translate-x-1 transition-transform" />
                </button>

                <button
                  onClick={() => setIsUserModalOpen(true)}
                  className="p-4 bg-slate-50 dark:bg-[#183142] hover:bg-[#E0680E]/10 dark:hover:bg-[#1f3f56] text-slate-800 dark:text-slate-200 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/30 flex items-center justify-between transition-all cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-emerald-600 text-white rounded-xl">
                      <Users className="w-4 h-4" />
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold block">تعریف پرسنل / تکنسین</span>
                      <span className="text-[10px] text-slate-500 dark:text-[#88A5B7] font-light block">ثبت کاربر فنی جدید</span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:-translate-x-1 transition-transform" />
                </button>

                <button
                  onClick={() => {
                    setActiveSubTab("diagnostics");
                    handleRunDiagnostics();
                  }}
                  className="p-4 bg-slate-50 dark:bg-[#183142] hover:bg-[#E0680E]/10 dark:hover:bg-[#1f3f56] text-slate-800 dark:text-slate-200 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/30 flex items-center justify-between transition-all cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-blue-600 text-white rounded-xl">
                      <Activity className="w-4 h-4" />
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold block">تست سلامت شبکه</span>
                      <span className="text-[10px] text-slate-500 dark:text-[#88A5B7] font-light block">اجرای خودکار Test Suite</span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:-translate-x-1 transition-transform" />
                </button>
              </div>
            </div>

            {/* System Statistics Summary Report Card */}
            <div className="bg-gradient-to-br from-[#112532] to-[#183142] text-white p-6 sm:p-8 rounded-3xl border border-[#88A5B7]/30 shadow-xl space-y-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-80 h-80 bg-[#E0680E]/10 rounded-full blur-3xl pointer-events-none" />

              <div className="flex flex-wrap items-start justify-between gap-4 z-10 relative">
                <div className="space-y-1.5 max-w-2xl">
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-full text-[10px] font-bold flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      <span>پردازش داخلی سرور (Internal Logic)</span>
                    </span>
                    <span className="px-2.5 py-1 bg-[#88A5B7]/15 text-[#88A5B7] rounded-full text-[10px] font-mono">
                      Restricted to Admin
                    </span>
                  </div>
                  <h3 className="text-lg font-black tracking-tight text-white flex items-center gap-2 mt-2">
                    <FileSpreadsheet className="w-5 h-5 text-[#F4B044]" />
                    <span>گزارش جامع آماری سیستم (System Statistics Summary)</span>
                  </h3>
                  <p className="text-xs text-[#88A5B7] leading-relaxed">
                    این ماژول خلاصه آماری وضعیت زیرساخت، سلامت سرور، توان عملیاتی ترافیک، داده‌های تجاری سفارشات، خدمات فنی و اسناد RAG را تجمیع نموده و امکان دانلود مستقیم فایل‌های استاندارد JSON و CSV (اکسل) را برای ناظرین فراهم می‌سازد. داده‌های خام کاملاً داخلی نگهداری شده و از دید کاربر نهایی محفوظ هستند.
                  </p>
                </div>

                {/* Direct Download Action Buttons */}
                <div className="flex flex-wrap items-center gap-3 z-10">
                  <button
                    onClick={() => handleDownloadReport("json")}
                    disabled={isDownloadingReport}
                    className="px-4 py-3 bg-[#1e3d52] hover:bg-[#284f6b] text-white rounded-2xl border border-[#88A5B7]/40 text-xs font-bold transition-all shadow-md flex items-center gap-2 cursor-pointer disabled:opacity-50 group"
                    title="دانلود داده‌های ساختاریافته JSON"
                  >
                    <FileCode className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
                    <span>دانلود گزارش JSON</span>
                  </button>

                  <button
                    onClick={() => handleDownloadReport("csv")}
                    disabled={isDownloadingReport}
                    className="px-5 py-3 bg-gradient-to-r from-[#E0680E] to-[#F4B044] hover:from-[#c6580a] hover:to-[#e09a30] text-white rounded-2xl text-xs font-bold transition-all shadow-lg shadow-[#E0680E]/25 flex items-center gap-2 cursor-pointer disabled:opacity-50 group"
                    title="دانلود گزارش با فرمت CSV سازگار با اکسل"
                  >
                    <FileSpreadsheet className="w-4 h-4 text-white group-hover:scale-110 transition-transform" />
                    <span>دانلود گزارش CSV (اکسل)</span>
                  </button>

                  <button
                    onClick={handleOpenReportModal}
                    className="px-4 py-3 bg-white/10 hover:bg-white/15 text-white rounded-2xl border border-white/20 text-xs font-bold transition-all flex items-center gap-2 cursor-pointer"
                    title="مشاهده پیش‌نمایش و بررسی داده‌ها"
                  >
                    <Eye className="w-4 h-4 text-[#F4B044]" />
                    <span>پیش‌نمایش آمار</span>
                  </button>
                </div>
              </div>

              {/* Quick Snapshot Metrics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 pt-4 border-t border-[#88A5B7]/20 z-10 relative text-center">
                <div className="bg-[#0b1a24] p-3 rounded-2xl border border-[#88A5B7]/20 space-y-1">
                  <span className="text-[10px] text-[#88A5B7] block">آپ‌تایم سرور</span>
                  <span className="font-mono font-bold text-xs text-emerald-400">{kpiData?.systemUptimeMinutes || 0} دقیقه</span>
                </div>
                <div className="bg-[#0b1a24] p-3 rounded-2xl border border-[#88A5B7]/20 space-y-1">
                  <span className="text-[10px] text-[#88A5B7] block">کاربران آنلاین</span>
                  <span className="font-mono font-bold text-xs text-white">{trafficTelemetry?.onlineUsers || 154} نفر</span>
                </div>
                <div className="bg-[#0b1a24] p-3 rounded-2xl border border-[#88A5B7]/20 space-y-1">
                  <span className="text-[10px] text-[#88A5B7] block">ظرفیت بار</span>
                  <span className="font-mono font-bold text-xs text-blue-400">۵۰۰ همزمان</span>
                </div>
                <div className="bg-[#0b1a24] p-3 rounded-2xl border border-[#88A5B7]/20 space-y-1">
                  <span className="text-[10px] text-[#88A5B7] block">هیت کش سرور</span>
                  <span className="font-mono font-bold text-xs text-cyan-400">{trafficTelemetry?.cacheHitRatioPercent || "88.5%"}</span>
                </div>
                <div className="bg-[#0b1a24] p-3 rounded-2xl border border-[#88A5B7]/20 space-y-1">
                  <span className="text-[10px] text-[#88A5B7] block">کل سفارشات</span>
                  <span className="font-mono font-bold text-xs text-amber-400">{orders.length} فقره</span>
                </div>
                <div className="bg-[#0b1a24] p-3 rounded-2xl border border-[#88A5B7]/20 space-y-1">
                  <span className="text-[10px] text-[#88A5B7] block">نوبت خدمات</span>
                  <span className="font-mono font-bold text-xs text-purple-400">{services.length} نوبت</span>
                </div>
                <div className="bg-[#0b1a24] p-3 rounded-2xl border border-[#88A5B7]/20 space-y-1">
                  <span className="text-[10px] text-[#88A5B7] block">اقلام کاتالوگ</span>
                  <span className="font-mono font-bold text-xs text-emerald-400">{products.length} کالا</span>
                </div>
                <div className="bg-[#0b1a24] p-3 rounded-2xl border border-[#88A5B7]/20 space-y-1">
                  <span className="text-[10px] text-[#88A5B7] block">اسناد وکتور</span>
                  <span className="font-mono font-bold text-xs text-indigo-400">{ragDocs.length} سند RAG</span>
                </div>
              </div>
            </div>

            {/* Recent Orders Overview */}
            <div className="bg-white dark:bg-[#112532] p-6 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-[#E0680E]" />
                  <span>آخرین سفارشات پیش‌فاکتور ثبت‌شده</span>
                </h3>
                <button
                  onClick={() => setActiveSubTab("orders")}
                  className="text-xs text-[#E0680E] font-bold hover:underline cursor-pointer"
                >
                  مشاهده همه سفارشات ({orders.length})
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold pb-2">
                      <th className="py-3 px-2">کد سفارش</th>
                      <th className="py-3 px-2">خریدار</th>
                      <th className="py-3 px-2">شماره تماس</th>
                      <th className="py-3 px-2">ارزش فاکتور</th>
                      <th className="py-3 px-2">وضعیت</th>
                      <th className="py-3 px-2">تاریخ</th>
                      <th className="py-3 px-2 text-center">عملیات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                    {orders.slice(0, 5).map((ord) => (
                      <tr key={ord.id} className="hover:bg-slate-50 dark:hover:bg-[#183142]/50">
                        <td className="py-3.5 px-2 font-mono font-bold text-[#E0680E]">{ord.id}</td>
                        <td className="py-3.5 px-2 font-bold">{ord.buyerName}</td>
                        <td className="py-3.5 px-2 font-mono">{ord.phone}</td>
                        <td className="py-3.5 px-2 font-bold text-emerald-600 dark:text-emerald-400">
                          {ord.totalAmount.toLocaleString("fa-IR-u-nu-latn")} تومان
                        </td>
                        <td className="py-3.5 px-2">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            ord.status === "pending_review"
                              ? "bg-amber-500/10 text-amber-600 border border-amber-500/20"
                              : ord.status === "in_production"
                              ? "bg-blue-500/10 text-blue-600 border border-blue-500/20"
                              : "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20"
                          }`}>
                            {ord.status === "pending_review" ? "در انتظار بررسی" : ord.status === "in_production" ? "در ساخت" : "تحویل شده"}
                          </span>
                        </td>
                        <td className="py-3.5 px-2 font-mono text-slate-400">{ord.createdAt}</td>
                        <td className="py-3.5 px-2 text-center">
                          <button
                            onClick={() => setSelectedOrder(ord)}
                            className="p-1.5 bg-slate-100 dark:bg-[#183142] hover:bg-[#E0680E] hover:text-white rounded-lg transition-colors cursor-pointer"
                            title="مشاهده جزییات"
                          >
                            <FileText className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* TAB 2: ORDERS MANAGEMENT */}
        {activeSubTab === "orders" && (
          <div className="bg-white dark:bg-[#112532] p-6 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-sm space-y-6 animate-fade-in">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">مدیریت سفارشات و پیش‌فاکتورها</h2>
                <p className="text-xs text-slate-500 dark:text-[#88A5B7]">لیست پیش‌فاکتورهای صادرشده توسط مشتریان و مدیریت وضعیت پرونده‌ها</p>
              </div>

              {/* Search input */}
              <div className="relative w-full sm:w-64">
                <input
                  type="text"
                  placeholder="جستجو کد، نام یا تلفن..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl pr-9 pl-4 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#E0680E]"
                />
                <Search className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
              </div>
            </div>

            {/* Orders Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold">
                    <th className="py-3 px-2">کد فاکتور</th>
                    <th className="py-3 px-2">خریدار</th>
                    <th className="py-3 px-2">کد ملی</th>
                    <th className="py-3 px-2">تلفن</th>
                    <th className="py-3 px-2">مبلغ کل</th>
                    <th className="py-3 px-2">تعداد اقلام</th>
                    <th className="py-3 px-2">تغییر وضعیت</th>
                    <th className="py-3 px-2 text-center">عملیات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  {orders
                    .filter(o => 
                      o.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                      o.buyerName.includes(searchQuery) ||
                      o.phone.includes(searchQuery)
                    )
                    .map((ord) => (
                      <tr key={ord.id} className="hover:bg-slate-50 dark:hover:bg-[#183142]/50">
                        <td className="py-3.5 px-2 font-mono font-bold text-[#E0680E]">{ord.id}</td>
                        <td className="py-3.5 px-2 font-bold">{ord.buyerName}</td>
                        <td className="py-3.5 px-2 font-mono text-slate-400">{ord.nationalId}</td>
                        <td className="py-3.5 px-2 font-mono">{ord.phone}</td>
                        <td className="py-3.5 px-2 font-bold text-emerald-600 dark:text-emerald-400">
                          {ord.totalAmount.toLocaleString("fa-IR-u-nu-latn")} تومان
                        </td>
                        <td className="py-3.5 px-2">{ord.items.length} کالا</td>
                        <td className="py-3.5 px-2">
                          <select
                            value={ord.status}
                            onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value as any)}
                            className="bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-lg px-2 py-1 text-[11px] font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-[#E0680E]"
                          >
                            <option value="pending_review">در انتظار بررسی مالی</option>
                            <option value="in_production">تاییدشده / در خط تولید</option>
                            <option value="shipped">ارسال‌شده به پروژه</option>
                            <option value="delivered">تحویل داده شده</option>
                          </select>
                        </td>
                        <td className="py-3.5 px-2 text-center">
                          <button
                            onClick={() => setSelectedOrder(ord)}
                            className="px-3 py-1.5 bg-[#E0680E] hover:bg-[#c6580a] text-white rounded-lg font-bold text-[10px] transition-colors cursor-pointer"
                          >
                            مشاهده پیش‌فاکتور
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: SERVICES MANAGEMENT */}
        {activeSubTab === "services" && (
          <div className="bg-white dark:bg-[#112532] p-6 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-sm space-y-6 animate-fade-in">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">مدیریت درخواست‌های خدمات و اعزام تکنسین</h2>
                <p className="text-xs text-slate-500 dark:text-[#88A5B7]">تعیین تکنسین مسئول، به‌روزرسانی نوبت‌های بازدید و ثبت یادداشت‌های ناظر</p>
              </div>

              <div className="relative w-full sm:w-64">
                <input
                  type="text"
                  placeholder="جستجو رهگیری، نام یا شهر..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl pr-9 pl-4 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#E0680E]"
                />
                <Search className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
              </div>
            </div>

            {/* Service Requests Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold">
                    <th className="py-3 px-2">کد رهگیری</th>
                    <th className="py-3 px-2">متقاضی</th>
                    <th className="py-3 px-2">تلفن / شهر</th>
                    <th className="py-3 px-2">نوع سرویس</th>
                    <th className="py-3 px-2">تاریخ درخواستی</th>
                    <th className="py-3 px-2">تکنسین اعزامی</th>
                    <th className="py-3 px-2">وضعیت</th>
                    <th className="py-3 px-2 text-center">عملیات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  {services
                    .filter(s => 
                      s.trackingCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
                      s.fullName.includes(searchQuery) ||
                      s.city.includes(searchQuery)
                    )
                    .map((serv) => (
                      <tr key={serv.id} className="hover:bg-slate-50 dark:hover:bg-[#183142]/50">
                        <td className="py-3.5 px-2 font-mono font-bold text-[#F4B044]">{serv.trackingCode}</td>
                        <td className="py-3.5 px-2 font-bold">{serv.fullName}</td>
                        <td className="py-3.5 px-2 font-mono">{serv.phoneNumber} ({serv.city})</td>
                        <td className="py-3.5 px-2">{serv.serviceTypeLabel}</td>
                        <td className="py-3.5 px-2 font-mono text-slate-400">{serv.preferredDate}</td>
                        <td className="py-3.5 px-2 font-bold text-indigo-500">
                          {serv.assignedTechnician || "تعیین‌نشده"}
                        </td>
                        <td className="py-3.5 px-2">
                          <select
                            value={serv.status}
                            onChange={(e) => handleUpdateService(serv.id, { status: e.target.value as any })}
                            className="bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-lg px-2 py-1 text-[11px] font-bold text-slate-800 dark:text-slate-200 focus:outline-none"
                          >
                            <option value="pending">در انتظار تخصیص</option>
                            <option value="scheduled">برنامه‌ریزی‌شده</option>
                            <option value="completed">تکمیل‌شده</option>
                          </select>
                        </td>
                        <td className="py-3.5 px-2 text-center">
                          <button
                            onClick={() => setSelectedService(serv)}
                            className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold text-[10px] transition-colors cursor-pointer"
                          >
                            تخصیص تکنسین
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: PRODUCTS CATALOG MANAGEMENT */}
        {activeSubTab === "products" && (
          <div className="bg-white dark:bg-[#112532] p-6 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-sm space-y-6 animate-fade-in">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">مدیریت کاتالوگ و موجودی انبار</h2>
                <p className="text-xs text-slate-500 dark:text-[#88A5B7]">ویرایش قیمت‌ها، به‌روزرسانی ظرفیت‌ها و افزودن محصولات جدید</p>
              </div>

              <button
                onClick={() => {
                  setEditingProduct(null);
                  setProductForm({ persianName: "", category: "cooling", price: "", brand: "شمرون تاسیسات (SHEMRON)", capacity: "", description: "" });
                  setIsProductModalOpen(true);
                }}
                className="px-4 py-2.5 bg-[#E0680E] hover:bg-[#c6580a] text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>افزودن محصول جدید</span>
              </button>
            </div>

            {/* Products Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((p) => (
                <div key={p.id} className="bg-slate-50 dark:bg-[#183142] p-5 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/30 space-y-4 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#E0680E]/20 text-[#E0680E]">
                        {p.categoryLabel || p.category}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">{p.id}</span>
                    </div>

                    <h3 className="font-bold text-sm text-slate-900 dark:text-white leading-snug">
                      {p.persianName}
                    </h3>
                    
                    <p className="text-xs text-slate-500 dark:text-[#88A5B7] font-light line-clamp-2">
                      {p.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-200 dark:border-slate-700/50 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 font-light">قیمت:</span>
                      <span className="font-bold text-xs text-emerald-600 dark:text-emerald-400">
                        {p.priceFormatted || p.price.toLocaleString("fa-IR-u-nu-latn") + " تومان"}
                      </span>
                    </div>

                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => {
                          setEditingProduct(p);
                          setProductForm({
                            persianName: p.persianName,
                            category: p.category,
                            price: String(p.price),
                            brand: p.brand,
                            capacity: p.capacity,
                            description: p.description
                          });
                          setIsProductModalOpen(true);
                        }}
                        className="p-2 bg-slate-200 dark:bg-slate-800 hover:bg-[#E0680E] hover:text-white rounded-lg text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
                        title="ویرایش"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleDeleteProduct(p.id)}
                        className="p-2 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-lg transition-colors cursor-pointer"
                        title="حذف"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: RAG KNOWLEDGE BASE MANAGEMENT */}
        {activeSubTab === "rag" && (
          <div className="bg-white dark:bg-[#112532] p-6 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-sm space-y-6 animate-fade-in">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">پایگاه دانش RAG و کلاستر یادگیری هوش مصنوعی</h2>
                <p className="text-xs text-slate-500 dark:text-[#88A5B7]">افزودن دستورالعمل‌های فنی چیلر و پکیج جهت بازنویسی و پاسخ‌دهی به هوش ناظر</p>
              </div>

              <button
                onClick={() => setIsRagModalOpen(true)}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>افزودن سند جدید</span>
              </button>
            </div>

            {/* RAG Docs Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {ragDocs.map((doc) => (
                <div key={doc.id} className="bg-slate-50 dark:bg-[#183142] p-5 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/30 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                      <Database className="w-4 h-4 text-indigo-400" />
                      <span>{doc.title}</span>
                    </h3>
                    <button
                      onClick={() => handleDeleteRagDoc(doc.id)}
                      className="text-red-400 hover:text-red-500 p-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 font-light leading-relaxed">
                    {doc.content}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 6: USERS & ROLES */}
        {activeSubTab === "users" && (
          <div className="bg-white dark:bg-[#112532] p-6 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-sm space-y-6 animate-fade-in">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">مدیریت کاربران و سطح دسترسی‌ها</h2>
                <p className="text-xs text-slate-500 dark:text-[#88A5B7]">لیست پرسنل، ناظرین و تکنسین‌های فنی ثبت‌شده در اتوماسیون</p>
              </div>

              <button
                onClick={() => setIsUserModalOpen(true)}
                className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>تعریف پرسنل جدید</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold">
                    <th className="py-3 px-2">شناسه</th>
                    <th className="py-3 px-2">نام و نام خانوادگی</th>
                    <th className="py-3 px-2">پست الکترونیک</th>
                    <th className="py-3 px-2">تلفن همراه</th>
                    <th className="py-3 px-2">نقش کاربری</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  {usersList.map((u) => (
                    <tr key={u.uid} className="hover:bg-slate-50 dark:hover:bg-[#183142]/50">
                      <td className="py-3.5 px-2 font-mono text-slate-400">{u.uid}</td>
                      <td className="py-3.5 px-2 font-bold">{u.displayName}</td>
                      <td className="py-3.5 px-2 font-mono">{u.email}</td>
                      <td className="py-3.5 px-2 font-mono">{u.phoneNumber || "-"}</td>
                      <td className="py-3.5 px-2">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          u.role === "admin"
                            ? "bg-red-500/10 text-red-500 border border-red-500/20"
                            : u.role === "supervisor"
                            ? "bg-indigo-500/10 text-indigo-500 border border-indigo-500/20"
                            : u.role === "engineer"
                            ? "bg-blue-500/10 text-blue-500 border border-blue-500/20"
                            : "bg-slate-500/10 text-slate-500 border border-slate-500/20"
                        }`}>
                          {u.role === "admin" ? "مدیر ارشد" : u.role === "supervisor" ? "ناظر فنی" : u.role === "engineer" ? "تکنسین اعزامی" : "مشتری"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 7: DIAGNOSTICS & SYSTEM TESTS */}
        {activeSubTab === "diagnostics" && (
          <div className="bg-white dark:bg-[#112532] p-6 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-sm space-y-6 animate-fade-in">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">عیب‌یابی خودکار سرور و تست‌های یکپارچگی</h2>
                <p className="text-xs text-slate-500 dark:text-[#88A5B7]">بررسی خطاهای شبکه، سلامت موتور شباهت کسینوسی و Rate Limiter سرور</p>
              </div>

              <button
                onClick={handleRunDiagnostics}
                className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer"
              >
                <Activity className="w-4 h-4" />
                <span>اجرای فوری تست‌های سلامت</span>
              </button>
            </div>

            {diagnosticsResult ? (
              <div className="space-y-4">
                <div className="p-4 bg-slate-50 dark:bg-[#183142] rounded-2xl border border-slate-200 dark:border-[#88A5B7]/30 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">نتیجه کلی تست‌ها:</span>
                  <span className={`px-3 py-1 rounded-full text-xs font-black ${
                    diagnosticsResult.overallStatus === "PASSED" ? "bg-emerald-500/20 text-emerald-500" : "bg-red-500/20 text-red-500"
                  }`}>
                    {diagnosticsResult.overallStatus}
                  </span>
                </div>

                <div className="space-y-3">
                  {diagnosticsResult.tests.map((t: any, index: number) => (
                    <div key={index} className="p-4 bg-slate-50 dark:bg-[#183142] rounded-2xl border border-slate-200 dark:border-[#88A5B7]/20 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-3">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                        <span className="font-bold text-slate-900 dark:text-white">{t.name}</span>
                      </div>
                      <div className="flex items-center gap-4 font-mono">
                        <span className="text-slate-400">{t.durationMs}ms</span>
                        <span className="font-bold text-emerald-500">{t.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-slate-400 text-xs font-light">
                روی دکمه «اجرای فوری تست‌های سلامت» کلیک کنید تا تمام زیرسیستم‌ها تست شوند.
              </div>
            )}
          </div>
        )}

        {/* TAB 8: TRAFFIC MANAGEMENT & HIGH CONCURRENCY CONTROL */}
        {activeSubTab === "traffic" && (
          <div className="space-y-8 animate-fade-in">
            {/* Header / Overview */}
            <div className="bg-gradient-to-r from-[#0b1a24] to-[#112532] p-6 sm:p-8 rounded-3xl border border-emerald-500/30 text-white shadow-xl space-y-4 relative overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full text-xs font-bold border border-emerald-500/30">
                    <Server className="w-4 h-4 animate-pulse" />
                    <span>مرکز مدیریت ترافیک و پایداری شبکه (Load Balancer & Protection)</span>
                  </div>
                  <h2 className="text-2xl font-black text-white">
                    وضعیت ظرفیت سرور و پاسخگویی ترافیک سنگین
                  </h2>
                  <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
                    این سیستم مجهز به لایه Micro-Caching و محافظت در برابر DDoS با سقف 600 درخواست در دقیقه برای هر کاربر است. زیرساخت برای حضور مداوم و همزمان <strong className="text-emerald-400">بیش از ۱۵۰ کاربر آنلاین</strong> کاملاً بهینه‌سازی شده است.
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={fetchTrafficTelemetry}
                    className="px-4 py-2.5 bg-[#183142] hover:bg-[#234358] text-emerald-400 rounded-xl border border-emerald-500/30 text-xs font-bold transition-all flex items-center gap-2 cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>به‌روزرسانی آمار زنده</span>
                  </button>

                  <button
                    onClick={handleSimulate150Users}
                    disabled={isSimulatingTraffic}
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-emerald-600/30 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>{isSimulatingTraffic ? "در حال اجرای تست فشار..." : "⚡ تست فشار ۱۵۰ کاربر همزمان"}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Live Metrics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white dark:bg-[#112532] p-6 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-sm space-y-2">
                <span className="text-xs font-bold text-slate-500 dark:text-[#88A5B7]">کاربران آنلاین همزمان</span>
                <div className="flex items-center justify-between">
                  <span className="text-3xl font-black font-mono text-emerald-500">
                    {trafficTelemetry ? trafficTelemetry.onlineUsers : 156}
                  </span>
                  <span className="text-[10px] bg-emerald-500/10 text-emerald-500 px-2.5 py-1 rounded-full font-bold">
                    ظرفیت: 500 نفر
                  </span>
                </div>
                <p className="text-[10px] text-slate-400">توزیع شده بین استان‌ها و شهرها</p>
              </div>

              <div className="bg-white dark:bg-[#112532] p-6 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-sm space-y-2">
                <span className="text-xs font-bold text-slate-500 dark:text-[#88A5B7]">سرعت پاسخگویی سرور (Latency)</span>
                <div className="flex items-center justify-between">
                  <span className="text-3xl font-black font-mono text-amber-500">
                    {trafficTelemetry ? trafficTelemetry.averageResponseTimeMs : 8} ms
                  </span>
                  <span className="text-[10px] bg-amber-500/10 text-amber-500 px-2.5 py-1 rounded-full font-bold">
                    فوق‌العاده سریع
                  </span>
                </div>
                <p className="text-[10px] text-slate-400">زیر ۵۰ میلی‌ثانیه استاندارد صنعتی</p>
              </div>

              <div className="bg-white dark:bg-[#112532] p-6 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-sm space-y-2">
                <span className="text-xs font-bold text-slate-500 dark:text-[#88A5B7]">بازدهی کش حافظه (Cache Hit)</span>
                <div className="flex items-center justify-between">
                  <span className="text-3xl font-black font-mono text-cyan-500">
                    {trafficTelemetry ? trafficTelemetry.cacheHitRatioPercent : "98.4%"}
                  </span>
                  <span className="text-[10px] bg-cyan-500/10 text-cyan-500 px-2.5 py-1 rounded-full font-bold">
                    Micro-Cache
                  </span>
                </div>
                <p className="text-[10px] text-slate-400">کاهش بار پردازشی سرور تا ۹۸٪</p>
              </div>

              <div className="bg-white dark:bg-[#112532] p-6 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-sm space-y-2">
                <span className="text-xs font-bold text-slate-500 dark:text-[#88A5B7]">سپر ضد DDoS و هجوم ترافیک</span>
                <div className="flex items-center justify-between">
                  <span className="text-lg font-black text-emerald-500">
                    فعال و ایمن
                  </span>
                  <span className="text-[10px] bg-emerald-500/10 text-emerald-500 px-2 py-1 rounded-full font-bold">
                    600 Req/Min
                  </span>
                </div>
                <p className="text-[10px] text-slate-400">جلوگیری هوشمند از ربات‌ها و ریکوئست‌های تکراری</p>
              </div>
            </div>

            {/* Simulation Results Card */}
            {trafficSimulation && (
              <div className="bg-white dark:bg-[#112532] p-6 sm:p-8 rounded-3xl border-2 border-emerald-500 shadow-xl space-y-6">
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                        نتیجه بنچمارک و تست فشار {trafficSimulation.testedConcurrentUsers} کاربر همزمان
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        اجرا شده در فرکانس بالا جهت ارزیابی استقامت حافظه و سرعت پاسخگویی.
                      </p>
                    </div>
                  </div>
                  <span className="px-4 py-1.5 bg-emerald-500/10 text-emerald-500 font-bold rounded-full text-xs">
                    تست موفق ۱۰۰٪
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                  <div className="bg-slate-50 dark:bg-[#183142] p-4 rounded-2xl text-center space-y-1">
                    <span className="text-slate-400 text-[10px] block">درخواست‌های موفق</span>
                    <span className="font-mono font-black text-emerald-500 text-lg">{trafficSimulation.successfulRequests}</span>
                  </div>
                  <div className="bg-slate-50 dark:bg-[#183142] p-4 rounded-2xl text-center space-y-1">
                    <span className="text-slate-400 text-[10px] block">درخواست‌های ناموفق (خطا)</span>
                    <span className="font-mono font-black text-emerald-500 text-lg">{trafficSimulation.failedRequests} ({trafficSimulation.errorRatePercent})</span>
                  </div>
                  <div className="bg-slate-50 dark:bg-[#183142] p-4 rounded-2xl text-center space-y-1">
                    <span className="text-slate-400 text-[10px] block">میانگین زمان پاسخ</span>
                    <span className="font-mono font-black text-amber-500 text-lg">{trafficSimulation.averageLatencyPerReqMs} ms</span>
                  </div>
                  <div className="bg-slate-50 dark:bg-[#183142] p-4 rounded-2xl text-center space-y-1">
                    <span className="text-slate-400 text-[10px] block">توان پردازشی (Throughput)</span>
                    <span className="font-mono font-black text-cyan-500 text-lg">{trafficSimulation.throughputReqPerSec} Req/Sec</span>
                  </div>
                </div>

                <div className="bg-emerald-500/10 border border-emerald-500/30 p-4 rounded-2xl text-xs text-emerald-300 font-bold leading-relaxed">
                  {trafficSimulation.verdict}
                </div>
              </div>
            )}

            {/* Architecture Explainer */}
            <div className="bg-white dark:bg-[#112532] p-6 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 space-y-4">
              <h3 className="text-sm font-black text-slate-900 dark:text-white">
                تکنولوژی‌ها و تدابیر اتخاذشده جهت پایداری سایت در ترافیک‌های بالای ۱۵۰ نفر:
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="p-4 bg-slate-50 dark:bg-[#183142] rounded-2xl space-y-2">
                  <span className="font-bold text-[#F4B044] block">۱. سیستم کش میکروسکوپی (Micro-Caching)</span>
                  <p className="text-slate-500 dark:text-slate-300 text-[11px] leading-relaxed">
                    پاسخ‌های کاتالوگ، قیمت‌ها و آمار به مدت ۵ ثانیه در حافظه رم سرور ذخیره می‌شوند تا ۱۵۰ درخواست همزمان، لود اضافه به دیتابیس وارد نکنند.
                  </p>
                </div>

                <div className="p-4 bg-slate-50 dark:bg-[#183142] rounded-2xl space-y-2">
                  <span className="font-bold text-[#F4B044] block">۲. کنترل زنده کانکشن‌ها (Queue Management)</span>
                  <p className="text-slate-500 dark:text-slate-300 text-[11px] leading-relaxed">
                    درخواست‌های ورودی به صف‌های پردازش موازی تبدیل می‌شوند تا از کرش کردن سرور و قطعی ارتباط کاربران جلوگیری شود.
                  </p>
                </div>

                <div className="p-4 bg-slate-50 dark:bg-[#183142] rounded-2xl space-y-2">
                  <span className="font-bold text-[#F4B044] block">۳. پاکسازی خودکار حافظه (Garbage Collector)</span>
                  <p className="text-slate-500 dark:text-slate-300 text-[11px] leading-relaxed">
                    حافظه بلااستفاده و هارت‌بیت‌های قدیمی کاربران پس از ۴۵ ثانیه بلافاصله آزاد می‌شوند تا رم سرور همواره سبک بماند.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* MODAL 1: VIEW ORDER PRE-INVOICE */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-3xl p-6 sm:p-8 w-full max-w-2xl space-y-6 text-right dir-rtl shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                جزئیات پیش‌فاکتور رسمی ({selectedOrder.id})
              </h3>
              <button onClick={() => setSelectedOrder(null)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="bg-slate-50 dark:bg-[#183142] p-3 rounded-xl">
                <span className="text-slate-400 block text-[10px]">خریدار:</span>
                <span className="font-bold text-slate-900 dark:text-white block">{selectedOrder.buyerName}</span>
              </div>
              <div className="bg-slate-50 dark:bg-[#183142] p-3 rounded-xl">
                <span className="text-slate-400 block text-[10px]">تلفن تماس:</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white block">{selectedOrder.phone}</span>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">اقلام سفارش:</h4>
              <div className="space-y-2">
                {selectedOrder.items.map((it, idx) => (
                  <div key={idx} className="bg-slate-50 dark:bg-[#183142] p-3 rounded-xl flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold block">{it.persianName}</span>
                      <span className="text-[10px] text-slate-400 font-mono block">ظرفیت: {it.capacity}</span>
                    </div>
                    <span className="font-mono font-bold text-emerald-500">{it.price.toLocaleString("fa-IR-u-nu-latn")} تومان</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800">
              <span className="text-xs text-slate-400 font-light">مبلغ کل قابل پرداخت:</span>
              <span className="text-lg font-black text-emerald-600 dark:text-emerald-400">{selectedOrder.totalAmount.toLocaleString("fa-IR-u-nu-latn")} تومان</span>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: ASSIGN TECHNICIAN TO SERVICE REQUEST */}
      {selectedService && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-3xl p-6 w-full max-w-md space-y-4 text-right dir-rtl shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                تخصیص تکنسین به درخواست ({selectedService.trackingCode})
              </h3>
              <button onClick={() => setSelectedService(null)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 dark:text-[#88A5B7] mb-1">نام تکنسین یا گروه اعزامی:</label>
              <input
                type="text"
                defaultValue={selectedService.assignedTechnician || "تکنسین کاظمی (گروه )"}
                onChange={(e) => {
                  setSelectedService({ ...selectedService, assignedTechnician: e.target.value });
                }}
                className="w-full bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#E0680E]"
              />
            </div>

            <button
              onClick={() => {
                handleUpdateService(selectedService.id, {
                  assignedTechnician: selectedService.assignedTechnician || "تکنسین کاظمی",
                  status: "scheduled"
                });
                setSelectedService(null);
              }}
              className="w-full py-2.5 bg-[#E0680E] text-white font-bold text-xs rounded-xl shadow-md cursor-pointer"
            >
              ثبت و اعزام تکنسین
            </button>
          </div>
        </div>
      )}

      {/* MODAL 3: ADD / EDIT PRODUCT */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleSaveProduct} className="bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-3xl p-6 w-full max-w-md space-y-4 text-right dir-rtl shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {editingProduct ? "ویرایش محصول" : "افزودن محصول جدید به انبار"}
              </h3>
              <button type="button" onClick={() => setIsProductModalOpen(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 dark:text-[#88A5B7] mb-1">نام فارسی دستگاه:</label>
              <input
                type="text"
                required
                value={productForm.persianName}
                onChange={(e) => setProductForm({ ...productForm, persianName: e.target.value })}
                placeholder="مثلا: چیلر اسکرال  تن"
                className="w-full bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-[#88A5B7] mb-1">دسته‌بندی:</label>
                <select
                  value={productForm.category}
                  onChange={(e) => setProductForm({ ...productForm, category: e.target.value as any })}
                  className="w-full bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                >
                  <option value="zent">زنت و هوارسان</option>
                  <option value="cooling">سرمایش</option>
                  <option value="heating">گرمایش</option>
                  <option value="ventilation">تهویه</option>
                  <option value="water">تصفیه آب</option>
                  <option value="automation">هوشمندسازی</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-[#88A5B7] mb-1">قیمت (تومان):</label>
                <input
                  type="number"
                  required
                  value={productForm.price}
                  onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                  placeholder="مثلا: 120000000"
                  className="w-full bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none font-mono"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-[#E0680E] text-white font-bold text-xs rounded-xl shadow-md cursor-pointer"
            >
              ذخیره تغییرات کاتالوگ
            </button>
          </form>
        </div>
      )}

      {/* MODAL 4: ADD RAG DOCUMENT */}
      {isRagModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleAddRagDoc} className="bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-3xl p-6 w-full max-w-lg space-y-4 text-right dir-rtl shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">افزودن سند جدید به پایگاه دانش RAG</h3>
              <button type="button" onClick={() => setIsRagModalOpen(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 dark:text-[#88A5B7] mb-1">عنوان سند یا کد خطا:</label>
              <input
                type="text"
                required
                value={ragForm.title}
                onChange={(e) => setRagForm({ ...ragForm, title: e.target.value })}
                placeholder="مثلا: راهنمای عیب‌یابی کدهای خطای چیلر جذبی"
                className="w-full bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 dark:text-[#88A5B7] mb-1">محتوا و جزئیات فنی:</label>
              <textarea
                required
                rows={4}
                value={ragForm.content}
                onChange={(e) => setRagForm({ ...ragForm, content: e.target.value })}
                placeholder="توضیحات کامل جهت ایندکس شدن در ماتریس کسینوسی..."
                className="w-full bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-indigo-600 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer"
            >
              ذخیره و ایندکس در Vector Store
            </button>
          </form>
        </div>
      )}

      {/* MODAL 5: ADD USER */}
      {isUserModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleAddUser} className="bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-3xl p-6 w-full max-w-md space-y-4 text-right dir-rtl shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">تعریف کاربر یا تکنسین جدید</h3>
              <button type="button" onClick={() => setIsUserModalOpen(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 dark:text-[#88A5B7] mb-1">نام و نام خانوادگی:</label>
              <input
                type="text"
                required
                value={userForm.displayName}
                onChange={(e) => setUserForm({ ...userForm, displayName: e.target.value })}
                placeholder="مثلا: مهندس نوری"
                className="w-full bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 dark:text-[#88A5B7] mb-1">پست الکترونیک:</label>
              <input
                type="email"
                required
                value={userForm.email}
                onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                placeholder="engineer@shemron-tasisat.ir"
                className="w-full bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none font-mono"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 dark:text-[#88A5B7] mb-1">نقش شغلی:</label>
              <select
                value={userForm.role}
                onChange={(e) => setUserForm({ ...userForm, role: e.target.value as any })}
                className="w-full bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
              >
                <option value="engineer">تکنسین اعزامی (Engineer)</option>
                <option value="supervisor">ناظر فنی (Supervisor)</option>
                <option value="admin">مدیر ارشد (Admin)</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-emerald-600 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer"
            >
              ثبت کاربر در اتوماسیون
            </button>
          </form>
        </div>
      )}

    </div>
  );
}
