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
  const [activeSection, setActiveSection] = useState<"gateways" | "connectors" | "explorer">("gateways");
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
  const [recentLogs, setRecentLogs] = useState<ApiTrafficLog[]>([]);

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
      setRecentLogs(Array.isArray(data.recentLogs) ? data.recentLogs : []);
    } catch {
      setErrorMessage("خطا در برقراری ارتباط با سرور برای دریافت اطلاعات اتصالات API.");
    } finally {
      if (!silent) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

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

  const handleRotateToken = async (target: "mcp_server" | "seo_agent_api", targetLabel: string) => {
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
    } catch {
      setErrorMessage("خطا در صدور توکن جدید.");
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
            onClick={() => fetchOverview(false)}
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
