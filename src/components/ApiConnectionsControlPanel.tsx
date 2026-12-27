import React, { useState, useEffect, useCallback } from "react";
import {
  PlugZap,
  ShieldAlert,
  RefreshCw,
  KeyRound,
  Webhook,
  Activity,
  Trash2,
  Plus,
  Send,
  Copy,
  Check,
  Power,
  Lock,
  Gauge,
  DatabaseZap,
  Terminal,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Database,
  ShieldCheck,
  Server,
  Save,
  Edit3,
  Eye,
  EyeOff,
} from "lucide-react";
import { authFetch } from "../utils/authClient";

interface ApiPolicy {
  globalReadOnlyMode: boolean;
  microCacheEnabled: boolean;
  rateLimitingEnabled: boolean;
  globalLimitPerMin: number;
  aiLimitPerMin: number;
  apiRequestLogging: boolean;
}

interface ApiGroupControl {
  id: string;
  title: string;
  prefix: string;
  methodSummary: string;
  authLevel: string;
  enabled: boolean;
  hitCount: number;
  lastHitAt: string | null;
}

interface ApiConnector {
  id: string;
  name: string;
  endpoint: string;
  authMode: string;
  configured: boolean;
  tokenPreview?: string;
  enabled: boolean;
  status: string;
  canToggle?: boolean;
  canResetBreaker?: boolean;
  canRotateToken?: boolean;
}

interface WebhookTarget {
  id: string;
  name: string;
  url: string;
  events: string[];
  enabled: boolean;
  lastStatus: number | null;
  lastDeliveryAt: string | null;
  createdAt: string;
}

interface ApiTrafficLog {
  id: string;
  timestamp: string;
  method: string;
  path: string;
  groupId: string;
  statusCode: number;
  durationMs: number;
}

interface ProbeResult {
  name: string;
  path: string;
  status: number;
  ok: boolean;
  latencyMs: number;
}

interface EnvBindingItem {
  envKey: string;
  category: string;
  label: string;
  description: string;
  isSecret: boolean;
  source: "env" | "runtime" | "ephemeral" | "default" | "unset";
  connected: boolean;
  value?: string;
  maskedPreview?: string;
  canRotate?: boolean;
  rotateTarget?: "mcp_server" | "seo_agent_api" | "django_secret_key";
}

interface EnvBindingsConfig {
  adminUsername: string;
  seoAdminUsername: string;
  djangoDebug: boolean;
  djangoAllowedHosts: string;
  corsAllowedOrigins: string;
  allowedOrigins: string;
  djangoSuperuserUsername: string;
  djangoSuperuserEmail: string;
  djangoUpstreamUrl: string;
  fastapiUrl: string;
  postgresHost: string;
  postgresPort: number;
  postgresDb: string;
  postgresUser: string;
  adminPasswordLockedInEnv: boolean;
  seoAdminPasswordLockedInEnv: boolean;
  postgresPasswordConfigured: boolean;
}

interface BindingTestResult {
  id: string;
  title: string;
  ok: boolean;
  statusText: string;
  detail: string;
  latencyMs: number;
}

type CustomApiCategory = "payment" | "sms" | "crm" | "marketplace" | "analytics" | "microservice" | "custom";
type CustomApiAuthType = "none" | "bearer" | "api_key_header" | "basic";

interface CustomApiConnection {
  id: string;
  name: string;
  category: CustomApiCategory;
  baseUrl: string;
  healthPath: string;
  method: "GET" | "POST" | "HEAD";
  authType: CustomApiAuthType;
  authHeaderName: string;
  hasSecret: boolean;
  secretPreview: string;
  description: string;
  enabled: boolean;
  lastTestStatus: number | null;
  lastTestOk: boolean | null;
  lastLatencyMs: number | null;
  lastTestedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

const CUSTOM_API_CATEGORY_LABELS: Record<CustomApiCategory, string> = {
  payment: "درگاه پرداخت آنلاین",
  sms: "وب‌سرویس پیامک (SMS)",
  crm: "سیستم CRM / ERP حسابداری",
  marketplace: "فروشگاه / ترب / ایمالز",
  analytics: "تحلیل و مانیتورینگ / سئو",
  microservice: "میکروسرویس / سرور همکار",
  custom: "سرویس اختصاصی REST",
};

const CUSTOM_API_PRESETS: {
  label: string;
  name: string;
  category: CustomApiCategory;
  baseUrl: string;
  healthPath: string;
  method: "GET" | "POST" | "HEAD";
  authType: CustomApiAuthType;
  authHeaderName: string;
  description: string;
}[] = [
  {
    label: "درگاه پرداخت (ZarinPal)",
    name: "درگاه پرداخت زرین‌پال",
    category: "payment",
    baseUrl: "https://api.zarinpal.com",
    healthPath: "/pg/v4/payment/verify.json",
    method: "POST",
    authType: "api_key_header",
    authHeaderName: "X-Merchant-Id",
    description: "اتصال درگاه پرداخت آنلاین سفارش‌های فروشگاه",
  },
  {
    label: "پیامک کاوه‌نگار (SMS)",
    name: "پنل پیامکی کاوه‌نگار",
    category: "sms",
    baseUrl: "https://api.kavenegar.com",
    healthPath: "/v1",
    method: "GET",
    authType: "api_key_header",
    authHeaderName: "X-API-Key",
    description: "ارسال پیامک کد تایید و یادآور سرویس دوره‌ای",
  },
  {
    label: "نرم‌افزار CRM / مالی",
    name: "اتصال CRM / حسابداری ابری",
    category: "crm",
    baseUrl: "https://api.crm.example.com",
    healthPath: "/v1/health",
    method: "GET",
    authType: "bearer",
    authHeaderName: "Authorization",
    description: "همگام‌سازی مشتریان، پیش‌فاکتور و سفارش‌ها",
  },
  {
    label: "میکروسرویس خارجی",
    name: "میکروسرویس محاسباتی / انبار",
    category: "microservice",
    baseUrl: "https://service.shemrontasisat.ir",
    healthPath: "/health",
    method: "GET",
    authType: "bearer",
    authHeaderName: "Authorization",
    description: "سرویس مجزای بک‌اند یا محاسبات مهندسی",
  },
];

const EXPLORER_PRESETS = [
  { label: "لیست محصولات (/api/products)", method: "GET" as const, path: "/api/products", body: "" },
  { label: "تنظیمات عمومی سایت (/api/site-settings)", method: "GET" as const, path: "/api/site-settings", body: "" },
  { label: "وضعیت ممیزی سئو (/api/seo/audit)", method: "GET" as const, path: "/api/seo/audit", body: "" },
  { label: "مانیفست MCP (/api/mcp/manifest)", method: "GET" as const, path: "/api/mcp/manifest", body: "" },
  { label: "سلامت جنگو (/api/django/health)", method: "GET" as const, path: "/api/django/health", body: "" },
  {
    label: "شبیه‌ساز AEO (/api/aeo/simulate-query)",
    method: "POST" as const,
    path: "/api/aeo/simulate-query",
    body: JSON.stringify({ query: "مشخصات زنت کوپل مستقیم شمرون تاسیسات چیست؟" }, null, 2),
  },
];

export default function ApiConnectionsControlPanel() {
  const [activeSection, setActiveSection] = useState<
    "custom_apis" | "gateways" | "connectors" | "bindings" | "explorer"
  >("custom_apis");
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);

  const [baseUrl, setBaseUrl] = useState("");
  const [policy, setPolicy] = useState<ApiPolicy>({
    globalReadOnlyMode: false,
    microCacheEnabled: true,
    rateLimitingEnabled: true,
    globalLimitPerMin: 600,
    aiLimitPerMin: 15,
    apiRequestLogging: true,
  });
  const [totals, setTotals] = useState({
    totalRequests: 0,
    blockedRequests: 0,
    serverErrors: 0,
    cacheSize: 0,
    cacheHits: 0,
    cacheMisses: 0,
    uptimeSeconds: 0,
    circuitBreakerState: "CLOSED",
    circuitBreakerFailures: 0,
  });
  const [groups, setGroups] = useState<ApiGroupControl[]>([]);
  const [connectors, setConnectors] = useState<ApiConnector[]>([]);
  const [webhooks, setWebhooks] = useState<WebhookTarget[]>([]);
  const [customApis, setCustomApis] = useState<CustomApiConnection[]>([]);
  const [recentLogs, setRecentLogs] = useState<ApiTrafficLog[]>([]);

  // Custom API Add / Edit / Remove state
  const [editingCustomApiId, setEditingCustomApiId] = useState<string | null>(null);
  const [customApiName, setCustomApiName] = useState("");
  const [customApiCategory, setCustomApiCategory] = useState<CustomApiCategory>("custom");
  const [customApiUrl, setCustomApiUrl] = useState("");
  const [customApiHealthPath, setCustomApiHealthPath] = useState("");
  const [customApiMethod, setCustomApiMethod] = useState<"GET" | "POST" | "HEAD">("GET");
  const [customApiAuthType, setCustomApiAuthType] = useState<CustomApiAuthType>("bearer");
  const [customApiHeaderName, setCustomApiHeaderName] = useState("X-API-Key");
  const [customApiSecret, setCustomApiSecret] = useState("");
  const [showCustomApiSecret, setShowCustomApiSecret] = useState(false);
  const [customApiDescription, setCustomApiDescription] = useState("");
  const [isSavingCustomApi, setIsSavingCustomApi] = useState(false);
  const [testingCustomApiId, setTestingCustomApiId] = useState<string | null>(null);

  const [isProbing, setIsProbing] = useState(false);
  const [probeResults, setProbeResults] = useState<ProbeResult[] | null>(null);
  const [probedAt, setProbedAt] = useState<string | null>(null);
  const [isSavingPolicy, setIsSavingPolicy] = useState(false);

  const [rotatedTokenBanner, setRotatedTokenBanner] = useState<{
    targetLabel: string;
    token: string;
  } | null>(null);
  const [copiedToken, setCopiedToken] = useState(false);

  const [newWebhookName, setNewWebhookName] = useState("");
  const [newWebhookUrl, setNewWebhookUrl] = useState("");
  const [newWebhookEvent, setNewWebhookEvent] = useState("order.created");
  const [isAddingWebhook, setIsAddingWebhook] = useState(false);
  const [testingWebhookId, setTestingWebhookId] = useState<string | null>(null);

  // Interactive API Explorer state
  const [explorerMethod, setExplorerMethod] = useState<"GET" | "POST" | "PUT">("GET");
  const [explorerPath, setExplorerPath] = useState("/api/products");
  const [explorerBody, setExplorerBody] = useState("");
  const [explorerLoading, setExplorerLoading] = useState(false);
  const [explorerResult, setExplorerResult] = useState<{
    status: number;
    latencyMs: number;
    body: string;
  } | null>(null);

  // 17 Env / Service Bindings state
  const [envItems, setEnvItems] = useState<EnvBindingItem[]>([]);
  const [envConfig, setEnvConfig] = useState<EnvBindingsConfig>({
    adminUsername: "admin",
    seoAdminUsername: "seo_admin",
    djangoDebug: false,
    djangoAllowedHosts: "localhost, 127.0.0.1",
    corsAllowedOrigins: "",
    allowedOrigins: "",
    djangoSuperuserUsername: "admin",
    djangoSuperuserEmail: "admin@shemrontasisat.ir",
    djangoUpstreamUrl: "",
    fastapiUrl: "",
    postgresHost: "db",
    postgresPort: 5432,
    postgresDb: "shemron_hvac",
    postgresUser: "shemron_user",
    adminPasswordLockedInEnv: false,
    seoAdminPasswordLockedInEnv: false,
    postgresPasswordConfigured: false,
  });
  const [adminPasswordInput, setAdminPasswordInput] = useState("");
  const [seoAdminPasswordInput, setSeoAdminPasswordInput] = useState("");
  const [djangoSuperPasswordInput, setDjangoSuperPasswordInput] = useState("");
  const [isSavingBindings, setIsSavingBindings] = useState(false);
  const [isTestingBindings, setIsTestingBindings] = useState(false);
  const [bindingTests, setBindingTests] = useState<BindingTestResult[] | null>(null);
  const [bindingTestedAt, setBindingTestedAt] = useState<string | null>(null);
  const [copiedEnvTemplate, setCopiedEnvTemplate] = useState(false);

  const showNotice = (msg: string) => {
    setNoticeMessage(msg);
    setTimeout(() => setNoticeMessage(null), 4500);
  };

  const fetchOverview = useCallback(async (silent = false) => {
    if (!silent) setIsLoading(true);
    setErrorMessage(null);
    try {
      const res = await authFetch("/api/admin/connections/overview");
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setErrorMessage(data?.error || "دریافت وضعیت درگاه‌های API ناموفق بود. لطفاً نشست مدیریتی را بررسی کنید.");
        return;
      }
      setBaseUrl(data.baseUrl || "");
      if (data.policy) setPolicy(data.policy);
      if (data.totals) setTotals(data.totals);
      setGroups(Array.isArray(data.groups) ? data.groups : []);
      setConnectors(Array.isArray(data.connectors) ? data.connectors : []);
      setWebhooks(Array.isArray(data.webhooks) ? data.webhooks : []);
      setCustomApis(Array.isArray(data.customApis) ? data.customApis : []);
      setRecentLogs(Array.isArray(data.recentLogs) ? data.recentLogs : []);
    } catch {
      setErrorMessage("خطا در برقراری ارتباط با سرور برای دریافت اطلاعات اتصالات API.");
    } finally {
      if (!silent) setIsLoading(false);
    }
  }, []);

  const resetCustomApiForm = () => {
    setEditingCustomApiId(null);
    setCustomApiName("");
    setCustomApiCategory("custom");
    setCustomApiUrl("");
    setCustomApiHealthPath("");
    setCustomApiMethod("GET");
    setCustomApiAuthType("bearer");
    setCustomApiHeaderName("X-API-Key");
    setCustomApiSecret("");
    setShowCustomApiSecret(false);
    setCustomApiDescription("");
  };

  const startEditCustomApi = (item: CustomApiConnection) => {
    setEditingCustomApiId(item.id);
    setCustomApiName(item.name);
    setCustomApiCategory(item.category);
    setCustomApiUrl(item.baseUrl);
    setCustomApiHealthPath(item.healthPath);
    setCustomApiMethod(item.method);
    setCustomApiAuthType(item.authType);
    setCustomApiHeaderName(item.authHeaderName || "X-API-Key");
    setCustomApiSecret("");
    setShowCustomApiSecret(false);
    setCustomApiDescription(item.description);
    setActiveSection("custom_apis");
  };

  const handleSaveCustomApi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customApiName.trim() || !customApiUrl.trim()) {
      setErrorMessage("نام سرویس و آدرس URL اتصال API الزامی است.");
      return;
    }
    setIsSavingCustomApi(true);
    setErrorMessage(null);
    try {
      const payload: Record<string, unknown> = {
        name: customApiName.trim(),
        category: customApiCategory,
        baseUrl: customApiUrl.trim(),
        healthPath: customApiHealthPath.trim(),
        method: customApiMethod,
        authType: customApiAuthType,
        authHeaderName: customApiHeaderName.trim(),
        description: customApiDescription.trim(),
      };
      if (customApiSecret.trim()) {
        payload.apiSecret = customApiSecret.trim();
      }

      const endpoint = editingCustomApiId
        ? `/api/admin/connections/custom-apis/${editingCustomApiId}`
        : "/api/admin/connections/custom-apis";
      const res = await authFetch(endpoint, {
        method: editingCustomApiId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setErrorMessage(data?.error || "ذخیره اتصال API ناموفق بود.");
        return;
      }
      if (Array.isArray(data.customApis)) setCustomApis(data.customApis);
      resetCustomApiForm();
      showNotice(data.message || "اتصال API با موفقیت ذخیره شد.");
    } catch {
      setErrorMessage("خطا در ارتباط با سرور هنگام ذخیره API.");
    } finally {
      setIsSavingCustomApi(false);
    }
  };

  const handleToggleCustomApi = async (id: string) => {
    setErrorMessage(null);
    try {
      const res = await authFetch(`/api/admin/connections/custom-apis/${id}/toggle`, { method: "PATCH" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setErrorMessage(data?.error || "تغییر وضعیت API ناموفق بود.");
        return;
      }
      if (Array.isArray(data.customApis)) setCustomApis(data.customApis);
      showNotice(data.message || "وضعیت اتصال API به‌روزرسانی شد.");
    } catch {
      setErrorMessage("خطا در ارتباط با سرور.");
    }
  };

  const handleDeleteCustomApi = async (id: string) => {
    setErrorMessage(null);
    try {
      const res = await authFetch(`/api/admin/connections/custom-apis/${id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setErrorMessage(data?.error || "حذف اتصال API ناموفق بود.");
        return;
      }
      if (Array.isArray(data.customApis)) setCustomApis(data.customApis);
      if (editingCustomApiId === id) resetCustomApiForm();
      showNotice(data.message || "اتصال API از پنل برداشته شد.");
    } catch {
      setErrorMessage("خطا در حذف اتصال API.");
    }
  };

  const handleTestCustomApi = async (id: string) => {
    setTestingCustomApiId(id);
    setErrorMessage(null);
    try {
      const res = await authFetch(`/api/admin/connections/custom-apis/${id}/test`, { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (data.customApi) {
        setCustomApis((prev) => prev.map((c) => (c.id === id ? data.customApi : c)));
      }
      if (res.ok && data.success) {
        showNotice(data.message || `اتصال با کد ${data.status} برقرار شد.`);
      } else {
        setErrorMessage(data?.error || data?.message || "تست اتصال ناموفق بود.");
      }
    } catch {
      setErrorMessage("خطا در اجرای تست اتصال API.");
    } finally {
      setTestingCustomApiId(null);
    }
  };

  const fetchEnvBindings = useCallback(async () => {
    try {
      const res = await authFetch("/api/admin/connections/env-bindings");
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        if (Array.isArray(data.items)) setEnvItems(data.items);
        if (data.config) setEnvConfig(data.config);
      }
    } catch {
      // Non-fatal fallback; error surfaced by fetchOverview if session expired
    }
  }, []);

  useEffect(() => {
    fetchOverview();
    fetchEnvBindings();
  }, [fetchOverview, fetchEnvBindings]);

  const handleUpdatePolicy = async (patch: Partial<ApiPolicy> & { groupId?: string; groupEnabled?: boolean }) => {
    setIsSavingPolicy(true);
    setErrorMessage(null);
    try {
      const res = await authFetch("/api/admin/connections/policy", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setErrorMessage(data?.error || "به‌روزرسانی سیاست API ناموفق بود.");
        return;
      }
      if (data.policy) setPolicy(data.policy);
      if (Array.isArray(data.groups)) setGroups(data.groups);
      showNotice("تنظیمات درگاه API با موفقیت ذخیره و بلافاصله روی سرور اعمال شد.");
      fetchOverview(true);
    } catch {
      setErrorMessage("خطا در ارتباط با سرور هنگام ذخیره تنظیمات API.");
    } finally {
      setIsSavingPolicy(false);
    }
  };

  const handleRunProbe = async () => {
    setIsProbing(true);
    setErrorMessage(null);
    try {
      const res = await authFetch("/api/admin/connections/probe", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setErrorMessage(data?.error || "تست زنده مسیرهای API ناموفق بود.");
        return;
      }
      setProbeResults(data.results || []);
      setProbedAt(data.probedAt || null);
      showNotice("تست زنده تمام مسیرهای اصلی API انجام شد.");
    } catch {
      setErrorMessage("خطا در اجرای تست زنده مسیرها.");
    } finally {
      setIsProbing(false);
    }
  };

  const handleConnectorAction = async (connector: ApiConnector) => {
    setErrorMessage(null);
    try {
      const res = await authFetch(`/api/admin/connections/connectors/${connector.id}/toggle`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(connector.canResetBreaker ? { action: "reset_breaker" } : {}),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setErrorMessage(data?.error || "تغییر وضعیت اتصال ناموفق بود.");
        return;
      }
      showNotice(data.message || `وضعیت «${connector.name}» به‌روزرسانی شد.`);
      fetchOverview(true);
    } catch {
      setErrorMessage("خطا در ارتباط با سرور.");
    }
  };

  const handleRotateToken = async (
    target: "mcp_server" | "seo_agent_api" | "django_secret_key",
    targetLabel: string
  ) => {
    setErrorMessage(null);
    try {
      const res = await authFetch("/api/admin/connections/rotate-token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setErrorMessage(data?.error || "چرخش کلید امنیتی ناموفق بود.");
        return;
      }
      setRotatedTokenBanner({ targetLabel, token: data.newToken });
      setCopiedToken(false);
      showNotice(data.message || "توکن امنیتی جدید صادر شد.");
      fetchOverview(true);
      fetchEnvBindings();
    } catch {
      setErrorMessage("خطا در صدور توکن جدید.");
    }
  };

  const handleSaveEnvBindings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingBindings(true);
    setErrorMessage(null);
    try {
      const payload: Record<string, unknown> = {
        adminUsername: envConfig.adminUsername,
        seoAdminUsername: envConfig.seoAdminUsername,
        djangoDebug: envConfig.djangoDebug,
        djangoAllowedHosts: envConfig.djangoAllowedHosts,
        corsAllowedOrigins: envConfig.corsAllowedOrigins,
        allowedOrigins: envConfig.allowedOrigins,
        djangoSuperuserUsername: envConfig.djangoSuperuserUsername,
        djangoSuperuserEmail: envConfig.djangoSuperuserEmail,
        djangoUpstreamUrl: envConfig.djangoUpstreamUrl,
        fastapiUrl: envConfig.fastapiUrl,
        postgresHost: envConfig.postgresHost,
        postgresPort: envConfig.postgresPort,
        postgresDb: envConfig.postgresDb,
        postgresUser: envConfig.postgresUser,
      };
      if (adminPasswordInput.trim() && !envConfig.adminPasswordLockedInEnv) {
        payload.adminPassword = adminPasswordInput.trim();
      }
      if (seoAdminPasswordInput.trim() && !envConfig.seoAdminPasswordLockedInEnv) {
        payload.seoAdminPassword = seoAdminPasswordInput.trim();
      }
      if (djangoSuperPasswordInput.trim()) {
        payload.djangoSuperuserPassword = djangoSuperPasswordInput.trim();
      }

      const res = await authFetch("/api/admin/connections/env-bindings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setErrorMessage(data?.error || "ذخیره تنظیمات اتصال سرویس‌ها ناموفق بود.");
        return;
      }
      if (Array.isArray(data.items)) setEnvItems(data.items);
      if (data.config) setEnvConfig(data.config);
      setAdminPasswordInput("");
      setSeoAdminPasswordInput("");
      setDjangoSuperPasswordInput("");
      showNotice(data.message || "تنظیمات اتصال سرویس‌ها با موفقیت ذخیره شد.");
      fetchOverview(true);
    } catch {
      setErrorMessage("خطا در ارتباط با سرور هنگام ذخیره تنظیمات سرویس‌ها.");
    } finally {
      setIsSavingBindings(false);
    }
  };

  const handleTestEnvBindings = async () => {
    setIsTestingBindings(true);
    setErrorMessage(null);
    try {
      const res = await authFetch("/api/admin/connections/env-bindings/test", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setErrorMessage(data?.error || "بررسی زنده سرویس‌ها ناموفق بود.");
        return;
      }
      setBindingTests(Array.isArray(data.results) ? data.results : []);
      setBindingTestedAt(data.testedAt || null);
      showNotice("تست اتصال سرویس‌های کلیدی و متغیرهای درگاه انجام شد.");
    } catch {
      setErrorMessage("خطا در برقراری ارتباط برای تست سرویس‌ها.");
    } finally {
      setIsTestingBindings(false);
    }
  };

  const handleCopyEnvTemplate = async () => {
    const lines = [
      `# Shemron Tasisat API & Service Bindings`,
      `ADMIN_USERNAME=${envConfig.adminUsername}`,
      `ADMIN_PASSWORD=<SET_SECURE_PASSWORD>`,
      `SEO_ADMIN_USERNAME=${envConfig.seoAdminUsername}`,
      `SEO_ADMIN_PASSWORD=<SET_SECURE_PASSWORD>`,
      `SEO_AGENT_API_KEY=<ROTATE_OR_SET_IN_SECRETS>`,
      `MCP_SERVER_TOKEN=<ROTATE_OR_SET_IN_SECRETS>`,
      `DJANGO_SECRET_KEY=<ROTATE_OR_SET_IN_SECRETS>`,
      `DJANGO_DEBUG=${envConfig.djangoDebug ? "True" : "False"}`,
      `DJANGO_ALLOWED_HOSTS=${envConfig.djangoAllowedHosts}`,
      `CORS_ALLOWED_ORIGINS=${envConfig.corsAllowedOrigins || window.location.origin}`,
      `ALLOWED_ORIGINS=${envConfig.allowedOrigins || window.location.origin}`,
      `DJANGO_SUPERUSER_USERNAME=${envConfig.djangoSuperuserUsername}`,
      `DJANGO_SUPERUSER_EMAIL=${envConfig.djangoSuperuserEmail}`,
      `DJANGO_SUPERUSER_PASSWORD=<SET_SECURE_PASSWORD>`,
      `POSTGRES_DB=${envConfig.postgresDb}`,
      `POSTGRES_USER=${envConfig.postgresUser}`,
      `POSTGRES_PASSWORD=<SET_IN_SECRETS>`,
      ...(envConfig.djangoUpstreamUrl ? [`DJANGO_API_URL=${envConfig.djangoUpstreamUrl}`] : []),
      ...(envConfig.fastapiUrl ? [`FASTAPI_URL=${envConfig.fastapiUrl}`] : []),
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopiedEnvTemplate(true);
      setTimeout(() => setCopiedEnvTemplate(false), 2500);
      showNotice("الگوی استاندارد .env (بدون مقادیر حساس) در کلیپ‌بورد کپی شد.");
    } catch {
      showNotice("کپی خودکار انجام نشد.");
    }
  };

  const handleClearCache = async () => {
    try {
      const res = await authFetch("/api/admin/system/clear-cache", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        showNotice(data.message || "کش سرور پاکسازی شد.");
        fetchOverview(true);
      }
    } catch {
      setErrorMessage("خطا در پاکسازی کش سرور.");
    }
  };

  const handleResetRateLimits = async () => {
    try {
      const res = await authFetch("/api/admin/system/reset-rate-limits", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        showNotice(data.message || "شمارنده‌های محدودیت نرخ بازنشانی شدند.");
        fetchOverview(true);
      }
    } catch {
      setErrorMessage("خطا در بازنشانی محدودیت نرخ.");
    }
  };

  const handleAddWebhook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWebhookName.trim() || !newWebhookUrl.trim()) return;
    setIsAddingWebhook(true);
    setErrorMessage(null);
    try {
      const res = await authFetch("/api/admin/connections/webhooks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newWebhookName.trim(),
          url: newWebhookUrl.trim(),
          events: [newWebhookEvent],
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setErrorMessage(data?.error || "ثبت وب‌هوک ناموفق بود.");
        return;
      }
      setWebhooks(data.webhooks || []);
      setNewWebhookName("");
      setNewWebhookUrl("");
      showNotice("وب‌هوک خروجی جدید ثبت شد.");
    } catch {
      setErrorMessage("خطا در ارتباط با سرور برای ثبت وب‌هوک.");
    } finally {
      setIsAddingWebhook(false);
    }
  };

  const handleDeleteWebhook = async (id: string) => {
    try {
      const res = await authFetch(`/api/admin/connections/webhooks/${id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setWebhooks(data.webhooks || []);
        showNotice("وب‌هوک حذف شد.");
      }
    } catch {
      setErrorMessage("خطا در حذف وب‌هوک.");
    }
  };

  const handleTestWebhook = async (id: string) => {
    setTestingWebhookId(id);
    setErrorMessage(null);
    try {
      const res = await authFetch(`/api/admin/connections/webhooks/${id}/test`, { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (data.webhook) {
        setWebhooks((prev) => prev.map((w) => (w.id === id ? data.webhook : w)));
      }
      if (res.ok && data.success) {
        showNotice(`پینگ وب‌هوک با کد وضعیت ${data.status} موفق بود.`);
      } else {
        setErrorMessage(data?.error || `پاسخ ناموفق وب‌هوک (کد ${data?.status ?? 0})`);
      }
    } catch {
      setErrorMessage("خطا در ارسال تست وب‌هوک.");
    } finally {
      setTestingWebhookId(null);
    }
  };

  const handleClearApiLogs = async () => {
    try {
      const res = await authFetch("/api/admin/connections/clear-logs", { method: "POST" });
      if (res.ok) {
        setRecentLogs([]);
        showNotice("فهرست گزارش درخواست‌های API پاک شد.");
      }
    } catch {
      setErrorMessage("خطا در پاکسازی گزارش‌ها.");
    }
  };

  const handleRunExplorerRequest = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanPath = explorerPath.trim();
    if (!cleanPath.startsWith("/api/")) {
      setErrorMessage("برای امنیت، تستگر فقط مسیرهای داخلی با پیشوند /api/ را ارسال می‌کند.");
      return;
    }

    setExplorerLoading(true);
    setErrorMessage(null);
    const start = performance.now();
    try {
      const init: RequestInit = {
        method: explorerMethod,
        headers: explorerMethod !== "GET" ? { "Content-Type": "application/json" } : undefined,
        body: explorerMethod !== "GET" && explorerBody.trim() ? explorerBody.trim() : undefined,
      };
      const res = await authFetch(cleanPath, init);
      const latencyMs = Math.round(performance.now() - start);
      const rawText = await res.text();
      let formatted = rawText;
      try {
        formatted = JSON.stringify(JSON.parse(rawText), null, 2);
      } catch {
        // Keep plain text
      }
      setExplorerResult({
        status: res.status,
        latencyMs,
        body: formatted.slice(0, 12000),
      });
    } catch {
      setErrorMessage("ارسال درخواست آزمایشی به API ناموفق بود.");
    } finally {
      setExplorerLoading(false);
    }
  };

  const activeGroupsCount = groups.filter((g) => g.enabled).length;
  const cacheTotal = totals.cacheHits + totals.cacheMisses;
  const cacheHitRatio = cacheTotal > 0 ? Math.round((totals.cacheHits / cacheTotal) * 100) : 0;

  return (
    <div className="space-y-6 min-w-0 text-right dir-rtl">
      {/* Top Action & Context Header */}
      <div className="bg-white dark:bg-[#112532] rounded-2xl border border-slate-200 dark:border-[#88A5B7]/25 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#E0680E] dark:text-[#F4B044]">
            <PlugZap className="w-4 h-4 shrink-0" />
            <span>کنترل درگاه‌ها، کلیدهای امنیتی، وب‌هوک‌ها و ترافیک زنده سایت</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            پنل اتصالات و کنترل جامع API سایت
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-[#88A5B7] max-w-2xl">
            فعال یا متوقف‌سازی مسیرهای API، تنظیم محدودیت نرخ و کش سرور، چرخش توکن‌های ارتباطی و بررسی لحظه‌ای پاسخ مسیرها.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              resetCustomApiForm();
              setActiveSection("custom_apis");
            }}
            className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-[#183142] border border-slate-700 dark:border-[#88A5B7]/40 hover:opacity-90 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
          >
            <Plus className="w-4 h-4 text-[#F4B044]" />
            <span>گذاشتن API جدید</span>
          </button>

          <button
            type="button"
            onClick={() => {
              fetchOverview(false);
              fetchEnvBindings();
            }}
            disabled={isLoading}
            className="px-4 py-2 rounded-xl border border-slate-300 dark:border-[#88A5B7]/30 bg-slate-50 dark:bg-[#183142] text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-[#234358] text-xs font-bold flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
            <span>بروزرسانی آمار</span>
          </button>

          <button
            type="button"
            onClick={handleRunProbe}
            disabled={isProbing}
            className="px-4 py-2 rounded-xl bg-[#E0680E] hover:bg-[#c6580a] text-white text-xs font-bold flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
          >
            <Activity className={`w-4 h-4 ${isProbing ? "animate-spin" : ""}`} />
            <span>{isProbing ? "در حال بررسی..." : "تست زنده تمام مسیرها"}</span>
          </button>
        </div>
      </div>

      {/* Notices & Alerts */}
      {noticeMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{noticeMessage}</span>
          </div>
          <button type="button" onClick={() => setNoticeMessage(null)} className="text-xs opacity-70 hover:opacity-100 cursor-pointer">
            بستن
          </button>
        </div>
      )}

      {errorMessage && (
        <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-700 dark:text-red-300 text-xs font-bold flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button type="button" onClick={() => setErrorMessage(null)} className="text-xs opacity-70 hover:opacity-100 cursor-pointer">
            بستن
          </button>
        </div>
      )}

      {rotatedTokenBanner && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/40 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-amber-800 dark:text-amber-300">
              توکن جدید برای «{rotatedTokenBanner.targetLabel}» صادر شد (فقط همین یک بار نمایش داده می‌شود):
            </span>
            <button
              type="button"
              onClick={() => setRotatedTokenBanner(null)}
              className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              بستن
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2 dir-ltr">
            <code className="flex-1 min-w-[200px] px-3 py-2 rounded-lg bg-slate-900 text-emerald-400 font-mono text-xs break-all">
              {rotatedTokenBanner.token}
            </code>
            <button
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(rotatedTokenBanner.token);
                  setCopiedToken(true);
                  setTimeout(() => setCopiedToken(false), 2500);
                } catch {
                  showNotice("کپی خودکار انجام نشد؛ لطفاً توکن را دستی کپی کنید.");
                }
              }}
              className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              {copiedToken ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedToken ? "کپی شد" : "کپی توکن"}</span>
            </button>
          </div>
        </div>
      )}

      {/* 4 Tabular Metrics Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#112532] p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/20 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-[#88A5B7]">
            <span>درخواست‌های پردازش‌شده API</span>
            <Activity className="w-4 h-4 text-[#E0680E]" />
          </div>
          <div className="text-2xl font-black font-mono tabular-nums text-slate-900 dark:text-white">
            {totals.totalRequests.toLocaleString("en-US")}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            مسدودی: {totals.blockedRequests} · خطای سرور: {totals.serverErrors}
          </div>
        </div>

        <div className="bg-white dark:bg-[#112532] p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/20 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-[#88A5B7]">
            <span>ماژول‌های API فعال</span>
            <Power className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-black font-mono tabular-nums text-slate-900 dark:text-white">
            {activeGroupsCount} / {groups.length}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            حالت درگاه: {policy.globalReadOnlyMode ? "فقط-خواندنی (Read-Only)" : "عملیاتی کامل"}
          </div>
        </div>

        <div className="bg-white dark:bg-[#112532] p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/20 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-[#88A5B7]">
            <span>وضعیت میکروکش API</span>
            <DatabaseZap className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl font-black font-mono tabular-nums text-slate-900 dark:text-white">
            {policy.microCacheEnabled ? `${cacheHitRatio}%` : "غیرفعال"}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            کلید فعال: {totals.cacheSize} · Hit: {totals.cacheHits}
          </div>
        </div>

        <div className="bg-white dark:bg-[#112532] p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/20 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-[#88A5B7]">
            <span>سقف محدودیت نرخ (Rate Limit)</span>
            <Gauge className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black font-mono tabular-nums text-slate-900 dark:text-white">
            {policy.rateLimitingEnabled ? `${policy.globalLimitPerMin}/min` : "نامحدود"}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            هوش مصنوعی: {policy.aiLimitPerMin}/min · مدار شکن: {totals.circuitBreakerState}
          </div>
        </div>
      </div>

      {/* Live Probe Result Table */}
      {probeResults && (
        <div className="bg-white dark:bg-[#112532] rounded-2xl border border-slate-200 dark:border-[#88A5B7]/20 p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-[#88A5B7]/15 pb-3">
            <h3 className="text-sm font-black text-slate-900 dark:text-white">
              نتیجه تست زنده مسیرهای کلیدی ({probedAt || "هم‌اکنون"})
            </h3>
            <button
              type="button"
              onClick={() => setProbeResults(null)}
              className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              بستن گزارش
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {probeResults.map((item) => (
              <div
                key={item.path}
                className="p-3 rounded-xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-200 dark:border-[#88A5B7]/20 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 dark:text-white truncate">{item.name}</div>
                  <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate dir-ltr text-right">
                    {item.path}
                  </div>
                </div>
                <div className="text-left shrink-0 font-mono tabular-nums text-xs">
                  <span className={`font-bold block ${item.ok ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}>
                    HTTP {item.status || "ERR"}
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">{item.latencyMs} ms</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 dark:bg-[#0e1e29] rounded-xl border border-slate-200 dark:border-[#88A5B7]/20">
        <button
          type="button"
          onClick={() => setActiveSection("custom_apis")}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2 ${
            activeSection === "custom_apis"
              ? "bg-white dark:bg-[#183142] text-slate-900 dark:text-white shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <Plus className="w-4 h-4 text-[#E0680E]" />
          <span>گذاشتن / برداشتن API ({customApis.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection("gateways")}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2 ${
            activeSection === "gateways"
              ? "bg-white dark:bg-[#183142] text-slate-900 dark:text-white shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <ShieldAlert className="w-4 h-4 text-[#E0680E]" />
          <span>کنترل مسیرها و سیاست‌های API</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection("connectors")}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2 ${
            activeSection === "connectors"
              ? "bg-white dark:bg-[#183142] text-slate-900 dark:text-white shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <KeyRound className="w-4 h-4 text-emerald-500" />
          <span>سرویس‌های متصل، توکن‌ها و وب‌هوک‌ها</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection("bindings")}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2 ${
            activeSection === "bindings"
              ? "bg-white dark:bg-[#183142] text-slate-900 dark:text-white shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <Server className="w-4 h-4 text-amber-500" />
          <span>اتصال متغیرها و سرویس‌های سرور (۱۷ کلید)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection("explorer")}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2 ${
            activeSection === "explorer"
              ? "bg-white dark:bg-[#183142] text-slate-900 dark:text-white shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <Terminal className="w-4 h-4 text-blue-500" />
          <span>تست‌کننده API و لاگ زنده ترافیک</span>
        </button>
      </div>

      {/* SECTION 0: ADD / EDIT / TEST / REMOVE CUSTOM APIS */}
      {activeSection === "custom_apis" && (
        <div className="space-y-6">
          {/* Add / Edit API Form */}
          <div className="bg-white dark:bg-[#112532] rounded-2xl border border-slate-200 dark:border-[#88A5B7]/20 p-5 space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-200 dark:border-[#88A5B7]/15 pb-3">
              <div>
                <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <PlugZap className="w-4 h-4 text-[#E0680E]" />
                  <span>
                    {editingCustomApiId
                      ? "ویرایش اتصال API انتخاب‌شده"
                      : "گذاشتن (افزودن) API جدید به سایت"}
                  </span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-[#88A5B7] mt-0.5">
                  آدرس و کلید API سرویس‌های بیرونی (درگاه پرداخت، پیامک، CRM، حسابداری یا میکروسرویس دلخواه) را وارد کنید تا متصل شوند و هر زمان خواستید آن را ویرایش یا حذف کنید.
                </p>
              </div>

              {!editingCustomApiId && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 ml-1">الگوی آماده:</span>
                  {CUSTOM_API_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setCustomApiName(preset.name);
                        setCustomApiCategory(preset.category);
                        setCustomApiUrl(preset.baseUrl);
                        setCustomApiHealthPath(preset.healthPath);
                        setCustomApiMethod(preset.method);
                        setCustomApiAuthType(preset.authType);
                        setCustomApiHeaderName(preset.authHeaderName);
                        setCustomApiDescription(preset.description);
                        setCustomApiSecret("");
                      }}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#0e1e29] hover:bg-slate-200 dark:hover:bg-[#183142] text-[11px] font-bold text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <form onSubmit={handleSaveCustomApi} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                    نام سرویس / API
                  </label>
                  <input
                    type="text"
                    required
                    value={customApiName}
                    onChange={(e) => setCustomApiName(e.target.value)}
                    placeholder="مثلاً: درگاه پرداخت زرین‌پال یا وب‌سرویس پیامک"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-300 dark:border-[#88A5B7]/30 text-xs text-slate-900 dark:text-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                    نوع / دسته‌بندی سرویس
                  </label>
                  <select
                    value={customApiCategory}
                    onChange={(e) => setCustomApiCategory(e.target.value as CustomApiCategory)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-300 dark:border-[#88A5B7]/30 text-xs text-slate-900 dark:text-white"
                  >
                    {Object.entries(CUSTOM_API_CATEGORY_LABELS).map(([k, label]) => (
                      <option key={k} value={k}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                    آدرس پایه API (Base URL)
                  </label>
                  <input
                    type="url"
                    required
                    dir="ltr"
                    value={customApiUrl}
                    onChange={(e) => setCustomApiUrl(e.target.value)}
                    placeholder="https://api.example.com"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-300 dark:border-[#88A5B7]/30 text-xs font-mono text-slate-900 dark:text-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                    مسیر تست اتصال (اختیاری)
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={customApiHealthPath}
                    onChange={(e) => setCustomApiHealthPath(e.target.value)}
                    placeholder="/v1/health یا /status"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-300 dark:border-[#88A5B7]/30 text-xs font-mono text-slate-900 dark:text-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                    روش ارسال تست (HTTP Method)
                  </label>
                  <select
                    dir="ltr"
                    value={customApiMethod}
                    onChange={(e) => setCustomApiMethod(e.target.value as "GET" | "POST" | "HEAD")}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-300 dark:border-[#88A5B7]/30 text-xs font-mono text-slate-900 dark:text-white"
                  >
                    <option value="GET">GET</option>
                    <option value="POST">POST</option>
                    <option value="HEAD">HEAD</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                    روش احراز هویت (Authentication)
                  </label>
                  <select
                    value={customApiAuthType}
                    onChange={(e) => setCustomApiAuthType(e.target.value as CustomApiAuthType)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-300 dark:border-[#88A5B7]/30 text-xs text-slate-900 dark:text-white"
                  >
                    <option value="bearer">توکن Bearer (Authorization: Bearer)</option>
                    <option value="api_key_header">هدر اختصاصی کلید (X-API-Key و مشابه)</option>
                    <option value="basic">احراز هویت Basic</option>
                    <option value="none">بدون کلید (عمومی)</option>
                  </select>
                </div>

                {customApiAuthType === "api_key_header" && (
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                      نام هدر کلید (Header Name)
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      required
                      value={customApiHeaderName}
                      onChange={(e) => setCustomApiHeaderName(e.target.value)}
                      placeholder="X-API-Key"
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-300 dark:border-[#88A5B7]/30 text-xs font-mono text-slate-900 dark:text-white"
                    />
                  </div>
                )}

                {customApiAuthType !== "none" && (
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                      کلید یا توکن API {editingCustomApiId ? "(برای تغییر وارد کنید)" : ""}
                    </label>
                    <div className="relative flex items-center">
                      <input
                        type={showCustomApiSecret ? "text" : "password"}
                        dir="ltr"
                        required={!editingCustomApiId}
                        value={customApiSecret}
                        onChange={(e) => setCustomApiSecret(e.target.value)}
                        placeholder={
                          editingCustomApiId
                            ? "در صورت خالی بودن، کلید فعلی حفظ می‌شود"
                            : "کلید API یا توکن سرویس را اینجا بگذارید"
                        }
                        className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-300 dark:border-[#88A5B7]/30 text-xs font-mono text-slate-900 dark:text-white"
                      />
                      <button
                        type="button"
                        onClick={() => setShowCustomApiSecret((v) => !v)}
                        className="absolute left-2.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                        title={showCustomApiSecret ? "مخفی کردن" : "نمایش هنگام تایپ"}
                      >
                        {showCustomApiSecret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                )}

                <div className="space-y-1 md:col-span-2 lg:col-span-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                    توضیح کاربرد (اختیاری)
                  </label>
                  <input
                    type="text"
                    value={customApiDescription}
                    onChange={(e) => setCustomApiDescription(e.target.value)}
                    placeholder="مثلاً: ثبت خودکار فاکتور در نرم‌افزار مالی"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-300 dark:border-[#88A5B7]/30 text-xs text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  کلیدهای واردشده فقط در سمت سرور نگهداری می‌شوند و پس از ثبت به مرورگر بازگردانده نمی‌شوند.
                </span>
                <div className="flex items-center gap-2">
                  {editingCustomApiId && (
                    <button
                      type="button"
                      onClick={resetCustomApiForm}
                      className="px-4 py-2 rounded-xl border border-slate-300 dark:border-[#88A5B7]/30 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#183142] cursor-pointer"
                    >
                      انصراف از ویرایش
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={isSavingCustomApi}
                    className="px-5 py-2.5 rounded-xl bg-[#E0680E] hover:bg-[#c6580a] text-white text-xs font-bold flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {editingCustomApiId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    <span>
                      {isSavingCustomApi
                        ? "در حال ذخیره..."
                        : editingCustomApiId
                        ? "ذخیره تغییرات API"
                        : "گذاشتن و اتصال API"}
                    </span>
                  </button>
                </div>
              </div>
            </form>
          </div>

          {/* Connected APIs List (Test, Toggle, Edit, Remove) */}
          <div className="bg-white dark:bg-[#112532] rounded-2xl border border-slate-200 dark:border-[#88A5B7]/20 overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-[#88A5B7]/15 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-black text-slate-900 dark:text-white">
                  لیست APIهای اضافه‌شده (تست، ویرایش، توقف یا برداشتن)
                </h3>
                <p className="text-xs text-slate-500 dark:text-[#88A5B7]">
                  هر API که به سایت اضافه کنید در این جدول قرار می‌گیرد و با یک کلیک می‌توانید آن را تست، متوقف یا کاملاً از سیستم بردارید.
                </p>
              </div>
              <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-[#88A5B7]">
                {customApis.filter((c) => c.enabled).length} فعال از {customApis.length}
              </span>
            </div>

            {customApis.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                  هنوز هیچ API دلخواهی به پنل اضافه نشده است
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  از فرم بالا یا الگوهای آماده (درگاه پرداخت، پیامک، CRM یا سرویس اختصاصی) برای گذاشتن اولین API استفاده کنید.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-[#0e1e29] text-[11px] font-bold text-slate-500 dark:text-[#88A5B7] border-b border-slate-200 dark:border-[#88A5B7]/15">
                      <th className="py-3 px-4">نام سرویس و دسته</th>
                      <th className="py-3 px-4">آدرس اتصال (Endpoint)</th>
                      <th className="py-3 px-4">احراز هویت و کلید</th>
                      <th className="py-3 px-4">وضعیت و آخرین تست</th>
                      <th className="py-3 px-4">عملیات (تست / ویرایش / برداشتن)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-[#88A5B7]/15">
                    {customApis.map((api) => (
                      <tr key={api.id} className="hover:bg-slate-50/70 dark:hover:bg-[#183142]/40">
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-slate-900 dark:text-white">{api.name}</div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {CUSTOM_API_CATEGORY_LABELS[api.category] || api.category}
                            {api.description ? ` · ${api.description}` : ""}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-[11px] dir-ltr text-right text-slate-700 dark:text-slate-200">
                          <div>{api.baseUrl}{api.healthPath}</div>
                          <div className="text-slate-400">{api.method}</div>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                          <div>
                            {api.authType === "none"
                              ? "بدون کلید"
                              : api.authType === "bearer"
                              ? "Bearer Token"
                              : api.authType === "basic"
                              ? "Basic Auth"
                              : api.authHeaderName}
                          </div>
                          {api.hasSecret && (
                            <div className="text-emerald-600 dark:text-emerald-400 dir-ltr text-right">
                              {api.secretPreview}
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="font-bold">
                            {api.enabled ? (
                              <span className="text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                فعال
                              </span>
                            ) : (
                              <span className="text-amber-600 dark:text-amber-400 inline-flex items-center gap-1">
                                <XCircle className="w-3.5 h-3.5" />
                                متوقف
                              </span>
                            )}
                          </div>
                          {api.lastTestStatus !== null && (
                            <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                              HTTP {api.lastTestStatus} · {api.lastLatencyMs}ms ({api.lastTestedAt})
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              disabled={!api.enabled || testingCustomApiId === api.id}
                              onClick={() => handleTestCustomApi(api.id)}
                              className="px-2.5 py-1.5 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-500/20 text-[11px] font-bold flex items-center gap-1 cursor-pointer disabled:opacity-45 whitespace-nowrap"
                            >
                              <Send className="w-3 h-3" />
                              <span>{testingCustomApiId === api.id ? "تست..." : "تست اتصال"}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleToggleCustomApi(api.id)}
                              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer whitespace-nowrap ${
                                api.enabled
                                  ? "bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20"
                                  : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25"
                              }`}
                            >
                              {api.enabled ? "توقف" : "فعال"}
                            </button>

                            <button
                              type="button"
                              onClick={() => startEditCustomApi(api)}
                              className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-[#88A5B7]/30 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#183142] text-[11px] font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                            >
                              <Edit3 className="w-3 h-3" />
                              <span>ویرایش</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDeleteCustomApi(api.id)}
                              className="px-2.5 py-1.5 rounded-lg bg-red-500/10 text-red-600 dark:text-red-400 hover:bg-red-500/20 text-[11px] font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>برداشتن API</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SECTION 1: API ROUTE GROUPS & GLOBAL GATEWAY POLICIES */}
      {activeSection === "gateways" && (
        <div className="space-y-6">
          {/* Global Gateway Policy Bar */}
          <div className="bg-white dark:bg-[#112532] rounded-2xl border border-slate-200 dark:border-[#88A5B7]/20 p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-[#88A5B7]/15 pb-3">
              <div>
                <h3 className="text-sm font-black text-slate-900 dark:text-white">
                  تنظیمات کلی ترافیک، کش و امنیت درگاه API
                </h3>
                <p className="text-xs text-slate-500 dark:text-[#88A5B7]">
                  تغییرات بلافاصله روی تمام درخواست‌های ورودی به سرور اعمال می‌شوند (مسیرهای ادمین و ورود قفل نمی‌شوند).
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleClearCache}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-[#88A5B7]/30 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#183142] cursor-pointer whitespace-nowrap shrink-0"
                >
                  پاکسازی کش API
                </button>
                <button
                  type="button"
                  onClick={handleResetRateLimits}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-[#88A5B7]/30 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#183142] cursor-pointer whitespace-nowrap shrink-0"
                >
                  ریست محدودیت IPها
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <label className="p-4 rounded-xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-200 dark:border-[#88A5B7]/20 flex items-center justify-between gap-3 cursor-pointer">
                <div>
                  <span className="text-xs font-bold text-slate-900 dark:text-white block">
                    حالت فقط-خواندنی API (Read-Only)
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    مسدودسازی موقت ثبت سفارش/تغییرات عمومی (HTTP 503)
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={policy.globalReadOnlyMode}
                  disabled={isSavingPolicy}
                  onChange={(e) => handleUpdatePolicy({ globalReadOnlyMode: e.target.checked })}
                  className="w-4 h-4 accent-[#E0680E] cursor-pointer"
                />
              </label>

              <label className="p-4 rounded-xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-200 dark:border-[#88A5B7]/20 flex items-center justify-between gap-3 cursor-pointer">
                <div>
                  <span className="text-xs font-bold text-slate-900 dark:text-white block">
                    میکروکش پاسخ‌های پرتکرار
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    کاهش زمان پاسخ‌دهی کاتالوگ و تحلیل‌ها در ترافیک بالا
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={policy.microCacheEnabled}
                  disabled={isSavingPolicy}
                  onChange={(e) => handleUpdatePolicy({ microCacheEnabled: e.target.checked })}
                  className="w-4 h-4 accent-[#E0680E] cursor-pointer"
                />
              </label>

              <label className="p-4 rounded-xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-200 dark:border-[#88A5B7]/20 flex items-center justify-between gap-3 cursor-pointer">
                <div>
                  <span className="text-xs font-bold text-slate-900 dark:text-white block">
                    محدودکننده نرخ درخواست (Rate Limit)
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    محافظت خودکار در برابر درخواست‌های پیاپی و ربات‌ها
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={policy.rateLimitingEnabled}
                  disabled={isSavingPolicy}
                  onChange={(e) => handleUpdatePolicy({ rateLimitingEnabled: e.target.checked })}
                  className="w-4 h-4 accent-[#E0680E] cursor-pointer"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-end">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                  سقف درخواست عمومی در دقیقه (Global req/min)
                </label>
                <input
                  type="number"
                  min={60}
                  max={2000}
                  value={policy.globalLimitPerMin}
                  onChange={(e) =>
                    setPolicy((prev) => ({ ...prev, globalLimitPerMin: Number(e.target.value) || 600 }))
                  }
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-300 dark:border-[#88A5B7]/30 text-sm font-mono tabular-nums text-slate-900 dark:text-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                  سقف درخواست موتورهای AI در دقیقه (AI req/min)
                </label>
                <input
                  type="number"
                  min={3}
                  max={120}
                  value={policy.aiLimitPerMin}
                  onChange={(e) =>
                    setPolicy((prev) => ({ ...prev, aiLimitPerMin: Number(e.target.value) || 15 }))
                  }
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-300 dark:border-[#88A5B7]/30 text-sm font-mono tabular-nums text-slate-900 dark:text-white"
                />
              </div>

              <button
                type="button"
                disabled={isSavingPolicy}
                onClick={() =>
                  handleUpdatePolicy({
                    globalLimitPerMin: policy.globalLimitPerMin,
                    aiLimitPerMin: policy.aiLimitPerMin,
                  })
                }
                className="px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-[#E0680E] hover:opacity-90 text-white text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
              >
                {isSavingPolicy ? "در حال ذخیره..." : "اعمال سقف‌های جدید نرخ درخواست"}
              </button>
            </div>
          </div>

          {/* Per-Group API Route Table */}
          <div className="bg-white dark:bg-[#112532] rounded-2xl border border-slate-200 dark:border-[#88A5B7]/20 overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-[#88A5B7]/15 flex items-center justify-between">
              <h3 className="text-sm font-black text-slate-900 dark:text-white">
                کنترل دسته‌ای مسیرهای API سایت
              </h3>
              <span className="text-xs text-slate-500 dark:text-[#88A5B7] font-mono">
                Base URL: {baseUrl || window.location.origin}
              </span>
            </div>

            {isLoading ? (
              <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                در حال بارگذاری جدول مسیرهای API...
              </div>
            ) : groups.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                مسیر API برای نمایش یافت نشد.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-[#0e1e29] text-[11px] font-bold text-slate-500 dark:text-[#88A5B7] border-b border-slate-200 dark:border-[#88A5B7]/15">
                      <th className="py-3 px-4">بخش / سرویس</th>
                      <th className="py-3 px-4">مسیرها (Endpoints)</th>
                      <th className="py-3 px-4">متدها</th>
                      <th className="py-3 px-4">سطح دسترسی</th>
                      <th className="py-3 px-4">تعداد فراخوانی</th>
                      <th className="py-3 px-4">وضعیت</th>
                      <th className="py-3 px-4">کنترل</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-[#88A5B7]/15 text-xs">
                    {groups.map((grp) => (
                      <tr key={grp.id} className="hover:bg-slate-50/70 dark:hover:bg-[#183142]/40 transition-colors">
                        <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{grp.title}</td>
                        <td className="py-3 px-4 font-mono text-[11px] text-slate-600 dark:text-slate-300 dir-ltr text-right">
                          {grp.prefix}
                        </td>
                        <td className="py-3 px-4 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                          {grp.methodSummary}
                        </td>
                        <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{grp.authLevel}</td>
                        <td className="py-3 px-4 font-mono tabular-nums text-slate-900 dark:text-white">
                          {grp.hitCount}
                          {grp.lastHitAt && (
                            <span className="text-[10px] text-slate-400 mr-2">({grp.lastHitAt})</span>
                          )}
                        </td>
                        <td className="py-3 px-4 font-bold">
                          {grp.enabled ? (
                            <span className="text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              فعال
                            </span>
                          ) : (
                            <span className="text-red-600 dark:text-red-400 inline-flex items-center gap-1">
                              <XCircle className="w-3.5 h-3.5" />
                              متوقف (۵۰۳)
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <button
                            type="button"
                            disabled={isSavingPolicy}
                            onClick={() => handleUpdatePolicy({ groupId: grp.id, groupEnabled: !grp.enabled })}
                            className={`px-3 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                              grp.enabled
                                ? "bg-red-500/10 text-red-600 dark:text-red-400 hover:bg-red-500/20"
                                : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25"
                            }`}
                          >
                            {grp.enabled ? "توقف موقت" : "فعال‌سازی"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SECTION 2: EXTERNAL CONNECTORS, KEY ROTATION & OUTBOUND WEBHOOKS */}
      {activeSection === "connectors" && (
        <div className="space-y-6">
          {/* Connected Bridges & Tokens */}
          <div className="bg-white dark:bg-[#112532] rounded-2xl border border-slate-200 dark:border-[#88A5B7]/20 overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-[#88A5B7]/15">
              <h3 className="text-sm font-black text-slate-900 dark:text-white">
                اتصال‌دهنده‌های هسته سرور، کلیدهای امنیتی و سرویس‌های همکار
              </h3>
              <p className="text-xs text-slate-500 dark:text-[#88A5B7] mt-0.5">
                وضعیت اتصال به موتورهای هوش مصنوعی، پروتکل MCP، جنگو DRF و امکان چرخش فوری کلید دسترسی.
              </p>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-[#88A5B7]/15">
              {connectors.map((conn) => (
                <div
                  key={conn.id}
                  className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                      <span>{conn.name}</span>
                      <span aria-hidden="true" className="text-slate-400">·</span>
                      <span
                        className={`text-xs font-mono ${
                          conn.enabled ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"
                        }`}
                      >
                        {conn.status}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 dark:text-[#88A5B7] flex flex-wrap items-center gap-2">
                      <span className="font-mono dir-ltr">{conn.endpoint}</span>
                      <span aria-hidden="true">·</span>
                      <span className="flex items-center gap-1">
                        <Lock className="w-3 h-3" />
                        {conn.authMode}
                      </span>
                      {conn.tokenPreview && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono">کلید فعلی: {conn.tokenPreview}</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {conn.canRotateToken && (conn.id === "mcp_server" || conn.id === "seo_agent_api") && (
                      <button
                        type="button"
                        onClick={() => handleRotateToken(conn.id as "mcp_server" | "seo_agent_api", conn.name)}
                        className="px-3.5 py-2 rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <KeyRound className="w-3.5 h-3.5" />
                        <span>چرخش کلید دسترسی</span>
                      </button>
                    )}

                    {conn.canResetBreaker && (
                      <button
                        type="button"
                        onClick={() => handleConnectorAction(conn)}
                        className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-[#88A5B7]/30 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#183142] text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
                      >
                        بازنشانی Circuit Breaker
                      </button>
                    )}

                    {conn.canToggle && (
                      <button
                        type="button"
                        onClick={() => handleConnectorAction(conn)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer whitespace-nowrap shrink-0 ${
                          conn.enabled
                            ? "bg-red-500/10 text-red-600 dark:text-red-400 hover:bg-red-500/20"
                            : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25"
                        }`}
                      >
                        {conn.enabled ? "غیرفعال‌سازی اتصال" : "فعال‌سازی اتصال"}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Outbound Webhook Subscriptions */}
          <div className="bg-white dark:bg-[#112532] rounded-2xl border border-slate-200 dark:border-[#88A5B7]/20 p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-[#88A5B7]/15 pb-3">
              <div>
                <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Webhook className="w-4 h-4 text-[#E0680E]" />
                  <span>مدیریت وب‌هوک‌های خروجی (Outbound Webhooks)</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-[#88A5B7]">
                  اتصال سیستم‌های CRM، اتوماسیون n8n یا ERP خارجی برای دریافت رخدادهای سفارش، خدمات و سئو.
                </p>
              </div>
            </div>

            <form onSubmit={handleAddWebhook} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">نام مقصد</label>
                <input
                  type="text"
                  required
                  placeholder="مثلاً: CRM فروش تهران"
                  value={newWebhookName}
                  onChange={(e) => setNewWebhookName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-300 dark:border-[#88A5B7]/30 text-xs text-slate-900 dark:text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">آدرس مقصد (HTTPS)</label>
                <input
                  type="url"
                  required
                  dir="ltr"
                  placeholder="https://hooks.example.com/shemron"
                  value={newWebhookUrl}
                  onChange={(e) => setNewWebhookUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-300 dark:border-[#88A5B7]/30 text-xs font-mono text-slate-900 dark:text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">رویداد</label>
                <select
                  value={newWebhookEvent}
                  onChange={(e) => setNewWebhookEvent(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-300 dark:border-[#88A5B7]/30 text-xs text-slate-900 dark:text-white"
                >
                  <option value="order.created">ثبت سفارش جدید (order.created)</option>
                  <option value="booking.created">رزرو سرویس فنی (booking.created)</option>
                  <option value="maintenance.due">سررسید نگهداری PM (maintenance.due)</option>
                  <option value="seo.updated">بروزرسانی سئو (seo.updated)</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={isAddingWebhook}
                className="px-4 py-2 rounded-xl bg-[#E0680E] hover:bg-[#c6580a] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>{isAddingWebhook ? "در حال ثبت..." : "افزودن وب‌هوک"}</span>
              </button>
            </form>

            {webhooks.length === 0 ? (
              <div className="p-6 rounded-xl bg-slate-50 dark:bg-[#0e1e29] border border-dashed border-slate-300 dark:border-[#88A5B7]/25 text-center text-xs text-slate-500 dark:text-slate-400">
                هنوز وب‌هوک خارجی ثبت نشده است. از فرم بالا برای افزودن اولین مقصد رویداد استفاده کنید.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-[#0e1e29] text-[11px] text-slate-500 dark:text-[#88A5B7] border-b border-slate-200 dark:border-[#88A5B7]/15">
                      <th className="py-2.5 px-3">نام مقصد</th>
                      <th className="py-2.5 px-3">آدرس URL</th>
                      <th className="py-2.5 px-3">رویداد</th>
                      <th className="py-2.5 px-3">آخرین تست</th>
                      <th className="py-2.5 px-3">عملیات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-[#88A5B7]/15">
                    {webhooks.map((wh) => (
                      <tr key={wh.id}>
                        <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-white">{wh.name}</td>
                        <td className="py-2.5 px-3 font-mono text-[11px] dir-ltr text-right text-slate-600 dark:text-slate-300">
                          {wh.url}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                          {wh.events.join(", ")}
                        </td>
                        <td className="py-2.5 px-3 font-mono tabular-nums">
                          {wh.lastStatus !== null
                            ? `HTTP ${wh.lastStatus} (${wh.lastDeliveryAt})`
                            : "ارسال نشده"}
                        </td>
                        <td className="py-2.5 px-3 flex items-center gap-2">
                          <button
                            type="button"
                            disabled={testingWebhookId === wh.id}
                            onClick={() => handleTestWebhook(wh.id)}
                            className="px-2.5 py-1 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-500/20 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <Send className="w-3 h-3" />
                            <span>{testingWebhookId === wh.id ? "ارسال..." : "تست پینگ"}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteWebhook(wh.id)}
                            className="p-1.5 rounded-lg text-red-500 hover:bg-red-500/10 cursor-pointer"
                            title="حذف وب‌هوک"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SECTION 2.5: 17-KEY SERVER & SERVICE BINDINGS */}
      {activeSection === "bindings" && (
        <div className="space-y-6">
          {/* Action Toolbar */}
          <div className="bg-white dark:bg-[#112532] rounded-2xl border border-slate-200 dark:border-[#88A5B7]/20 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Server className="w-4 h-4 text-[#E0680E]" />
                <span>اتصال و پیکربندی ۱۷ متغیر و سرویس هسته (Admin · Django · PostgreSQL · MCP · CORS)</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-[#88A5B7]">
                تنظیم مستقیم شناسه‌های مدیریتی، دامنه‌های مجاز CORS، اتصال PostgreSQL و تولید/چرخش توکن‌های امنیتی سرور بدون خروج از پنل.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopyEnvTemplate}
                className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-[#88A5B7]/30 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#183142] flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                {copiedEnvTemplate ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedEnvTemplate ? "کپی شد" : "کپی الگوی .env"}</span>
              </button>
              <button
                type="button"
                onClick={handleTestEnvBindings}
                disabled={isTestingBindings}
                className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-[#E0680E] hover:opacity-90 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Activity className={`w-3.5 h-3.5 ${isTestingBindings ? "animate-spin" : ""}`} />
                <span>{isTestingBindings ? "در حال بررسی..." : "تست اتصال سرویس‌ها"}</span>
              </button>
            </div>
          </div>

          {/* Live Service Verification Results */}
          {bindingTests && (
            <div className="bg-white dark:bg-[#112532] rounded-2xl border border-slate-200 dark:border-[#88A5B7]/20 p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-[#88A5B7]/15 pb-2.5">
                <span className="text-xs font-black text-slate-900 dark:text-white">
                  نتیجه بررسی زنده سرویس‌های متصل ({bindingTestedAt || "هم‌اکنون"})
                </span>
                <button
                  type="button"
                  onClick={() => setBindingTests(null)}
                  className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  بستن
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {bindingTests.map((t) => (
                  <div
                    key={t.id}
                    className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-200 dark:border-[#88A5B7]/20 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-white truncate">{t.title}</span>
                      <span
                        className={`text-[11px] font-bold font-mono shrink-0 ${
                          t.ok ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"
                        }`}
                      >
                        {t.statusText}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">{t.detail}</p>
                    <div className="text-[10px] font-mono tabular-nums text-slate-400 dir-ltr text-left">
                      {t.latencyMs} ms
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Interactive Configuration Form */}
          <form onSubmit={handleSaveEnvBindings} className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Group 1: Admin & SEO Admin Auth */}
              <div className="bg-white dark:bg-[#112532] rounded-2xl border border-slate-200 dark:border-[#88A5B7]/20 p-5 space-y-4">
                <div className="border-b border-slate-200 dark:border-[#88A5B7]/15 pb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#E0680E]" />
                    <h4 className="text-sm font-black text-slate-900 dark:text-white">
                      حساب‌های مدیریتی و احراز هویت
                    </h4>
                  </div>
                  <span className="text-[11px] font-mono text-slate-500 dark:text-[#88A5B7]">ADMIN & SEO_ADMIN</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block font-mono dir-ltr text-right">
                      ADMIN_USERNAME
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={envConfig.adminUsername}
                      onChange={(e) => setEnvConfig((prev) => ({ ...prev, adminUsername: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-300 dark:border-[#88A5B7]/30 text-xs font-mono text-slate-900 dark:text-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block font-mono dir-ltr text-right">
                      ADMIN_PASSWORD
                    </label>
                    <input
                      type="password"
                      dir="ltr"
                      disabled={envConfig.adminPasswordLockedInEnv}
                      value={adminPasswordInput}
                      onChange={(e) => setAdminPasswordInput(e.target.value)}
                      placeholder={
                        envConfig.adminPasswordLockedInEnv
                          ? "قفل‌شده در Secrets محیط"
                          : "تغییر رمز (حداقل ۸ کاراکتر)"
                      }
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-300 dark:border-[#88A5B7]/30 text-xs font-mono text-slate-900 dark:text-white disabled:opacity-55"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block font-mono dir-ltr text-right">
                      SEO_ADMIN_USERNAME
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={envConfig.seoAdminUsername}
                      onChange={(e) => setEnvConfig((prev) => ({ ...prev, seoAdminUsername: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-300 dark:border-[#88A5B7]/30 text-xs font-mono text-slate-900 dark:text-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block font-mono dir-ltr text-right">
                      SEO_ADMIN_PASSWORD
                    </label>
                    <input
                      type="password"
                      dir="ltr"
                      disabled={envConfig.seoAdminPasswordLockedInEnv}
                      value={seoAdminPasswordInput}
                      onChange={(e) => setSeoAdminPasswordInput(e.target.value)}
                      placeholder={
                        envConfig.seoAdminPasswordLockedInEnv
                          ? "قفل‌شده در Secrets محیط"
                          : "تنظیم یا تغییر رمز مدیر سئو"
                      }
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-300 dark:border-[#88A5B7]/30 text-xs font-mono text-slate-900 dark:text-white disabled:opacity-55"
                    />
                  </div>
                </div>
              </div>

              {/* Group 2: AI Keys & CORS / Upstream Bridges */}
              <div className="bg-white dark:bg-[#112532] rounded-2xl border border-slate-200 dark:border-[#88A5B7]/20 p-5 space-y-4">
                <div className="border-b border-slate-200 dark:border-[#88A5B7]/15 pb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <KeyRound className="w-4 h-4 text-emerald-500" />
                    <h4 className="text-sm font-black text-slate-900 dark:text-white">
                      کلیدهای AI، سرور MCP و دامنه‌های مجاز (CORS)
                    </h4>
                  </div>
                  <span className="text-[11px] font-mono text-slate-500 dark:text-[#88A5B7]">MCP · SEO · CORS</span>
                </div>

                <div className="space-y-3.5">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block font-mono dir-ltr text-right">
                      ALLOWED_ORIGINS
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={envConfig.allowedOrigins}
                      onChange={(e) => setEnvConfig((prev) => ({ ...prev, allowedOrigins: e.target.value }))}
                      placeholder="https://shemrontasisat.ir, https://www.shemrontasisat.ir"
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-300 dark:border-[#88A5B7]/30 text-xs font-mono text-slate-900 dark:text-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block font-mono dir-ltr text-right">
                      FASTAPI_URL
                    </label>
                    <input
                      type="url"
                      dir="ltr"
                      value={envConfig.fastapiUrl}
                      onChange={(e) => setEnvConfig((prev) => ({ ...prev, fastapiUrl: e.target.value }))}
                      placeholder="https://ai-gateway.example.com (اختیاری)"
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-300 dark:border-[#88A5B7]/30 text-xs font-mono text-slate-900 dark:text-white"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleRotateToken("seo_agent_api", "SEO_AGENT_API_KEY")}
                      className="px-3 py-2 rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>تولید کلید جدید SEO_AGENT_API_KEY</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRotateToken("mcp_server", "MCP_SERVER_TOKEN")}
                      className="px-3 py-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>تولید توکن جدید MCP_SERVER_TOKEN</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Group 3: Django 5.2 DRF */}
              <div className="bg-white dark:bg-[#112532] rounded-2xl border border-slate-200 dark:border-[#88A5B7]/20 p-5 space-y-4">
                <div className="border-b border-slate-200 dark:border-[#88A5B7]/15 pb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <PlugZap className="w-4 h-4 text-blue-500" />
                    <h4 className="text-sm font-black text-slate-900 dark:text-white">
                      اتصال هسته Django 5.2 DRF و سوپریوزر
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRotateToken("django_secret_key", "DJANGO_SECRET_KEY")}
                    className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                  >
                    تولید DJANGO_SECRET_KEY
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1 sm:col-span-2">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block font-mono dir-ltr text-right">
                      DJANGO_ALLOWED_HOSTS
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={envConfig.djangoAllowedHosts}
                      onChange={(e) => setEnvConfig((prev) => ({ ...prev, djangoAllowedHosts: e.target.value }))}
                      placeholder="localhost, 127.0.0.1, shemrontasisat.ir"
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-300 dark:border-[#88A5B7]/30 text-xs font-mono text-slate-900 dark:text-white"
                    />
                  </div>

                  <div className="space-y-1 sm:col-span-2">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block font-mono dir-ltr text-right">
                      CORS_ALLOWED_ORIGINS
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={envConfig.corsAllowedOrigins}
                      onChange={(e) => setEnvConfig((prev) => ({ ...prev, corsAllowedOrigins: e.target.value }))}
                      placeholder="https://shemrontasisat.ir"
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-300 dark:border-[#88A5B7]/30 text-xs font-mono text-slate-900 dark:text-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block font-mono dir-ltr text-right">
                      DJANGO_SUPERUSER_USERNAME
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={envConfig.djangoSuperuserUsername}
                      onChange={(e) => setEnvConfig((prev) => ({ ...prev, djangoSuperuserUsername: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-300 dark:border-[#88A5B7]/30 text-xs font-mono text-slate-900 dark:text-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block font-mono dir-ltr text-right">
                      DJANGO_SUPERUSER_EMAIL
                    </label>
                    <input
                      type="email"
                      dir="ltr"
                      value={envConfig.djangoSuperuserEmail}
                      onChange={(e) => setEnvConfig((prev) => ({ ...prev, djangoSuperuserEmail: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-300 dark:border-[#88A5B7]/30 text-xs font-mono text-slate-900 dark:text-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block font-mono dir-ltr text-right">
                      DJANGO_SUPERUSER_PASSWORD
                    </label>
                    <input
                      type="password"
                      dir="ltr"
                      value={djangoSuperPasswordInput}
                      onChange={(e) => setDjangoSuperPasswordInput(e.target.value)}
                      placeholder="تنظیم رمز (حداقل ۸ کاراکتر)"
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-300 dark:border-[#88A5B7]/30 text-xs font-mono text-slate-900 dark:text-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block font-mono dir-ltr text-right">
                      DJANGO_API_URL (بیرونی)
                    </label>
                    <input
                      type="url"
                      dir="ltr"
                      value={envConfig.djangoUpstreamUrl}
                      onChange={(e) => setEnvConfig((prev) => ({ ...prev, djangoUpstreamUrl: e.target.value }))}
                      placeholder="https://api.shemrontasisat.ir (اختیاری)"
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-300 dark:border-[#88A5B7]/30 text-xs font-mono text-slate-900 dark:text-white"
                    />
                  </div>

                  <label className="sm:col-span-2 p-3 rounded-xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-200 dark:border-[#88A5B7]/20 flex items-center justify-between cursor-pointer">
                    <div>
                      <span className="text-xs font-bold text-slate-900 dark:text-white font-mono">DJANGO_DEBUG</span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                        در محیط عملیاتی توصیه می‌شود غیرفعال (False) بماند.
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={envConfig.djangoDebug}
                      onChange={(e) => setEnvConfig((prev) => ({ ...prev, djangoDebug: e.target.checked }))}
                      className="w-4 h-4 accent-[#E0680E] cursor-pointer"
                    />
                  </label>
                </div>
              </div>

              {/* Group 4: PostgreSQL Database */}
              <div className="bg-white dark:bg-[#112532] rounded-2xl border border-slate-200 dark:border-[#88A5B7]/20 p-5 space-y-4 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="border-b border-slate-200 dark:border-[#88A5B7]/15 pb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Database className="w-4 h-4 text-sky-500" />
                      <h4 className="text-sm font-black text-slate-900 dark:text-white">
                        پایگاه داده PostgreSQL
                      </h4>
                    </div>
                    <span
                      className={`text-[11px] font-bold ${
                        envConfig.postgresPasswordConfigured
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-amber-600 dark:text-amber-400"
                      }`}
                    >
                      {envConfig.postgresPasswordConfigured
                        ? "رمز عبور متصل در Secrets"
                        : "POSTGRES_PASSWORD در انتظار Secrets"}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block font-mono dir-ltr text-right">
                        POSTGRES_DB
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={envConfig.postgresDb}
                        onChange={(e) => setEnvConfig((prev) => ({ ...prev, postgresDb: e.target.value }))}
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-300 dark:border-[#88A5B7]/30 text-xs font-mono text-slate-900 dark:text-white"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block font-mono dir-ltr text-right">
                        POSTGRES_USER
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={envConfig.postgresUser}
                        onChange={(e) => setEnvConfig((prev) => ({ ...prev, postgresUser: e.target.value }))}
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-300 dark:border-[#88A5B7]/30 text-xs font-mono text-slate-900 dark:text-white"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block font-mono dir-ltr text-right">
                        POSTGRES_HOST
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={envConfig.postgresHost}
                        onChange={(e) => setEnvConfig((prev) => ({ ...prev, postgresHost: e.target.value }))}
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-300 dark:border-[#88A5B7]/30 text-xs font-mono text-slate-900 dark:text-white"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block font-mono dir-ltr text-right">
                        POSTGRES_PORT
                      </label>
                      <input
                        type="number"
                        dir="ltr"
                        min={1}
                        max={65535}
                        value={envConfig.postgresPort}
                        onChange={(e) =>
                          setEnvConfig((prev) => ({ ...prev, postgresPort: Number(e.target.value) || 5432 }))
                        }
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-300 dark:border-[#88A5B7]/30 text-xs font-mono tabular-nums text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-200 dark:border-[#88A5B7]/20 text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    برای امنیت دیتابیس، مقدار <span className="font-mono font-bold">POSTGRES_PASSWORD</span> هرگز به مرورگر ارسال نمی‌شود و فقط از بخش <span className="font-bold">Secrets / Environment</span> سرور خوانده می‌شود.
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={isSavingBindings}
                    className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#E0680E] hover:bg-[#c6580a] text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Save className="w-4 h-4" />
                    <span>{isSavingBindings ? "در حال ذخیره و اعمال..." : "ذخیره و اعمال اتصالات سرویس‌ها"}</span>
                  </button>
                </div>
              </div>
            </div>
          </form>

          {/* Complete 17-Variable Live Matrix Table */}
          <div className="bg-white dark:bg-[#112532] rounded-2xl border border-slate-200 dark:border-[#88A5B7]/20 overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-[#88A5B7]/15 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-black text-slate-900 dark:text-white">
                  جدول وضعیت زنده ۱۷ متغیر و کلید اتصال سرویس‌ها
                </h3>
                <p className="text-xs text-slate-500 dark:text-[#88A5B7]">
                  مقادیر محرمانه به‌صورت خودکار ماسک می‌شوند و تنها وضعیت اتصال و منبع آن‌ها نمایش داده می‌شود.
                </p>
              </div>
              <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-[#88A5B7]">
                {envItems.filter((i) => i.connected).length} / {envItems.length || 17} متصل
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-[#0e1e29] text-[11px] font-bold text-slate-500 dark:text-[#88A5B7] border-b border-slate-200 dark:border-[#88A5B7]/15">
                    <th className="py-3 px-4">نام متغیر (Env Key)</th>
                    <th className="py-3 px-4">کاربرد و سرویس</th>
                    <th className="py-3 px-4">منبع</th>
                    <th className="py-3 px-4">مقدار / پیش‌نمایش امن</th>
                    <th className="py-3 px-4">وضعیت / اقدام</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-[#88A5B7]/15">
                  {envItems.map((item) => {
                    const sourceText =
                      item.source === "env"
                        ? "Secrets محیط"
                        : item.source === "runtime"
                        ? "تنظیم‌شده در پنل"
                        : item.source === "ephemeral"
                        ? "توکن موقت نشست"
                        : item.source === "default"
                        ? "پیش‌فرض سرور"
                        : "تنظیم‌نشده";
                    return (
                      <tr key={item.envKey} className="hover:bg-slate-50/70 dark:hover:bg-[#183142]/40">
                        <td className="py-3 px-4 font-mono font-bold text-slate-900 dark:text-white dir-ltr text-right">
                          {item.envKey}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-800 dark:text-slate-100">{item.label}</div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">{item.description}</div>
                        </td>
                        <td className="py-3 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">{sourceText}</td>
                        <td className="py-3 px-4 font-mono text-[11px] dir-ltr text-right text-slate-600 dark:text-slate-300">
                          {item.isSecret ? item.maskedPreview || "••••••••" : item.value || "—"}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            {item.connected ? (
                              <span className="text-emerald-600 dark:text-emerald-400 font-bold inline-flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                متصل
                              </span>
                            ) : (
                              <span className="text-amber-600 dark:text-amber-400 font-bold inline-flex items-center gap-1">
                                <AlertTriangle className="w-3.5 h-3.5" />
                                نیازمند تنظیم
                              </span>
                            )}
                            {item.canRotate && item.rotateTarget && (
                              <button
                                type="button"
                                onClick={() => handleRotateToken(item.rotateTarget!, item.envKey)}
                                className="px-2 py-1 rounded-lg border border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 text-[11px] font-bold cursor-pointer"
                              >
                                چرخش کلید
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 3: API EXPLORER & LIVE TRAFFIC LOGS */}
      {activeSection === "explorer" && (
        <div className="space-y-6">
          {/* Interactive Request Tester */}
          <div className="bg-white dark:bg-[#112532] rounded-2xl border border-slate-200 dark:border-[#88A5B7]/20 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-black text-slate-900 dark:text-white">
                تست‌کننده تعاملی مسیرهای API سایت (API Explorer)
              </h3>
              <div className="flex flex-wrap items-center gap-1.5">
                {EXPLORER_PRESETS.map((preset) => (
                  <button
                    key={preset.path}
                    type="button"
                    onClick={() => {
                      setExplorerMethod(preset.method);
                      setExplorerPath(preset.path);
                      setExplorerBody(preset.body);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#0e1e29] hover:bg-slate-200 dark:hover:bg-[#183142] text-[11px] font-medium text-slate-700 dark:text-slate-300 cursor-pointer whitespace-nowrap"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleRunExplorerRequest} className="space-y-3">
              <div className="flex flex-col sm:flex-row gap-2.5 dir-ltr">
                <select
                  value={explorerMethod}
                  onChange={(e) => setExplorerMethod(e.target.value as "GET" | "POST" | "PUT")}
                  className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-300 dark:border-[#88A5B7]/30 font-mono text-xs font-bold text-slate-900 dark:text-white"
                >
                  <option value="GET">GET</option>
                  <option value="POST">POST</option>
                  <option value="PUT">PUT</option>
                </select>

                <input
                  type="text"
                  value={explorerPath}
                  onChange={(e) => setExplorerPath(e.target.value)}
                  placeholder="/api/products"
                  className="flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-300 dark:border-[#88A5B7]/30 font-mono text-xs text-slate-900 dark:text-white"
                />

                <button
                  type="submit"
                  disabled={explorerLoading}
                  className="px-5 py-2 rounded-xl bg-[#E0680E] hover:bg-[#c6580a] text-white text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
                >
                  {explorerLoading ? "در حال ارسال..." : "ارسال درخواست"}
                </button>
              </div>

              {explorerMethod !== "GET" && (
                <textarea
                  rows={4}
                  dir="ltr"
                  value={explorerBody}
                  onChange={(e) => setExplorerBody(e.target.value)}
                  placeholder='{"key": "value"}'
                  className="w-full p-3 rounded-xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-300 dark:border-[#88A5B7]/30 font-mono text-xs text-slate-900 dark:text-white"
                />
              )}
            </form>

            {explorerResult && (
              <div className="rounded-xl bg-slate-900 border border-slate-800 p-4 space-y-2 dir-ltr text-left">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className={explorerResult.status < 400 ? "text-emerald-400 font-bold" : "text-red-400 font-bold"}>
                    HTTP {explorerResult.status}
                  </span>
                  <span className="text-slate-400 tabular-nums">{explorerResult.latencyMs} ms</span>
                </div>
                <pre className="text-[11px] font-mono text-slate-200 max-h-72 overflow-auto">
                  {explorerResult.body}
                </pre>
              </div>
            )}
          </div>

          {/* Live API Request Log */}
          <div className="bg-white dark:bg-[#112532] rounded-2xl border border-slate-200 dark:border-[#88A5B7]/20 overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-[#88A5B7]/15 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-black text-slate-900 dark:text-white">
                  گزارش زنده درخواست‌های API (۴۰ رخداد اخیر)
                </h3>
              </div>
              <button
                type="button"
                onClick={handleClearApiLogs}
                className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-[#88A5B7]/30 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#183142] cursor-pointer"
              >
                پاکسازی گزارش‌ها
              </button>
            </div>

            {recentLogs.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                هنوز درخواست API جدیدی ثبت نشده است.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-[#0e1e29] text-[11px] text-slate-500 dark:text-[#88A5B7] border-b border-slate-200 dark:border-[#88A5B7]/15">
                      <th className="py-2.5 px-4">زمان</th>
                      <th className="py-2.5 px-4">متد</th>
                      <th className="py-2.5 px-4">مسیر API</th>
                      <th className="py-2.5 px-4">گروه</th>
                      <th className="py-2.5 px-4">کد پاسخ</th>
                      <th className="py-2.5 px-4">زمان پاسخ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-[#88A5B7]/15 font-mono tabular-nums">
                    {recentLogs.map((log) => (
                      <tr key={log.id}>
                        <td className="py-2.5 px-4 text-slate-500 dark:text-slate-400">{log.timestamp}</td>
                        <td className="py-2.5 px-4 font-bold text-slate-900 dark:text-white">{log.method}</td>
                        <td className="py-2.5 px-4 text-slate-700 dark:text-slate-200 dir-ltr text-right">{log.path}</td>
                        <td className="py-2.5 px-4 text-slate-500 dark:text-slate-400">{log.groupId}</td>
                        <td
                          className={`py-2.5 px-4 font-bold ${
                            log.statusCode >= 500
                              ? "text-red-500"
                              : log.statusCode >= 400
                              ? "text-amber-500"
                              : "text-emerald-500"
                          }`}
                        >
                          {log.statusCode}
                        </td>
                        <td className="py-2.5 px-4 text-slate-600 dark:text-slate-300">{log.durationMs} ms</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
