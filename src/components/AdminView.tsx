import React, { useState, useEffect, useMemo } from "react";
import { authFetch } from "../utils/authClient";
import {
  Package,
  ShoppingBag,
  Wrench,
  Users,
  Plus,
  Search,
  Edit2,
  Trash2,
  CheckCircle2,
  FileText,
  Printer,
  X,
  Database,
  Bell,
  Headphones,
  Upload,
  Image as ImageIcon,
  TrendingUp,
  DollarSign,
  Tag,
  BarChart3,
  Check,
  CheckCheck,
  ExternalLink,
  PlugZap,
  Globe,
  FileEdit,
} from "lucide-react";
import { User, Order, ServiceRequest, Product, RagDocument } from "../types";
import AdminMonthlySalesChart from "./AdminMonthlySalesChart";
import AdminAdvancedSalesReports from "./AdminAdvancedSalesReports";
import AdminDemandForecastingWidget from "./AdminDemandForecastingWidget";
import AdminInventoryCards from "./AdminInventoryCards";
import AdminDiscountsManager from "./AdminDiscountsManager";
import AdminMaintenanceAnalytics from "./AdminMaintenanceAnalytics";
import CustomerSupportCenter from "./CustomerSupportCenter";
import ProtectedRoute from "./ProtectedRoute";

import AdminSidebarLayout, {
  AdminSectionId,
  AdminDashboardTheme,
} from "./admin/AdminSidebarLayout";
import {
  SectionHeader,
  AdminStatCard,
  StatusBadge,
  FeedbackBanner,
  DataTable,
} from "./admin/AdminUi";
import { PagesManagementSection, MediaLibrarySection } from "./admin/MediaAndPagesSection";
import SeoManagementCenter from "./admin/SeoManagementCenter";
import IntegrationsCenter from "./admin/IntegrationsCenter";
import GitHubIntegrationPanel from "./admin/GitHubIntegrationPanel";
import SystemAndSettingsSection from "./admin/SystemAndSettingsSection";

interface AdminViewProps {
  user: User | null;
  onOpenAuth: () => void;
  onLoginAsAdmin?: (adminUser?: User) => void;
  onRedirectToCustomer?: () => void;
  panelMode?: "admin" | "seo" | "connections";
  onNavigateSiteTab?: (tab: string) => void;
}

interface ServerNotificationItem {
  id: string;
  category: "order" | "service" | "stock" | "support" | string;
  priority: "urgent" | "high" | "normal" | string;
  title: string;
  message: string;
  timestamp: string;
  targetSection?: AdminSectionId;
  read: boolean;
}

interface SupportTicketItem {
  id: string;
  ticketCode: string;
  customerName: string;
  phoneNumber: string;
  subject: string;
  category: string;
  priority: string;
  status: string;
  createdAt: string;
}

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

function isRenderableProductImage(img?: string) {
  if (!img) return false;
  return (
    img.startsWith("/") ||
    img.startsWith("data:") ||
    img.startsWith("http://") ||
    img.startsWith("https://") ||
    img.includes("assets") ||
    /\.(jpg|jpeg|png|webp|svg|gif)$/i.test(img)
  );
}

const SEO_SECTIONS: AdminSectionId[] = [
  "overview",
  "seo_settings",
  "seo_analyzer",
  "seo_technical",
  "seo_redirects",
  "seo_ai_content",
];

function AdminProtectedRouteWrapper({
  user,
  panelMode = "admin",
  onOpenAuth,
  onRedirectToCustomer,
  children,
}: {
  user: User | null;
  panelMode?: "admin" | "seo" | "connections";
  onOpenAuth: () => void;
  onRedirectToCustomer?: () => void;
  children: (adminUser: User) => React.ReactNode;
}) {
  const isAuthorized = Boolean(
    user &&
      (panelMode === "connections"
        ? user.role === "admin"
        : user.role === "admin" || user.role === "seo_admin")
  );

  useEffect(() => {
    if (user && !isAuthorized && onRedirectToCustomer) {
      onRedirectToCustomer();
    }
  }, [user, isAuthorized, onRedirectToCustomer]);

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
      title="احراز هویت مرکز مدیریت یکپارچه"
      description="دسترسی به پنل مدیریت، سئو یا اتصالات API صرفاً برای مدیران مجاز سامانه امکان‌پذیر است."
    >
      {isAuthorized && user ? children(user) : null}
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
        <AdminWorkspace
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

function AdminWorkspace({
  user,
  panelMode = "admin",
  onNavigateSiteTab,
}: AdminViewProps & { user: User }) {
  const isSeoAdminOnly = user.role === "seo_admin";

  const initialSectionFromMode = (): AdminSectionId => {
    if (isSeoAdminOnly) return panelMode === "seo" ? "seo_settings" : "overview";
    if (panelMode === "seo") return "seo_settings";
    if (panelMode === "connections") return "int_apis";
    return "overview";
  };

  const [activeSection, setActiveSection] = useState<AdminSectionId>(initialSectionFromMode);

  // Sync active section whenever user navigates via top Header mode buttons
  useEffect(() => {
    if (isSeoAdminOnly) {
      if (panelMode === "seo") setActiveSection("seo_settings");
      else if (!SEO_SECTIONS.includes(activeSection)) setActiveSection("overview");
      return;
    }
    if (panelMode === "seo") setActiveSection("seo_settings");
    else if (panelMode === "connections") setActiveSection("int_apis");
    else setActiveSection("overview");
  }, [panelMode, isSeoAdminOnly]);

  // Listen to explicit admin catalog gateway event from Header
  useEffect(() => {
    const handler = () => {
      if (!isSeoAdminOnly) setActiveSection("catalog");
    };
    window.addEventListener("behafarin-open-admin-gateway", handler);
    return () => window.removeEventListener("behafarin-open-admin-gateway", handler);
  }, [isSeoAdminOnly]);

  // Independent Admin Theme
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

  useEffect(() => {
    try {
      localStorage.setItem("behafarin_admin_dashboard_theme_v1", adminTheme);
    } catch {
      // Ignore
    }
  }, [adminTheme]);

  // Sub-tabs within Catalog & Support
  const [catalogSubTab, setCatalogSubTab] = useState<
    "products" | "orders" | "services" | "reports" | "discounts"
  >("products");
  const [supportSubTab, setSupportSubTab] = useState<"chat" | "tickets" | "rag">("chat");

  // Live API Data States
  const [isLoading, setIsLoading] = useState(false);
  const [kpiData, setKpiData] = useState<any>(null);
  const [trafficTelemetry, setTrafficTelemetry] = useState<any>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [services, setServices] = useState<ServiceRequest[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [ragDocs, setRagDocs] = useState<RagDocument[]>([]);
  const [usersList, setUsersList] = useState<User[]>([]);
  const [tickets, setTickets] = useState<SupportTicketItem[]>([]);
  const [notifications, setNotifications] = useState<ServerNotificationItem[]>([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  // Filters & Feedback
  const [feedback, setFeedback] = useState<{ tone: "success" | "error" | "info"; message: string } | null>(null);
  const [productSearch, setProductSearch] = useState("");
  const [productCategoryFilter, setProductCategoryFilter] = useState("all");
  const [orderStatusFilter, setOrderStatusFilter] = useState("all");
  const [serviceStatusFilter, setServiceStatusFilter] = useState("all");
  const [userRoleFilter, setUserRoleFilter] = useState("all");
  const [ticketStatusFilter, setTicketStatusFilter] = useState("all");
  const [deletingProductId, setDeletingProductId] = useState<string | null>(null);
  const [notifCategoryFilter, setNotifCategoryFilter] = useState<"all" | "unread" | string>("all");

  // Modals
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [selectedService, setSelectedService] = useState<ServiceRequest | null>(null);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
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

  const [isRagModalOpen, setIsRagModalOpen] = useState(false);
  const [ragForm, setRagForm] = useState({ title: "", content: "" });

  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [userForm, setUserForm] = useState({
    displayName: "",
    email: "",
    phoneNumber: "",
    role: "engineer",
  });

  const showToast = (tone: "success" | "error" | "info", message: string) => {
    setFeedback({ tone, message });
    setTimeout(() => setFeedback(null), 4500);
  };

  const fetchNotifications = async () => {
    try {
      const res = await authFetch("/api/admin/notifications");
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications || []);
        setUnreadNotifications(Number(data.unreadCount) || 0);
      }
    } catch {
      // Ignore
    }
  };

  const fetchAllAdminData = async () => {
    setIsLoading(true);
    try {
      const [kpiRes, productsRes, trafficRes] = await Promise.all([
        authFetch("/api/admin/analytics"),
        authFetch("/api/admin/products"),
        fetch("/api/traffic/status"),
      ]);

      if (kpiRes.ok) {
        const d = await kpiRes.json();
        setKpiData(d.kpi);
      }
      if (productsRes.ok) {
        const d = await productsRes.json();
        setProducts(d.products || []);
      }
      if (trafficRes.ok) {
        const d = await trafficRes.json();
        setTrafficTelemetry(d.telemetry);
      }

      fetchNotifications();

      if (!isSeoAdminOnly) {
        const [ordersRes, servicesRes, ragRes, usersRes, ticketsRes] = await Promise.all([
          authFetch("/api/admin/orders"),
          authFetch("/api/admin/service-bookings"),
          authFetch("/api/admin/rag-docs"),
          authFetch("/api/admin/users"),
          authFetch("/api/admin/support-tickets"),
        ]);

        if (ordersRes.ok) {
          const d = await ordersRes.json();
          setOrders(d.orders || []);
        }
        if (servicesRes.ok) {
          const d = await servicesRes.json();
          setServices(d.bookings || []);
        }
        if (ragRes.ok) {
          const d = await ragRes.json();
          setRagDocs(d.docs || []);
        }
        if (usersRes.ok) {
          const d = await usersRes.json();
          setUsersList(d.users || []);
        }
        if (ticketsRes.ok) {
          const d = await ticketsRes.json();
          setTickets(d.tickets || []);
        }
      }
    } catch (err) {
      console.error("Failed to fetch admin workspace data:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAllAdminData();
  }, [isSeoAdminOnly, user.role]);

  const handleSelectSection = (next: AdminSectionId) => {
    if (isSeoAdminOnly && !SEO_SECTIONS.includes(next)) {
      return;
    }
    setActiveSection(next);
  };

  // Notification actions
  const handleMarkNotifRead = async (id: string) => {
    try {
      const res = await authFetch("/api/admin/notifications/read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        const d = await res.json();
        setNotifications(d.notifications || []);
        setUnreadNotifications(Number(d.unreadCount) || 0);
      }
    } catch {
      // Ignore
    }
  };

  const handleMarkAllNotifsRead = async () => {
    try {
      const res = await authFetch("/api/admin/notifications/read-all", {
        method: "POST",
      });
      if (res.ok) {
        const d = await res.json();
        setNotifications(d.notifications || []);
        setUnreadNotifications(0);
      }
    } catch {
      // Ignore
    }
  };

  // Product Handlers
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
            showToast("success", `تصویر محصول «${data.product.persianName}» با موفقیت به‌روزرسانی شد.`);
            window.dispatchEvent(new CustomEvent("behafarin-products-updated"));
          }
        } catch {
          showToast("error", "خطا در بارگذاری تصویر محصول.");
        }
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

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
      const data = await res.json();
      if (!res.ok) {
        showToast("error", data?.error || "خطا در ذخیره محصول.");
        return;
      }
      if (editingProduct) {
        setProducts((prev) => prev.map((p) => (p.id === editingProduct.id ? data.product : p)));
        showToast("success", `محصول «${data.product.persianName}» ویرایش شد.`);
      } else {
        setProducts((prev) => [data.product, ...prev]);
        showToast("success", `محصول جدید «${data.product.persianName}» به کاتالوگ اضافه شد.`);
      }
      window.dispatchEvent(new CustomEvent("behafarin-products-updated"));
      setIsProductModalOpen(false);
      setEditingProduct(null);
    } catch {
      showToast("error", "خطا در برقراری ارتباط با سرور.");
    }
  };

  const handleToggleProductStock = async (id: string) => {
    try {
      const res = await authFetch(`/api/admin/products/${id}/toggle-stock`, { method: "PUT" });
      if (res.ok) {
        const data = await res.json();
        setProducts((prev) => prev.map((p) => (p.id === id ? data.product : p)));
        showToast(
          "info",
          `وضعیت موجودی «${data.product.persianName}» به ${data.product.inStock ? "موجود" : "ناموجود"} تغییر یافت.`
        );
        window.dispatchEvent(new CustomEvent("behafarin-products-updated"));
      }
    } catch {
      showToast("error", "خطا در تغییر موجودی.");
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      const res = await authFetch(`/api/admin/products/${id}`, { method: "DELETE" });
      if (res.ok) {
        setProducts((prev) => prev.filter((p) => p.id !== id));
        setDeletingProductId(null);
        showToast("success", "محصول از کاتالوگ حذف شد.");
        window.dispatchEvent(new CustomEvent("behafarin-products-updated"));
      }
    } catch {
      showToast("error", "خطا در حذف محصول.");
    }
  };

  // Order Handlers
  const handleUpdateOrderStatus = async (orderId: string, newStatus: Order["status"]) => {
    try {
      const res = await authFetch(`/api/admin/orders/${orderId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o)));
        showToast("success", `وضعیت سفارش ${orderId} به‌روزرسانی شد.`);
      }
    } catch {
      showToast("error", "خطا در تغییر وضعیت سفارش.");
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    try {
      const res = await authFetch(`/api/admin/orders/${orderId}`, { method: "DELETE" });
      if (res.ok) {
        setOrders((prev) => prev.filter((o) => o.id !== orderId));
        showToast("success", "سفارش حذف شد.");
      }
    } catch {
      showToast("error", "خطا در حذف سفارش.");
    }
  };

  // Service Handlers
  const handleUpdateService = async (
    serviceId: string,
    updates: { status?: string; assignedTechnician?: string; notes?: string }
  ) => {
    try {
      const res = await authFetch(`/api/admin/service-bookings/${serviceId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        setServices((prev) => prev.map((s) => (s.id === serviceId ? ({ ...s, ...updates } as any) : s)));
        showToast("success", "پرونده سرویس به‌روزرسانی شد.");
        fetchNotifications();
      }
    } catch {
      showToast("error", "خطا در به‌روزرسانی سرویس.");
    }
  };

  const handleDeleteService = async (serviceId: string) => {
    try {
      const res = await authFetch(`/api/admin/service-bookings/${serviceId}`, { method: "DELETE" });
      if (res.ok) {
        setServices((prev) => prev.filter((s) => s.id !== serviceId));
        showToast("success", "پرونده سرویس حذف شد.");
      }
    } catch {
      showToast("error", "خطا در حذف سرویس.");
    }
  };

  // Users Handlers
  const handleUpdateUserRole = async (uid: string, role: string) => {
    try {
      const res = await authFetch(`/api/admin/users/${uid}/role`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      if (res.ok) {
        setUsersList((prev) => prev.map((u) => (u.uid === uid ? { ...u, role: role as any } : u)));
        showToast("success", "نقش کاربر با موفقیت تغییر یافت.");
      }
    } catch {
      showToast("error", "خطا در تغییر نقش کاربر.");
    }
  };

  const handleDeleteUser = async (uid: string) => {
    try {
      const res = await authFetch(`/api/admin/users/${uid}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setUsersList((prev) => prev.filter((u) => u.uid !== uid));
        showToast("success", "حساب کاربری حذف شد.");
      } else {
        showToast("error", data?.error || "امکان حذف این حساب کاربری وجود ندارد.");
      }
    } catch {
      showToast("error", "خطا در حذف کاربر.");
    }
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userForm.displayName || !userForm.email) return;
    try {
      const res = await authFetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userForm),
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setUsersList((prev) => [...prev, data.user]);
        setIsUserModalOpen(false);
        setUserForm({ displayName: "", email: "", phoneNumber: "", role: "engineer" });
        showToast("success", `کاربر «${data.user.displayName}» ثبت شد.`);
      } else {
        showToast("error", data?.error || "خطا در ثبت کاربر.");
      }
    } catch {
      showToast("error", "خطا در ثبت کاربر.");
    }
  };

  // Support Tickets Handler
  const handleUpdateTicketStatus = async (ticketId: string, status: string) => {
    try {
      const res = await authFetch(`/api/admin/support-tickets/${ticketId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setTickets((prev) => prev.map((t) => (t.id === ticketId ? { ...t, status } : t)));
        showToast("success", "وضعیت تیکت تغییر یافت.");
        fetchNotifications();
      }
    } catch {
      showToast("error", "خطا در تغییر وضعیت تیکت.");
    }
  };

  // RAG Docs Handlers
  const handleAddRagDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ragForm.title || !ragForm.content) return;
    try {
      const res = await authFetch("/api/admin/rag-docs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(ragForm),
      });
      if (res.ok) {
        const data = await res.json();
        setRagDocs((prev) => [data.doc, ...prev]);
        setIsRagModalOpen(false);
        setRagForm({ title: "", content: "" });
        showToast("success", "سند دانش فنی جدید ثبت و ایندکس شد.");
      }
    } catch {
      showToast("error", "خطا در ثبت سند دانش فنی.");
    }
  };

  const handleDeleteRagDoc = async (id: string) => {
    try {
      const res = await authFetch(`/api/admin/rag-docs/${id}`, { method: "DELETE" });
      if (res.ok) {
        setRagDocs((prev) => prev.filter((d) => d.id !== id));
        showToast("success", "سند حذف شد.");
      }
    } catch {
      showToast("error", "خطا در حذف سند.");
    }
  };

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    return products.filter((p) => {
      const matchCat = productCategoryFilter === "all" || p.category === productCategoryFilter;
      const matchQ =
        !q ||
        p.persianName.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        (p.brand || "").toLowerCase().includes(q) ||
        (p.capacity || "").toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [products, productSearch, productCategoryFilter]);

  const filteredNotifications = useMemo(() => {
    return notifications.filter((n) => {
      if (notifCategoryFilter === "all") return true;
      if (notifCategoryFilter === "unread") return !n.read;
      return n.category === notifCategoryFilter;
    });
  }, [notifications, notifCategoryFilter]);

  const orderStatusBadge = (status: string) => {
    if (status === "delivered") return <StatusBadge tone="success">تحویل‌شده</StatusBadge>;
    if (status === "shipped") return <StatusBadge tone="info">ارسال‌شده</StatusBadge>;
    if (status === "in_production") return <StatusBadge tone="info">در خط تولید</StatusBadge>;
    return <StatusBadge tone="warning">در انتظار بررسی</StatusBadge>;
  };

  const serviceStatusBadge = (status: string) => {
    if (status === "completed") return <StatusBadge tone="success">تکمیل‌شده</StatusBadge>;
    if (status === "scheduled") return <StatusBadge tone="info">برنامه‌ریزی‌شده</StatusBadge>;
    return <StatusBadge tone="warning">در انتظار اعزام</StatusBadge>;
  };

  return (
    <AdminSidebarLayout
      user={user}
      activeSection={activeSection}
      onSelectSection={handleSelectSection}
      unreadNotifications={unreadNotifications}
      adminTheme={adminTheme}
      onChangeTheme={setAdminTheme}
      onRefresh={fetchAllAdminData}
      refreshing={isLoading}
      onNavigateSite={onNavigateSiteTab ? () => onNavigateSiteTab("home") : undefined}
    >
      {feedback && (
        <FeedbackBanner tone={feedback.tone} message={feedback.message} onClose={() => setFeedback(null)} />
      )}

      {/* ==================== 1. OVERVIEW ==================== */}
      {activeSection === "overview" && (
        <div className="space-y-6">
          <SectionHeader
            title="نمای کلی و پایش زنده عملکرد سامانه"
            subtitle="آمار واقعی سفارشات، خدمات فنی، موجودی کاتالوگ و دسترسی سریع به تمام ماژول‌ها"
            actions={
              !isSeoAdminOnly && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveSection("catalog");
                    setCatalogSubTab("products");
                    openAddProductModal();
                  }}
                  className="px-3.5 py-2 rounded-lg bg-[#E0680E] hover:bg-[#c85a0b] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  افزودن محصول
                </button>
              )
            }
          />

          {/* Real KPI Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <AdminStatCard
              label="ارزش کل پیش‌فاکتورها"
              value={kpiData ? kpiData.totalRevenueFormatted : "—"}
              hint="محاسبه لحظه‌ای از سفارشات ثبت‌شده"
              icon={<DollarSign className="w-4 h-4 text-emerald-500" />}
              tone="success"
            />
            <AdminStatCard
              label="پرونده‌های سفارش خرید"
              value={kpiData ? kpiData.totalOrdersCount : orders.length}
              hint={`${kpiData?.pendingOrdersCount || 0} در انتظار بررسی • ${kpiData?.inProductionOrdersCount || 0} در تولید`}
              icon={<ShoppingBag className="w-4 h-4 text-sky-500" />}
            />
            <AdminStatCard
              label="نوبت‌های خدمات و PM"
              value={kpiData ? kpiData.totalServicesCount : services.length}
              hint={`${kpiData?.pendingServiceCount || 0} در انتظار اعزام • ${kpiData?.scheduledServiceCount || 0} برنامه‌ریزی‌شده`}
              icon={<Wrench className="w-4 h-4 text-[#E0680E]" />}
              tone="warning"
            />
            <AdminStatCard
              label="نشست‌های فعال و آنلاین"
              value={trafficTelemetry ? trafficTelemetry.onlineUsers : "—"}
              hint={`${products.filter((p) => p.inStock !== false).length} از ${products.length} کالا موجود در کاتالوگ`}
              icon={<Users className="w-4 h-4 text-indigo-500" />}
            />
          </div>

          {/* Quick Jump Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {!isSeoAdminOnly && (
              <button
                type="button"
                onClick={() => {
                  setActiveSection("catalog");
                  setCatalogSubTab("products");
                }}
                className="text-right p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1d29] hover:border-[#E0680E]/50 transition-colors cursor-pointer space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-2">
                    <Package className="w-4 h-4 text-[#E0680E]" />
                    فروشگاه، سفارشات و خدمات
                  </span>
                  <StatusBadge tone="neutral">{products.length} کالا</StatusBadge>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  مدیریت مستقیم کالاها، پیش‌فاکتورها، اعزام تکنسین و کدهای تخفیف
                </p>
              </button>
            )}

            <button
              type="button"
              onClick={() => setActiveSection("seo_settings")}
              className="text-right p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1d29] hover:border-indigo-500/50 transition-colors cursor-pointer space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Globe className="w-4 h-4 text-indigo-500" />
                  مرکز کنترل سئو (SEO Center)
                </span>
                <StatusBadge tone="info">فعال</StatusBadge>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                ویرایش Meta/OG، ریدایرکت ۳۰۱/۳۰۲، اسکن صفحات، Robots، Sitemap و Schema
              </p>
            </button>

            {!isSeoAdminOnly && (
              <button
                type="button"
                onClick={() => setActiveSection("int_services")}
                className="text-right p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1d29] hover:border-sky-500/50 transition-colors cursor-pointer space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-2">
                    <PlugZap className="w-4 h-4 text-sky-500" />
                    مرکز اتصالات و سرویس‌ها
                  </span>
                  <StatusBadge tone="success">پایش زنده</StatusBadge>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  مدیریت درگاه پرداخت، پیامک، ایمیل، دیتابیس، Webhooks و APIهای خارجی
                </p>
              </button>
            )}
          </div>

          {!isSeoAdminOnly && (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <AdminMonthlySalesChart orders={orders} products={products} />
                <AdminDemandForecastingWidget
                  orders={orders}
                  products={products}
                  onNavigateToProducts={() => {
                    setActiveSection("catalog");
                    setCatalogSubTab("products");
                  }}
                />
              </div>

              {/* Recent Orders Compact Table */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1d29] p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black">آخرین سفارشات ثبت‌شده</h3>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveSection("catalog");
                      setCatalogSubTab("orders");
                    }}
                    className="text-xs font-bold text-[#E0680E] hover:underline cursor-pointer"
                  >
                    مشاهده همه سفارشات
                  </button>
                </div>
                <DataTable<Order>
                  rows={orders.slice(0, 5)}
                  rowKey={(o) => o.id}
                  emptyMessage="سفارشی ثبت نشده است"
                  columns={[
                    { key: "id", header: "کد فاکتور", render: (o) => <span className="font-mono font-bold text-[#E0680E]">{o.id}</span> },
                    { key: "buyer", header: "خریدار", render: (o) => <span className="font-bold">{o.buyerName}</span> },
                    { key: "phone", header: "تلفن", render: (o) => <span className="font-mono">{o.phone}</span> },
                    { key: "amount", header: "مبلغ", render: (o) => <span className="font-mono font-bold tabular-nums">{Number(o.totalAmount).toLocaleString("fa-IR-u-nu-latn")} ت</span> },
                    { key: "status", header: "وضعیت", render: (o) => orderStatusBadge(o.status) },
                  ]}
                />
              </div>
            </>
          )}
        </div>
      )}

      {/* ==================== 2. PAGES & CONTENT ==================== */}
      {activeSection === "pages" && !isSeoAdminOnly && <PagesManagementSection />}

      {/* ==================== 3. CATALOG, ORDERS, SERVICES, REPORTS, DISCOUNTS ==================== */}
      {activeSection === "catalog" && !isSeoAdminOnly && (
        <div className="space-y-6">
          <SectionHeader
            title="مدیریت فروشگاه، سفارشات، خدمات و تخفیف‌ها"
            subtitle="کنترل یکپارچه کاتالوگ محصولات، پرونده‌های پیش‌فاکتور، اعزام تکنسین و کمپین‌های فروش"
            actions={
              <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1d29] p-1">
                {(
                  [
                    { id: "products", label: `محصولات (${products.length})`, icon: <Package className="w-3.5 h-3.5" /> },
                    { id: "orders", label: `سفارشات (${orders.length})`, icon: <ShoppingBag className="w-3.5 h-3.5" /> },
                    { id: "services", label: `خدمات PM (${services.length})`, icon: <Wrench className="w-3.5 h-3.5" /> },
                    { id: "reports", label: "گزارش فروش", icon: <BarChart3 className="w-3.5 h-3.5" /> },
                    { id: "discounts", label: "کدهای تخفیف", icon: <Tag className="w-3.5 h-3.5" /> },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setCatalogSubTab(t.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                      catalogSubTab === t.id
                        ? "bg-[#E0680E] text-white"
                        : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5"
                    }`}
                  >
                    {t.icon}
                    <span>{t.label}</span>
                  </button>
                ))}
              </div>
            }
          />

          {/* SUB-TAB A: PRODUCTS */}
          {catalogSubTab === "products" && (
            <div className="space-y-6">
              <AdminInventoryCards
                products={products}
                onNavigateToProducts={() => setCatalogSubTab("products")}
              />

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1d29] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="relative flex-1 min-w-[220px]">
                    <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      placeholder="جستجو بر اساس نام دستگاه، کد کالا، برند یا ظرفیت..."
                      className="w-full pr-9 pl-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-xs focus:outline-none focus:border-[#E0680E]"
                    />
                  </div>
                  <select
                    value={productCategoryFilter}
                    onChange={(e) => setProductCategoryFilter(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-xs font-bold"
                  >
                    <option value="all">همه دسته‌ها</option>
                    <option value="zent">زنت و هوارسان</option>
                    <option value="cooling">سرمایش</option>
                    <option value="heating">گرمایش</option>
                    <option value="ventilation">تهویه</option>
                    <option value="water">تصفیه آب</option>
                    <option value="automation">هوشمندسازی</option>
                  </select>
                  <button
                    type="button"
                    onClick={openAddProductModal}
                    className="px-4 py-2 rounded-lg bg-[#E0680E] hover:bg-[#c85a0b] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    افزودن محصول جدید
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {filteredProducts.map((p) => (
                    <div
                      key={p.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#09151d]/60 p-4 flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-2.5">
                        <div className="relative h-32 w-full rounded-lg bg-white dark:bg-[#0b1923] border border-slate-200 dark:border-slate-800 flex items-center justify-center overflow-hidden">
                          {isRenderableProductImage(p.image) ? (
                            <img src={p.image} alt={p.persianName} className="max-h-28 max-w-full object-contain p-1.5" />
                          ) : (
                            <ImageIcon className="w-7 h-7 text-slate-400" />
                          )}
                          <label className="absolute bottom-2 left-2 px-2 py-1 rounded bg-[#112532]/90 hover:bg-[#E0680E] text-white text-[10px] font-bold flex items-center gap-1 cursor-pointer">
                            <Upload className="w-3 h-3" />
                            <span>تغییر تصویر</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => handleDirectCardImageUpload(p.id, e)}
                              className="hidden"
                            />
                          </label>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <StatusBadge tone={p.inStock !== false ? "success" : "error"}>
                            {p.inStock !== false ? "موجود" : "ناموجود"}
                          </StatusBadge>
                          <span className="text-[10px] font-mono text-slate-400">{p.id}</span>
                        </div>

                        <h4 className="text-xs font-black text-slate-900 dark:text-white leading-snug">
                          {p.persianName}
                        </h4>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {p.brand} {p.capacity ? `• ${p.capacity}` : ""}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                          {p.priceFormatted || `${Number(p.price).toLocaleString("fa-IR-u-nu-latn")} تومان`}
                        </span>

                        {deletingProductId === p.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(p.id)}
                              className="px-2 py-1 rounded bg-rose-600 text-white text-[10px] font-bold cursor-pointer"
                            >
                              تایید حذف
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingProductId(null)}
                              className="px-2 py-1 rounded bg-slate-200 dark:bg-slate-800 text-[10px] font-bold cursor-pointer"
                            >
                              لغو
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleToggleProductStock(p.id)}
                              className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 text-[10px] font-bold hover:border-amber-500 cursor-pointer"
                            >
                              {p.inStock !== false ? "ناموجود" : "موجود"}
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditProductModal(p)}
                              className="p-1.5 rounded border border-slate-200 dark:border-slate-700 hover:border-[#E0680E] cursor-pointer"
                              title="ویرایش"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingProductId(p.id)}
                              className="p-1.5 rounded border border-rose-500/30 text-rose-500 hover:bg-rose-500 hover:text-white cursor-pointer"
                              title="حذف"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SUB-TAB B: ORDERS */}
          {catalogSubTab === "orders" && (
            <DataTable<Order>
              rows={orderStatusFilter === "all" ? orders : orders.filter((o) => o.status === orderStatusFilter)}
              rowKey={(o) => o.id}
              searchPlaceholder="جستجو بر اساس کد فاکتور، نام خریدار یا موبایل..."
              searchableText={(o) => `${o.id} ${o.buyerName} ${o.phone}`}
              filterOptions={[
                { label: "همه وضعیت‌ها", value: "all" },
                { label: "در انتظار بررسی", value: "pending_review" },
                { label: "در خط تولید", value: "in_production" },
                { label: "ارسال‌شده", value: "shipped" },
                { label: "تحویل‌شده", value: "delivered" },
              ]}
              filterValue={orderStatusFilter}
              onFilterChange={setOrderStatusFilter}
              emptyMessage="سفارشی یافت نشد"
              columns={[
                { key: "id", header: "کد فاکتور", render: (o) => <span className="font-mono font-bold text-[#E0680E]">{o.id}</span> },
                { key: "buyer", header: "خریدار", render: (o) => <span className="font-bold">{o.buyerName}</span> },
                { key: "phone", header: "تلفن", render: (o) => <span className="font-mono">{o.phone}</span> },
                { key: "total", header: "مبلغ کل", render: (o) => <span className="font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">{Number(o.totalAmount).toLocaleString("fa-IR-u-nu-latn")} ت</span> },
                {
                  key: "status",
                  header: "تغییر وضعیت",
                  render: (o) => (
                    <select
                      value={o.status}
                      onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value as any)}
                      className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-[11px] font-bold"
                    >
                      <option value="pending_review">در انتظار بررسی</option>
                      <option value="in_production">در خط تولید</option>
                      <option value="shipped">ارسال‌شده به پروژه</option>
                      <option value="delivered">تحویل‌شده</option>
                    </select>
                  ),
                },
                {
                  key: "actions",
                  header: "عملیات",
                  render: (o) => (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(o)}
                        className="px-2.5 py-1 rounded bg-[#E0680E] text-white text-[10px] font-bold cursor-pointer"
                      >
                        پیش‌فاکتور
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteOrder(o.id)}
                        className="p-1 rounded border border-rose-500/30 text-rose-500 hover:bg-rose-500 hover:text-white cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ),
                },
              ]}
            />
          )}

          {/* SUB-TAB C: SERVICES & PM */}
          {catalogSubTab === "services" && (
            <div className="space-y-6">
              <DataTable<ServiceRequest>
                rows={serviceStatusFilter === "all" ? services : services.filter((s) => s.status === serviceStatusFilter)}
                rowKey={(s) => s.id}
                searchPlaceholder="جستجو کد رهگیری، متقاضی یا شهر..."
                searchableText={(s) => `${s.trackingCode} ${s.fullName} ${s.city} ${s.phoneNumber}`}
                filterOptions={[
                  { label: "همه نوبت‌ها", value: "all" },
                  { label: "در انتظار", value: "pending" },
                  { label: "برنامه‌ریزی‌شده", value: "scheduled" },
                  { label: "تکمیل‌شده", value: "completed" },
                ]}
                filterValue={serviceStatusFilter}
                onFilterChange={setServiceStatusFilter}
                emptyMessage="درخواست سرویسی ثبت نشده است"
                columns={[
                  { key: "code", header: "کد رهگیری", render: (s) => <span className="font-mono font-bold text-[#E0680E]">{s.trackingCode}</span> },
                  { key: "name", header: "متقاضی", render: (s) => <span className="font-bold">{s.fullName}</span> },
                  { key: "city", header: "تلفن / شهر", render: (s) => <span className="font-mono text-[11px]">{s.phoneNumber} ({s.city})</span> },
                  { key: "type", header: "نوع سرویس", render: (s) => s.serviceTypeLabel },
                  { key: "tech", header: "تکنسین", render: (s) => <span className="font-bold text-indigo-500">{s.assignedTechnician || "تعیین‌نشده"}</span> },
                  {
                    key: "status",
                    header: "وضعیت",
                    render: (s) => (
                      <div className="flex items-center gap-2">
                        {serviceStatusBadge(s.status)}
                        <select
                          value={s.status}
                          onChange={(e) => handleUpdateService(s.id, { status: e.target.value })}
                          className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-[11px] font-bold"
                        >
                          <option value="pending">در انتظار</option>
                          <option value="scheduled">برنامه‌ریزی‌شده</option>
                          <option value="completed">تکمیل‌شده</option>
                        </select>
                      </div>
                    ),
                  },
                  {
                    key: "actions",
                    header: "عملیات",
                    render: (s) => (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedService(s)}
                          className="px-2.5 py-1 rounded bg-indigo-600 text-white text-[10px] font-bold cursor-pointer"
                        >
                          اعزام تکنسین
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteService(s.id)}
                          className="p-1 rounded border border-rose-500/30 text-rose-500 hover:bg-rose-500 hover:text-white cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ),
                  },
                ]}
              />

              <AdminMaintenanceAnalytics
                onNavigateTab={onNavigateSiteTab}
                onOpenBookingModal={() => {}}
              />
            </div>
          )}

          {/* SUB-TAB D: SALES REPORTS */}
          {catalogSubTab === "reports" && (
            <div className="space-y-6">
              <AdminAdvancedSalesReports orders={orders} products={products} />
              <AdminMonthlySalesChart orders={orders} products={products} />
            </div>
          )}

          {/* SUB-TAB E: DISCOUNTS */}
          {catalogSubTab === "discounts" && <AdminDiscountsManager products={products} />}
        </div>
      )}

      {/* ==================== 4. USERS & RBAC ==================== */}
      {activeSection === "users" && !isSeoAdminOnly && (
        <div className="space-y-6">
          <SectionHeader
            title="مدیریت کاربران، پرسنل و سطوح دسترسی (RBAC)"
            subtitle="تخصیص نقش‌های مدیریتی، کارشناس سئو، ناظر فنی و مشتریان"
            actions={
              <button
                type="button"
                onClick={() => setIsUserModalOpen(true)}
                className="px-3.5 py-2 rounded-lg bg-[#E0680E] hover:bg-[#c85a0b] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                تعریف کاربر جدید
              </button>
            }
          />

          <DataTable<User>
            rows={userRoleFilter === "all" ? usersList : usersList.filter((u) => u.role === userRoleFilter)}
            rowKey={(u) => u.uid}
            searchPlaceholder="جستجو نام، ایمیل یا شماره تماس..."
            searchableText={(u) => `${u.displayName} ${u.email} ${u.phoneNumber || ""}`}
            filterOptions={[
              { label: "همه نقش‌ها", value: "all" },
              { label: "مدیر کل (admin)", value: "admin" },
              { label: "مدیر سئو (seo_admin)", value: "seo_admin" },
              { label: "ناظر فنی (supervisor)", value: "supervisor" },
              { label: "تکنسین (engineer)", value: "engineer" },
              { label: "مشتری (client)", value: "client" },
            ]}
            filterValue={userRoleFilter}
            onFilterChange={setUserRoleFilter}
            emptyMessage="کاربری یافت نشد"
            columns={[
              { key: "uid", header: "شناسه", render: (u) => <span className="font-mono text-slate-400">{u.uid}</span> },
              { key: "name", header: "نام کامل", render: (u) => <span className="font-bold">{u.displayName}</span> },
              { key: "email", header: "ایمیل", render: (u) => <span className="font-mono text-[11px]">{u.email}</span> },
              { key: "phone", header: "موبایل", render: (u) => <span className="font-mono">{u.phoneNumber || "—"}</span> },
              {
                key: "role",
                header: "تخصیص نقش (RBAC)",
                render: (u) => (
                  <select
                    value={u.role}
                    onChange={(e) => handleUpdateUserRole(u.uid, e.target.value)}
                    className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-[11px] font-bold"
                  >
                    <option value="admin">مدیر ارشد (admin)</option>
                    <option value="seo_admin">مدیر سئو (seo_admin)</option>
                    <option value="supervisor">ناظر فنی (supervisor)</option>
                    <option value="engineer">تکنسین اعزامی (engineer)</option>
                    <option value="client">مشتری (client)</option>
                  </select>
                ),
              },
              {
                key: "actions",
                header: "حذف",
                render: (u) => (
                  <button
                    type="button"
                    onClick={() => handleDeleteUser(u.uid)}
                    className="p-1.5 rounded border border-rose-500/30 text-rose-500 hover:bg-rose-500 hover:text-white cursor-pointer"
                    title="حذف حساب"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                ),
              },
            ]}
          />
        </div>
      )}

      {/* ==================== 5. MEDIA LIBRARY ==================== */}
      {activeSection === "media" && !isSeoAdminOnly && <MediaLibrarySection />}

      {/* ==================== 6. SUPPORT & KNOWLEDGE BASE ==================== */}
      {activeSection === "support" && !isSeoAdminOnly && (
        <div className="space-y-6">
          <SectionHeader
            title="پشتیبانی مشتریان، تیکتینگ و پایگاه دانش فنی"
            subtitle="پاسخگویی زنده به گفتگوهای مشتریان، پیگیری تیکت‌ها و مدیریت اسناد مهندسی RAG"
            actions={
              <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1d29] p-1">
                {(
                  [
                    { id: "chat", label: "چت زنده مشتریان", icon: <Headphones className="w-3.5 h-3.5" /> },
                    { id: "tickets", label: `تیکت‌ها (${tickets.length})`, icon: <FileEdit className="w-3.5 h-3.5" /> },
                    { id: "rag", label: `پایگاه دانش (${ragDocs.length})`, icon: <Database className="w-3.5 h-3.5" /> },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSupportSubTab(t.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                      supportSubTab === t.id
                        ? "bg-[#E0680E] text-white"
                        : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5"
                    }`}
                  >
                    {t.icon}
                    <span>{t.label}</span>
                  </button>
                ))}
              </div>
            }
          />

          {supportSubTab === "chat" && <CustomerSupportCenter adminDisplayName={user.displayName} />}

          {supportSubTab === "tickets" && (
            <DataTable<SupportTicketItem>
              rows={ticketStatusFilter === "all" ? tickets : tickets.filter((t) => t.status === ticketStatusFilter)}
              rowKey={(t) => t.id}
              searchPlaceholder="جستجو کد تیکت، مشتری یا موضوع..."
              searchableText={(t) => `${t.ticketCode} ${t.customerName} ${t.subject}`}
              filterOptions={[
                { label: "همه وضعیت‌ها", value: "all" },
                { label: "باز", value: "open" },
                { label: "در حال پیگیری", value: "in_progress" },
                { label: "بسته / حل‌شده", value: "resolved" },
              ]}
              filterValue={ticketStatusFilter}
              onFilterChange={setTicketStatusFilter}
              emptyMessage="تیکتی ثبت نشده است"
              columns={[
                { key: "code", header: "کد تیکت", render: (t) => <span className="font-mono font-bold text-[#E0680E]">{t.ticketCode}</span> },
                { key: "name", header: "مشتری", render: (t) => <span className="font-bold">{t.customerName}</span> },
                { key: "phone", header: "تلفن", render: (t) => <span className="font-mono">{t.phoneNumber}</span> },
                { key: "subject", header: "موضوع", render: (t) => t.subject },
                {
                  key: "priority",
                  header: "اولویت",
                  render: (t) => (
                    <StatusBadge tone={t.priority === "urgent" ? "error" : "warning"}>
                      {t.priority}
                    </StatusBadge>
                  ),
                },
                {
                  key: "status",
                  header: "وضعیت تیکت",
                  render: (t) => (
                    <select
                      value={t.status}
                      onChange={(e) => handleUpdateTicketStatus(t.id, e.target.value)}
                      className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-[11px] font-bold"
                    >
                      <option value="open">باز</option>
                      <option value="in_progress">در حال بررسی</option>
                      <option value="resolved">حل‌شده</option>
                    </select>
                  ),
                },
              ]}
            />
          )}

          {supportSubTab === "rag" && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setIsRagModalOpen(true)}
                  className="px-4 py-2 rounded-lg bg-[#E0680E] hover:bg-[#c85a0b] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  افزودن سند دانش فنی
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {ragDocs.map((doc) => (
                  <div
                    key={doc.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1d29] p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-xs font-black flex items-center gap-2">
                        <Database className="w-4 h-4 text-indigo-500" />
                        <span>{doc.title}</span>
                      </h4>
                      <button
                        type="button"
                        onClick={() => handleDeleteRagDoc(doc.id)}
                        className="p-1 text-rose-500 hover:bg-rose-500/10 rounded cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{doc.content}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== 7. SERVER LIVE NOTIFICATIONS ==================== */}
      {activeSection === "notifications" && !isSeoAdminOnly && (
        <div className="space-y-6">
          <SectionHeader
            title="اعلان‌ها و رویدادهای زنده سامانه"
            subtitle="تولید‌شده از وضعیت واقعی سفارشات در انتظار، سرویس‌های جدید، اتمام موجودی و تیکت‌های باز"
            actions={
              <button
                type="button"
                onClick={handleMarkAllNotifsRead}
                className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold flex items-center gap-1.5 hover:border-emerald-500 cursor-pointer"
              >
                <CheckCheck className="w-4 h-4 text-emerald-500" />
                علامت‌گذاری همه به‌عنوان خوانده‌شده
              </button>
            }
          />

          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: "all", label: `همه (${notifications.length})` },
              { id: "unread", label: `خوانده‌نشده (${unreadNotifications})` },
              { id: "order", label: "سفارشات" },
              { id: "service", label: "سرویس فنی" },
              { id: "stock", label: "موجودی انبار" },
              { id: "support", label: "پشتیبانی و تیکت" },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setNotifCategoryFilter(f.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer border ${
                  notifCategoryFilter === f.id
                    ? "bg-[#E0680E] text-white border-[#E0680E]"
                    : "bg-white dark:bg-[#0d1d29] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {filteredNotifications.length === 0 ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1d29] p-10 text-center space-y-2">
              <Bell className="w-7 h-7 mx-auto text-slate-400" />
              <div className="text-sm font-black">اعلان فعالی در این دسته وجود ندارد</div>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredNotifications.map((n) => (
                <div
                  key={n.id}
                  className={`rounded-xl border p-4 flex flex-wrap items-center justify-between gap-4 ${
                    n.read
                      ? "border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-[#0d1d29]/60 opacity-75"
                      : "border-[#E0680E]/35 bg-white dark:bg-[#0d1d29]"
                  }`}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge
                        tone={
                          n.priority === "urgent"
                            ? "error"
                            : n.priority === "high"
                            ? "warning"
                            : "info"
                        }
                      >
                        {n.category}
                      </StatusBadge>
                      <span className="text-[11px] font-mono text-slate-400">{n.timestamp}</span>
                    </div>
                    <h4 className="text-xs font-black text-slate-900 dark:text-white">{n.title}</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{n.message}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {!n.read && (
                      <button
                        type="button"
                        onClick={() => handleMarkNotifRead(n.id)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                        خوانده شد
                      </button>
                    )}
                    {n.targetSection && (
                      <button
                        type="button"
                        onClick={() => {
                          if (!n.read) handleMarkNotifRead(n.id);
                          setActiveSection(n.targetSection!);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#E0680E] text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <span>مشاهده بخش</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ==================== 8. SEO CENTER ==================== */}
      {(activeSection === "seo_settings" ||
        activeSection === "seo_analyzer" ||
        activeSection === "seo_technical" ||
        activeSection === "seo_redirects" ||
        activeSection === "seo_ai_content") && (
        <SeoManagementCenter section={activeSection} products={products} />
      )}

      {/* ==================== 9. INTEGRATIONS & GITHUB CI/CD ==================== */}
      {activeSection === "github_cicd" && !isSeoAdminOnly && <GitHubIntegrationPanel />}

      {(activeSection === "int_services" ||
        activeSection === "int_apis" ||
        activeSection === "int_webhooks" ||
        activeSection === "int_infra") && !isSeoAdminOnly && (
        <IntegrationsCenter section={activeSection} adminTheme={adminTheme} />
      )}

      {/* ==================== 10. SYSTEM & SETTINGS ==================== */}
      {(activeSection === "sys_logs" ||
        activeSection === "sys_security" ||
        activeSection === "sys_backups" ||
        activeSection === "sys_health" ||
        activeSection === "settings") && !isSeoAdminOnly && (
        <SystemAndSettingsSection
          section={activeSection}
          orders={orders}
          products={products}
          adminTheme={adminTheme}
          onChangeTheme={setAdminTheme}
        />
      )}

      {/* ==================== MODALS ==================== */}
      {/* Order Pre-invoice Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0d1d29] border border-slate-200 dark:border-slate-700 rounded-2xl p-6 w-full max-w-2xl max-h-[90dvh] overflow-y-auto space-y-5 text-right dir-rtl shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="text-base font-black">پیش‌فاکتور سفارش ({selectedOrder.id})</h3>
              <button type="button" onClick={() => setSelectedOrder(null)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#09151d]">
                <span className="text-[11px] text-slate-400 block">خریدار:</span>
                <span className="font-bold">{selectedOrder.buyerName}</span>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#09151d]">
                <span className="text-[11px] text-slate-400 block">تلفن تماس:</span>
                <span className="font-mono font-bold">{selectedOrder.phone}</span>
              </div>
            </div>
            <div className="space-y-2">
              {selectedOrder.items.map((it, idx) => (
                <div key={idx} className="p-3 rounded-lg bg-slate-50 dark:bg-[#09151d] flex items-center justify-between text-xs">
                  <div>
                    <div className="font-bold">{it.persianName}</div>
                    <div className="text-[11px] text-slate-400 font-mono">ظرفیت: {it.capacity} • تعداد: {it.quantity}</div>
                  </div>
                  <span className="font-mono font-bold text-emerald-500">
                    {Number(it.price).toLocaleString("fa-IR-u-nu-latn")} تومان
                  </span>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-slate-800">
              <span className="text-xs font-bold">مبلغ کل:</span>
              <span className="text-base font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
                {Number(selectedOrder.totalAmount).toLocaleString("fa-IR-u-nu-latn")} تومان
              </span>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 rounded-lg bg-[#E0680E] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                چاپ فاکتور
              </button>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold cursor-pointer"
              >
                بستن
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Assign Technician Modal */}
      {selectedService && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0d1d29] border border-slate-200 dark:border-slate-700 rounded-2xl p-6 w-full max-w-md space-y-4 text-right dir-rtl shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="text-sm font-black">تخصیص تکنسین ({selectedService.trackingCode})</h3>
              <button type="button" onClick={() => setSelectedService(null)} className="text-slate-400 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">نام تکنسین یا تیم اعزامی:</label>
              <input
                type="text"
                value={selectedService.assignedTechnician || "تکنسین کاظمی (گروه ۱)"}
                onChange={(e) => setSelectedService({ ...selectedService, assignedTechnician: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-xs"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                handleUpdateService(selectedService.id, {
                  assignedTechnician: selectedService.assignedTechnician || "تکنسین کاظمی",
                  status: "scheduled",
                });
                setSelectedService(null);
              }}
              className="w-full py-2.5 rounded-lg bg-[#E0680E] text-white text-xs font-bold cursor-pointer"
            >
              ثبت و اعزام تکنسین
            </button>
          </div>
        </div>
      )}

      {/* Add/Edit Product Modal */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveProduct}
            className="bg-white dark:bg-[#0d1d29] border border-slate-200 dark:border-slate-700 rounded-2xl p-6 w-full max-w-lg max-h-[90dvh] overflow-y-auto space-y-4 text-right dir-rtl shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="text-sm font-black">
                {editingProduct ? `ویرایش محصول (${editingProduct.id})` : "افزودن محصول جدید"}
              </h3>
              <button type="button" onClick={() => setIsProductModalOpen(false)} className="text-slate-400 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <label className="block text-[11px] font-bold mb-1">نام فارسی دستگاه</label>
              <input
                type="text"
                required
                value={productForm.persianName}
                onChange={(e) => setProductForm({ ...productForm, persianName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-xs"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold mb-1">دسته‌بندی</label>
                <select
                  value={productForm.category}
                  onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-xs"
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
                <label className="block text-[11px] font-bold mb-1">قیمت (تومان)</label>
                <input
                  type="number"
                  required
                  value={productForm.price}
                  onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-xs font-mono"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold mb-1">برند</label>
                <input
                  type="text"
                  value={productForm.brand}
                  onChange={(e) => setProductForm({ ...productForm, brand: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold mb-1">ظرفیت</label>
                <input
                  type="text"
                  value={productForm.capacity}
                  onChange={(e) => setProductForm({ ...productForm, capacity: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-xs"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-bold mb-1">توضیحات فنی</label>
              <textarea
                rows={3}
                value={productForm.description}
                onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-xs"
              />
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#09151d] border border-slate-200 dark:border-slate-800 space-y-2.5">
              <label className="text-[11px] font-bold block">تصویر محصول</label>
              <div className="flex items-center gap-2">
                <label className="px-3 py-1.5 rounded-lg bg-[#E0680E]/15 text-[#E0680E] text-xs font-bold cursor-pointer flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5" />
                  <span>آپلود تصویر</span>
                  <input type="file" accept="image/*" onChange={handleProductModalImageFileChange} className="hidden" />
                </label>
                <input
                  type="text"
                  value={productForm.imageUrl}
                  onChange={(e) => setProductForm({ ...productForm, imageUrl: e.target.value })}
                  placeholder="آدرس URL یا مسیر تصویر"
                  className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0d1d29] text-xs font-mono dir-ltr text-left"
                />
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {PRESET_PRODUCT_IMAGES.map((preset) => (
                  <button
                    key={preset.url}
                    type="button"
                    onClick={() => setProductForm({ ...productForm, imageUrl: preset.url })}
                    className={`p-1 rounded border text-center cursor-pointer ${
                      productForm.imageUrl === preset.url
                        ? "border-[#E0680E] bg-[#E0680E]/10"
                        : "border-slate-200 dark:border-slate-800"
                    }`}
                  >
                    <img src={preset.url} alt={preset.label} className="h-8 mx-auto object-contain" />
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#09151d]">
              <span className="text-xs font-bold">موجودی انبار:</span>
              <button
                type="button"
                onClick={() => setProductForm({ ...productForm, inStock: !productForm.inStock })}
                className={`px-3 py-1 rounded text-xs font-bold cursor-pointer ${
                  productForm.inStock ? "bg-emerald-600 text-white" : "bg-rose-500/20 text-rose-500"
                }`}
              >
                {productForm.inStock ? "موجود" : "ناموجود"}
              </button>
            </div>

            <div className="flex gap-2">
              <button type="submit" className="flex-1 py-2.5 rounded-lg bg-[#E0680E] text-white text-xs font-bold cursor-pointer">
                {editingProduct ? "ذخیره تغییرات" : "افزودن محصول"}
              </button>
              <button
                type="button"
                onClick={() => setIsProductModalOpen(false)}
                className="px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold cursor-pointer"
              >
                انصراف
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add RAG Doc Modal */}
      {isRagModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleAddRagDoc}
            className="bg-white dark:bg-[#0d1d29] border border-slate-200 dark:border-slate-700 rounded-2xl p-6 w-full max-w-lg space-y-4 text-right dir-rtl shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="text-sm font-black">افزودن سند به پایگاه دانش فنی</h3>
              <button type="button" onClick={() => setIsRagModalOpen(false)} className="text-slate-400 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <label className="block text-[11px] font-bold mb-1">عنوان سند</label>
              <input
                type="text"
                required
                value={ragForm.title}
                onChange={(e) => setRagForm({ ...ragForm, title: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold mb-1">محتوای فنی</label>
              <textarea
                required
                rows={4}
                value={ragForm.content}
                onChange={(e) => setRagForm({ ...ragForm, content: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-xs"
              />
            </div>
            <button type="submit" className="w-full py-2.5 rounded-lg bg-[#E0680E] text-white text-xs font-bold cursor-pointer">
              ذخیره و ایندکس سند
            </button>
          </form>
        </div>
      )}

      {/* Add User Modal */}
      {isUserModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleAddUser}
            className="bg-white dark:bg-[#0d1d29] border border-slate-200 dark:border-slate-700 rounded-2xl p-6 w-full max-w-md space-y-4 text-right dir-rtl shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="text-sm font-black">تعریف کاربر یا پرسنل جدید</h3>
              <button type="button" onClick={() => setIsUserModalOpen(false)} className="text-slate-400 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <label className="block text-[11px] font-bold mb-1">نام و نام خانوادگی</label>
              <input
                type="text"
                required
                value={userForm.displayName}
                onChange={(e) => setUserForm({ ...userForm, displayName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold mb-1">پست الکترونیک</label>
              <input
                type="email"
                required
                value={userForm.email}
                onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold mb-1">نقش دسترسی</label>
              <select
                value={userForm.role}
                onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-xs"
              >
                <option value="engineer">تکنسین اعزامی (engineer)</option>
                <option value="supervisor">ناظر فنی (supervisor)</option>
                <option value="seo_admin">مدیر سئو (seo_admin)</option>
                <option value="admin">مدیر ارشد (admin)</option>
              </select>
            </div>
            <button type="submit" className="w-full py-2.5 rounded-lg bg-[#E0680E] text-white text-xs font-bold cursor-pointer">
              ثبت کاربر
            </button>
          </form>
        </div>
      )}
    </AdminSidebarLayout>
  );
}
