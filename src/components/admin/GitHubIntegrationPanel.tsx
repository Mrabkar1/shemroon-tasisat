import React, { useState, useEffect, useCallback } from "react";
import {
  GitBranch,
  GitCommit,
  Tag,
  Rocket,
  RotateCcw,
  RefreshCw,
  Settings,
  ShieldCheck,
  Terminal,
  Webhook,
  CheckCircle2,
  XCircle,
  Clock,
  ExternalLink,
  Copy,
  Check,
  Power,
  AlertTriangle,
  FileCode2,
  Play,
  KeyRound,
  PackageCheck,
} from "lucide-react";
import { authFetch } from "../../utils/authClient";
import {
  SectionHeader,
  AdminStatCard,
  StatusBadge,
  FeedbackBanner,
  DataTable,
  BadgeTone,
} from "./AdminUi";

type SubTabId = "dashboard" | "repository" | "deployments" | "settings";

interface GitHubConfig {
  connected: boolean;
  repoOwner: string;
  repoName: string;
  repoUrl: string;
  branch: string;
  autoSync: boolean;
  autoDeploy: boolean;
  syncIntervalSeconds: number;
  hostingMode: "auto" | "node" | "docker" | "vps-atomic" | "cpanel-git";
  webhookEvents: string[];
  lastSyncAt: string | null;
  lastSyncedCommitSha: string | null;
  lastError: string | null;
  updatedAt: string;
}

interface VersionMetadata {
  currentVersion: string;
  currentCommitSha: string;
  currentBranch: string;
  lastDeployedAt: string | null;
  lastSuccessfulDeploymentId: string | null;
  hostingEnvironment: string;
}

interface SecretStatus {
  hasToken: boolean;
  tokenSource: string;
  tokenPreview: string;
  tokenLockedInEnv: boolean;
  hasWebhookSecret: boolean;
  webhookSecretSource: string;
  webhookSecretPreview: string;
  webhookSecretLockedInEnv: boolean;
}

interface PipelineStep {
  id: string;
  label: string;
  status: "pending" | "running" | "success" | "failed" | "skipped";
  durationMs: number | null;
  detail?: string;
}

interface DeploymentItem {
  id: string;
  triggerType: "manual" | "webhook" | "auto_sync" | "retry" | "rollback";
  branch: string;
  commitSha: string;
  commitMessage: string;
  commitAuthor: string;
  releaseTag?: string | null;
  status: "queued" | "running" | "success" | "failed" | "rolled_back";
  currentStep: string;
  steps: PipelineStep[];
  logs: string[];
  durationMs: number | null;
  snapshotDir: string | null;
  previousDeploymentId: string | null;
  triggeredBy: string;
  errorMessage: string | null;
  createdAt: string;
  finishedAt: string | null;
}

interface WebhookDeliveryItem {
  id: string;
  deliveryId: string;
  eventType: string;
  action: string;
  branch: string;
  commitSha: string;
  sender: string;
  signatureValid: boolean;
  status: "queued" | "processing" | "processed" | "ignored" | "failed" | "duplicate";
  retryCount: number;
  errorMessage: string | null;
  deploymentId: string | null;
  payloadSummary: string;
  receivedAt: string;
  processedAt: string | null;
}

interface CommitInfo {
  sha: string;
  shortSha: string;
  message: string;
  authorName: string;
  authorEmail: string;
  date: string;
  htmlUrl: string;
}

interface CommitDetail extends CommitInfo {
  stats: { additions: number; deletions: number; total: number };
  files: { filename: string; status: string; additions: number; deletions: number; changes: number }[];
}

interface LiveSnapshot {
  connected: boolean;
  repository: {
    fullName: string;
    name: string;
    owner: string;
    description: string;
    private: boolean;
    defaultBranch: string;
    htmlUrl: string;
    stargazersCount: number;
    forksCount: number;
    openIssuesCount: number;
    pushedAt: string;
    language: string;
  } | null;
  branches: { name: string; commitSha: string; protected: boolean }[];
  commits: CommitInfo[];
  releases: {
    id: number;
    tagName: string;
    name: string;
    publishedAt: string;
    htmlUrl: string;
    prerelease: boolean;
    author: string;
  }[];
  tags: { name: string; commitSha: string }[];
  latestCommit: CommitInfo | null;
  rateLimit: { remaining: number | null; limit: number | null; resetAt: string | null };
  error: string | null;
}

interface ConfirmActionState {
  title: string;
  message: string;
  confirmLabel: string;
  danger?: boolean;
  onConfirm: () => Promise<void> | void;
}

function formatDateFa(iso: string | null | undefined): string {
  if (!iso) return "ثبت نشده";
  try {
    return new Date(iso).toLocaleString("fa-IR-u-nu-latn", {
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

function statusToTone(status: string): BadgeTone {
  if (status === "success" || status === "processed") return "success";
  if (status === "running" || status === "queued" || status === "processing") return "info";
  if (status === "rolled_back" || status === "ignored" || status === "duplicate") return "warning";
  if (status === "failed") return "error";
  return "neutral";
}

function statusToFaLabel(status: string): string {
  const map: Record<string, string> = {
    success: "موفق",
    running: "در حال اجرا",
    queued: "در صف",
    processing: "در حال پردازش",
    failed: "ناموفق",
    rolled_back: "بازگشت‌خورده",
    processed: "پردازش‌شده",
    ignored: "نادیده‌گرفته‌شده",
    duplicate: "تکراری (مسدود)",
  };
  return map[status] || status;
}

export default function GitHubIntegrationPanel() {
  const [subTab, setSubTab] = useState<SubTabId>("dashboard");
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [isDeploying, setIsDeploying] = useState(false);
  const [config, setConfig] = useState<GitHubConfig | null>(null);
  const [version, setVersion] = useState<VersionMetadata | null>(null);
  const [secretStatus, setSecretStatus] = useState<SecretStatus | null>(null);
  const [webhookUrl, setWebhookUrl] = useState("");
  const [live, setLive] = useState<LiveSnapshot | null>(null);
  const [deployments, setDeployments] = useState<DeploymentItem[]>([]);
  const [lastSuccessfulDeployment, setLastSuccessfulDeployment] = useState<DeploymentItem | null>(null);
  const [webhookDeliveries, setWebhookDeliveries] = useState<WebhookDeliveryItem[]>([]);
  const [selectedDeploymentId, setSelectedDeploymentId] = useState<string | null>(null);
  const [selectedCommitDetail, setSelectedCommitDetail] = useState<CommitDetail | null>(null);
  const [loadingCommitDetail, setLoadingCommitDetail] = useState(false);

  const [feedback, setFeedback] = useState<{ tone: "success" | "error" | "info"; message: string } | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [generatedSecretOnce, setGeneratedSecretOnce] = useState<string | null>(null);
  const [confirmModal, setConfirmModal] = useState<ConfirmActionState | null>(null);

  // Settings draft form
  const [repoInput, setRepoInput] = useState("Mrabkar1/shemroon-tasisat");
  const [branchInput, setBranchInput] = useState("main");
  const [hostingModeInput, setHostingModeInput] = useState<GitHubConfig["hostingMode"]>("auto");
  const [syncIntervalInput, setSyncIntervalInput] = useState(300);
  const [autoSyncInput, setAutoSyncInput] = useState(false);
  const [autoDeployInput, setAutoDeployInput] = useState(false);
  const [webhookEventsInput, setWebhookEventsInput] = useState<string[]>(["push", "pull_request", "release", "create"]);
  const [tokenInput, setTokenInput] = useState("");
  const [webhookSecretInput, setWebhookSecretInput] = useState("");
  const [savingSettings, setSavingSettings] = useState(false);

  const loadOverview = useCallback(async (fetchLive = true) => {
    try {
      const res = await authFetch(`/api/admin/github/overview?live=${fetchLive ? "1" : "0"}`);
      const data = await res.json();
      if (res.ok && data.success) {
        setConfig(data.config);
        setVersion(data.version);
        setSecretStatus(data.secretStatus);
        setWebhookUrl(data.webhookUrl || "");
        setIsDeploying(Boolean(data.isDeploying));
        if (fetchLive && data.live) {
          setLive(data.live);
        }
        setDeployments(data.deployments || []);
        setLastSuccessfulDeployment(data.lastSuccessfulDeployment || null);
        setWebhookDeliveries(data.webhookDeliveries || []);

        if (data.config) {
          setRepoInput(data.config.repoUrl || `${data.config.repoOwner}/${data.config.repoName}`);
          setBranchInput(data.config.branch || "main");
          setHostingModeInput(data.config.hostingMode || "auto");
          setSyncIntervalInput(data.config.syncIntervalSeconds || 300);
          setAutoSyncInput(Boolean(data.config.autoSync));
          setAutoDeployInput(Boolean(data.config.autoDeploy));
          setWebhookEventsInput(data.config.webhookEvents || ["push", "pull_request", "release", "create"]);
        }
        if (data.deployments?.length > 0) {
          setSelectedDeploymentId((prev) => prev || data.deployments[0].id);
        }
      }
    } catch {
      setFeedback({ tone: "error", message: "خطا در بارگذاری وضعیت یکپارچه‌سازی گیت‌هاب." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview(true);
  }, [loadOverview]);

  // Real-time polling while deployment pipeline is active
  useEffect(() => {
    if (!isDeploying) return;
    const timer = setInterval(() => {
      loadOverview(false);
    }, 1500);
    return () => clearInterval(timer);
  }, [isDeploying, loadOverview]);

  const copyText = (key: string, text: string) => {
    if (!text) return;
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleSyncNow = async () => {
    setSyncing(true);
    setFeedback(null);
    try {
      const res = await authFetch("/api/admin/github/sync", { method: "POST" });
      const data = await res.json();
      if (data.live) setLive(data.live);
      if (data.config) setConfig(data.config);
      setFeedback({
        tone: data.success ? "success" : "error",
        message: data.error
          ? `خطا در همگام‌سازی: ${data.error}`
          : data.syncResult?.newCommitDetected
          ? "تغییر جدید در مخزن شناسایی و همگام‌سازی شد."
          : "مخزن گیت‌هاب بررسی شد و به‌روز است.",
      });
      await loadOverview(false);
    } catch {
      setFeedback({ tone: "error", message: "ارتباط با سرور هنگام بررسی مخزن برقرار نشد." });
    } finally {
      setSyncing(false);
    }
  };

  const executeDeploy = async (opts?: { branch?: string; sha?: string; commitMessage?: string }) => {
    setFeedback(null);
    try {
      const res = await authFetch("/api/admin/github/deploy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(opts || {}),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setIsDeploying(true);
        setSubTab("deployments");
        setFeedback({ tone: "info", message: data.message });
        setTimeout(() => loadOverview(false), 350);
      } else {
        setFeedback({ tone: "error", message: data.error || "شروع استقرار ناموفق بود." });
      }
    } catch {
      setFeedback({ tone: "error", message: "خطا در ارسال دستور استقرار به سرور." });
    }
  };

  const executeRetry = async (deploymentId: string) => {
    setFeedback(null);
    try {
      const res = await authFetch(`/api/admin/github/deployments/${encodeURIComponent(deploymentId)}/retry`, {
        method: "POST",
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setIsDeploying(true);
        setFeedback({ tone: "info", message: data.message });
        setTimeout(() => loadOverview(false), 350);
      } else {
        setFeedback({ tone: "error", message: data.error || "تلاش مجدد ناموفق بود." });
      }
    } catch {
      setFeedback({ tone: "error", message: "خطا در اجرای مجدد استقرار." });
    }
  };

  const executeRollback = async (deploymentId?: string) => {
    setFeedback(null);
    try {
      const res = await authFetch("/api/admin/github/rollback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deploymentId }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setFeedback({ tone: "success", message: data.message });
        await loadOverview(false);
      } else {
        setFeedback({ tone: "error", message: data.error || "بازگشت نسخه ناموفق بود." });
      }
    } catch {
      setFeedback({ tone: "error", message: "خطا در اجرای Rollback." });
    }
  };

  const handleToggleAutoDeploy = async () => {
    if (!config) return;
    const nextVal = !config.autoDeploy;
    try {
      const res = await authFetch("/api/admin/github/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ autoDeploy: nextVal }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setConfig(data.config);
        setAutoDeployInput(nextVal);
        setFeedback({
          tone: "info",
          message: `استقرار خودکار (Auto Deploy) ${nextVal ? "فعال" : "غیرفعال"} شد.`,
        });
      }
    } catch {
      setFeedback({ tone: "error", message: "تغییر وضعیت Auto Deploy ناموفق بود." });
    }
  };

  const handleSwitchBranch = async (nextBranch: string) => {
    setBranchInput(nextBranch);
    try {
      const res = await authFetch("/api/admin/github/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ branch: nextBranch }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setConfig(data.config);
        setFeedback({ tone: "success", message: `شاخه اصلی استقرار به «${nextBranch}» تغییر یافت.` });
        await loadOverview(true);
      } else {
        setFeedback({ tone: "error", message: data.error || "تغییر شاخه ناموفق بود." });
      }
    } catch {
      setFeedback({ tone: "error", message: "خطا در تغییر شاخه مخزن." });
    }
  };

  const handleInspectCommit = async (sha: string) => {
    setLoadingCommitDetail(true);
    try {
      const res = await authFetch(`/api/admin/github/commits/${encodeURIComponent(sha)}`);
      const data = await res.json();
      if (res.ok && data.commit) {
        setSelectedCommitDetail(data.commit);
      } else {
        setFeedback({ tone: "error", message: data.error || "دریافت جزئیات تغییرات کامیت ناموفق بود." });
      }
    } catch {
      setFeedback({ tone: "error", message: "خطا در دریافت تغییرات کامیت." });
    } finally {
      setLoadingCommitDetail(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setFeedback(null);
    try {
      const payload: Record<string, any> = {
        repoUrl: repoInput,
        branch: branchInput,
        autoSync: autoSyncInput,
        autoDeploy: autoDeployInput,
        syncIntervalSeconds: syncIntervalInput,
        hostingMode: hostingModeInput,
        webhookEvents: webhookEventsInput,
      };
      if (tokenInput.trim()) payload.githubToken = tokenInput.trim();
      if (webhookSecretInput.trim()) payload.webhookSecret = webhookSecretInput.trim();

      const res = await authFetch("/api/admin/github/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setConfig(data.config);
        setSecretStatus(data.secretStatus);
        setTokenInput("");
        setWebhookSecretInput("");
        setFeedback({ tone: "success", message: data.message });
        await loadOverview(true);
      } else {
        setFeedback({ tone: "error", message: data.error || "ذخیره تنظیمات ناموفق بود." });
      }
    } catch {
      setFeedback({ tone: "error", message: "خطا در ذخیره تنظیمات گیت‌هاب." });
    } finally {
      setSavingSettings(false);
    }
  };

  const handleGenerateWebhookSecret = async () => {
    setFeedback(null);
    try {
      const res = await authFetch("/api/admin/github/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ generateWebhookSecret: true }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSecretStatus(data.secretStatus);
        if (data.generatedWebhookSecret) {
          setGeneratedSecretOnce(data.generatedWebhookSecret);
        }
        setFeedback({ tone: "success", message: data.message });
      } else {
        setFeedback({ tone: "error", message: data.error || "تولید کلید Webhook ناموفق بود." });
      }
    } catch {
      setFeedback({ tone: "error", message: "خطا در تولید Webhook Secret." });
    }
  };

  const handleTestWebhook = async () => {
    setFeedback(null);
    try {
      const res = await authFetch("/api/admin/github/webhook/test", { method: "POST" });
      const data = await res.json();
      setFeedback({
        tone: res.ok && data.success ? "success" : "error",
        message: data.message || data.error || "تست Webhook اجرا شد.",
      });
      await loadOverview(false);
    } catch {
      setFeedback({ tone: "error", message: "خطا در اجرای تست امضای Webhook." });
    }
  };

  const handleDisconnect = async () => {
    try {
      const res = await authFetch("/api/admin/github/disconnect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clearSecrets: false }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setConfig(data.config);
        setFeedback({ tone: "info", message: data.message });
        await loadOverview(false);
      }
    } catch {
      setFeedback({ tone: "error", message: "خطا در قطع اتصال گیت‌هاب." });
    }
  };

  const handleReconnect = async () => {
    setFeedback(null);
    try {
      const res = await authFetch("/api/admin/github/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repoUrl: repoInput, branch: branchInput }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setConfig(data.config);
        setLive(data.live);
        setFeedback({ tone: "success", message: data.message });
      } else {
        setFeedback({ tone: "error", message: data.error || "اتصال مجدد ناموفق بود." });
      }
    } catch {
      setFeedback({ tone: "error", message: "خطا در برقراری اتصال گیت‌هاب." });
    }
  };

  const latestDeployment = deployments[0] || null;
  const inspectedDeployment =
    deployments.find((d) => d.id === selectedDeploymentId) || latestDeployment;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="اتصال مستقیم GitHub و سیستم استقرار خودکار (CI/CD)"
        subtitle="مدیریت مخزن گیت‌هاب، دریافت تغییرات با Webhook امن HMAC SHA-256، اجرای تست و بیلد خودکار و بازگشت اتمیک به نسخه قبلی"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSyncNow}
              disabled={syncing || !config?.connected}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0d1d29] text-xs font-bold hover:border-[#E0680E] flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? "animate-spin text-[#E0680E]" : ""}`} />
              <span>بررسی تغییرات</span>
            </button>
            <button
              type="button"
              disabled={isDeploying || !config?.connected}
              onClick={() =>
                setConfirmModal({
                  title: "تایید استقرار نسخه جدید",
                  message: `آیا فرآیند دریافت تغییرات، اجرای تست TypeScript، بیلد Production و استقرار روی شاخه «${config?.branch || "main"}» آغاز شود؟`,
                  confirmLabel: "شروع استقرار (Deploy Now)",
                  onConfirm: () => executeDeploy(),
                })
              }
              className="px-3.5 py-1.5 rounded-lg bg-[#E0680E] hover:bg-[#c6580a] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Rocket className="w-3.5 h-3.5" />
              <span>{isDeploying ? "در حال استقرار..." : "انتشار فوری (Deploy Now)"}</span>
            </button>
          </div>
        }
      />

      {feedback && (
        <FeedbackBanner tone={feedback.tone} message={feedback.message} onClose={() => setFeedback(null)} />
      )}

      {live?.error && config?.connected && (
        <FeedbackBanner
          tone="error"
          message={`هشدار ارتباط با GitHub API: ${live.error}${
            !secretStatus?.hasToken ? " — برای رفع محدودیت یا دسترسی به مخزن خصوصی، توکن GitHub را در تب تنظیمات وارد کنید." : ""
          }`}
        />
      )}

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#09151d] border border-slate-200 dark:border-slate-800 w-fit">
        {(
          [
            { id: "dashboard", label: "داشبورد وضعیت", icon: <PackageCheck className="w-3.5 h-3.5" /> },
            { id: "repository", label: "مدیریت مخزن و کامیت‌ها", icon: <GitBranch className="w-3.5 h-3.5" /> },
            { id: "deployments", label: "مدیریت استقرار و Rollback", icon: <Terminal className="w-3.5 h-3.5" /> },
            { id: "settings", label: "تنظیمات گیت‌هاب و Webhook", icon: <Settings className="w-3.5 h-3.5" /> },
          ] as { id: SubTabId; label: string; icon: React.ReactNode }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubTab(tab.id)}
            className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              subTab === tab.id
                ? "bg-white dark:bg-[#0d1d29] text-[#E0680E] border border-slate-200 dark:border-slate-700"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* ==================== 1. DASHBOARD ==================== */}
      {subTab === "dashboard" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <AdminStatCard
              label="وضعیت اتصال GitHub"
              value={config?.connected ? (live?.error ? "نیازمند بررسی" : "متصل و همگام") : "قطع‌شده"}
              hint={config ? `${config.repoOwner}/${config.repoName}` : "-"}
              icon={<GitBranch className="w-4 h-4" />}
              tone={config?.connected ? (live?.error ? "warning" : "success") : "error"}
            />
            <AdminStatCard
              label="شاخه فعال و آخرین کامیت"
              value={live?.latestCommit?.shortSha || config?.lastSyncedCommitSha?.slice(0, 7) || "نامشخص"}
              hint={`شاخه: ${config?.branch || "main"}`}
              icon={<GitCommit className="w-4 h-4" />}
              tone="info"
            />
            <AdminStatCard
              label="وضعیت آخرین Deployment"
              value={latestDeployment ? statusToFaLabel(latestDeployment.status) : "ثبت‌نشده"}
              hint={latestDeployment ? formatDateFa(latestDeployment.createdAt) : "هنوز استقراری اجرا نشده"}
              icon={<Rocket className="w-4 h-4" />}
              tone={latestDeployment ? statusToTone(latestDeployment.status) : "neutral"}
            />
            <AdminStatCard
              label="نسخه فعلی زنده سایت"
              value={version?.currentVersion || "v1.0.0"}
              hint={version?.lastDeployedAt ? `آخرین انتشار: ${formatDateFa(version.lastDeployedAt)}` : version?.hostingEnvironment}
              icon={<ShieldCheck className="w-4 h-4" />}
              tone="success"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Connection & Repository Overview Card */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1d29] p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-black text-slate-900 dark:text-white">خلاصه مخزن متصل</h3>
                <StatusBadge tone={config?.connected ? "success" : "error"}>
                  {config?.connected ? "Connected" : "Disconnected"}
                </StatusBadge>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-2 py-1.5 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500">نام مخزن:</span>
                  <a
                    href={config?.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono font-bold text-[#E0680E] hover:underline flex items-center gap-1 dir-ltr"
                  >
                    <span>
                      {config?.repoOwner}/{config?.repoName}
                    </span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <div className="flex items-center justify-between gap-2 py-1.5 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500">شاخه هدف استقرار:</span>
                  <span className="font-mono font-bold dir-ltr">{config?.branch || "main"}</span>
                </div>
                <div className="flex items-center justify-between gap-2 py-1.5 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500">آخرین همگام‌سازی:</span>
                  <span className="tabular-nums">{formatDateFa(config?.lastSyncAt)}</span>
                </div>
                <div className="flex items-center justify-between gap-2 py-1.5 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500">استقرار خودکار (Auto Deploy):</span>
                  <button
                    type="button"
                    onClick={handleToggleAutoDeploy}
                    className="cursor-pointer"
                  >
                    <StatusBadge tone={config?.autoDeploy ? "success" : "neutral"}>
                      {config?.autoDeploy ? "روشن (ON)" : "خاموش (OFF)"}
                    </StatusBadge>
                  </button>
                </div>
                <div className="flex items-center justify-between gap-2 py-1.5">
                  <span className="text-slate-500">محیط اجرا / هاستینگ:</span>
                  <span className="font-mono text-[11px]">{config?.hostingMode || "auto"}</span>
                </div>
              </div>

              {live?.latestCommit && (
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#09151d] border border-slate-200 dark:border-slate-800 space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>آخرین کامیت گیت‌هاب</span>
                    <span className="font-mono text-[#E0680E]">{live.latestCommit.shortSha}</span>
                  </div>
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                    {live.latestCommit.message}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {live.latestCommit.authorName} · {formatDateFa(live.latestCommit.date)}
                  </div>
                </div>
              )}
            </div>

            {/* 12-Stage CI/CD Live Pipeline View */}
            <div className="lg:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1d29] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-black text-slate-900 dark:text-white">
                    وضعیت خط لوله انتشار خودکار (CI/CD Pipeline)
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {inspectedDeployment
                      ? `شناسه اجرا: ${inspectedDeployment.id} · کامیت ${inspectedDeployment.commitSha.slice(0, 7)}`
                      : "برای اجرای نخستین چرخه استقرار، دکمه «انتشار فوری» را کلیک کنید."}
                  </p>
                </div>
                {inspectedDeployment && (
                  <StatusBadge tone={statusToTone(inspectedDeployment.status)}>
                    {statusToFaLabel(inspectedDeployment.status)}
                  </StatusBadge>
                )}
              </div>

              {inspectedDeployment ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {inspectedDeployment.steps.map((step, idx) => (
                    <div
                      key={step.id}
                      className={`p-2.5 rounded-lg border text-xs flex items-start justify-between gap-2 ${
                        step.status === "success"
                          ? "border-emerald-500/25 bg-emerald-500/5"
                          : step.status === "running"
                          ? "border-sky-500/40 bg-sky-500/10"
                          : step.status === "failed"
                          ? "border-rose-500/35 bg-rose-500/10"
                          : "border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#09151d]"
                      }`}
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="text-[11px] font-bold text-slate-800 dark:text-slate-200 truncate">
                          {idx + 1}. {step.label}
                        </div>
                        <div className="text-[10px] font-mono text-slate-500 tabular-nums">
                          {step.durationMs !== null ? `${step.durationMs}ms` : step.status === "running" ? "در حال اجرا..." : "-"}
                        </div>
                      </div>
                      <span className="shrink-0 mt-0.5">
                        {step.status === "success" ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                        ) : step.status === "running" ? (
                          <RefreshCw className="w-4 h-4 text-sky-500 animate-spin" />
                        ) : step.status === "failed" ? (
                          <XCircle className="w-4 h-4 text-rose-500" />
                        ) : (
                          <Clock className="w-4 h-4 text-slate-400" />
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-10 text-center text-xs text-slate-500 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                  هنوز استقراری در این محیط ثبت نشده است. با کلیک بر روی «انتشار فوری»، چرخه کامل تست، بیلد و استقرار اجرا می‌شود.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== 2. REPOSITORY MANAGER ==================== */}
      {subTab === "repository" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1d29] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black">مشخصات مخزن متصل</h3>
                {live?.repository && (
                  <StatusBadge tone={live.repository.private ? "warning" : "info"}>
                    {live.repository.private ? "Private" : "Public"}
                  </StatusBadge>
                )}
              </div>

              {live?.repository ? (
                <div className="space-y-2 text-xs">
                  <div className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    {live.repository.description || "مخزن رسمی وب‌سایت شمرون تاسیسات"}
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-2">
                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#09151d] border border-slate-200 dark:border-slate-800">
                      <span className="text-[11px] text-slate-400 block">مالک (Owner)</span>
                      <span className="font-mono font-bold">{live.repository.owner}</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#09151d] border border-slate-200 dark:border-slate-800">
                      <span className="text-[11px] text-slate-400 block">زبان اصلی</span>
                      <span className="font-mono font-bold">{live.repository.language}</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#09151d] border border-slate-200 dark:border-slate-800">
                      <span className="text-[11px] text-slate-400 block">Stars / Forks</span>
                      <span className="font-mono font-bold tabular-nums">
                        {live.repository.stargazersCount} / {live.repository.forksCount}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#09151d] border border-slate-200 dark:border-slate-800">
                      <span className="text-[11px] text-slate-400 block">شاخه پیش‌فرض</span>
                      <span className="font-mono font-bold">{live.repository.defaultBranch}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-xs text-slate-500">
                  {loading ? "در حال دریافت اطلاعات مخزن..." : "اطلاعات مخزن در دسترس نیست."}
                </div>
              )}

              {/* Branch Selector */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <label className="text-xs font-bold block">انتخاب شاخه اصلی استقرار (Branch)</label>
                <div className="flex items-center gap-2">
                  <select
                    value={branchInput}
                    onChange={(e) => handleSwitchBranch(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-xs font-mono dir-ltr"
                  >
                    {(live?.branches?.length ? live.branches : [{ name: config?.branch || "main", commitSha: "", protected: false }]).map(
                      (b) => (
                        <option key={b.name} value={b.name}>
                          {b.name} {b.protected ? "(Protected)" : ""}
                        </option>
                      )
                    )}
                  </select>
                </div>
              </div>
            </div>

            {/* Releases & Tags Panel */}
            <div className="lg:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1d29] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black">تاریخچه نسخه‌ها (Releases & Tags)</h3>
                <span className="text-[11px] text-slate-500 tabular-nums">
                  {(live?.releases?.length || 0)} نسخه · {(live?.tags?.length || 0)} تگ
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="text-xs font-bold text-slate-500">آخرین Releases</div>
                  {live?.releases && live.releases.length > 0 ? (
                    <div className="space-y-2 max-h-56 overflow-y-auto">
                      {live.releases.map((rel) => (
                        <div
                          key={rel.id}
                          className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#09151d] flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="min-w-0">
                            <div className="font-mono font-bold text-[#E0680E] truncate">{rel.tagName}</div>
                            <div className="text-[11px] text-slate-500 truncate">{rel.name}</div>
                          </div>
                          <a
                            href={rel.htmlUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1.5 rounded border border-slate-200 dark:border-slate-700 hover:border-[#E0680E]"
                            title="مشاهده در گیت‌هاب"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-4 rounded-lg border border-dashed border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                      هنوز Release منتشرشده‌ای در گیت‌هاب ثبت نشده است.
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-bold text-slate-500">تگ‌های نسخه (Tags)</div>
                  {live?.tags && live.tags.length > 0 ? (
                    <div className="space-y-2 max-h-56 overflow-y-auto">
                      {live.tags.map((t) => (
                        <div
                          key={t.name}
                          className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#09151d] flex items-center justify-between gap-2 text-xs"
                        >
                          <span className="font-mono font-bold flex items-center gap-1.5">
                            <Tag className="w-3.5 h-3.5 text-[#E0680E]" />
                            {t.name}
                          </span>
                          <span className="font-mono text-[11px] text-slate-500">{t.commitSha.slice(0, 7)}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-4 rounded-lg border border-dashed border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                      تگ نسخه‌ای یافت نشد.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Commit History Table */}
          <DataTable<CommitInfo>
            rows={live?.commits || []}
            rowKey={(c) => c.sha}
            searchPlaceholder="جستجو در پیام کامیت یا نویسنده..."
            searchableText={(c) => `${c.sha} ${c.message} ${c.authorName}`}
            pageSize={8}
            emptyMessage="کامیتی برای این شاخه یافت نشد."
            columns={[
              {
                key: "sha",
                header: "شناسه Commit",
                render: (c) => (
                  <span className="font-mono font-bold text-[#E0680E] dir-ltr inline-block">{c.shortSha}</span>
                ),
              },
              {
                key: "message",
                header: "پیام تغییرات",
                render: (c) => <span className="font-semibold text-slate-800 dark:text-slate-200">{c.message}</span>,
              },
              {
                key: "author",
                header: "توسعه‌دهنده",
                render: (c) => <span className="text-slate-600 dark:text-slate-400">{c.authorName}</span>,
              },
              {
                key: "date",
                header: "زمان ثبت",
                render: (c) => <span className="tabular-nums text-slate-500">{formatDateFa(c.date)}</span>,
              },
              {
                key: "actions",
                header: "عملیات",
                render: (c) => (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleInspectCommit(c.sha)}
                      className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-bold hover:border-[#E0680E] cursor-pointer flex items-center gap-1"
                    >
                      <FileCode2 className="w-3 h-3" />
                      <span>فایل‌ها</span>
                    </button>
                    <button
                      type="button"
                      disabled={isDeploying}
                      onClick={() =>
                        setConfirmModal({
                          title: `استقرار کامیت ${c.shortSha}`,
                          message: `آیا مایل به تست، بیلد و استقرار نسخه ${c.shortSha} («${c.message}») هستید؟`,
                          confirmLabel: "تایید و استقرار",
                          onConfirm: () =>
                            executeDeploy({
                              branch: branchInput,
                              sha: c.sha,
                              commitMessage: c.message,
                            }),
                        })
                      }
                      className="px-2.5 py-1 rounded-lg bg-[#E0680E]/10 text-[#E0680E] border border-[#E0680E]/25 text-[11px] font-bold hover:bg-[#E0680E] hover:text-white transition-colors cursor-pointer disabled:opacity-50"
                    >
                      استقرار این نسخه
                    </button>
                  </div>
                ),
              },
            ]}
          />

          {/* Commit Changed Files Modal / Drawer */}
          {(loadingCommitDetail || selectedCommitDetail) && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1d29] p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                <div>
                  <h4 className="text-sm font-black">
                    بررسی تغییرات کامیت {selectedCommitDetail?.shortSha || "..."}
                  </h4>
                  {selectedCommitDetail && (
                    <p className="text-xs text-slate-500 mt-0.5">
                      +{selectedCommitDetail.stats.additions} اضافه شده · -{selectedCommitDetail.stats.deletions} حذف شده ·{" "}
                      {selectedCommitDetail.files.length} فایل
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCommitDetail(null)}
                  className="px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold cursor-pointer"
                >
                  بستن
                </button>
              </div>
              {loadingCommitDetail ? (
                <div className="py-6 text-center text-xs text-slate-500">در حال دریافت تغییرات از گیت‌هاب...</div>
              ) : (
                selectedCommitDetail && (
                  <div className="space-y-1.5 max-h-72 overflow-y-auto">
                    {selectedCommitDetail.files.map((f) => (
                      <div
                        key={f.filename}
                        className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#09151d] border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 text-xs font-mono dir-ltr"
                      >
                        <span className="truncate text-slate-800 dark:text-slate-200">{f.filename}</span>
                        <div className="flex items-center gap-2 shrink-0 text-[11px] tabular-nums">
                          <span className="text-emerald-600 dark:text-emerald-400">+{f.additions}</span>
                          <span className="text-rose-600 dark:text-rose-400">-{f.deletions}</span>
                          <StatusBadge tone="neutral">{f.status}</StatusBadge>
                        </div>
                      </div>
                    ))}
                  </div>
                )
              )}
            </div>
          )}
        </div>
      )}

      {/* ==================== 3. DEPLOYMENT MANAGER ==================== */}
      {subTab === "deployments" && (
        <div className="space-y-6">
          {/* Action Control Strip */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1d29] p-4 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-slate-500">استقرار خودکار (Auto Deploy)</div>
                <div className="text-sm font-black mt-0.5">
                  {config?.autoDeploy ? "فعال با دریافت Webhook" : "دستی (نیازمند تایید مدیر)"}
                </div>
              </div>
              <button
                type="button"
                onClick={handleToggleAutoDeploy}
                className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                  config?.autoDeploy
                    ? "bg-emerald-600 text-white"
                    : "bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                }`}
              >
                <Power className="w-3.5 h-3.5" />
                <span>{config?.autoDeploy ? "ON" : "OFF"}</span>
              </button>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1d29] p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-500">آخرین نسخه سالم قابل بازگشت</div>
                <div className="text-sm font-mono font-black mt-0.5 truncate">
                  {lastSuccessfulDeployment
                    ? `${lastSuccessfulDeployment.commitSha.slice(0, 7)} (${formatDateFa(lastSuccessfulDeployment.finishedAt)})`
                    : "اسنپ‌شات قبلی موجود نیست"}
                </div>
              </div>
              <button
                type="button"
                disabled={isDeploying || !lastSuccessfulDeployment}
                onClick={() =>
                  setConfirmModal({
                    title: "تایید بازگشت اتمیک (Rollback)",
                    message: `آیا سایت به آخرین نسخه پایدار (${lastSuccessfulDeployment?.commitSha.slice(0, 7)}) بازگردانده شود؟ داده‌های دیتابیس و فایل‌های آپلودی دست‌نخورده می‌مانند.`,
                    confirmLabel: "اجرای Rollback",
                    danger: true,
                    onConfirm: () => executeRollback(lastSuccessfulDeployment?.id),
                  })
                }
                className="px-3 py-2 rounded-lg border border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-40 shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Rollback</span>
              </button>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1d29] p-4 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-slate-500">مدیریت خطای استقرار</div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {latestDeployment?.status === "failed"
                    ? `آخرین استقرار (${latestDeployment.id}) متوقف شد`
                    : "همه مراحل آماده اجرا"}
                </div>
              </div>
              {latestDeployment?.status === "failed" ? (
                <button
                  type="button"
                  disabled={isDeploying}
                  onClick={() => executeRetry(latestDeployment.id)}
                  className="px-3 py-2 rounded-lg bg-[#E0680E] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Retry Failed</span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={isDeploying || !config?.connected}
                  onClick={() => executeDeploy()}
                  className="px-3 py-2 rounded-lg bg-[#E0680E] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-40"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Deploy Now</span>
                </button>
              )}
            </div>
          </div>

          {/* Live Terminal Deployment Logs Viewer */}
          {inspectedDeployment && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#08121a] text-slate-100 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2 text-xs font-bold">
                  <Terminal className="w-4 h-4 text-[#F4B044]" />
                  <span>لاگ زنده خط لوله CI/CD — {inspectedDeployment.id}</span>
                  <StatusBadge tone={statusToTone(inspectedDeployment.status)}>
                    {statusToFaLabel(inspectedDeployment.status)}
                  </StatusBadge>
                </div>
                <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                  {inspectedDeployment.durationMs !== null ? `مدت کل: ${inspectedDeployment.durationMs}ms` : "در حال اجرا..."}
                </span>
              </div>
              <div className="max-h-60 overflow-y-auto font-mono text-[11px] leading-6 space-y-0.5 text-slate-300 bg-black/30 rounded-lg p-3">
                {inspectedDeployment.logs.length > 0 ? (
                  inspectedDeployment.logs.map((line, i) => (
                    <div key={i} className={line.includes("خطا") ? "text-rose-400" : "text-slate-300"}>
                      {line}
                    </div>
                  ))
                ) : (
                  <div className="text-slate-500">در انتظار خروجی لاگ...</div>
                )}
              </div>
            </div>
          )}

          {/* Deployment History Table */}
          <DataTable<DeploymentItem>
            rows={deployments}
            rowKey={(d) => d.id}
            searchPlaceholder="جستجو بر اساس شناسه، کامیت یا عامل اجرا..."
            searchableText={(d) => `${d.id} ${d.commitSha} ${d.commitMessage} ${d.triggeredBy} ${d.branch}`}
            pageSize={6}
            emptyMessage="تاریخچه استقراری ثبت نشده است."
            columns={[
              {
                key: "id",
                header: "شناسه و کامیت",
                render: (d) => (
                  <div>
                    <div className="font-mono font-bold text-slate-900 dark:text-white">{d.commitSha.slice(0, 7)}</div>
                    <div className="text-[11px] text-slate-500 font-mono">{d.id}</div>
                  </div>
                ),
              },
              {
                key: "trigger",
                header: "شاخه / منشا",
                render: (d) => (
                  <div>
                    <div className="font-mono font-bold text-[#E0680E]">{d.branch}</div>
                    <div className="text-[11px] text-slate-500">{d.triggeredBy}</div>
                  </div>
                ),
              },
              {
                key: "status",
                header: "وضعیت",
                render: (d) => <StatusBadge tone={statusToTone(d.status)}>{statusToFaLabel(d.status)}</StatusBadge>,
              },
              {
                key: "duration",
                header: "مدت / زمان",
                render: (d) => (
                  <div className="tabular-nums text-[11px] text-slate-500">
                    <div>{formatDateFa(d.createdAt)}</div>
                    <div className="font-mono">{d.durationMs !== null ? `${(d.durationMs / 1000).toFixed(1)}s` : "-"}</div>
                  </div>
                ),
              },
              {
                key: "actions",
                header: "عملیات",
                render: (d) => (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSelectedDeploymentId(d.id)}
                      className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-bold hover:border-[#E0680E] cursor-pointer"
                    >
                      لاگ‌ها
                    </button>
                    {d.status === "failed" && (
                      <button
                        type="button"
                        disabled={isDeploying}
                        onClick={() => executeRetry(d.id)}
                        className="px-2.5 py-1 rounded-lg bg-[#E0680E]/10 text-[#E0680E] text-[11px] font-bold cursor-pointer"
                      >
                        Retry
                      </button>
                    )}
                    {d.status === "success" && d.snapshotDir && (
                      <button
                        type="button"
                        disabled={isDeploying}
                        onClick={() =>
                          setConfirmModal({
                            title: `بازگشت به نسخه ${d.commitSha.slice(0, 7)}`,
                            message: `آیا مطمئن هستید که می‌خواهید فایل‌های بیلد سایت را به استقرار ${d.id} برگردانید؟`,
                            confirmLabel: "تایید Rollback",
                            danger: true,
                            onConfirm: () => executeRollback(d.id),
                          })
                        }
                        className="px-2.5 py-1 rounded-lg border border-amber-500/30 text-amber-600 dark:text-amber-400 text-[11px] font-bold cursor-pointer"
                      >
                        Rollback
                      </button>
                    )}
                  </div>
                ),
              },
            ]}
          />

          {/* Webhook Deliveries Log */}
          <DataTable<WebhookDeliveryItem>
            rows={webhookDeliveries}
            rowKey={(w) => w.id}
            searchPlaceholder="جستجو در رویدادهای Webhook دریافتی..."
            searchableText={(w) => `${w.deliveryId} ${w.eventType} ${w.sender} ${w.payloadSummary}`}
            pageSize={6}
            emptyMessage="هنوز رویداد Webhook دریافت نشده است."
            columns={[
              {
                key: "event",
                header: "رویداد GitHub",
                render: (w) => (
                  <div>
                    <div className="font-mono font-bold text-slate-900 dark:text-white">
                      {w.eventType} ({w.action})
                    </div>
                    <div className="text-[11px] text-slate-500 font-mono">{w.deliveryId.slice(0, 18)}</div>
                  </div>
                ),
              },
              {
                key: "summary",
                header: "خلاصه رویداد",
                render: (w) => <span className="text-xs text-slate-700 dark:text-slate-300">{w.payloadSummary}</span>,
              },
              {
                key: "sig",
                header: "امضای HMAC",
                render: (w) => (
                  <StatusBadge tone={w.signatureValid ? "success" : "error"}>
                    {w.signatureValid ? "تاییدشده" : "نامعتبر"}
                  </StatusBadge>
                ),
              },
              {
                key: "status",
                header: "وضعیت صف",
                render: (w) => <StatusBadge tone={statusToTone(w.status)}>{statusToFaLabel(w.status)}</StatusBadge>,
              },
              {
                key: "time",
                header: "زمان دریافت",
                render: (w) => <span className="tabular-nums text-[11px] text-slate-500">{formatDateFa(w.receivedAt)}</span>,
              },
            ]}
          />
        </div>
      )}

      {/* ==================== 4. GITHUB SETTINGS ==================== */}
      {subTab === "settings" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={handleSaveSettings}
            className="lg:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1d29] p-5 space-y-5"
          >
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="text-sm font-black">پیکربندی مخزن، توکن و سیاست استقرار</h3>
              {config?.connected ? (
                <button
                  type="button"
                  onClick={() =>
                    setConfirmModal({
                      title: "قطع اتصال مخزن گیت‌هاب",
                      message: "با قطع اتصال، Auto Sync و Auto Deploy متوقف می‌شوند. تنظیمات فعلی مخزن قابل اتصال مجدد خواهند بود.",
                      confirmLabel: "قطع اتصال",
                      danger: true,
                      onConfirm: handleDisconnect,
                    })
                  }
                  className="px-3 py-1.5 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/25 text-xs font-bold cursor-pointer"
                >
                  قطع اتصال GitHub
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleReconnect}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                >
                  اتصال مجدد GitHub
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold mb-1.5">آدرس مخزن گیت‌هاب (Repository URL / Slug)</label>
                <input
                  type="text"
                  value={repoInput}
                  onChange={(e) => setRepoInput(e.target.value)}
                  placeholder="https://github.com/Mrabkar1/shemroon-tasisat"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-xs font-mono dir-ltr text-left"
                />
              </div>

              <div>
                <label className="block text-xs font-bold mb-1.5">شاخه اصلی (Target Branch)</label>
                <input
                  type="text"
                  value={branchInput}
                  onChange={(e) => setBranchInput(e.target.value)}
                  placeholder="main"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-xs font-mono dir-ltr text-left"
                />
              </div>

              <div>
                <label className="block text-xs font-bold mb-1.5">حالت میزبانی و انتشار (Hosting Adapter)</label>
                <select
                  value={hostingModeInput}
                  onChange={(e) => setHostingModeInput(e.target.value as GitHubConfig["hostingMode"])}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-xs font-bold"
                >
                  <option value="auto">تشخیص خودکار (Auto Detect)</option>
                  <option value="node">Node.js / Express + PM2</option>
                  <option value="docker">Docker Compose Container</option>
                  <option value="vps-atomic">VPS Atomic Release Directory</option>
                  <option value="cpanel-git">cPanel Git Version Control</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1.5">بازه بررسی خودکار (Auto Sync - ثانیه)</label>
                <input
                  type="number"
                  min={60}
                  max={3600}
                  value={syncIntervalInput}
                  onChange={(e) => setSyncIntervalInput(Number(e.target.value) || 300)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-xs font-mono tabular-nums"
                />
              </div>
            </div>

            {/* Write-only Token & Secret */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#09151d] border border-slate-200 dark:border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold">
                  <KeyRound className="w-4 h-4 text-[#E0680E]" />
                  <span>مدیریت امن توکن گیت‌هاب (فقط در Backend نگهداری می‌شود)</span>
                </div>
                <StatusBadge tone={secretStatus?.hasToken ? "success" : "neutral"}>
                  {secretStatus?.tokenPreview || "تنظیم‌نشده"}
                </StatusBadge>
              </div>

              <input
                type="password"
                autoComplete="new-password"
                disabled={secretStatus?.tokenLockedInEnv}
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                placeholder={
                  secretStatus?.tokenLockedInEnv
                    ? "تنظیم‌شده از طریق متغیر محیطی سرور (GITHUB_TOKEN)"
                    : "ghp_... (برای تغییر یا ثبت توکن جدید وارد کنید؛ هرگز به کلاینت برگردانده نمی‌شود)"
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0d1d29] text-xs font-mono dir-ltr text-left disabled:opacity-60"
              />

              <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2 text-xs font-bold">
                  <Webhook className="w-4 h-4 text-[#E0680E]" />
                  <span>کلید مخفی امضای Webhook (HMAC SHA-256)</span>
                </div>
                <StatusBadge tone={secretStatus?.hasWebhookSecret ? "success" : "warning"}>
                  {secretStatus?.webhookSecretPreview || "تنظیم‌نشده"}
                </StatusBadge>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="password"
                  autoComplete="new-password"
                  disabled={secretStatus?.webhookSecretLockedInEnv}
                  value={webhookSecretInput}
                  onChange={(e) => setWebhookSecretInput(e.target.value)}
                  placeholder={
                    secretStatus?.webhookSecretLockedInEnv
                      ? "تنظیم‌شده در متغیر محیطی GITHUB_WEBHOOK_SECRET"
                      : "حداقل ۱۲ کاراکتر یا کلیک روی دکمه تولید تصادفی"
                  }
                  className="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0d1d29] text-xs font-mono dir-ltr text-left disabled:opacity-60"
                />
                <button
                  type="button"
                  disabled={secretStatus?.webhookSecretLockedInEnv}
                  onClick={handleGenerateWebhookSecret}
                  className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0d1d29] text-xs font-bold hover:border-[#E0680E] cursor-pointer disabled:opacity-50 whitespace-nowrap"
                >
                  تولید Secret امن
                </button>
              </div>

              {generatedSecretOnce && (
                <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 space-y-1.5">
                  <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                    کلید جدید Webhook (فقط یک‌بار نمایش داده می‌شود — در GitHub کپی کنید):
                  </div>
                  <div className="flex items-center justify-between gap-2 bg-white dark:bg-[#0d1d29] px-2.5 py-1.5 rounded border border-emerald-500/20 font-mono text-xs dir-ltr">
                    <span className="truncate">{generatedSecretOnce}</span>
                    <button
                      type="button"
                      onClick={() => copyText("gen_sec", generatedSecretOnce)}
                      className="text-emerald-600 cursor-pointer shrink-0"
                    >
                      {copiedKey === "gen_sec" ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Toggles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800 cursor-pointer">
                <div>
                  <div className="text-xs font-bold">Auto Sync (پایش دوره‌ای مخزن)</div>
                  <div className="text-[11px] text-slate-500">بررسی خودکار کامیت‌های جدید در پس‌زمینه</div>
                </div>
                <input
                  type="checkbox"
                  checked={autoSyncInput}
                  onChange={(e) => setAutoSyncInput(e.target.checked)}
                  className="w-4 h-4 accent-[#E0680E]"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800 cursor-pointer">
                <div>
                  <div className="text-xs font-bold">Auto Deploy (انتشار خودکار)</div>
                  <div className="text-[11px] text-slate-500">اجرای تست و بیلد هنگام Push/Merge/Release</div>
                </div>
                <input
                  type="checkbox"
                  checked={autoDeployInput}
                  onChange={(e) => setAutoDeployInput(e.target.checked)}
                  className="w-4 h-4 accent-[#E0680E]"
                />
              </label>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="submit"
                disabled={savingSettings}
                className="px-5 py-2.5 rounded-lg bg-[#E0680E] hover:bg-[#c6580a] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                {savingSettings ? "در حال ذخیره..." : "ذخیره تنظیمات گیت‌هاب"}
              </button>
            </div>
          </form>

          {/* Webhook Endpoint & Testing Guide */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1d29] p-5 space-y-4">
            <h3 className="text-sm font-black">آدرس و تست Webhook گیت‌هاب</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              آدرس زیر را در تنظیمات مخزن گیت‌هاب (<span className="font-mono">Settings → Webhooks</span>) با نوع{" "}
              <span className="font-mono">application/json</span> ثبت کنید:
            </p>

            <div className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-slate-50 dark:bg-[#09151d] border border-slate-200 dark:border-slate-800 font-mono text-[11px] dir-ltr">
              <span className="truncate">{webhookUrl || "/api/webhooks/github"}</span>
              <button
                type="button"
                onClick={() => copyText("hook_url", webhookUrl)}
                className="text-[#E0680E] cursor-pointer shrink-0"
                title="کپی آدرس Webhook"
              >
                {copiedKey === "hook_url" ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>

            <div className="space-y-1.5 text-xs">
              <div className="font-bold">رویدادهای پشتیبانی‌شده:</div>
              <ul className="space-y-1 text-slate-600 dark:text-slate-400 text-[11px] list-disc pr-4">
                <li>Push به شاخه اصلی ({config?.branch || "main"})</li>
                <li>ادغام Pull Request (Merged)</li>
                <li>انتشار نسخه جدید (Release Published)</li>
                <li>ایجاد تگ نسخه (Tag Created)</li>
              </ul>
            </div>

            <button
              type="button"
              onClick={handleTestWebhook}
              disabled={!secretStatus?.hasWebhookSecret}
              className="w-full py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-[#E0680E] text-xs font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-45"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>تست امضای HMAC SHA-256 و صف Webhook</span>
            </button>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0d1d29] border border-slate-200 dark:border-slate-700 rounded-2xl p-5 w-full max-w-md space-y-4 text-right">
            <div className="flex items-center gap-2.5">
              <div
                className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                  confirmModal.danger ? "bg-rose-500/10 text-rose-500" : "bg-[#E0680E]/10 text-[#E0680E]"
                }`}
              >
                <AlertTriangle className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-black text-slate-900 dark:text-white">{confirmModal.title}</h3>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{confirmModal.message}</p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold cursor-pointer"
              >
                انصراف
              </button>
              <button
                type="button"
                onClick={async () => {
                  const fn = confirmModal.onConfirm;
                  setConfirmModal(null);
                  await fn();
                }}
                className={`px-4 py-2 rounded-lg text-white text-xs font-bold cursor-pointer ${
                  confirmModal.danger ? "bg-rose-600 hover:bg-rose-700" : "bg-[#E0680E] hover:bg-[#c6580a]"
                }`}
              >
                {confirmModal.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
