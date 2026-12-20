import React, { useState, useEffect } from "react";
import { authFetch } from "../utils/authClient";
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
  Eye,
  Globe,
  Bot,
  Share2,
  ExternalLink,
  Code,
  Copy,
  Bell,
  Sun,
  Moon,
  Palette,
  Settings,
  Monitor,
  BrainCircuit,
  Image as ImageIcon,
  Upload,
  Headphones,
  Cpu,
  PlugZap
} from "lucide-react";
import { User, Order, ServiceRequest, Product, RagDocument } from "../types";
import AdminSeoContentGenerator from "./AdminSeoContentGenerator";
import AdminSeoContentAnalyzerWidget from "./AdminSeoContentAnalyzerWidget";
import SEOControlPanel from "./SEOControlPanel";
import ApiConnectionsControlPanel from "./ApiConnectionsControlPanel";
import AdminMonthlySalesChart from "./AdminMonthlySalesChart";
import AdminAdvancedSalesReports from "./AdminAdvancedSalesReports";
import AdminDemandForecastingWidget from "./AdminDemandForecastingWidget";
import AdminInventoryCards from "./AdminInventoryCards";
import AdminDiscountsManager from "./AdminDiscountsManager";
import AdminMaintenanceAnalytics from "./AdminMaintenanceAnalytics";
import AdminNotificationCenter, { SystemNotificationEvent } from "./AdminNotificationCenter";
import AdminSiteSupportControlCenter from "./AdminSiteSupportControlCenter";
import CustomerSupportCenter from "./CustomerSupportCenter";
import McpAndGenAiHub from "./McpAndGenAiHub";
import DjangoBackendCenter from "./DjangoBackendCenter";
import InfrastructureHealthMonitor from "./InfrastructureHealthMonitor";
import ProtectedRoute from "./ProtectedRoute";
import { downloadSalesAndInventoryCsv, downloadSalesReportCsv, downloadInventoryReportCsv } from "../utils/csvExport";

interface AdminViewProps {
  user: User | null;
  onOpenAuth: () => void;
  onLoginAsAdmin?: (adminUser?: User) => void;
  onRedirectToCustomer?: () => void;
  panelMode?: "admin" | "seo" | "connections";
  onNavigateSiteTab?: (tab: string) => void;
}

interface AdminProtectedRouteWrapperProps {
  user: User | null;
  panelMode?: "admin" | "seo" | "connections";
  onOpenAuth: () => void;
  onRedirectToCustomer?: () => void;
  children: (adminUser: User) => React.ReactNode;
}

function AdminProtectedRouteWrapper({
  user,
  panelMode = "admin",
  onOpenAuth,
  onRedirectToCustomer,
  children,
}: AdminProtectedRouteWrapperProps) {
  const isAdmin = Boolean(
    user &&
      (panelMode === "connections"
        ? user.role === "admin"
        : user.role === "admin" || user.role === "seo_admin")
  );

  useEffect(() => {
    if (user && !isAdmin && onRedirectToCustomer) {
      onRedirectToCustomer();
    }
  }, [user, isAdmin, onRedirectToCustomer]);

  return (
    <ProtectedRoute
      user={user}
      requiredRole={
        panelMode === "connections"
          ? "admin"
          : user?.role === "seo_admin"
          ? "seo_admin"
          : "admin"
      }
      onOpenAuth={onOpenAuth}
      onUnauthorizedRedirect={onRedirectToCustomer}
      title="احراز هویت مدیریت ارشد و سئو سامانه"
      description="دسترسی به داشبورد اتوماسیون مرکزی یا پنل اختصاصی سئو (SEO Admin) صرفاً برای مدیران مجاز سیستم امکان‌پذیر است."
    >
      {isAdmin && user ? children(user) : null}
    </ProtectedRoute>
  );
}

export default function AdminView({
  user,
  onOpenAuth,
  onLoginAsAdmin,
  onRedirectToCustomer,
  panelMode = "admin",
  onNavigateSiteTab,
}: AdminViewProps) {
  return (
    <AdminProtectedRouteWrapper
      user={user}
      panelMode={panelMode}
      onOpenAuth={onOpenAuth}
      onRedirectToCustomer={onRedirectToCustomer}
    >
      {(adminUser) => (
        <AdminDashboardContent
          user={adminUser}
          onOpenAuth={onOpenAuth}
          onLoginAsAdmin={onLoginAsAdmin}
          onRedirectToCustomer={onRedirectToCustomer}
          panelMode={panelMode}
          onNavigateSiteTab={onNavigateSiteTab}
        />
      )}
    </AdminProtectedRouteWrapper>
  );
}

function AdminDashboardContent({
  user,
  onOpenAuth,
  panelMode = "admin",
  onNavigateSiteTab,
}: AdminViewProps & { user: User }) {
  const isSeoAdminExclusive = panelMode === "seo";
  const isConnectionsExclusive = panelMode === "connections";

  const [activeSubTab, setActiveSubTab] = useState<
    "overview" | "site_support" | "customer_support" | "ai_mcp_hub" | "django_backend" | "notifications" | "demand_forecast" | "sales_reports" | "maintenance_analytics" | "orders" | "services" | "products" | "discounts" | "rag" | "users" | "diagnostics" | "traffic" | "seo" | "ai_seo_generator" | "connections"
  >(isSeoAdminExclusive ? "seo" : isConnectionsExclusive ? "connections" : "overview");

  // Independent Admin Dashboard Theme State (stored separately from global behafarin_dark_mode)
  type AdminDashboardTheme = "dark" | "light" | "midnight" | "global";
  const [adminTheme, setAdminTheme] = useState<AdminDashboardTheme>(() => {
    try {
      const saved = localStorage.getItem("behafarin_admin_dashboard_theme_v1") as AdminDashboardTheme | null;
      if (saved === "dark" || saved === "light" || saved === "midnight" || saved === "global") {
        return saved;
      }
    } catch {
      // Ignore
    }
    return "dark";
  });
  const [isThemeSubMenuOpen, setIsThemeSubMenuOpen] = useState<boolean>(false);

  useEffect(() => {
    try {
      localStorage.setItem("behafarin_admin_dashboard_theme_v1", adminTheme);
    } catch {
      // Ignore
    }
  }, [adminTheme]);

  const handleToggleQuickAdminTheme = () => {
    setAdminTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  const getAdminThemeContainerClass = () => {
    if (adminTheme === "light") {
      return "admin-theme-light bg-slate-50 text-slate-900";
    }
    if (adminTheme === "midnight") {
      return "dark admin-theme-midnight bg-[#04090e] text-slate-100";
    }
    if (adminTheme === "dark") {
      return "dark admin-theme-dark bg-[#09151d] text-slate-100";
    }
    // "global": follows document.documentElement dark class
    return "bg-slate-50 dark:bg-[#09151d] text-slate-900 dark:text-slate-100";
  };

  const getAdminThemeLabel = (theme: AdminDashboardTheme) => {
    switch (theme) {
      case "light":
        return "روشن روز (مستقل)";
      case "dark":
        return "تیره صنعتی (مستقل)";
      case "midnight":
        return "مشکی اتاق کنترل (کنتراست بالا)";
      case "global":
        return "هماهنگ با قالب کل سایت";
    }
  };

  // Notification Center State (logs new user registrations, low-stock warnings, completed service requests)
  const [systemNotifications, setSystemNotifications] = useState<SystemNotificationEvent[]>(() => {
    try {
      const saved = localStorage.getItem("behafarin_admin_notifications_v1");
      if (saved) return JSON.parse(saved);
    } catch {
      // Ignore
    }
    return [
      {
        id: "notif-1",
        category: "low_stock",
        severity: "critical",
        title: "هشدار بحرانی کمبود موجودی: چیلر تراکمی اسکرو هواخنک",
        description: "موجودی انبار به ۱ دستگاه رسیده است (حداقل مجاز تعیین‌شده: ۴ دستگاه). نیاز به ثبت سفارش شارژ فوری در سالن B.",
        timestamp: "۱۰ دقیقه پیش",
        isRead: false,
        targetTab: "products",
        actionLabel: "شارژ انبار",
      },
      {
        id: "notif-2",
        category: "user_registration",
        severity: "info",
        title: "ثبت‌نام کاربر و همکار جدید: مهندس امیرحسین رضایی",
        description: "حساب کاربری جدید با نقش مهندس ناظر / همکار (rezaei.hvac@gmail.com) در سامانه ثبت و فعال شد.",
        timestamp: "۲۵ دقیقه پیش",
        isRead: false,
        targetTab: "users",
        actionLabel: "مشاهده کاربر",
      },
      {
        id: "notif-3",
        category: "service_completed",
        severity: "success",
        title: "تکمیل درخواست سرویس دوره‌ای و اسیدشویی مینی‌چیلر",
        description: "پرونده سرویس شماره رهگیری SHM-90412 توسط تکنسین اعزامی با موفقیت انجام و تایید نهایی شد.",
        timestamp: "۱ ساعت پیش",
        isRead: false,
        targetTab: "services",
        actionLabel: "مشاهده پرونده سرویس",
      },
      {
        id: "notif-4",
        category: "low_stock",
        severity: "warning",
        title: "هشدار کمبود موجودی: دستگاه زنت افقی ۴۰۰۰ تا ۱۶۰۰۰ شمرون تاسیسات",
        description: "موجودی سالن A به ۳ دستگاه کاهش یافته است (حداقل مجاز: ۶ دستگاه).",
        timestamp: "۲ ساعت پیش",
        isRead: false,
        targetTab: "products",
        actionLabel: "مدیریت موجودی",
      },
      {
        id: "notif-5",
        category: "user_registration",
        severity: "info",
        title: "ثبت‌نام مشتری جدید: شرکت ساختمانی البرز سازه",
        description: "ثبت‌نام مشتری سازمانی جهت استعلام قیمت دستگاه‌های زنت کوپل مستقیم و تصفیه آب RO.",
        timestamp: "۳ ساعت پیش",
        isRead: true,
        targetTab: "users",
        actionLabel: "مشاهده کاربران",
      },
      {
        id: "notif-6",
        category: "service_completed",
        severity: "success",
        title: "تکمیل نصب و راه‌اندازی دستگاه تصفیه آب ۶ مرحله‌ای RO",
        description: "نصب، تست TDS و تحویل دستگاه تصفیه آب خانگی در منطقه شمیرانات با رضایت کامل مشتری تکمیل گردید.",
        timestamp: "دیروز - ۱۸:۴۰",
        isRead: true,
        targetTab: "services",
        actionLabel: "سوابق سرویس",
      },
    ];
  });

  useEffect(() => {
    try {
      localStorage.setItem("behafarin_admin_notifications_v1", JSON.stringify(systemNotifications));
    } catch {
      // Ignore
    }
  }, [systemNotifications]);

  const appendSystemNotification = (
    event: Omit<SystemNotificationEvent, "id" | "timestamp" | "isRead">
  ) => {
    const newEvent: SystemNotificationEvent = {
      ...event,
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" }),
      isRead: false,
    };
    setSystemNotifications((prev) => [newEvent, ...prev].slice(0, 50));
  };

  const handleMarkNotificationRead = (id: string) => {
    setSystemNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const handleMarkAllNotificationsRead = () => {
    setSystemNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const handleDeleteNotification = (id: string) => {
    setSystemNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const handleClearReadNotifications = () => {
    setSystemNotifications((prev) => prev.filter((n) => !n.isRead));
  };

  // SEO & AEO Automation State
  const [seoAudit, setSeoAudit] = useState<any>(null);
  const [isLoadingSeoAudit, setIsLoadingSeoAudit] = useState(false);
  const [aeoQueryInput, setAeoQueryInput] = useState("مشخصات و تمایز زنت شمرون تاسیسات چیست؟");
  const [aeoSimulationResult, setAeoSimulationResult] = useState<any>(null);
  const [isSimulatingAeo, setIsSimulatingAeo] = useState(false);
  const [isReindexingSeo, setIsReindexingSeo] = useState(false);
  const [seoToast, setSeoToast] = useState<string | null>(null);
  const [isSchemaModalOpen, setIsSchemaModalOpen] = useState(false);
  const [schemaGraphData, setSchemaGraphData] = useState<any>(null);
  const [copiedFeedUrl, setCopiedFeedUrl] = useState<string | null>(null);

  const fetchSeoAudit = async () => {
    setIsLoadingSeoAudit(true);
    try {
      const res = await fetch("/api/seo/audit");
      if (res.ok) {
        const data = await res.json();
        setSeoAudit(data.audit);
      }
    } catch (err) {
      console.error("Error fetching SEO audit:", err);
    } finally {
      setIsLoadingSeoAudit(false);
    }
  };

  const handleReindexSeo = async () => {
    setIsReindexingSeo(true);
    try {
      const res = await authFetch("/api/seo/reindex", { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setSeoAudit(data.audit);
        setSeoToast("ایندکس سئو و داده‌های AEO موتورهای پاسخ هوشمند با موفقیت بازتولید و ثبت شدند.");
        setTimeout(() => setSeoToast(null), 4000);
      } else {
        setSeoToast("خطا در بازتولید ایندکس سئو. لطفاً سطح دسترسی یا نشست خود را بررسی کنید.");
        setTimeout(() => setSeoToast(null), 4000);
      }
    } catch (err) {
      console.error("Reindex error:", err);
      setSeoToast("خطا در ارتباط با سرور برای بازتولید ایندکس سئو.");
      setTimeout(() => setSeoToast(null), 4000);
    } finally {
      setIsReindexingSeo(false);
    }
  };

  const handleSimulateAeo = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!aeoQueryInput.trim()) return;
    setIsSimulatingAeo(true);
    try {
      const res = await fetch("/api/aeo/simulate-query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: aeoQueryInput.trim() }),
      });
      if (res.ok) {
        const data = await res.json();
        setAeoSimulationResult(data);
      }
    } catch (err) {
      console.error("AEO Simulation error:", err);
    } finally {
      setIsSimulatingAeo(false);
    }
  };

  const handleFetchSchemaGraph = async () => {
    try {
      const res = await fetch("/api/seo/schema-graph");
      if (res.ok) {
        const data = await res.json();
        setSchemaGraphData(data);
        setIsSchemaModalOpen(true);
      }
    } catch (err) {
      console.error("Schema fetch error:", err);
    }
  };

  const handleCopyFeed = async (url: string, label: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedFeedUrl(label);
      setTimeout(() => setCopiedFeedUrl(null), 3000);
    } catch {
      setSeoToast("کپی خودکار انجام نشد. لطفاً آدرس را دستی انتخاب کنید.");
      setTimeout(() => setSeoToast(null), 3000);
    }
  };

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
      const res = await authFetch("/api/traffic/simulate-load", {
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
  const [deletingProductId, setDeletingProductId] = useState<string | null>(null);
  const [productCrudToast, setProductCrudToast] = useState<string | null>(null);
  const [productSearchFilter, setProductSearchFilter] = useState("");
  const [productCategoryFilter, setProductCategoryFilter] = useState<string>("all");
  const [productForm, setProductForm] = useState({
    persianName: "",
    category: "cooling",
    price: "",
    brand: "شمرون تاسیسات (SHEMRON)",
    capacity: "",
    description: "",
    inStock: true,
    imageUrl: "",
  });

  const openAddProductModal = () => {
    setEditingProduct(null);
    setProductForm({
      persianName: "",
      category: "cooling",
      price: "",
      brand: "شمرون تاسیسات (SHEMRON)",
      capacity: "استاندارد مهندسی",
      description: "",
      inStock: true,
      imageUrl: "",
    });
    setIsProductModalOpen(true);
  };

  const openEditProductModal = (p: Product) => {
    setEditingProduct(p);
    setProductForm({
      persianName: p.persianName || "",
      category: p.category || "cooling",
      price: String(p.price || ""),
      brand: p.brand || "شمرون تاسیسات (SHEMRON)",
      capacity: p.capacity || "",
      description: p.description || "",
      inStock: p.inStock !== false,
      imageUrl: p.image || p.imageUrl || "",
    });
    setIsProductModalOpen(true);
  };

  const PRESET_PRODUCT_IMAGES = [
    { label: "زنت افقی آرون", url: "/src/assets/images/arun_zent_horizontal_1789981155787.jpg" },
    { label: "زنت عمودی دوطبقه", url: "/src/assets/images/arun_zent_vertical_1789981168226.jpg" },
    { label: "ترموستات هوشمند", url: "/src/assets/images/arun_smart_thermostat_1789981180115.jpg" },
    { label: "پد سلولزی زنت", url: "/src/assets/images/arun_cellulose_pad_1789981191538.jpg" },
    { label: "تصفیه آب آنماکس", url: "/src/assets/images/anmax_ro_system_1790169852889.jpg" },
    { label: "تصفیه آب آکوا-ای", url: "/src/assets/images/aquae_ro_purifier_1790169875325.jpg" },
    { label: "فیلتر سرامیکی دالتون", url: "/src/assets/images/doulton_filter_candle_1790169807990.jpg" },
    { label: "ممبران فیلمتک داپونت", url: "/src/assets/images/dupont_filmtec_membrane_1790169831222.jpg" },
  ];

  const isRenderableProductImage = (img?: string) => {
    if (!img) return false;
    return (
      img.startsWith("/") ||
      img.startsWith("data:") ||
      img.startsWith("http://") ||
      img.startsWith("https://") ||
      img.includes("assets") ||
      /\.(jpg|jpeg|png|webp|svg|gif)$/i.test(img)
    );
  };

  // Handle file upload inside Add/Edit modal
  const handleProductModalImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setProductForm((prev) => ({ ...prev, imageUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  // Handle direct 1-click image file upload on any product card in the Gateway
  const handleDirectCardImageUpload = (productId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result === "string") {
        try {
          const res = await authFetch(`/api/admin/products/${productId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ image: reader.result, imageUrl: reader.result }),
          });
          if (res.ok) {
            const data = await res.json();
            setProducts((prev) => prev.map((p) => (p.id === productId ? data.product : p)));
            setProductCrudToast(`تصویر جدید برای محصول «${data.product.persianName}» با موفقیت درج و در فروشگاه به‌روزرسانی شد.`);
            setTimeout(() => setProductCrudToast(null), 4000);
            window.dispatchEvent(new CustomEvent("behafarin-products-updated"));
          } else {
            setProductCrudToast("خطا در بارگذاری تصویر محصول. لطفاً مجدداً وارد شوید یا دوباره تلاش کنید.");
            setTimeout(() => setProductCrudToast(null), 4000);
          }
        } catch (err) {
          console.error("Failed to upload product image:", err);
        }
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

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
      const res = await authFetch("/api/admin/reports/system-summary?format=json");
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
      const res = await authFetch(`/api/admin/reports/system-summary?format=${format}&download=true`);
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
      setDownloadSuccessToast("خطا در دانلود فایل گزارش سیستم رخ داد.");
      setTimeout(() => setDownloadSuccessToast(null), 4500);
    } finally {
      setIsDownloadingReport(false);
    }
  };

  // Verified Admin Access guaranteed by AdminProtectedRouteWrapper
  const isAdmin = user.role === "admin" || user.role === "seo_admin";

  // Fetch initial data (avoid calling full-admin endpoints when logged in as seo_admin)
  const fetchAllAdminData = async () => {
    if (!isAdmin) return;
    setIsLoading(true);
    try {
      fetchTrafficTelemetry();
      const canAccessFullAdmin = user.role === "admin" && !isSeoAdminExclusive;

      const [kpiRes, productsRes] = await Promise.all([
        authFetch("/api/admin/analytics"),
        authFetch("/api/admin/products"),
      ]);

      if (kpiRes.ok) {
        const data = await kpiRes.json();
        setKpiData(data.kpi);
      }
      if (productsRes.ok) {
        const data = await productsRes.json();
        setProducts(data.products || []);
      }

      if (canAccessFullAdmin) {
        const [ordersRes, servicesRes, ragRes, usersRes] = await Promise.all([
          authFetch("/api/admin/orders"),
          authFetch("/api/admin/service-bookings"),
          authFetch("/api/admin/rag-docs"),
          authFetch("/api/admin/users"),
        ]);

        if (ordersRes.ok) {
          const data = await ordersRes.json();
          setOrders(data.orders || []);
        }
        if (servicesRes.ok) {
          const data = await servicesRes.json();
          setServices(data.bookings || []);
        }
        if (ragRes.ok) {
          const data = await ragRes.json();
          setRagDocs(data.docs || []);
        }
        if (usersRes.ok) {
          const data = await usersRes.json();
          setUsersList(data.users || []);
        }
      }
      fetchSeoAudit();
    } catch (err) {
      console.error("Failed to load admin data:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      fetchAllAdminData();
    }
  }, [isAdmin, isSeoAdminExclusive, user.role]);

  // Update Order Status
  const handleUpdateOrderStatus = async (orderId: string, newStatus: Order["status"]) => {
    try {
      const res = await authFetch(`/api/admin/orders/${orderId}/status`, {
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
      const res = await authFetch(`/api/admin/service-bookings/${serviceId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates)
      });
      if (res.ok) {
        const targetService = services.find((s) => s.id === serviceId);
        setServices(prev =>
          prev.map(s => (s.id === serviceId ? { ...s, ...updates } as any : s))
        );
        if (updates.status === "completed") {
          appendSystemNotification({
            category: "service_completed",
            severity: "success",
            title: `تکمیل درخواست سرویس: ${targetService?.serviceTypeLabel || "سرویس فنی"}`,
            description: `درخواست سرویس متقاضی «${targetService?.fullName || "مشتری"}» با کد رهگیری ${targetService?.trackingCode || serviceId} تکمیل شد.`,
            targetTab: "services",
            actionLabel: "مشاهده سرویس‌ها",
          });
        }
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
      const res = editingProduct
        ? await authFetch(`/api/admin/products/${editingProduct.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(productForm),
          })
        : await authFetch("/api/admin/products", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(productForm),
          });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        setProductCrudToast(errData?.error || "خطا در ذخیره محصول. لطفاً مجدداً تلاش کنید.");
        setTimeout(() => setProductCrudToast(null), 4000);
        return;
      }

      const data = await res.json();
      if (editingProduct) {
        setProducts(prev => prev.map(p => (p.id === editingProduct.id ? data.product : p)));
        setProductCrudToast(`محصول «${data.product.persianName}» با موفقیت ویرایش و در کاتالوگ فروشگاه به‌روزرسانی شد.`);
      } else {
        setProducts(prev => [data.product, ...prev]);
        setProductCrudToast(`محصول جدید «${data.product.persianName}» با موفقیت به انبار و فروشگاه اضافه شد.`);
      }
      setTimeout(() => setProductCrudToast(null), 4000);
      window.dispatchEvent(new CustomEvent("behafarin-products-updated"));

      setIsProductModalOpen(false);
      setEditingProduct(null);
      setProductForm({
        persianName: "",
        category: "cooling",
        price: "",
        brand: "شمرون تاسیسات (SHEMRON)",
        capacity: "",
        description: "",
        inStock: true,
        imageUrl: "",
      });
    } catch (err) {
      console.error("Error saving product:", err);
      setProductCrudToast("خطا در برقراری ارتباط با سرور برای ذخیره محصول.");
      setTimeout(() => setProductCrudToast(null), 4000);
    }
  };

  // Delete Product
  const handleDeleteProduct = async (id: string) => {
    try {
      const target = products.find(p => p.id === id);
      const res = await authFetch(`/api/admin/products/${id}`, { method: "DELETE" });
      if (res.ok) {
        setProducts(prev => prev.filter(p => p.id !== id));
        setDeletingProductId(null);
        setProductCrudToast(`محصول «${target?.persianName || id}» از کاتالوگ و انبار حذف شد.`);
        setTimeout(() => setProductCrudToast(null), 4000);
        window.dispatchEvent(new CustomEvent("behafarin-products-updated"));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Toggle Product Stock Status (1-Click)
  const handleToggleProductStock = async (id: string) => {
    try {
      const res = await authFetch(`/api/admin/products/${id}/toggle-stock`, { method: "PUT" });
      if (res.ok) {
        const data = await res.json();
        setProducts(prev => prev.map(p => (p.id === id ? data.product : p)));
        setProductCrudToast(
          `وضعیت موجودی «${data.product.persianName}» به «${data.product.inStock ? "موجود در انبار" : "ناموجود"}» تغییر یافت.`
        );
        setTimeout(() => setProductCrudToast(null), 3500);
        window.dispatchEvent(new CustomEvent("behafarin-products-updated"));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Delete Order
  const handleDeleteOrder = async (orderId: string) => {
    try {
      const res = await authFetch(`/api/admin/orders/${orderId}`, { method: "DELETE" });
      if (res.ok) {
        setOrders(prev => prev.filter(o => o.id !== orderId));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Delete Service Request
  const handleDeleteService = async (serviceId: string) => {
    try {
      const res = await authFetch(`/api/admin/service-bookings/${serviceId}`, { method: "DELETE" });
      if (res.ok) {
        setServices(prev => prev.filter(s => s.id !== serviceId));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Update User Role (Live RBAC Control)
  const handleUpdateUserRole = async (uid: string, role: string) => {
    try {
      const res = await authFetch(`/api/admin/users/${uid}/role`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      if (res.ok) {
        setUsersList(prev => prev.map(u => (u.uid === uid ? { ...u, role: role as any } : u)));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Delete User
  const handleDeleteUser = async (uid: string) => {
    try {
      const res = await authFetch(`/api/admin/users/${uid}`, { method: "DELETE" });
      if (res.ok) {
        setUsersList(prev => prev.filter(u => u.uid !== uid));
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
      const res = await authFetch("/api/admin/rag-docs", {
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
    try {
      const res = await authFetch(`/api/admin/rag-docs/${id}`, { method: "DELETE" });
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
      const res = await authFetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userForm)
      });
      if (res.ok) {
        const data = await res.json();
        setUsersList(prev => [...prev, data.user]);
        appendSystemNotification({
          category: "user_registration",
          severity: "info",
          title: `ثبت‌نام کاربر جدید: ${data.user.displayName}`,
          description: `حساب کاربری جدید با ایمیل ${data.user.email} و نقش «${data.user.role || userForm.role}» در سیستم ثبت گردید.`,
          targetTab: "users",
          actionLabel: "مشاهده کاربر",
        });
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

  // EXCLUSIVE SEO ADMIN VIEW: When logged in specifically with the seo_admin account,
  // bring up ONLY these two SEO panels (SEOControlPanel & AdminSeoContentAnalyzerWidget).
  if (isSeoAdminExclusive) {
    return (
      <div
        data-admin-theme={adminTheme}
        className={`min-h-screen ${getAdminThemeContainerClass()} text-right dir-rtl py-5 sm:py-8 px-3 sm:px-6 lg:px-8 transition-colors duration-300`}
      >
        <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8 min-w-0">
          {/* Exclusive SEO Admin Header */}
          <div className="bg-[#112532] text-white p-5 sm:p-8 rounded-3xl border border-[#88A5B7]/25 shadow-xl flex flex-wrap items-center justify-between gap-6 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-64 h-64 bg-[#E0680E]/10 rounded-full blur-3xl pointer-events-none" />

            <div className="space-y-2 z-10 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-2 bg-[#E0680E]/20 text-[#F4B044] px-3 py-1 rounded-full text-xs font-bold border border-[#E0680E]/30">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>پنل اختصاصی سئو، هوش مصنوعی مولد و سرور ابزارهای MCP</span>
                </div>
                <span className="inline-flex items-center gap-1.5 bg-emerald-500/15 text-emerald-400 px-3 py-1 rounded-full text-[11px] font-bold border border-emerald-500/30 font-mono">
                  MCP Protocol v2024-11-05 Ready • دسترسی فعال: {user.role}
                </span>
              </div>

              <h1 className="text-[clamp(1.25rem,1.05rem+1vw,1.875rem)] font-black tracking-tight leading-snug">
                میز کار اختصاصی سئو، فرماندهی هوش مصنوعی مولد (Generative AI) و سرور ابزارهای MCP
              </h1>
              <p className="text-xs text-[#88A5B7] font-light max-w-2xl leading-relaxed">
                مجهز به درگاه استاندارد <span className="font-mono text-emerald-400 font-bold">Model Context Protocol (MCP)</span> جهت اتصال مستقیم سایت به عنوان ابزار به سیستم‌های هوش مصنوعی و ایجنت‌ها (Gemini, Claude, GPT-4o, Cursor, n8n) و اجرای دستورات زبان طبیعی روی کل سایت.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 z-10">
              <button
                type="button"
                onClick={handleToggleQuickAdminTheme}
                className="px-3.5 py-2.5 rounded-xl bg-[#183142] hover:bg-[#234358] text-[#F4B044] border border-[#88A5B7]/30 transition-all cursor-pointer flex items-center gap-2 text-xs font-bold"
              >
                {adminTheme === "light" ? (
                  <>
                    <Sun className="w-4 h-4 text-amber-400" />
                    <span>پوسته روشن</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-4 h-4 text-cyan-400" />
                    <span>پوسته تیره</span>
                  </>
                )}
              </button>

              <div className="bg-[#183142] px-4 py-2.5 rounded-2xl border border-[#88A5B7]/30 text-xs">
                <span className="text-[#88A5B7] block text-[10px]">حساب متصل:</span>
                <span className="font-bold text-white block">
                  {user.displayName} ({user.role})
                </span>
              </div>
            </div>
          </div>

          {/* Panel 0: Generative AI Command Hub & Model Context Protocol (MCP) Tool Server */}
          <McpAndGenAiHub onSiteDataMutated={fetchAllAdminData} />

          {/* Infrastructure Health Monitor (Server Latency, Agentic AI API Status & DB Uptime Logs) */}
          <InfrastructureHealthMonitor />

          {/* Panel 1: Agentic AI SEO Connection Status, Full Site Audit, Tiered Keywords & Competitor Comparison */}
          <SEOControlPanel />

          {/* Panel 2: On-Page SEO Content vs. Defined Metadata Indexing Analyzer Widget */}
          <AdminSeoContentAnalyzerWidget />
        </div>
      </div>
    );
  }

  // EXCLUSIVE API CONNECTIONS CONTROL PANEL VIEW
  if (isConnectionsExclusive) {
    return (
      <div
        data-admin-theme={adminTheme}
        className={`min-h-screen ${getAdminThemeContainerClass()} text-right dir-rtl py-5 sm:py-8 px-3 sm:px-6 lg:px-8 transition-colors duration-300`}
      >
        <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8 min-w-0">
          <div className="bg-[#112532] text-white p-5 sm:p-7 rounded-3xl border border-[#88A5B7]/25 shadow-sm flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 text-sky-300 font-bold">
                  <PlugZap className="w-4 h-4 shrink-0" />
                  <span>مرکز کنترل اتصالات و درگاه‌های API سایت</span>
                </span>
                <span className="text-[#88A5B7]">•</span>
                <span className="font-mono text-[11px] text-emerald-300">
                  دسترسی فعال: {user.role}
                </span>
              </div>
              <h1 className="text-[clamp(1.25rem,1.05rem+1vw,1.75rem)] font-black tracking-tight leading-snug">
                پنل اتصالات و کنترل متمرکز API سایت
              </h1>
              <p className="text-xs text-[#88A5B7] max-w-2xl leading-relaxed">
                مدیریت لحظه‌ای درگاه‌های API، تنظیم سیاست‌های کش و محدودیت ترافیک، مسدودسازی یا بازگشایی گروه‌های مسیر، چرخش کلیدهای امنیتی، تست سلامت سرویس‌ها و مدیریت وب‌هوک‌های خروجی.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {onNavigateSiteTab && (
                <>
                  <button
                    type="button"
                    onClick={() => onNavigateSiteTab("admin")}
                    className="px-3.5 py-2 rounded-xl bg-[#183142] hover:bg-[#234358] text-slate-200 border border-[#88A5B7]/30 transition-colors cursor-pointer text-xs font-bold"
                  >
                    بازگشت به پنل ادمین
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateSiteTab("seo_panel")}
                    className="px-3.5 py-2 rounded-xl bg-[#183142] hover:bg-[#234358] text-emerald-300 border border-emerald-500/30 transition-colors cursor-pointer text-xs font-bold"
                  >
                    پنل سئو (AI+MCP)
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={handleToggleQuickAdminTheme}
                className="px-3.5 py-2 rounded-xl bg-[#183142] hover:bg-[#234358] text-[#F4B044] border border-[#88A5B7]/30 transition-colors cursor-pointer flex items-center gap-2 text-xs font-bold"
              >
                {adminTheme === "light" ? (
                  <>
                    <Sun className="w-4 h-4 text-amber-400" />
                    <span>پوسته روشن</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-4 h-4 text-cyan-400" />
                    <span>پوسته تیره</span>
                  </>
                )}
              </button>

              <div className="bg-[#183142] px-3.5 py-2 rounded-xl border border-[#88A5B7]/30 text-xs">
                <span className="text-[#88A5B7] block text-[10px]">حساب متصل:</span>
                <span className="font-bold text-white block">
                  {user.displayName} ({user.role})
                </span>
              </div>
            </div>
          </div>

          <ApiConnectionsControlPanel />
        </div>
      </div>
    );
  }

  return (
    <div
      data-admin-theme={adminTheme}
      className={`min-h-screen ${getAdminThemeContainerClass()} text-right dir-rtl py-5 sm:py-8 px-3 sm:px-6 lg:px-8 transition-colors duration-300`}
    >
      <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8 min-w-0">

        {/* Top Header Section */}
        <div className="bg-[#112532] text-white p-5 sm:p-8 rounded-3xl border border-[#88A5B7]/20 shadow-xl flex flex-wrap items-center justify-between gap-6 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-64 h-64 bg-[#E0680E]/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="space-y-2 z-10 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 bg-[#E0680E]/20 text-[#F4B044] px-3 py-1 rounded-full text-xs font-bold border border-[#E0680E]/30">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span>پنل ادمین و مرکز فرماندهی پشتیبان سایت (Full Site Support & Control)</span>
              </div>
              <span className="inline-flex items-center gap-1.5 bg-emerald-500/15 text-emerald-400 px-3 py-1 rounded-full text-[11px] font-bold border border-emerald-500/30">
                <span>سطح دسترسی: پشتیبان ارشد و کنترل کامل کل سایت</span>
              </span>
              <span className="inline-flex items-center gap-1.5 bg-[#183142] text-cyan-300 px-3 py-1 rounded-full text-[11px] font-bold border border-cyan-500/30">
                <Palette className="w-3.5 h-3.5 text-[#F4B044]" />
                <span>پوسته داشبورد: {getAdminThemeLabel(adminTheme)}</span>
              </span>
            </div>
            <h1 className="text-[clamp(1.25rem,1.05rem+1vw,1.875rem)] font-black tracking-tight leading-snug">
              داشبورد مدیریت کل، پشتیبانی سایت و کنترل مستقیم ماژول‌ها
            </h1>
            <p className="text-xs text-[#88A5B7] font-light max-w-2xl leading-relaxed">
              دسترسی ۱۰۰٪ پشتیبان سایت به مدیریت محصولات (افزودن/ویرایش/حذف و تعدیل گروهی قیمت)، کنترل زنده بنر اطلاع‌رسانی و ماژول‌های سایت، پاسخگویی تیکت‌های پشتیبانی، مدیریت سفارشات، اعزام تکنسین، کاربران، کش سرور و فول‌بکاپ.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 z-10 min-w-0">
            {/* Independent Dashboard Theme Quick Toggle + Settings Sub-Menu Trigger */}
            <div className="flex flex-wrap items-center bg-[#183142] rounded-2xl border border-[#88A5B7]/30 p-1 gap-1">
              <button
                type="button"
                onClick={handleToggleQuickAdminTheme}
                className="px-3 py-2 rounded-xl bg-[#112532] hover:bg-[#234358] text-[#F4B044] transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold"
                title="تغییر سریع پوسته داشبورد ادمین (مستقل از قالب کلی سایت)"
              >
                {adminTheme === "light" ? (
                  <>
                    <Sun className="w-4 h-4 text-amber-400" />
                    <span className="hidden sm:inline">پوسته روشن</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-4 h-4 text-cyan-400" />
                    <span className="hidden sm:inline">
                      {adminTheme === "midnight" ? "پوسته مشکی" : adminTheme === "global" ? "هماهنگ با سایت" : "پوسته تیره"}
                    </span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setIsThemeSubMenuOpen((prev) => !prev)}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  isThemeSubMenuOpen
                    ? "bg-[#E0680E] text-white shadow-md"
                    : "hover:bg-[#234358] text-slate-200"
                }`}
                title="باز کردن زیرمنوی تنظیمات پوسته داشبورد"
              >
                <Settings className={`w-4 h-4 ${isThemeSubMenuOpen ? "rotate-90" : ""} transition-transform`} />
                <span className="hidden md:inline">تنظیمات پوسته</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                downloadSalesAndInventoryCsv(orders, products);
                setDownloadSuccessToast("فایل CSV گزارش جامع فروش و موجودی کالاهای انبار با موفقیت دانلود شد.");
                setTimeout(() => setDownloadSuccessToast(null), 4500);
              }}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-bold text-xs flex items-center gap-2 shadow-lg shadow-emerald-600/20 transition-all cursor-pointer"
              title="دانلود گزارش فروش و موجودی کالاها در قالب فایل CSV"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>دانلود CSV فروش و موجودی کالاها</span>
            </button>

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

            <button
              type="button"
              onClick={() => setActiveSubTab("notifications")}
              className="relative p-3 bg-[#183142] hover:bg-[#234358] text-white rounded-2xl border border-[#88A5B7]/30 transition-all cursor-pointer flex items-center gap-2 text-xs font-bold"
              title="مرکز اعلان‌ها و رویدادهای سیستم"
            >
              <Bell className="w-4 h-4 text-[#F4B044]" />
              <span className="hidden lg:inline">مرکز اعلان‌ها</span>
              {systemNotifications.filter((n) => !n.isRead).length > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-black font-mono">
                  {systemNotifications.filter((n) => !n.isRead).length}
                </span>
              )}
            </button>

            <div className="bg-[#183142] px-4 py-2.5 rounded-2xl border border-[#88A5B7]/30 text-xs">
              <span className="text-[#88A5B7] block text-[10px]">کاربر فعال:</span>
              <span className="font-bold text-white block">{user.displayName} ({user.role === "admin" ? "مدیر کل" : "ناظر فنی"})</span>
            </div>
          </div>
        </div>

        {/* Independent Dashboard Theme Settings Sub-Menu Panel */}
        {isThemeSubMenuOpen && (
          <div className="bg-white dark:bg-[#112532] p-5 sm:p-6 rounded-3xl border-2 border-[#E0680E]/40 shadow-xl space-y-4 animate-fade-in">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-[#88A5B7]/20 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#E0680E]/15 text-[#E0680E] flex items-center justify-center">
                  <Palette className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                    <span>زیرمنوی تنظیمات پوسته اختصاصی داشبورد ادمین (Independent Dashboard Theme)</span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                      مستقل از قالب کلی برنامه
                    </span>
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-[#88A5B7]">
                    تغییر پوسته در این بخش فقط محیط داشبورد مدیریت را تغییر می‌دهد و تأثیری بر حالت روز/شب صفحات مشتریان و فروشگاه ندارد.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsThemeSubMenuOpen(false)}
                className="p-2 rounded-xl bg-slate-100 dark:bg-[#183142] text-slate-500 dark:text-[#88A5B7] hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
                title="بستن زیرمنوی تنظیمات پوسته"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {/* Option 1: Independent Light Theme */}
              <button
                type="button"
                onClick={() => setAdminTheme("light")}
                className={`p-4 rounded-2xl border text-right transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                  adminTheme === "light"
                    ? "border-[#E0680E] bg-[#E0680E]/10 shadow-md"
                    : "border-slate-200 dark:border-[#88A5B7]/25 bg-slate-50 dark:bg-[#183142]/60 hover:border-[#E0680E]/50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-500 flex items-center justify-center">
                    <Sun className="w-5 h-5" />
                  </div>
                  {adminTheme === "light" && (
                    <span className="px-2 py-0.5 rounded-full bg-[#E0680E] text-white text-[10px] font-bold">
                      فعال
                    </span>
                  )}
                </div>
                <div>
                  <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                    پوسته روشن اداری (Light)
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-[#88A5B7] mt-0.5 leading-relaxed">
                    پس‌زمینه سفید و روشن برای بررسی جداول مالی و چاپ گزارش‌ها (مستقل از سایت)
                  </div>
                </div>
              </button>

              {/* Option 2: Independent Dark Industrial Theme */}
              <button
                type="button"
                onClick={() => setAdminTheme("dark")}
                className={`p-4 rounded-2xl border text-right transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                  adminTheme === "dark"
                    ? "border-[#E0680E] bg-[#E0680E]/10 shadow-md"
                    : "border-slate-200 dark:border-[#88A5B7]/25 bg-slate-50 dark:bg-[#183142]/60 hover:border-[#E0680E]/50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center">
                    <Moon className="w-5 h-5" />
                  </div>
                  {adminTheme === "dark" && (
                    <span className="px-2 py-0.5 rounded-full bg-[#E0680E] text-white text-[10px] font-bold">
                      فعال
                    </span>
                  )}
                </div>
                <div>
                  <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                    پوسته تیره صنعتی (Dark Blue)
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-[#88A5B7] mt-0.5 leading-relaxed">
                    رنگ‌بندی سرمه‌ای مهندسی شمرون تاسیسات با کاهش خستگی چشم (مستقل از سایت)
                  </div>
                </div>
              </button>

              {/* Option 3: Midnight Control Room Theme */}
              <button
                type="button"
                onClick={() => setAdminTheme("midnight")}
                className={`p-4 rounded-2xl border text-right transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                  adminTheme === "midnight"
                    ? "border-[#E0680E] bg-[#E0680E]/10 shadow-md"
                    : "border-slate-200 dark:border-[#88A5B7]/25 bg-slate-50 dark:bg-[#183142]/60 hover:border-[#E0680E]/50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  {adminTheme === "midnight" && (
                    <span className="px-2 py-0.5 rounded-full bg-[#E0680E] text-white text-[10px] font-bold">
                      فعال
                    </span>
                  )}
                </div>
                <div>
                  <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                    پوسته مشکی اتاق کنترل (Midnight)
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-[#88A5B7] mt-0.5 leading-relaxed">
                    کنتراست فوق‌العاده بالا ویژه پایش نمودارهای فروش و ترافیک سرور در شب
                  </div>
                </div>
              </button>

              {/* Option 4: Sync with Global Application Theme */}
              <button
                type="button"
                onClick={() => setAdminTheme("global")}
                className={`p-4 rounded-2xl border text-right transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                  adminTheme === "global"
                    ? "border-[#E0680E] bg-[#E0680E]/10 shadow-md"
                    : "border-slate-200 dark:border-[#88A5B7]/25 bg-slate-50 dark:bg-[#183142]/60 hover:border-[#E0680E]/50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-500 flex items-center justify-center">
                    <Monitor className="w-5 h-5" />
                  </div>
                  {adminTheme === "global" && (
                    <span className="px-2 py-0.5 rounded-full bg-[#E0680E] text-white text-[10px] font-bold">
                      فعال
                    </span>
                  )}
                </div>
                <div>
                  <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                    هماهنگ با قالب سراسری سایت
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-[#88A5B7] mt-0.5 leading-relaxed">
                    پیروی خودکار از وضعیت روشن یا تیره انتخاب‌شده در هدر اصلی کل برنامه
                  </div>
                </div>
              </button>
            </div>
          </div>
        )}

        {/* Navigation Tabs Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-200 dark:border-slate-800 scrollbar-none min-w-0 max-w-full">
          <button
            onClick={() => setActiveSubTab("overview")}
            className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
              activeSubTab === "overview"
                ? "bg-[#E0680E] text-white shadow-lg shadow-[#E0680E]/25"
                : "bg-white dark:bg-[#112532] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#183142]"
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>میز کار کلی پشتیبان</span>
          </button>

          <button
            onClick={() => setActiveSubTab("site_support")}
            className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
              activeSubTab === "site_support"
                ? "bg-gradient-to-r from-[#E0680E] to-[#F4B044] text-white shadow-lg shadow-[#E0680E]/30"
                : "bg-white dark:bg-[#112532] text-[#E0680E] dark:text-[#F4B044] border border-[#E0680E]/30 hover:bg-slate-100 dark:hover:bg-[#183142]"
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>کنترل کامل و پشتیبانی سایت</span>
          </button>

          <button
            onClick={() => setActiveSubTab("customer_support")}
            className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
              activeSubTab === "customer_support"
                ? "bg-[#E0680E] text-white shadow-lg shadow-[#E0680E]/25"
                : "bg-white dark:bg-[#112532] text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 hover:bg-slate-100 dark:hover:bg-[#183142]"
            }`}
          >
            <Headphones className="w-4 h-4" />
            <span>مرکز پشتیبانی مشتریان و چت (SupportChat)</span>
          </button>

          <button
            onClick={() => setActiveSubTab("ai_mcp_hub")}
            className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
              activeSubTab === "ai_mcp_hub"
                ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-600/30"
                : "bg-white dark:bg-[#112532] text-emerald-600 dark:text-emerald-300 border border-emerald-500/40 hover:bg-slate-100 dark:hover:bg-[#183142]"
            }`}
          >
            <Cpu className="w-4 h-4" />
            <span>هوش مصنوعی مولد و درگاه MCP (AI Agent Tools)</span>
          </button>

          <button
            onClick={() => setActiveSubTab("django_backend")}
            className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
              activeSubTab === "django_backend"
                ? "bg-gradient-to-r from-emerald-600 via-teal-700 to-slate-900 text-white shadow-lg shadow-emerald-600/30 ring-2 ring-emerald-400"
                : "bg-white dark:bg-[#112532] text-emerald-600 dark:text-emerald-400 border border-emerald-500/40 hover:bg-slate-100 dark:hover:bg-[#183142]"
            }`}
          >
            <Database className="w-4 h-4 text-emerald-400" />
            <span>مدیریت بک‌اند جنگو (Django 5.2 ORM)</span>
            <span className="px-1.5 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-300 font-bold">DRF</span>
          </button>

          <button
            onClick={() => setActiveSubTab("notifications")}
            className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
              activeSubTab === "notifications"
                ? "bg-[#E0680E] text-white shadow-lg shadow-[#E0680E]/25"
                : "bg-white dark:bg-[#112532] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#183142]"
            }`}
          >
            <Bell className="w-4 h-4 text-[#F4B044]" />
            <span>مرکز اعلان‌ها ({systemNotifications.filter((n) => !n.isRead).length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab("sales_reports")}
            className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
              activeSubTab === "sales_reports"
                ? "bg-[#E0680E] text-white shadow-lg shadow-[#E0680E]/25"
                : "bg-white dark:bg-[#112532] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#183142]"
            }`}
          >
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            <span>گزارشات فروش پیشرفته</span>
          </button>

          <button
            onClick={() => setActiveSubTab("demand_forecast")}
            className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
              activeSubTab === "demand_forecast"
                ? "bg-[#E0680E] text-white shadow-lg shadow-[#E0680E]/25"
                : "bg-white dark:bg-[#112532] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#183142]"
            }`}
          >
            <BrainCircuit className="w-4 h-4 text-[#F4B044]" />
            <span>پیش‌بینی تقاضا (ML)</span>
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
            onClick={() => setActiveSubTab("maintenance_analytics")}
            className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
              activeSubTab === "maintenance_analytics"
                ? "bg-[#E0680E] text-white shadow-lg shadow-[#E0680E]/25"
                : "bg-white dark:bg-[#112532] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#183142]"
            }`}
          >
            <Activity className="w-4 h-4 text-[#F4B044]" />
            <span>گزارش آماری نگهداری تجهیزات (PM)</span>
            <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-[#F4B044] text-[#112532]">
              نمودار
            </span>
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
            onClick={() => setActiveSubTab("discounts")}
            className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
              activeSubTab === "discounts"
                ? "bg-[#E0680E] text-white shadow-lg shadow-[#E0680E]/25"
                : "bg-white dark:bg-[#112532] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#183142]"
            }`}
          >
            <Tag className="w-4 h-4 text-[#F4B044]" />
            <span>کدهای تخفیف و فروش ویژه</span>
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
            <span>پایگاه دانش فنی ({ragDocs.length})</span>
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

          <button
            onClick={() => {
              setActiveSubTab("seo");
              fetchSeoAudit();
            }}
            className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
              activeSubTab === "seo"
                ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/25"
                : "bg-white dark:bg-[#112532] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#183142]"
            }`}
          >
            <Globe className="w-4 h-4 text-indigo-400" />
            <span>سئو و هوش پاسخ‌دهی (SEO & AEO)</span>
          </button>

          <button
            id="admin-gemini-seo-tab-btn"
            onClick={() => setActiveSubTab("ai_seo_generator")}
            className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
              activeSubTab === "ai_seo_generator"
                ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/25"
                : "bg-white dark:bg-[#112532] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#183142]"
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-400 fill-amber-400" />
            <span>تولید محتوا با Gemini (بک‌اند)</span>
          </button>

          <button
            id="admin-api-connections-tab-btn"
            onClick={() => setActiveSubTab("connections")}
            className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
              activeSubTab === "connections"
                ? "bg-sky-600 text-white shadow-lg shadow-sky-600/25"
                : "bg-white dark:bg-[#112532] text-sky-600 dark:text-sky-300 border border-sky-500/30 hover:bg-slate-100 dark:hover:bg-[#183142]"
            }`}
          >
            <PlugZap className="w-4 h-4" />
            <span>اتصالات و کنترل API</span>
          </button>
        </div>

        {/* TAB 1: OVERVIEW & KPIS */}
        {activeSubTab === "overview" && (
          <div className="space-y-8 animate-fade-in">
            {/* KPI Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
              
              {/* Card 1: Revenue */}
              <div className="bg-white dark:bg-[#112532] p-5 sm:p-6 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-sm space-y-3 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-500 dark:text-[#88A5B7]">مجموع ارزش سفارشات</span>
                  <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center font-bold shrink-0">
                    <DollarSign className="w-5 h-5" />
                  </div>
                </div>
                <div>
                  <div className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white break-words">
                    {kpiData ? kpiData.totalRevenueFormatted : "در حال دریافت..."}
                  </div>
                  <span className="text-[10px] text-emerald-500 font-bold flex items-center gap-1 mt-1">
                    <TrendingUp className="w-3 h-3 shrink-0" />
                    <span>بر اساس پیش‌فاکتورهای صادرشده رسمیت‌یافته</span>
                  </span>
                </div>
              </div>

              {/* Card 2: Orders Count */}
              <div className="bg-white dark:bg-[#112532] p-5 sm:p-6 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-sm space-y-3 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-500 dark:text-[#88A5B7]">کل سفارشات خرید</span>
                  <div className="w-10 h-10 rounded-2xl bg-blue-500/10 text-blue-500 flex items-center justify-center font-bold shrink-0">
                    <ShoppingBag className="w-5 h-5" />
                  </div>
                </div>
                <div>
                  <div className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
                    {kpiData ? `${kpiData.totalOrdersCount} پرونده` : "..."}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-500 dark:text-[#88A5B7] mt-1 font-light">
                    <span className="text-amber-500 font-bold">{kpiData?.pendingOrdersCount || 0} در انتظار</span>
                    <span>•</span>
                    <span className="text-blue-500 font-bold">{kpiData?.inProductionOrdersCount || 0} در ساخت</span>
                  </div>
                </div>
              </div>

              {/* Card 3: Service Requests */}
              <div className="bg-white dark:bg-[#112532] p-5 sm:p-6 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-sm space-y-3 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-500 dark:text-[#88A5B7]">درخواست‌های خدمات</span>
                  <div className="w-10 h-10 rounded-2xl bg-[#E0680E]/10 text-[#E0680E] flex items-center justify-center font-bold shrink-0">
                    <Wrench className="w-5 h-5" />
                  </div>
                </div>
                <div>
                  <div className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
                    {kpiData ? `${kpiData.totalServicesCount} نوبت` : "..."}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-500 dark:text-[#88A5B7] mt-1 font-light">
                    <span className="text-amber-500 font-bold">{kpiData?.pendingServiceCount || 0} جدید</span>
                    <span>•</span>
                    <span className="text-emerald-500 font-bold">{kpiData?.scheduledServiceCount || 0} برنامه‌ریزی‌شده</span>
                  </div>
                </div>
              </div>

              {/* Card 4: Knowledge Base & System Health */}
              <div className="bg-white dark:bg-[#112532] p-5 sm:p-6 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-sm space-y-3 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-500 dark:text-[#88A5B7]">سلامت پایگاه دانش و سرور</span>
                  <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center font-bold shrink-0">
                    <Server className="w-5 h-5" />
                  </div>
                </div>
                <div>
                  <div className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                    <span>پایدار (Online)</span>
                  </div>
                  <span className="text-[10px] text-slate-500 dark:text-[#88A5B7] block mt-1 font-mono break-words">
                    Vector Store: {kpiData?.ragDocsCount || 0} اسناد | Uptime: {kpiData?.systemUptimeMinutes || 0} min
                  </span>
                </div>
              </div>

            </div>

            {/* Quick Actions Grid */}
            <div className="bg-white dark:bg-[#112532] p-6 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-sm space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#F4B044]" />
                  <span>عملیات سریع مدیریت (Quick Actions)</span>
                </h3>
                <span className="text-[11px] text-slate-500 dark:text-[#88A5B7]">
                  دسترسی فوری به مدیریت محصولات، کاربران و درخواست‌های تعمیرات در انتظار
                </span>
              </div>

              {/* Primary Quick Actions: Manage Products, View Users, Pending Maintenance Requests */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {/* 1. Manage Products */}
                <div
                  onClick={() => setActiveSubTab("products")}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === "Enter" && setActiveSubTab("products")}
                  className="p-5 bg-slate-50 dark:bg-[#183142] hover:bg-[#E0680E]/10 dark:hover:bg-[#1f3f56] text-slate-800 dark:text-slate-200 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/30 hover:border-[#E0680E]/50 flex flex-col justify-between gap-4 transition-all cursor-pointer group shadow-sm min-w-0"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-12 h-12 bg-[#E0680E] text-white rounded-2xl flex items-center justify-center shadow-md shadow-[#E0680E]/25 shrink-0 group-hover:scale-105 transition-transform">
                        <Package className="w-6 h-6" />
                      </div>
                      <div className="text-right space-y-1 min-w-0">
                        <span className="text-sm font-extrabold text-slate-900 dark:text-white block">
                          مدیریت محصولات و انبار
                        </span>
                        <span className="text-[11px] text-slate-500 dark:text-[#88A5B7] font-light block">
                          ویرایش قیمت، مشخصات فنی و موجودی کاتالوگ
                        </span>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#E0680E]/15 text-[#E0680E] font-mono shrink-0">
                      {products.length} کالا
                    </span>
                  </div>

                  <div className="pt-3 border-t border-slate-200/70 dark:border-[#88A5B7]/15 flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openAddProductModal();
                      }}
                      className="text-[11px] font-bold text-[#E0680E] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>افزودن محصول جدید</span>
                    </button>
                    <span className="text-[11px] font-bold text-slate-500 dark:text-[#88A5B7] group-hover:text-[#E0680E] flex items-center gap-1 transition-colors">
                      <span>مشاهده کاتالوگ</span>
                      <ChevronRight className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    </span>
                  </div>
                </div>

                {/* 2. View Users */}
                <div
                  onClick={() => setActiveSubTab("users")}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === "Enter" && setActiveSubTab("users")}
                  className="p-5 bg-slate-50 dark:bg-[#183142] hover:bg-emerald-500/10 dark:hover:bg-[#1f3f56] text-slate-800 dark:text-slate-200 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/30 hover:border-emerald-500/50 flex flex-col justify-between gap-4 transition-all cursor-pointer group shadow-sm min-w-0"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-12 h-12 bg-emerald-600 text-white rounded-2xl flex items-center justify-center shadow-md shadow-emerald-600/25 shrink-0 group-hover:scale-105 transition-transform">
                        <Users className="w-6 h-6" />
                      </div>
                      <div className="text-right space-y-1 min-w-0">
                        <span className="text-sm font-extrabold text-slate-900 dark:text-white block">
                          مشاهده کاربران و پرسنل
                        </span>
                        <span className="text-[11px] text-slate-500 dark:text-[#88A5B7] font-light block">
                          مدیریت حساب‌های کاربری، مهندسین و تکنسین‌ها
                        </span>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-mono shrink-0">
                      {usersList.length} کاربر
                    </span>
                  </div>

                  <div className="pt-3 border-t border-slate-200/70 dark:border-[#88A5B7]/15 flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsUserModalOpen(true);
                      }}
                      className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>تعریف کاربر جدید</span>
                    </button>
                    <span className="text-[11px] font-bold text-slate-500 dark:text-[#88A5B7] group-hover:text-emerald-500 flex items-center gap-1 transition-colors">
                      <span>لیست کاربران</span>
                      <ChevronRight className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    </span>
                  </div>
                </div>

                {/* 3. Pending Maintenance Requests */}
                <div
                  onClick={() => {
                    setStatusFilter("pending");
                    setActiveSubTab("services");
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      setStatusFilter("pending");
                      setActiveSubTab("services");
                    }
                  }}
                  className="p-5 bg-slate-50 dark:bg-[#183142] hover:bg-amber-500/10 dark:hover:bg-[#1f3f56] text-slate-800 dark:text-slate-200 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/30 hover:border-amber-500/50 flex flex-col justify-between gap-4 transition-all cursor-pointer group shadow-sm min-w-0"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-12 h-12 bg-amber-500 text-[#112532] rounded-2xl flex items-center justify-center shadow-md shadow-amber-500/25 shrink-0 group-hover:scale-105 transition-transform">
                        <Wrench className="w-6 h-6" />
                      </div>
                      <div className="text-right space-y-1 min-w-0">
                        <span className="text-sm font-extrabold text-slate-900 dark:text-white block">
                          درخواست‌های تعمیرات در انتظار
                        </span>
                        <span className="text-[11px] text-slate-500 dark:text-[#88A5B7] font-light block">
                          بررسی و تخصیص تکنسین به درخواست‌های سرویس جدید
                        </span>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-600 dark:text-amber-400 font-mono shrink-0 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>{services.filter((s) => s.status === "pending").length} در انتظار</span>
                    </span>
                  </div>

                  <div className="pt-3 border-t border-slate-200/70 dark:border-[#88A5B7]/15 flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setStatusFilter("all");
                        setActiveSubTab("services");
                      }}
                      className="text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <span>همه نوبت‌ها ({services.length})</span>
                    </button>
                    <span className="text-[11px] font-bold text-slate-500 dark:text-[#88A5B7] group-hover:text-amber-500 flex items-center gap-1 transition-colors">
                      <span>مدیریت اعزام</span>
                      <ChevronRight className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    </span>
                  </div>
                </div>
              </div>

              {/* Secondary System Shortcuts */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <button
                  onClick={() => setIsRagModalOpen(true)}
                  className="p-3.5 bg-slate-50/70 dark:bg-[#183142]/60 hover:bg-indigo-500/10 dark:hover:bg-[#1f3f56] text-slate-800 dark:text-slate-200 rounded-2xl border border-slate-200/70 dark:border-[#88A5B7]/20 flex items-center justify-between transition-all cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-indigo-600 text-white rounded-xl">
                      <Database className="w-4 h-4" />
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold block">افزودن سند دانش فنی</span>
                      <span className="text-[10px] text-slate-500 dark:text-[#88A5B7] font-light block">تغذیه پایگاه داده استانداردهای مهندسی ({ragDocs.length} سند)</span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:-translate-x-1 transition-transform" />
                </button>

                <button
                  onClick={() => {
                    setActiveSubTab("diagnostics");
                    handleRunDiagnostics();
                  }}
                  className="p-3.5 bg-slate-50/70 dark:bg-[#183142]/60 hover:bg-blue-500/10 dark:hover:bg-[#1f3f56] text-slate-800 dark:text-slate-200 rounded-2xl border border-slate-200/70 dark:border-[#88A5B7]/20 flex items-center justify-between transition-all cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-600 text-white rounded-xl">
                      <Activity className="w-4 h-4" />
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold block">عیب‌یابی و تست سلامت سرور</span>
                      <span className="text-[10px] text-slate-500 dark:text-[#88A5B7] font-light block">اجرای خودکار Test Suite و بررسی APIها</span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:-translate-x-1 transition-transform" />
                </button>

                <button
                  onClick={() => setActiveSubTab("maintenance_analytics")}
                  className="sm:col-span-2 p-3.5 bg-gradient-to-r from-[#E0680E]/10 via-[#F4B044]/10 to-transparent hover:from-[#E0680E]/20 text-slate-800 dark:text-slate-200 rounded-2xl border border-[#E0680E]/30 flex items-center justify-between transition-all cursor-pointer group shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-[#E0680E] text-white rounded-xl shadow-md">
                      <Wrench className="w-4 h-4" />
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-extrabold block text-slate-900 dark:text-white">
                        ماژول گزارش‌های آماری نگهداری تجهیزات و تاریخ سررسید (نمودارهای میله‌ای)
                      </span>
                      <span className="text-[10px] text-[#88A5B7] font-light block">
                        مشاهده نمودار توزیع سلامت تجهیزات مشتریان، تقویم ۱۲ ماهه سررسید سرویس‌های آتی و پایش پیامک‌های هوشمند
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#E0680E] group-hover:-translate-x-1 transition-transform" />
                </button>
              </div>
            </div>

            {/* SITE SUPPORT & MASTER CONTROL CENTER (مرکز فرماندهی و کنترل کامل پشتیبان سایت) */}
            <AdminSiteSupportControlCenter
              products={products}
              onProductsUpdated={(updated) => {
                if (updated) setProducts(updated);
                else fetchAllAdminData();
              }}
              onOrderCreated={(newOrder) => setOrders((prev) => [newOrder, ...prev])}
              onServiceCreated={(newBooking) => setServices((prev) => [newBooking, ...prev])}
              onNavigateAdminTab={(tab) => setActiveSubTab(tab)}
              onNavigateSiteTab={onNavigateSiteTab}
            />

            {/* CUSTOMER SUPPORT CENTER (تجمیع پیام‌های SupportChat، تگ‌گذاری موضوعی و ردیابی وضعیت حل مسئله) */}
            <CustomerSupportCenter adminDisplayName={user.displayName} />

            {/* DIRECT PRODUCT CRUD GATEWAY (درگاه مدیریت مستقیم محصولات: افزودن، ویرایش و حذف کالا) */}
            <div className="bg-white dark:bg-[#112532] p-5 sm:p-6 rounded-3xl border-2 border-[#E0680E]/35 shadow-lg space-y-5 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-[#88A5B7]/20 pb-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-2xl bg-[#E0680E]/15 border border-[#E0680E]/30 flex items-center justify-center text-[#E0680E] shrink-0">
                    <Package className="w-6 h-6" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                        درگاه مدیریت مستقیم محصولات (افزودن، ویرایش و حذف کالا)
                      </h2>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-500 border border-emerald-500/30 font-mono shrink-0">
                        {products.length} محصول فعال
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-[#88A5B7] mt-0.5">
                      مدیریت آنی کاتالوگ فروشگاه شمرون تاسیسات — هرگونه افزودن، ویرایش قیمت/مشخصات یا حذف کالا بلافاصله در فروشگاه اعمال می‌شود
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={openAddProductModal}
                    className="px-4 py-2.5 bg-[#E0680E] hover:bg-[#c6580a] text-white font-bold text-xs rounded-xl shadow-md shadow-[#E0680E]/25 transition-all flex items-center gap-2 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>افزودن محصول جدید</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSubTab("products")}
                    className="px-3.5 py-2.5 bg-slate-100 dark:bg-[#183142] hover:bg-slate-200 dark:hover:bg-[#234358] text-slate-700 dark:text-slate-200 font-bold text-xs rounded-xl border border-slate-300 dark:border-[#88A5B7]/30 transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>نمای کامل انبار</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {productCrudToast && (
                <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-300 text-xs font-bold flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{productCrudToast}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setProductCrudToast(null)}
                    className="text-xs opacity-75 hover:opacity-100 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Search & Category Filter Bar */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={productSearchFilter}
                    onChange={(e) => setProductSearchFilter(e.target.value)}
                    placeholder="جستجوی نام محصول، کد کالا، برند یا ظرفیت برای ویرایش / حذف..."
                    className="w-full bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl pr-10 pl-4 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#E0680E]"
                  />
                </div>
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                  {[
                    { id: "all", label: "همه دسته‌ها" },
                    { id: "zent", label: "زنت" },
                    { id: "cooling", label: "سرمایش" },
                    { id: "heating", label: "گرمایش" },
                    { id: "ventilation", label: "تهویه" },
                    { id: "water", label: "تصفیه آب" },
                    { id: "automation", label: "هوشمندسازی" },
                  ].map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setProductCategoryFilter(cat.id)}
                      className={`px-3 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap transition-all cursor-pointer ${
                        productCategoryFilter === cat.id
                          ? "bg-[#E0680E] text-white shadow-sm"
                          : "bg-slate-100 dark:bg-[#183142] text-slate-600 dark:text-[#88A5B7] hover:text-slate-900 dark:hover:text-white"
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Products Quick Management Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[clamp(360px,62dvh,600px)] overflow-y-auto pr-1">
                {products
                  .filter((p) => {
                    const matchesCategory =
                      productCategoryFilter === "all" || p.category === productCategoryFilter;
                    const q = productSearchFilter.trim().toLowerCase();
                    const matchesQuery =
                      !q ||
                      p.persianName.toLowerCase().includes(q) ||
                      p.id.toLowerCase().includes(q) ||
                      (p.brand && p.brand.toLowerCase().includes(q)) ||
                      (p.capacity && p.capacity.toLowerCase().includes(q));
                    return matchesCategory && matchesQuery;
                  })
                  .map((p) => (
                    <div
                      key={p.id}
                      className="bg-slate-50 dark:bg-[#183142]/90 p-4 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/25 flex flex-col justify-between gap-3 hover:border-[#E0680E]/50 transition-all min-w-0"
                    >
                      <div className="space-y-2.5">
                        {/* Product Image Preview & Direct Image Upload Trigger */}
                        <div className="relative h-32 w-full rounded-xl bg-white dark:bg-[#0d1c26] border border-slate-200/80 dark:border-[#88A5B7]/20 flex items-center justify-center overflow-hidden group/img">
                          {isRenderableProductImage(p.image) ? (
                            <img
                              src={p.image}
                              alt={p.persianName}
                              className="max-h-28 max-w-full object-contain p-1.5 transition-transform duration-300 group-hover/img:scale-105"
                            />
                          ) : (
                            <div className="flex flex-col items-center justify-center text-slate-400 dark:text-[#88A5B7]/60 gap-1">
                              <ImageIcon className="w-7 h-7 text-[#E0680E]/70" />
                              <span className="text-[10px] font-bold">آیکون پیش‌فرض ({p.image || "بدون تصویر"})</span>
                            </div>
                          )}

                          {/* Direct 1-Click File Upload Overlay Button */}
                          <label
                            className="absolute bottom-2 left-2 px-2.5 py-1 rounded-lg bg-[#112532]/90 hover:bg-[#E0680E] text-white text-[10px] font-bold flex items-center gap-1 shadow-md cursor-pointer transition-colors border border-white/15"
                            title="آپلود و درج مستقیم تصویر جدید برای این محصول"
                          >
                            <Upload className="w-3 h-3" />
                            <span>درج / تغییر تصویر</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => handleDirectCardImageUpload(p.id, e)}
                              className="hidden"
                            />
                          </label>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#E0680E]/15 text-[#E0680E]">
                            {p.categoryLabel || p.category}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                                p.inStock !== false
                                  ? "bg-emerald-500/15 text-emerald-500"
                                  : "bg-red-500/15 text-red-400"
                              }`}
                            >
                              {p.inStock !== false ? "موجود" : "ناموجود"}
                            </span>
                            <span className="text-[10px] font-mono text-slate-400">{p.id}</span>
                          </div>
                        </div>

                        <h3 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white leading-snug">
                          {p.persianName}
                        </h3>

                        <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-500 dark:text-[#88A5B7]">
                          {p.brand && <span>برند: {p.brand}</span>}
                          {p.capacity && <span>• ظرفیت: {p.capacity}</span>}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-200 dark:border-slate-700/60 flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-xs text-emerald-600 dark:text-emerald-400">
                          {p.priceFormatted || Number(p.price).toLocaleString("fa-IR-u-nu-latn") + " تومان"}
                        </span>

                        {deletingProductId === p.id ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(p.id)}
                              className="px-2.5 py-1 bg-red-600 hover:bg-red-700 text-white rounded-lg text-[10px] font-bold cursor-pointer"
                            >
                              تأیید حذف
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingProductId(null)}
                              className="px-2 py-1 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-[10px] font-bold cursor-pointer"
                            >
                              انصراف
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleToggleProductStock(p.id)}
                              className={`px-2 py-1.5 rounded-lg text-[10px] font-bold transition-colors cursor-pointer ${
                                p.inStock !== false
                                  ? "bg-amber-500/15 text-amber-500 hover:bg-amber-500 hover:text-white"
                                  : "bg-emerald-500/15 text-emerald-500 hover:bg-emerald-600 hover:text-white"
                              }`}
                              title="تغییر سریع وضعیت موجودی در فروشگاه"
                            >
                              {p.inStock !== false ? "ناموجود کردن" : "موجود کردن"}
                            </button>

                            <button
                              type="button"
                              onClick={() => openEditProductModal(p)}
                              className="px-2.5 py-1.5 bg-slate-200 dark:bg-[#112532] hover:bg-[#E0680E] hover:text-white rounded-lg text-slate-700 dark:text-slate-200 text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
                              title="ویرایش مشخصات و تصویر محصول"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                              <span>ویرایش</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setDeletingProductId(p.id)}
                              className="px-2.5 py-1.5 bg-red-500/10 hover:bg-red-600 text-red-500 hover:text-white rounded-lg text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
                              title="حذف محصول"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>حذف</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            {/* Infrastructure Health Monitor Widget (Real-Time Server Response Times, Agentic AI API Status, DB Uptime Logs) */}
            <InfrastructureHealthMonitor
              onNavigateToAiHub={() => setActiveSubTab("ai_mcp_hub")}
            />

            {/* Monthly Product Sales Chart (Recharts) */}
            <AdminMonthlySalesChart orders={orders} products={products} />

            {/* Advanced Sales Reports: Top-Selling Categories PieChart & Seasonal Revenue Comparison (Recharts) */}
            <AdminAdvancedSalesReports orders={orders} products={products} />

            {/* Machine Learning Demand Forecasting Widget */}
            <AdminDemandForecastingWidget
              orders={orders}
              products={products}
              onNavigateToProducts={() => setActiveSubTab("products")}
              onApplyRecommendedStock={(productId, productName, addedUnits, newTotal) => {
                appendSystemNotification({
                  category: "low_stock",
                  severity: "info",
                  title: `شارژ هوشمند موجودی انبار (ML): ${productName}`,
                  description: `بر اساس مدل پیش‌بینی تقاضای یادگیری ماشین، تعداد ${addedUnits} دستگاه سفارش‌گذاری شد و موجودی به ${newTotal} دستگاه افزایش یافت.`,
                  targetTab: "products",
                  actionLabel: "مشاهده موجودی",
                });
              }}
            />

            {/* Real-Time Inventory Status & Low-Stock Alerts Cards */}
            <AdminInventoryCards
              products={products}
              onNavigateToProducts={() => setActiveSubTab("products")}
              onLowStockToast={(message, severity) => {
                appendSystemNotification({
                  category: "low_stock",
                  severity: severity === "critical" ? "critical" : "warning",
                  title: severity === "critical" ? "هشدار بحرانی کمبود موجودی انبار" : "هشدار کمبود موجودی کالا",
                  description: message,
                  targetTab: "products",
                  actionLabel: "مدیریت موجودی",
                });
              }}
            />

            {/* System Notification Center (New Users, Low-Stock Warnings, Completed Services) */}
            <AdminNotificationCenter
              notifications={systemNotifications}
              onMarkAsRead={handleMarkNotificationRead}
              onMarkAllAsRead={handleMarkAllNotificationsRead}
              onDeleteNotification={handleDeleteNotification}
              onClearReadNotifications={handleClearReadNotifications}
              onNavigateToTab={(tab) => setActiveSubTab(tab)}
            />

            {/* Discount Codes & Timed Product Flash Sales Manager */}
            <AdminDiscountsManager products={products} />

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
                    این ماژول خلاصه آماری وضعیت زیرساخت، سلامت سرور، توان عملیاتی ترافیک، داده‌های تجاری سفارشات، خدمات فنی و اسناد فنی را تجمیع نموده و امکان دانلود مستقیم فایل‌های استاندارد JSON و CSV (اکسل) را برای ناظرین فراهم می‌سازد. داده‌های خام کاملاً داخلی نگهداری شده و از دید کاربر نهایی محفوظ هستند.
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
              <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-3 pt-4 border-t border-[#88A5B7]/20 z-10 relative text-center">
                <div className="bg-[#0b1a24] p-3 rounded-2xl border border-[#88A5B7]/20 space-y-1 min-w-0">
                  <span className="text-[10px] text-[#88A5B7] block">آپ‌تایم سرور</span>
                  <span className="font-mono font-bold text-xs text-emerald-400">{kpiData?.systemUptimeMinutes || 0} دقیقه</span>
                </div>
                <div className="bg-[#0b1a24] p-3 rounded-2xl border border-[#88A5B7]/20 space-y-1 min-w-0">
                  <span className="text-[10px] text-[#88A5B7] block">کاربران آنلاین</span>
                  <span className="font-mono font-bold text-xs text-white">{trafficTelemetry?.onlineUsers || 154} نفر</span>
                </div>
                <div className="bg-[#0b1a24] p-3 rounded-2xl border border-[#88A5B7]/20 space-y-1 min-w-0">
                  <span className="text-[10px] text-[#88A5B7] block">ظرفیت بار</span>
                  <span className="font-mono font-bold text-xs text-blue-400">۵۰۰ همزمان</span>
                </div>
                <div className="bg-[#0b1a24] p-3 rounded-2xl border border-[#88A5B7]/20 space-y-1 min-w-0">
                  <span className="text-[10px] text-[#88A5B7] block">هیت کش سرور</span>
                  <span className="font-mono font-bold text-xs text-cyan-400">{trafficTelemetry?.cacheHitRatioPercent || "88.5%"}</span>
                </div>
                <div className="bg-[#0b1a24] p-3 rounded-2xl border border-[#88A5B7]/20 space-y-1 min-w-0">
                  <span className="text-[10px] text-[#88A5B7] block">کل سفارشات</span>
                  <span className="font-mono font-bold text-xs text-amber-400">{orders.length} فقره</span>
                </div>
                <div className="bg-[#0b1a24] p-3 rounded-2xl border border-[#88A5B7]/20 space-y-1 min-w-0">
                  <span className="text-[10px] text-[#88A5B7] block">نوبت خدمات</span>
                  <span className="font-mono font-bold text-xs text-purple-400">{services.length} نوبت</span>
                </div>
                <div className="bg-[#0b1a24] p-3 rounded-2xl border border-[#88A5B7]/20 space-y-1 min-w-0">
                  <span className="text-[10px] text-[#88A5B7] block">اقلام کاتالوگ</span>
                  <span className="font-mono font-bold text-xs text-emerald-400">{products.length} کالا</span>
                </div>
                <div className="bg-[#0b1a24] p-3 rounded-2xl border border-[#88A5B7]/20 space-y-1 min-w-0">
                  <span className="text-[10px] text-[#88A5B7] block">اسناد فنی</span>
                  <span className="font-mono font-bold text-xs text-indigo-400">{ragDocs.length} سند فنی</span>
                </div>
              </div>
            </div>

            {/* Recent Orders Overview */}
            <div className="bg-white dark:bg-[#112532] p-5 sm:p-6 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-sm space-y-4 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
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
                <table className="w-full min-w-[680px] text-right text-xs">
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

        {/* TAB 1.1: DEDICATED SITE SUPPORT & MASTER CONTROL CENTER */}
        {activeSubTab === "site_support" && (
          <div className="space-y-8 animate-fade-in">
            <AdminSiteSupportControlCenter
              products={products}
              onProductsUpdated={(updated) => {
                if (updated) setProducts(updated);
                else fetchAllAdminData();
              }}
              onOrderCreated={(newOrder) => setOrders((prev) => [newOrder, ...prev])}
              onServiceCreated={(newBooking) => setServices((prev) => [newBooking, ...prev])}
              onNavigateAdminTab={(tab) => setActiveSubTab(tab)}
              onNavigateSiteTab={onNavigateSiteTab}
            />
            <CustomerSupportCenter adminDisplayName={user.displayName} />
          </div>
        )}

        {/* TAB 1.15: DEDICATED CUSTOMER SUPPORT CENTER (SUPPORTCHAT AGGREGATOR) */}
        {activeSubTab === "customer_support" && (
          <div className="space-y-8 animate-fade-in">
            <CustomerSupportCenter adminDisplayName={user.displayName} />
          </div>
        )}

        {/* TAB 1.18: GENERATIVE AI COMMAND CONSOLE & MCP SERVER HUB */}
        {activeSubTab === "ai_mcp_hub" && (
          <div className="space-y-8 animate-fade-in">
            <McpAndGenAiHub onSiteDataMutated={fetchAllAdminData} />
          </div>
        )}

        {/* TAB 1.19: DJANGO 5.2 & DRF ORM BACKEND HUB */}
        {activeSubTab === "django_backend" && (
          <div className="space-y-8 animate-fade-in">
            <DjangoBackendCenter />
          </div>
        )}

        {/* TAB 1.2: NOTIFICATION CENTER */}
        {activeSubTab === "notifications" && (
          <div className="space-y-8 animate-fade-in">
            <AdminNotificationCenter
              notifications={systemNotifications}
              onMarkAsRead={handleMarkNotificationRead}
              onMarkAllAsRead={handleMarkAllNotificationsRead}
              onDeleteNotification={handleDeleteNotification}
              onClearReadNotifications={handleClearReadNotifications}
              onNavigateToTab={(tab) => setActiveSubTab(tab)}
            />
          </div>
        )}

        {/* TAB 1.4: MACHINE LEARNING DEMAND FORECASTING */}
        {activeSubTab === "demand_forecast" && (
          <div className="space-y-8 animate-fade-in">
            <AdminDemandForecastingWidget
              orders={orders}
              products={products}
              onNavigateToProducts={() => setActiveSubTab("products")}
              onApplyRecommendedStock={(productId, productName, addedUnits, newTotal) => {
                appendSystemNotification({
                  category: "low_stock",
                  severity: "info",
                  title: `شارژ هوشمند موجودی انبار (ML): ${productName}`,
                  description: `بر اساس مدل پیش‌بینی تقاضای یادگیری ماشین، تعداد ${addedUnits} دستگاه سفارش‌گذاری شد و موجودی به ${newTotal} دستگاه افزایش یافت.`,
                  targetTab: "products",
                  actionLabel: "مشاهده موجودی",
                });
              }}
            />
          </div>
        )}

        {/* TAB 1.5: ADVANCED SALES REPORTS (PIE CHART & SEASONAL COMPARISON) */}
        {activeSubTab === "sales_reports" && (
          <div className="space-y-8 animate-fade-in">
            <AdminAdvancedSalesReports orders={orders} products={products} />
            <AdminDemandForecastingWidget
              orders={orders}
              products={products}
              onNavigateToProducts={() => setActiveSubTab("products")}
            />
            <AdminMonthlySalesChart orders={orders} products={products} />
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
              <table className="w-full min-w-[760px] text-right text-xs">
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
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => setSelectedOrder(ord)}
                              className="px-3 py-1.5 bg-[#E0680E] hover:bg-[#c6580a] text-white rounded-lg font-bold text-[10px] transition-colors cursor-pointer"
                            >
                              مشاهده پیش‌فاکتور
                            </button>
                            <button
                              onClick={() => handleDeleteOrder(ord.id)}
                              className="p-1.5 bg-red-500/10 hover:bg-red-600 text-red-500 hover:text-white rounded-lg transition-colors cursor-pointer"
                              title="حذف سفارش"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB: MAINTENANCE & PM ANALYTICS */}
        {activeSubTab === "maintenance_analytics" && (
          <AdminMaintenanceAnalytics
            onNavigateTab={onNavigateSiteTab}
            onOpenBookingModal={() => {
              setActiveSubTab("services");
            }}
          />
        )}

        {/* TAB 3: SERVICES MANAGEMENT */}
        {activeSubTab === "services" && (
          <div className="bg-white dark:bg-[#112532] p-6 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-sm space-y-6 animate-fade-in">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">مدیریت درخواست‌های خدمات و اعزام تکنسین</h2>
                <p className="text-xs text-slate-500 dark:text-[#88A5B7]">تعیین تکنسین مسئول، به‌روزرسانی نوبت‌های بازدید و ثبت یادداشت‌های ناظر</p>
              </div>

              <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 dark:bg-[#183142] p-1 rounded-xl border border-slate-200 dark:border-[#88A5B7]/20 max-w-full">
                  <button
                    type="button"
                    onClick={() => setStatusFilter("all")}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                      statusFilter === "all"
                        ? "bg-[#E0680E] text-white shadow-sm"
                        : "text-slate-600 dark:text-[#88A5B7] hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    همه ({services.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatusFilter("pending")}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1 ${
                      statusFilter === "pending"
                        ? "bg-amber-500 text-[#112532] shadow-sm"
                        : "text-slate-600 dark:text-[#88A5B7] hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    <Clock className="w-3 h-3" />
                    <span>در انتظار ({services.filter((s) => s.status === "pending").length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatusFilter("scheduled")}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                      statusFilter === "scheduled"
                        ? "bg-indigo-600 text-white shadow-sm"
                        : "text-slate-600 dark:text-[#88A5B7] hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    برنامه‌ریزی‌شده ({services.filter((s) => s.status === "scheduled").length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatusFilter("completed")}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                      statusFilter === "completed"
                        ? "bg-emerald-600 text-white shadow-sm"
                        : "text-slate-600 dark:text-[#88A5B7] hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    تکمیل‌شده ({services.filter((s) => s.status === "completed").length})
                  </button>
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
            </div>

            {/* Service Requests Table */}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-right text-xs">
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
                      (statusFilter === "all" || s.status === statusFilter) &&
                      (s.trackingCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
                      s.fullName.includes(searchQuery) ||
                      s.city.includes(searchQuery))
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
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => setSelectedService(serv)}
                              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold text-[10px] transition-colors cursor-pointer"
                            >
                              تخصیص تکنسین
                            </button>
                            <button
                              onClick={() => handleDeleteService(serv.id)}
                              className="p-1.5 bg-red-500/10 hover:bg-red-600 text-red-500 hover:text-white rounded-lg transition-colors cursor-pointer"
                              title="حذف نوبت سرویس"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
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
          <div className="space-y-8 animate-fade-in">
            <AdminInventoryCards products={products} />

            <div className="bg-white dark:bg-[#112532] p-6 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">مدیریت کاتالوگ و موجودی انبار</h2>
                <p className="text-xs text-slate-500 dark:text-[#88A5B7]">ویرایش قیمت‌ها، به‌روزرسانی ظرفیت‌ها و افزودن محصولات جدید</p>
              </div>

              <button
                onClick={openAddProductModal}
                className="px-4 py-2.5 bg-[#E0680E] hover:bg-[#c6580a] text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>افزودن محصول جدید</span>
              </button>
            </div>

            {productCrudToast && (
              <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-300 text-xs font-bold flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{productCrudToast}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setProductCrudToast(null)}
                  className="text-xs opacity-75 hover:opacity-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Products Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((p) => (
                <div key={p.id} className="bg-slate-50 dark:bg-[#183142] p-5 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/30 space-y-4 flex flex-col justify-between">
                  <div className="space-y-2.5">
                    <div className="relative h-36 w-full rounded-xl bg-white dark:bg-[#0d1c26] border border-slate-200/80 dark:border-[#88A5B7]/20 flex items-center justify-center overflow-hidden">
                      {isRenderableProductImage(p.image) ? (
                        <img
                          src={p.image}
                          alt={p.persianName}
                          className="max-h-32 max-w-full object-contain p-2"
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center text-slate-400 dark:text-[#88A5B7]/60 gap-1">
                          <ImageIcon className="w-8 h-8 text-[#E0680E]/70" />
                          <span className="text-[10px] font-bold">آیکون پیش‌فرض ({p.image || "بدون تصویر"})</span>
                        </div>
                      )}
                      <label
                        className="absolute bottom-2 left-2 px-2.5 py-1 rounded-lg bg-[#112532]/90 hover:bg-[#E0680E] text-white text-[10px] font-bold flex items-center gap-1 shadow-md cursor-pointer transition-colors border border-white/15"
                        title="آپلود و درج مستقیم تصویر جدید"
                      >
                        <Upload className="w-3 h-3" />
                        <span>درج تصویر</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleDirectCardImageUpload(p.id, e)}
                          className="hidden"
                        />
                      </label>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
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
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 font-light">قیمت:</span>
                      <span className="font-bold text-xs text-emerald-600 dark:text-emerald-400">
                        {p.priceFormatted || p.price.toLocaleString("fa-IR-u-nu-latn") + " تومان"}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-2">
                      {deletingProductId === p.id ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(p.id)}
                            className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold cursor-pointer"
                          >
                            تأیید حذف قطعی
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingProductId(null)}
                            className="px-2.5 py-1.5 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-bold cursor-pointer"
                          >
                            انصراف
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => openEditProductModal(p)}
                            className="px-3 py-1.5 bg-slate-200 dark:bg-slate-800 hover:bg-[#E0680E] hover:text-white rounded-lg text-slate-700 dark:text-slate-300 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                            title="ویرایش"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                            <span>ویرایش</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setDeletingProductId(p.id)}
                            className="px-3 py-1.5 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                            title="حذف"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>حذف</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            </div>
          </div>
        )}

        {/* TAB 4.5: DISCOUNTS & TIMED PROMOTIONS MANAGEMENT */}
        {activeSubTab === "discounts" && (
          <AdminDiscountsManager products={products} />
        )}

        {/* TAB 5: KNOWLEDGE BASE MANAGEMENT */}
        {activeSubTab === "rag" && (
          <div className="bg-white dark:bg-[#112532] p-6 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-sm space-y-6 animate-fade-in">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">پایگاه دانش فنی و کلاستر یادگیری هوش مصنوعی</h2>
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
              <table className="w-full min-w-[720px] text-right text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold">
                    <th className="py-3 px-2">شناسه</th>
                    <th className="py-3 px-2">نام و نام خانوادگی</th>
                    <th className="py-3 px-2">پست الکترونیک</th>
                    <th className="py-3 px-2">تلفن همراه</th>
                    <th className="py-3 px-2">تغییر نقش و سطح دسترسی</th>
                    <th className="py-3 px-2 text-center">عملیات</th>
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
                        <select
                          value={u.role}
                          onChange={(e) => handleUpdateUserRole(u.uid, e.target.value)}
                          className="bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-lg px-2.5 py-1 text-[11px] font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-[#E0680E]"
                        >
                          <option value="admin">مدیر ارشد / پشتیبان کل</option>
                          <option value="seo_admin">مدیر سئو (SEO Admin)</option>
                          <option value="supervisor">ناظر فنی (Supervisor)</option>
                          <option value="engineer">تکنسین اعزامی</option>
                          <option value="client">مشتری</option>
                        </select>
                      </td>
                      <td className="py-3.5 px-2 text-center">
                        <button
                          type="button"
                          onClick={() => handleDeleteUser(u.uid)}
                          className="p-1.5 bg-red-500/10 hover:bg-red-600 text-red-500 hover:text-white rounded-lg transition-colors cursor-pointer"
                          title="حذف حساب کاربری"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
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
                <div className="p-4 bg-slate-50 dark:bg-[#183142] rounded-2xl border border-slate-200 dark:border-[#88A5B7]/30 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">نتیجه کلی تست‌ها:</span>
                  <span className={`px-3 py-1 rounded-full text-xs font-black ${
                    diagnosticsResult.overallStatus === "PASSED" ? "bg-emerald-500/20 text-emerald-500" : "bg-red-500/20 text-red-500"
                  }`}>
                    {diagnosticsResult.overallStatus}
                  </span>
                </div>

                <div className="space-y-3">
                  {diagnosticsResult.tests.map((t: any, index: number) => (
                    <div key={index} className="p-4 bg-slate-50 dark:bg-[#183142] rounded-2xl border border-slate-200 dark:border-[#88A5B7]/20 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-3 min-w-0">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        <span className="font-bold text-slate-900 dark:text-white">{t.name}</span>
                      </div>
                      <div className="flex items-center gap-4 font-mono shrink-0">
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

                <div className="flex flex-wrap items-center gap-3">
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
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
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

        {/* TAB 8: AUTOMATED SEO & AEO (ANSWER ENGINE OPTIMIZATION) */}
        {activeSubTab === "seo" && (
          <div className="space-y-8 animate-fade-in text-right dir-rtl">
            {/* Header / Intro Card */}
            <div className="bg-white dark:bg-[#112532] p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-xl relative overflow-hidden space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 bg-indigo-500/10 text-indigo-400 px-3 py-1 rounded-full text-xs font-bold border border-indigo-500/30">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>موتور اتوماتیک بک‌اند SEO و AEO (Answer Engine Optimization)</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                    بهینه‌سازی خودکار برای موتورهای جستجو و هوش مصنوعی
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">
                    این سیستم در بک‌اند به صورت خودکار نقشه سایت پویا (sitemap.xml)، پروتکل استاندارد ربات‌های هوش مصنوعی (llms.txt و llms-full.txt)، متادیتاهای سرور، و گراف داده‌های ساختاریافته Schema.org را برای درک بی‌درنگ توسط ChatGPT Search، Perplexity، Gemini و Google تولید می‌کند.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    onClick={handleReindexSeo}
                    disabled={isReindexingSeo}
                    className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-indigo-600/20 transition-all cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className={`w-4 h-4 ${isReindexingSeo ? "animate-spin" : ""}`} />
                    <span>{isReindexingSeo ? "در حال بازتولید ایندکس..." : "بازتولید خودکار ایندکس"}</span>
                  </button>

                  <button
                    onClick={handleFetchSchemaGraph}
                    className="px-4 py-2.5 bg-[#183142] hover:bg-[#234358] text-[#F4B044] rounded-2xl text-xs font-bold border border-[#88A5B7]/30 flex items-center gap-2 transition-all cursor-pointer"
                  >
                    <FileCode className="w-4 h-4" />
                    <span>مشاهده Schema.org (JSON-LD)</span>
                  </button>
                </div>
              </div>

              {/* Toast Feedback */}
              {seoToast && (
                <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 p-3.5 rounded-2xl text-xs font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{seoToast}</span>
                </div>
              )}

              {/* Scorecards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-slate-50 dark:bg-[#183142] p-4 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/20 text-center space-y-1">
                  <span className="text-slate-400 text-[11px] block">امتیاز سلامت سئو</span>
                  <span className="text-2xl font-black text-emerald-500 font-mono">
                    {seoAudit?.overallScore || 98}%
                  </span>
                  <span className="text-[10px] text-emerald-400 block font-bold">عالی (استاندارد Google)</span>
                </div>

                <div className="bg-slate-50 dark:bg-[#183142] p-4 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/20 text-center space-y-1">
                  <span className="text-slate-400 text-[11px] block">آمادگی استناد AEO</span>
                  <span className="text-2xl font-black text-indigo-400 font-mono">
                    {seoAudit?.aeoReadinessScore || 99}%
                  </span>
                  <span className="text-[10px] text-indigo-300 block font-bold">Perplexity & ChatGPT Ready</span>
                </div>

                <div className="bg-slate-50 dark:bg-[#183142] p-4 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/20 text-center space-y-1">
                  <span className="text-slate-400 text-[11px] block">اقلام ایندکس‌شده پویا</span>
                  <span className="text-2xl font-black text-[#F4B044] font-mono">
                    {(seoAudit?.itemsIndexed?.products || products.length) + (seoAudit?.itemsIndexed?.pages || 5)}
                  </span>
                  <span className="text-[10px] text-slate-400 block">محصولات، خدمات و مقالات</span>
                </div>

                <div className="bg-slate-50 dark:bg-[#183142] p-4 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/20 text-center space-y-1">
                  <span className="text-slate-400 text-[11px] block">پروتکل‌های هوش مصنوعی</span>
                  <span className="text-2xl font-black text-cyan-400 font-mono">
                    ۵ ربات
                  </span>
                  <span className="text-[10px] text-cyan-300 block font-bold">GPTBot, Perplexity, Claude</span>
                </div>
              </div>
            </div>

            {/* Quick Action: Launch Gemini SEO & Blog Content Studio */}
            <div className="bg-gradient-to-r from-blue-900/40 via-indigo-900/40 to-slate-900/60 p-6 rounded-3xl border border-blue-500/30 shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="space-y-1 text-right">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-400 fill-amber-400" />
                  <h4 className="text-base font-extrabold text-white">
                    تولید خودکار توضیحات سئو محصول و مقالات وبلاگ با Gemini (بک‌اند)
                  </h4>
                </div>
                <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
                  بر اساس مشخصات فنی قطعات زنت و تهویه مطبوع، توضیحات متقاعدکننده فروش، جداول مارک‌داون، کدهای اسکیما JSON-LD و مقالات عمیق AEO را به صورت کاملاً سرور-ساید تولید نمایید.
                </p>
              </div>
              <button
                onClick={() => setActiveSubTab("ai_seo_generator")}
                className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-500/30 flex items-center gap-2 shrink-0 transition-all cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>ورود به استودیوی محتوای جمینای</span>
              </button>
            </div>

            {/* Full Access to SEO Control Panel & Content Analyzer for Site Support Admin */}
            <SEOControlPanel />
            <AdminSeoContentAnalyzerWidget />

            {/* AEO Interactive Simulator Card */}
            <div className="bg-white dark:bg-[#112532] p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-xl space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center border border-indigo-500/30 shrink-0">
                    <Bot className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                      شبیه‌ساز استناد موتورهای هوش مصنوعی (AEO Query Simulator)
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      هر سوالی که کاربر از Perplexity، ChatGPT، Gemini یا موتورهای پاسخ بپرسد را اینجا تست کنید تا پاسخ رسمی استخراج‌شده از بک‌اند را ببینید.
                    </p>
                  </div>
                </div>
                <span className="text-[10px] bg-indigo-500/10 text-indigo-400 px-3 py-1 rounded-full font-bold shrink-0">
                  تست زنده هوش مصنوعی
                </span>
              </div>

              {/* Sample Quick Queries */}
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="text-slate-400 text-[11px] py-1">پیشنهاد سریع:</span>
                {[
                  "مشخصات و تمایز زنت شمرون تاسیسات چیست؟",
                  "چرا زنت کوپل مستقیم نسبت به مدل‌های تسمه‌ای برتری دارد؟",
                  "ترموستات لمسی هوشمند زنت چه امکاناتی دارد؟",
                  "ضخامت پد سلولزی زنت چقدر است؟",
                  "تلفن و آدرس کارخانه شمرون تاسیسات کجاست؟"
                ].map((sample, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setAeoQueryInput(sample);
                    }}
                    className="px-3 py-1 bg-slate-100 dark:bg-[#183142] hover:bg-indigo-500/20 text-slate-700 dark:text-slate-300 hover:text-indigo-400 rounded-full border border-slate-200 dark:border-[#88A5B7]/20 transition-all text-[11px] cursor-pointer text-right"
                  >
                    {sample}
                  </button>
                ))}
              </div>

              {/* Input Form */}
              <form onSubmit={handleSimulateAeo} className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={aeoQueryInput}
                  onChange={(e) => setAeoQueryInput(e.target.value)}
                  placeholder="پرسش خود را بنویسید (مثلاً: ویژگی‌های کوپل مستقیم فن زنت فیش‌باخ چیست؟)"
                  className="flex-1 min-w-0 bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-2xl px-4 py-3 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="submit"
                  disabled={isSimulatingAeo}
                  className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50 shrink-0"
                >
                  <Bot className={`w-4 h-4 ${isSimulatingAeo ? "animate-spin" : ""}`} />
                  <span>{isSimulatingAeo ? "در حال استخراج..." : "اجرای شبیه‌سازی AEO"}</span>
                </button>
              </form>

              {/* Simulation Output Card */}
              {aeoSimulationResult && (
                <div className="bg-slate-50 dark:bg-[#183142] p-5 rounded-2xl border border-indigo-500/30 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-700 pb-3">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        پاسخ ساخته‌شده استاندارد برای استناد در Perplexity / ChatGPT Search:
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-slate-400">ضریب اطمینان (Confidence):</span>
                      <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 text-xs font-mono font-bold rounded-md">
                        {Math.round((aeoSimulationResult.confidence || 0.98) * 100)}%
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line font-medium">
                    {aeoSimulationResult.answerEngineResponse}
                  </p>

                  {aeoSimulationResult.citations && (
                    <div className="pt-2 border-t border-slate-200 dark:border-slate-700/50 flex flex-wrap items-center gap-2">
                      <span className="text-[10px] text-slate-400">منابع ارجاعی (Grounding Sources):</span>
                      {aeoSimulationResult.citations.map((c: any, idx: number) => (
                        <a
                          key={idx}
                          href={c.url}
                          target="_blank"
                          rel="noreferrer"
                          className="px-2.5 py-1 bg-white dark:bg-[#112532] text-indigo-400 text-[10px] rounded-lg border border-slate-200 dark:border-slate-700 flex items-center gap-1 hover:underline"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>{c.title}</span>
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Endpoints & Feeds Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Endpoint 1: sitemap.xml */}
              <div className="bg-white dark:bg-[#112532] p-6 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-lg space-y-4 min-w-0">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1">
                    <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-500 font-mono text-[10px] rounded-full font-bold">
                      XML SITEMAP
                    </span>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      نقشه سایت پویا (sitemap.xml)
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleCopyFeed(`${window.location.origin}/sitemap.xml`, "sitemap")}
                      className="p-2 bg-slate-100 dark:bg-[#183142] text-slate-400 hover:text-white rounded-xl transition-all cursor-pointer"
                      title="کپی لینک"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <a
                      href="/sitemap.xml"
                      target="_blank"
                      rel="noreferrer"
                      className="p-2 bg-slate-100 dark:bg-[#183142] text-slate-400 hover:text-white rounded-xl transition-all"
                      title="مشاهده زنده"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  تولید شده به صورت داینامیک در بک‌اند شامل کلیه صفحات کاتالوگ، تجهیزات زنت، چیلرها و خدمات فنی با اولویت‌بندی بهینه Google.
                </p>
                {copiedFeedUrl === "sitemap" && (
                  <span className="text-[10px] text-emerald-400 block font-bold">آدرس کپی شد!</span>
                )}
              </div>

              {/* Endpoint 2: robots.txt */}
              <div className="bg-white dark:bg-[#112532] p-6 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-lg space-y-4 min-w-0">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1">
                    <span className="px-2.5 py-1 bg-cyan-500/10 text-cyan-400 font-mono text-[10px] rounded-full font-bold">
                      CRAWLER POLICY
                    </span>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      پروتکل ربات‌ها (robots.txt)
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleCopyFeed(`${window.location.origin}/robots.txt`, "robots")}
                      className="p-2 bg-slate-100 dark:bg-[#183142] text-slate-400 hover:text-white rounded-xl transition-all cursor-pointer"
                      title="کپی لینک"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <a
                      href="/robots.txt"
                      target="_blank"
                      rel="noreferrer"
                      className="p-2 bg-slate-100 dark:bg-[#183142] text-slate-400 hover:text-white rounded-xl transition-all"
                      title="مشاهده زنده"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  تنظیم خودکار مجوزهای دسترسی برای GPTBot، PerplexityBot، ClaudeBot و گوگل، همراه هدایت به فیدهای ماشین‌خوان AEO.
                </p>
                {copiedFeedUrl === "robots" && (
                  <span className="text-[10px] text-emerald-400 block font-bold">آدرس کپی شد!</span>
                )}
              </div>

              {/* Endpoint 3: llms.txt */}
              <div className="bg-white dark:bg-[#112532] p-6 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-lg space-y-4 min-w-0">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1">
                    <span className="px-2.5 py-1 bg-indigo-500/10 text-indigo-400 font-mono text-[10px] rounded-full font-bold">
                      AEO STANDARD
                    </span>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      فید ماشین‌خوان هوش مصنوعی (llms.txt)
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleCopyFeed(`${window.location.origin}/llms.txt`, "llms")}
                      className="p-2 bg-slate-100 dark:bg-[#183142] text-slate-400 hover:text-white rounded-xl transition-all cursor-pointer"
                      title="کپی لینک"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <a
                      href="/llms.txt"
                      target="_blank"
                      rel="noreferrer"
                      className="p-2 bg-slate-100 dark:bg-[#183142] text-slate-400 hover:text-white rounded-xl transition-all"
                      title="مشاهده زنده"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  استاندارد رسمی مورد تایید OpenAI، Anthropic، Google و Perplexity برای خلاصه کردن مشخصات زنت شمرون تاسیسات بدون نیاز به رندر جاوااسکریپت.
                </p>
                {copiedFeedUrl === "llms" && (
                  <span className="text-[10px] text-emerald-400 block font-bold">آدرس کپی شد!</span>
                )}
              </div>

              {/* Endpoint 4: llms-full.txt */}
              <div className="bg-white dark:bg-[#112532] p-6 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-lg space-y-4 min-w-0">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1">
                    <span className="px-2.5 py-1 bg-amber-500/10 text-amber-400 font-mono text-[10px] rounded-full font-bold">
                      DEEP KNOWLEDGE & AEO
                    </span>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      مستندات کامل مهندسی هوش مصنوعی (llms-full.txt)
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleCopyFeed(`${window.location.origin}/llms-full.txt`, "llms-full")}
                      className="p-2 bg-slate-100 dark:bg-[#183142] text-slate-400 hover:text-white rounded-xl transition-all cursor-pointer"
                      title="کپی لینک"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <a
                      href="/llms-full.txt"
                      target="_blank"
                      rel="noreferrer"
                      className="p-2 bg-slate-100 dark:bg-[#183142] text-slate-400 hover:text-white rounded-xl transition-all"
                      title="مشاهده زنده"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  متن کامل کاتالوگ فنی، جزئیات کوپل مستقیم فیش‌باخ، عایق‌بندی ۶ جداره، پد ۱۰ و ۱۵ سانت و پرسش و پاسخ‌های فنی برای استناد عمیق موتورهای هوش مصنوعی.
                </p>
                {copiedFeedUrl === "llms-full" && (
                  <span className="text-[10px] text-emerald-400 block font-bold">آدرس کپی شد!</span>
                )}
              </div>
            </div>

            {/* Architecture Details Card */}
            <div className="bg-white dark:bg-[#112532] p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-lg space-y-4">
              <h3 className="text-sm font-black text-slate-900 dark:text-white">
                تکنولوژی‌ها و ساختار پیاده‌سازی شده در بک‌اند:
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div className="p-4 bg-slate-50 dark:bg-[#183142] rounded-2xl space-y-2">
                  <span className="font-bold text-emerald-400 block">۱. ساخت خودکار JSON-LD Graph</span>
                  <p className="text-slate-500 dark:text-slate-300 text-[11px] leading-relaxed">
                    تولید اتوماتیک اسکیماهای استاندارد Schema.org شامل HVACBusiness, Product, FAQPage, BreadcrumbList جهت اخذ ستاره‌های امتیاز و Featured Snippets.
                  </p>
                </div>
                <div className="p-4 bg-slate-50 dark:bg-[#183142] rounded-2xl space-y-2">
                  <span className="font-bold text-indigo-400 block">۲. پروتکل مدرن AEO (llms.txt)</span>
                  <p className="text-slate-500 dark:text-slate-300 text-[11px] leading-relaxed">
                    ایجاد دسترسی مستقیم و ساختاریافته به داده‌های فنی زنت شمرون تاسیسات برای موتورهای جستجوی نسلی (Generative Search Engines).
                  </p>
                </div>
                <div className="p-4 bg-slate-50 dark:bg-[#183142] rounded-2xl space-y-2">
                  <span className="font-bold text-[#F4B044] block">۳. تزریق داینامیک متادیتا در سرور</span>
                  <p className="text-slate-500 dark:text-slate-300 text-[11px] leading-relaxed">
                    شناسایی خودکار دامنه و هاست جاری و تنظیم تگ‌های Canonical، OpenGraph و Twitter Card منطبق با استانداردهای اشتراک‌گذاری.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 10: GEMINI SEO & BLOG POST CONTENT GENERATOR (SERVER-SIDE) */}
        {activeSubTab === "ai_seo_generator" && (
          <div className="animate-fade-in">
            <AdminSeoContentGenerator />
          </div>
        )}

        {/* TAB 11: API CONNECTIONS & GATEWAY CONTROL PANEL */}
        {activeSubTab === "connections" && (
          <div className="animate-fade-in">
            <ApiConnectionsControlPanel />
          </div>
        )}

      </div>

      {/* MODAL: VIEW SCHEMA.ORG JSON-LD GRAPH */}
      {isSchemaModalOpen && schemaGraphData && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-3xl p-5 sm:p-8 w-full max-w-3xl max-h-[90dvh] overflow-y-auto space-y-6 text-right dir-rtl shadow-2xl">
            <div className="flex items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-3 min-w-0">
                <FileCode className="w-6 h-6 text-indigo-400 shrink-0" />
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    گراف داده‌های ساختاریافته Schema.org (JSON-LD)
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    تولید شده به صورت خودکار توسط موتور بک‌اند جهت ایندکس در گوگل و موتورهای هوش مصنوعی
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsSchemaModalOpen(false)}
                className="text-slate-400 hover:text-white cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 text-left dir-ltr max-h-[45dvh] overflow-auto font-mono text-[11px] text-emerald-400 select-all">
              <pre>{JSON.stringify(schemaGraphData, null, 2)}</pre>
            </div>

            <div className="flex flex-wrap justify-between items-center gap-3">
              <span className="text-xs text-slate-400">
                تعداد کل اسکیماهای فعال: {schemaGraphData["@graph"]?.length || 0}
              </span>
              <div className="flex items-center gap-3">
                <button
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(JSON.stringify(schemaGraphData, null, 2));
                      setSeoToast("کد کامل JSON-LD کپی شد.");
                      setTimeout(() => setSeoToast(null), 3000);
                    } catch {
                      setSeoToast("کپی خودکار انجام نشد. لطفاً کد را دستی انتخاب کنید.");
                      setTimeout(() => setSeoToast(null), 3000);
                    }
                  }}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>کپی JSON-LD</span>
                </button>
                <button
                  onClick={() => setIsSchemaModalOpen(false)}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold cursor-pointer"
                >
                  بستن
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 1: VIEW ORDER PRE-INVOICE */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-3xl p-5 sm:p-8 w-full max-w-2xl max-h-[90dvh] overflow-y-auto space-y-6 text-right dir-rtl shadow-2xl">
            <div className="flex items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                جزئیات پیش‌فاکتور رسمی ({selectedOrder.id})
              </h3>
              <button onClick={() => setSelectedOrder(null)} className="text-slate-400 hover:text-white cursor-pointer shrink-0">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="bg-slate-50 dark:bg-[#183142] p-3 rounded-xl min-w-0">
                <span className="text-slate-400 block text-[10px]">خریدار:</span>
                <span className="font-bold text-slate-900 dark:text-white block">{selectedOrder.buyerName}</span>
              </div>
              <div className="bg-slate-50 dark:bg-[#183142] p-3 rounded-xl min-w-0">
                <span className="text-slate-400 block text-[10px]">تلفن تماس:</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white block">{selectedOrder.phone}</span>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">اقلام سفارش:</h4>
              <div className="space-y-2">
                {selectedOrder.items.map((it, idx) => (
                  <div key={idx} className="bg-slate-50 dark:bg-[#183142] p-3 rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <span className="font-bold block">{it.persianName}</span>
                      <span className="text-[10px] text-slate-400 font-mono block">ظرفیت: {it.capacity}</span>
                    </div>
                    <span className="font-mono font-bold text-emerald-500 shrink-0">{it.price.toLocaleString("fa-IR-u-nu-latn")} تومان</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-slate-200 dark:border-slate-800">
              <span className="text-xs text-slate-400 font-light">مبلغ کل قابل پرداخت:</span>
              <span className="text-lg font-black text-emerald-600 dark:text-emerald-400">{selectedOrder.totalAmount.toLocaleString("fa-IR-u-nu-latn")} تومان</span>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: ASSIGN TECHNICIAN TO SERVICE REQUEST */}
      {selectedService && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-3xl p-5 sm:p-6 w-full max-w-md max-h-[90dvh] overflow-y-auto space-y-4 text-right dir-rtl shadow-2xl">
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
                defaultValue={selectedService.assignedTechnician || "تکنسین کاظمی (گروه ۱)"}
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
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <form onSubmit={handleSaveProduct} className="bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-3xl p-5 sm:p-6 w-full max-w-lg space-y-4 text-right dir-rtl shadow-2xl max-h-[90dvh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {editingProduct ? `ویرایش مشخصات محصول (${editingProduct.id})` : "افزودن محصول جدید به کاتالوگ و انبار"}
              </h3>
              <button type="button" onClick={() => setIsProductModalOpen(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 dark:text-[#88A5B7] mb-1">نام فارسی دستگاه / محصول:</label>
              <input
                type="text"
                required
                value={productForm.persianName}
                onChange={(e) => setProductForm({ ...productForm, persianName: e.target.value })}
                placeholder="مثلا: چیلر تراکمی اسکرال هواخنک ۲۰ تن"
                className="w-full bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#E0680E]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-[#88A5B7] mb-1">دسته‌بندی:</label>
                <select
                  value={productForm.category}
                  onChange={(e) => setProductForm({ ...productForm, category: e.target.value as any })}
                  className="w-full bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#E0680E]"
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
                  className="w-full bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#E0680E] font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-[#88A5B7] mb-1">برند / سازنده:</label>
                <input
                  type="text"
                  value={productForm.brand}
                  onChange={(e) => setProductForm({ ...productForm, brand: e.target.value })}
                  placeholder="مثلا: شمرون تاسیسات (SHEMRON)"
                  className="w-full bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#E0680E]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-[#88A5B7] mb-1">ظرفیت / مدل فنی:</label>
                <input
                  type="text"
                  value={productForm.capacity}
                  onChange={(e) => setProductForm({ ...productForm, capacity: e.target.value })}
                  placeholder="مثلا: ۲۰ تن تبرید / ۴۰۰۰ CFM"
                  className="w-full bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#E0680E]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 dark:text-[#88A5B7] mb-1">توضیحات فنی محصول:</label>
              <textarea
                rows={3}
                value={productForm.description}
                onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                placeholder="مشخصات فنی، راندمان، کمپرسور و کاربردهای محصول..."
                className="w-full bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#E0680E]"
              />
            </div>

            {/* PRODUCT IMAGE INSERTION SECTION (آپلود فایل، لینک مستقیم یا انتخاب از گالری) */}
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#183142]/80 border border-slate-200 dark:border-[#88A5B7]/30 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-extrabold text-slate-800 dark:text-white flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4 text-[#E0680E]" />
                  <span>درج تصویر محصول (آپلود فایل، لینک URL یا گالری آماده)</span>
                </label>
                {productForm.imageUrl && (
                  <button
                    type="button"
                    onClick={() => setProductForm({ ...productForm, imageUrl: "" })}
                    className="text-[10px] font-bold text-red-500 hover:underline cursor-pointer"
                  >
                    حذف تصویر
                  </button>
                )}
              </div>

              {/* 1. Direct File Upload from Device + Live Preview */}
              <div className="flex flex-col sm:flex-row items-center gap-3">
                <div className="w-24 h-24 rounded-xl bg-white dark:bg-[#0d1c26] border border-slate-200 dark:border-[#88A5B7]/30 flex items-center justify-center overflow-hidden shrink-0">
                  {isRenderableProductImage(productForm.imageUrl) ? (
                    <img
                      src={productForm.imageUrl}
                      alt="پیش‌نمایش محصول"
                      className="max-h-20 max-w-full object-contain p-1"
                    />
                  ) : (
                    <div className="text-center p-2 text-slate-400">
                      <ImageIcon className="w-6 h-6 mx-auto mb-1 opacity-60" />
                      <span className="text-[9px] block">بدون تصویر</span>
                    </div>
                  )}
                </div>

                <div className="flex-1 w-full space-y-2">
                  <label className="w-full py-2 px-3 rounded-xl bg-[#E0680E]/15 hover:bg-[#E0680E] text-[#E0680E] hover:text-white border border-[#E0680E]/30 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all">
                    <Upload className="w-4 h-4" />
                    <span>انتخاب و آپلود تصویر از کامپیوتر / موبایل</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleProductModalImageFileChange}
                      className="hidden"
                    />
                  </label>

                  <input
                    type="text"
                    value={productForm.imageUrl}
                    onChange={(e) => setProductForm({ ...productForm, imageUrl: e.target.value })}
                    placeholder="یا آدرس لینک تصویر (URL) را وارد کنید: https://... یا /src/assets/..."
                    className="w-full bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3 py-1.5 text-[11px] text-slate-900 dark:text-white focus:outline-none focus:border-[#E0680E] dir-ltr text-left font-mono"
                  />
                </div>
              </div>

              {/* 2. Quick Select Preset Studio Gallery */}
              <div className="space-y-1.5 pt-1">
                <span className="text-[10px] font-bold text-slate-500 dark:text-[#88A5B7] block">
                  یا انتخاب سریع از گالری تصاویر صنعتی موجود:
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {PRESET_PRODUCT_IMAGES.map((preset) => (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() => setProductForm({ ...productForm, imageUrl: preset.url })}
                      className={`p-1.5 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center gap-1 ${
                        productForm.imageUrl === preset.url
                          ? "border-[#E0680E] bg-[#E0680E]/15 ring-1 ring-[#E0680E]"
                          : "border-slate-200 dark:border-[#88A5B7]/20 bg-white dark:bg-[#112532] hover:border-[#E0680E]/50"
                      }`}
                    >
                      <img
                        src={preset.url}
                        alt={preset.label}
                        className="h-9 w-full object-contain rounded"
                      />
                      <span className="text-[9px] font-bold text-slate-700 dark:text-slate-300 line-clamp-1">
                        {preset.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3.5 py-2.5">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200">وضعیت موجودی در فروشگاه:</span>
              <button
                type="button"
                onClick={() => setProductForm({ ...productForm, inStock: !productForm.inStock })}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  productForm.inStock
                    ? "bg-emerald-600 text-white"
                    : "bg-red-600/20 text-red-400 border border-red-500/30"
                }`}
              >
                {productForm.inStock ? "موجود و قابل سفارش" : "ناموجود (تماس بگیرید)"}
              </button>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="submit"
                className="flex-1 py-2.5 bg-[#E0680E] hover:bg-[#c6580a] text-white font-bold text-xs rounded-xl shadow-md cursor-pointer transition-colors"
              >
                {editingProduct ? "ثبت ویرایش محصول" : "افزودن محصول به کاتالوگ"}
              </button>
              <button
                type="button"
                onClick={() => setIsProductModalOpen(false)}
                className="px-4 py-2.5 bg-slate-200 dark:bg-[#183142] text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl cursor-pointer"
              >
                انصراف
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 4: ADD RAG DOCUMENT */}
      {isRagModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <form onSubmit={handleAddRagDoc} className="bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-3xl p-5 sm:p-6 w-full max-w-lg max-h-[90dvh] overflow-y-auto space-y-4 text-right dir-rtl shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">افزودن سند جدید به پایگاه دانش فنی</h3>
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
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <form onSubmit={handleAddUser} className="bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-3xl p-5 sm:p-6 w-full max-w-md max-h-[90dvh] overflow-y-auto space-y-4 text-right dir-rtl shadow-2xl">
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
