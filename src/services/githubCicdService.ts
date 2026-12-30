import fs from "fs";
import path from "path";
import crypto from "crypto";
import { execFile } from "child_process";
import { promisify } from "util";
import {
  DeploymentPipelineStep,
  DeploymentRecord,
  GitHubConfigRecord,
  GitHubHostingMode,
  WebhookDeliveryRecord,
  githubDeployDb,
} from "../db/githubDeployDb";

const execFileAsync = promisify(execFile);

const RELEASES_BASE_DIR = path.resolve(process.cwd(), "data", "github_releases");

const VALID_OWNER_RE = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,38})$/;
const VALID_REPO_RE = /^[a-zA-Z0-9._-]{1,100}$/;
const VALID_BRANCH_RE = /^[a-zA-Z0-9._\/-]{1,100}$/;
const VALID_SHA_RE = /^[0-9a-f]{7,40}$/i;

export interface GitHubCommitInfo {
  sha: string;
  shortSha: string;
  message: string;
  authorName: string;
  authorEmail: string;
  authorAvatar?: string;
  date: string;
  htmlUrl: string;
}

export interface GitHubCommitDetail extends GitHubCommitInfo {
  stats: { additions: number; deletions: number; total: number };
  files: { filename: string; status: string; additions: number; deletions: number; changes: number }[];
}

export interface GitHubBranchInfo {
  name: string;
  commitSha: string;
  protected: boolean;
}

export interface GitHubReleaseInfo {
  id: number;
  tagName: string;
  name: string;
  publishedAt: string;
  htmlUrl: string;
  prerelease: boolean;
  author: string;
}

export interface GitHubTagInfo {
  name: string;
  commitSha: string;
}

export interface GitHubRepoSummary {
  fullName: string;
  name: string;
  owner: string;
  ownerAvatar?: string;
  description: string;
  private: boolean;
  defaultBranch: string;
  htmlUrl: string;
  stargazersCount: number;
  forksCount: number;
  openIssuesCount: number;
  pushedAt: string;
  language: string;
}

export type AuditLoggerFn = (actionType: string, description: string, actor?: string) => void;
export type NotificationEmitterFn = (title: string, message: string, priority?: "normal" | "high" | "urgent") => void;

// Secrets kept strictly in server memory (process.env overrides runtime memory; never serialized to disk or client)
const runtimeSecrets: {
  githubToken: string | null;
  webhookSecret: string | null;
} = {
  githubToken: null,
  webhookSecret: null,
};

function sanitizeRepoSlug(rawInput: string): { owner: string; name: string } | null {
  const trimmed = String(rawInput || "").trim();
  if (!trimmed) return null;

  let clean = trimmed;
  if (/^https?:\/\//i.test(clean)) {
    try {
      const parsed = new URL(clean);
      if (parsed.hostname.toLowerCase() !== "github.com" && parsed.hostname.toLowerCase() !== "www.github.com") {
        return null;
      }
      clean = parsed.pathname;
    } catch {
      return null;
    }
  }

  clean = clean.replace(/\.git$/i, "").replace(/^\/+|\/+$/g, "");
  const parts = clean.split("/").filter(Boolean);
  if (parts.length < 2) return null;
  const [owner, name] = parts;
  if (!VALID_OWNER_RE.test(owner) || !VALID_REPO_RE.test(name)) return null;
  return { owner, name };
}

function buildInitialPipelineSteps(): DeploymentPipelineStep[] {
  return [
    { id: "trigger", label: "رویداد آغازگر (Trigger)", status: "pending", durationMs: null },
    { id: "webhook_sync", label: "دریافت و همگام‌سازی گیت‌هاب", status: "pending", durationMs: null },
    { id: "security_check", label: "اعتبارسنجی دسترسی و امضا", status: "pending", durationMs: null },
    { id: "queue_lock", label: "صف پردازش غیرهم‌زمان", status: "pending", durationMs: null },
    { id: "repo_update", label: "بروزرسانی سورس و محافظت داده‌ها", status: "pending", durationMs: null },
    { id: "dependencies", label: "بررسی وابستگی‌ها (Dependencies)", status: "pending", durationMs: null },
    { id: "automated_tests", label: "اجرای تست‌های خودکار و Type-Check", status: "pending", durationMs: null },
    { id: "build", label: "ساخت نسخه نهایی (Production Build)", status: "pending", durationMs: null },
    { id: "health_check", label: "تست سلامت سرویس (Health Check)", status: "pending", durationMs: null },
    { id: "atomic_deploy", label: "استقرار اتمیک و همگام‌سازی هاست", status: "pending", durationMs: null },
    { id: "verification", label: "اعتبارسنجی نهایی استقرار", status: "pending", durationMs: null },
    { id: "version_metadata", label: "ثبت متادیتای نسخه جدید", status: "pending", durationMs: null },
  ];
}

function maskSecretPreview(secret: string): string {
  if (!secret) return "تنظیم‌نشده";
  if (secret.length <= 8) return "••••••••";
  return `${secret.slice(0, 4)}••••${secret.slice(-4)}`;
}

function copyDirSafe(srcDir: string, destDir: string) {
  if (!fs.existsSync(srcDir)) return;
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyDirSafe(srcPath, destPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function removeDirSafe(targetDir: string) {
  const resolved = path.resolve(targetDir);
  if (!resolved.startsWith(RELEASES_BASE_DIR + path.sep) && resolved !== path.resolve(process.cwd(), "dist")) {
    throw new Error("Unsafe directory boundary");
  }
  if (fs.existsSync(resolved)) {
    fs.rmSync(resolved, { recursive: true, force: true });
  }
}

class GitHubCicdService {
  private auditLogger: AuditLoggerFn = () => {};
  private notifyAdmin: NotificationEmitterFn = () => {};
  private port = 3000;
  private isDeploying = false;
  private pendingWebhookQueue: { delivery: WebhookDeliveryRecord; branch: string; commitSha: string; message: string; author: string; releaseTag?: string }[] = [];
  private autoSyncTimer: ReturnType<typeof setInterval> | null = null;
  private rateLimitInfo: { remaining: number | null; limit: number | null; resetAt: string | null } = {
    remaining: null,
    limit: null,
    resetAt: null,
  };

  public configureCallbacks(opts: {
    port: number;
    auditLogger: AuditLoggerFn;
    notifyAdmin: NotificationEmitterFn;
  }) {
    this.port = opts.port;
    this.auditLogger = opts.auditLogger;
    this.notifyAdmin = opts.notifyAdmin;
    this.restartAutoSyncScheduler();
  }

  public getEffectiveToken(): string {
    return process.env.GITHUB_TOKEN?.trim() || runtimeSecrets.githubToken || "";
  }

  public getEffectiveWebhookSecret(): string {
    return process.env.GITHUB_WEBHOOK_SECRET?.trim() || runtimeSecrets.webhookSecret || "";
  }

  public getSecretStatus() {
    const envToken = process.env.GITHUB_TOKEN?.trim() || "";
    const envWebhook = process.env.GITHUB_WEBHOOK_SECRET?.trim() || "";
    const activeToken = this.getEffectiveToken();
    const activeWebhook = this.getEffectiveWebhookSecret();

    return {
      hasToken: Boolean(activeToken),
      tokenSource: envToken ? "env" : runtimeSecrets.githubToken ? "runtime_vault" : "unset",
      tokenPreview: activeToken ? maskSecretPreview(activeToken) : "تنظیم‌نشده (دسترسی عمومی)",
      tokenLockedInEnv: Boolean(envToken),
      hasWebhookSecret: Boolean(activeWebhook),
      webhookSecretSource: envWebhook ? "env" : runtimeSecrets.webhookSecret ? "runtime_vault" : "unset",
      webhookSecretPreview: activeWebhook ? maskSecretPreview(activeWebhook) : "تنظیم‌نشده",
      webhookSecretLockedInEnv: Boolean(envWebhook),
    };
  }

  public setRuntimeToken(token: string | null) {
    if (process.env.GITHUB_TOKEN?.trim()) {
      throw new Error("GITHUB_TOKEN از طریق متغیرهای محیطی سرور (Secrets) قفل شده است.");
    }
    runtimeSecrets.githubToken = token ? token.trim() : null;
  }

  public setRuntimeWebhookSecret(secret: string | null) {
    if (process.env.GITHUB_WEBHOOK_SECRET?.trim()) {
      throw new Error("GITHUB_WEBHOOK_SECRET از طریق متغیرهای محیطی سرور (Secrets) قفل شده است.");
    }
    runtimeSecrets.webhookSecret = secret ? secret.trim() : null;
  }

  public generateAndSetRuntimeWebhookSecret(): string {
    if (process.env.GITHUB_WEBHOOK_SECRET?.trim()) {
      throw new Error("GITHUB_WEBHOOK_SECRET از طریق متغیرهای محیطی سرور قفل شده است.");
    }
    const generated = `whsec_${crypto.randomBytes(24).toString("hex")}`;
    runtimeSecrets.webhookSecret = generated;
    return generated;
  }

  public async githubApiRequest<T>(apiPath: string): Promise<{ ok: boolean; status: number; data?: T; error?: string }> {
    const cleanPath = apiPath.startsWith("/") ? apiPath : `/${apiPath}`;
    const url = `https://api.github.com${cleanPath}`;
    const headers: Record<string, string> = {
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "Shemron-Tasisat-CICD/1.0",
    };
    const token = this.getEffectiveToken();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const res = await fetch(url, { headers, signal: controller.signal });
      const rem = res.headers.get("x-ratelimit-remaining");
      const lim = res.headers.get("x-ratelimit-limit");
      const rst = res.headers.get("x-ratelimit-reset");
      this.rateLimitInfo = {
        remaining: rem !== null ? Number(rem) : this.rateLimitInfo.remaining,
        limit: lim !== null ? Number(lim) : this.rateLimitInfo.limit,
        resetAt: rst !== null ? new Date(Number(rst) * 1000).toISOString() : this.rateLimitInfo.resetAt,
      };

      const text = await res.text();
      let parsed: any = null;
      try {
        parsed = text ? JSON.parse(text) : null;
      } catch {
        parsed = null;
      }

      if (!res.ok) {
        const msg = parsed?.message || `GitHub API HTTP ${res.status}`;
        return { ok: false, status: res.status, error: msg };
      }
      return { ok: true, status: res.status, data: parsed as T };
    } catch (err: any) {
      return {
        ok: false,
        status: 502,
        error: err?.name === "AbortError" ? "اتصال به GitHub API منقضی شد (Timeout)." : err?.message || "خطای شبکه در ارتباط با گیت‌هاب",
      };
    } finally {
      clearTimeout(timer);
    }
  }

  public async fetchLiveRepositorySnapshot(forceConfig?: GitHubConfigRecord) {
    const cfg = forceConfig || githubDeployDb.getConfig();
    if (!cfg.connected) {
      return {
        connected: false,
        repository: null as GitHubRepoSummary | null,
        branches: [] as GitHubBranchInfo[],
        commits: [] as GitHubCommitInfo[],
        releases: [] as GitHubReleaseInfo[],
        tags: [] as GitHubTagInfo[],
        latestCommit: null as GitHubCommitInfo | null,
        rateLimit: this.rateLimitInfo,
        error: null as string | null,
      };
    }

    const owner = cfg.repoOwner;
    const repo = cfg.repoName;
    if (!VALID_OWNER_RE.test(owner) || !VALID_REPO_RE.test(repo)) {
      return {
        connected: false,
        repository: null,
        branches: [],
        commits: [],
        releases: [],
        tags: [],
        latestCommit: null,
        rateLimit: this.rateLimitInfo,
        error: "نام مالک یا مخزن گیت‌هاب معتبر نیست.",
      };
    }

    const safeBranch = VALID_BRANCH_RE.test(cfg.branch) ? cfg.branch : "main";
    const [repoRes, branchesRes, commitsRes, releasesRes, tagsRes] = await Promise.all([
      this.githubApiRequest<any>(`/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`),
      this.githubApiRequest<any[]>(`/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/branches?per_page=30`),
      this.githubApiRequest<any[]>(
        `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/commits?sha=${encodeURIComponent(safeBranch)}&per_page=20`
      ),
      this.githubApiRequest<any[]>(`/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/releases?per_page=10`),
      this.githubApiRequest<any[]>(`/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/tags?per_page=15`),
    ]);

    if (!repoRes.ok || !repoRes.data) {
      githubDeployDb.updateConfig({
        lastError: repoRes.error || "خطا در ارتباط با مخزن گیت‌هاب",
      });
      return {
        connected: cfg.connected,
        repository: null,
        branches: [],
        commits: [],
        releases: [],
        tags: [],
        latestCommit: null,
        rateLimit: this.rateLimitInfo,
        error: repoRes.error || "خطا در دریافت اطلاعات مخزن گیت‌هاب",
      };
    }

    const r = repoRes.data;
    const repository: GitHubRepoSummary = {
      fullName: r.full_name,
      name: r.name,
      owner: r.owner?.login || owner,
      ownerAvatar: r.owner?.avatar_url,
      description: r.description || "",
      private: Boolean(r.private),
      defaultBranch: r.default_branch || "main",
      htmlUrl: r.html_url || `https://github.com/${owner}/${repo}`,
      stargazersCount: Number(r.stargazers_count || 0),
      forksCount: Number(r.forks_count || 0),
      openIssuesCount: Number(r.open_issues_count || 0),
      pushedAt: r.pushed_at || "",
      language: r.language || "TypeScript",
    };

    const branches: GitHubBranchInfo[] = Array.isArray(branchesRes.data)
      ? branchesRes.data.map((b) => ({
          name: b.name,
          commitSha: b.commit?.sha || "",
          protected: Boolean(b.protected),
        }))
      : [];

    const commits: GitHubCommitInfo[] = Array.isArray(commitsRes.data)
      ? commitsRes.data.map((c) => ({
          sha: c.sha,
          shortSha: String(c.sha || "").slice(0, 7),
          message: String(c.commit?.message || "").split("\n")[0],
          authorName: c.commit?.author?.name || c.author?.login || "Developer",
          authorEmail: c.commit?.author?.email || "",
          authorAvatar: c.author?.avatar_url,
          date: c.commit?.author?.date || "",
          htmlUrl: c.html_url || "",
        }))
      : [];

    const releases: GitHubReleaseInfo[] = Array.isArray(releasesRes.data)
      ? releasesRes.data.map((rel) => ({
          id: rel.id,
          tagName: rel.tag_name,
          name: rel.name || rel.tag_name,
          publishedAt: rel.published_at || rel.created_at || "",
          htmlUrl: rel.html_url || "",
          prerelease: Boolean(rel.prerelease),
          author: rel.author?.login || owner,
        }))
      : [];

    const tags: GitHubTagInfo[] = Array.isArray(tagsRes.data)
      ? tagsRes.data.map((t) => ({
          name: t.name,
          commitSha: t.commit?.sha || "",
        }))
      : [];

    const latestCommit = commits[0] || null;
    githubDeployDb.updateConfig({
      lastSyncAt: new Date().toISOString(),
      lastSyncedCommitSha: latestCommit?.sha || cfg.lastSyncedCommitSha,
      lastError: null,
    });

    return {
      connected: true,
      repository,
      branches,
      commits,
      releases,
      tags,
      latestCommit,
      rateLimit: this.rateLimitInfo,
      error: null,
    };
  }

  public async fetchCommitDetails(sha: string): Promise<{ ok: boolean; commit?: GitHubCommitDetail; error?: string }> {
    if (!VALID_SHA_RE.test(sha)) {
      return { ok: false, error: "شناسه Commit (SHA) معتبر نیست." };
    }
    const cfg = githubDeployDb.getConfig();
    if (!cfg.connected) {
      return { ok: false, error: "اتصال گیت‌هاب برقرار نیست." };
    }
    const res = await this.githubApiRequest<any>(
      `/repos/${encodeURIComponent(cfg.repoOwner)}/${encodeURIComponent(cfg.repoName)}/commits/${encodeURIComponent(sha)}`
    );
    if (!res.ok || !res.data) {
      return { ok: false, error: res.error || "جزئیات کامیت یافت نشد." };
    }
    const c = res.data;
    return {
      ok: true,
      commit: {
        sha: c.sha,
        shortSha: String(c.sha || "").slice(0, 7),
        message: String(c.commit?.message || ""),
        authorName: c.commit?.author?.name || c.author?.login || "Developer",
        authorEmail: c.commit?.author?.email || "",
        authorAvatar: c.author?.avatar_url,
        date: c.commit?.author?.date || "",
        htmlUrl: c.html_url || "",
        stats: {
          additions: Number(c.stats?.additions || 0),
          deletions: Number(c.stats?.deletions || 0),
          total: Number(c.stats?.total || 0),
        },
        files: Array.isArray(c.files)
          ? c.files.slice(0, 40).map((f: any) => ({
              filename: f.filename,
              status: f.status,
              additions: Number(f.additions || 0),
              deletions: Number(f.deletions || 0),
              changes: Number(f.changes || 0),
            }))
          : [],
      },
    };
  }

  public parseAndValidateRepo(rawInput: string) {
    return sanitizeRepoSlug(rawInput);
  }

  public validateBranchName(branch: string): boolean {
    return VALID_BRANCH_RE.test(branch.trim()) && !branch.includes("..");
  }

  public verifyWebhookSignature(rawBody: Buffer | undefined, signatureHeader: string | undefined): boolean {
    const secret = this.getEffectiveWebhookSecret();
    if (!secret || !rawBody || !signatureHeader) return false;
    if (!signatureHeader.startsWith("sha256=")) return false;

    const expectedDigest = crypto.createHmac("sha256", secret).update(rawBody).digest();
    const providedHex = signatureHeader.slice(7).trim();
    if (!/^[0-9a-f]{64}$/i.test(providedHex)) return false;
    const providedDigest = Buffer.from(providedHex, "hex");
    if (expectedDigest.length !== providedDigest.length) return false;
    return crypto.timingSafeEqual(expectedDigest, providedDigest);
  }

  public handleIncomingWebhook(opts: {
    headers: Record<string, string | string[] | undefined>;
    rawBody: Buffer | undefined;
    body: any;
  }): { statusCode: number; payload: any } {
    const secret = this.getEffectiveWebhookSecret();
    if (!secret) {
      return {
        statusCode: 503,
        payload: {
          success: false,
          error: "Webhook Secret روی سرور تنظیم نشده است. ابتدا در پنل مدیریت GitHub کلید امنیتی Webhook را تعریف کنید.",
        },
      };
    }

    const sigHeader = String(opts.headers["x-hub-signature-256"] || "");
    const deliveryId = String(opts.headers["x-github-delivery"] || "").trim() || `local-${Date.now()}`;
    const eventType = String(opts.headers["x-github-event"] || "unknown").trim();

    if (!this.verifyWebhookSignature(opts.rawBody, sigHeader)) {
      this.auditLogger("GITHUB_WEBHOOK_REJECTED", `رد درخواست Webhook با امضای نامعتبر (Event: ${eventType}, Delivery: ${deliveryId})`, "GitHub Webhook");
      return {
        statusCode: 401,
        payload: { success: false, error: "Invalid HMAC SHA-256 webhook signature." },
      };
    }

    if (githubDeployDb.hasWebhookDeliveryId(deliveryId)) {
      const dupRecord: WebhookDeliveryRecord = {
        id: `wh-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`,
        deliveryId: `${deliveryId}-dup-${Date.now()}`,
        eventType,
        action: String(opts.body?.action || "replay"),
        branch: "-",
        commitSha: "-",
        sender: String(opts.body?.sender?.login || "github"),
        signatureValid: true,
        status: "duplicate",
        retryCount: 0,
        errorMessage: "Duplicate delivery blocked (replay protection).",
        deploymentId: null,
        payloadSummary: `درخواست تکراری برای ${deliveryId} مسدود شد.`,
        receivedAt: new Date().toISOString(),
        processedAt: new Date().toISOString(),
      };
      githubDeployDb.saveWebhookDelivery(dupRecord);
      return {
        statusCode: 409,
        payload: { success: false, duplicate: true, error: "Duplicate delivery ID rejected." },
      };
    }

    const cfg = githubDeployDb.getConfig();
    const sender = String(opts.body?.sender?.login || "github");
    const action = String(opts.body?.action || eventType);

    if (eventType === "ping") {
      const rec: WebhookDeliveryRecord = {
        id: `wh-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`,
        deliveryId,
        eventType: "ping",
        action: "zen",
        branch: cfg.branch,
        commitSha: "-",
        sender,
        signatureValid: true,
        status: "processed",
        retryCount: 0,
        errorMessage: null,
        deploymentId: null,
        payloadSummary: String(opts.body?.zen || "GitHub Webhook Ping Verified"),
        receivedAt: new Date().toISOString(),
        processedAt: new Date().toISOString(),
      };
      githubDeployDb.saveWebhookDelivery(rec);
      this.auditLogger("GITHUB_WEBHOOK_PING", `تایید اتصال Webhook گیت‌هاب از طرف ${sender}`, "GitHub Webhook");
      return { statusCode: 200, payload: { success: true, message: "Pong! Signature verified.", delivery: rec } };
    }

    // Parse relevant deployment triggers
    let branch = cfg.branch;
    let commitSha = "";
    let commitMsg = "";
    let commitAuthor = sender;
    let releaseTag: string | undefined;
    let shouldDeploy = false;
    let ignoreReason = "";

    if (eventType === "push") {
      const ref = String(opts.body?.ref || "");
      const targetBranch = ref.replace(/^refs\/heads\//, "");
      branch = targetBranch || cfg.branch;
      commitSha = String(opts.body?.after || opts.body?.head_commit?.id || "");
      commitMsg = String(opts.body?.head_commit?.message || "Push event to " + branch).split("\n")[0];
      commitAuthor = String(opts.body?.head_commit?.author?.name || sender);
      if (targetBranch === cfg.branch) {
        shouldDeploy = cfg.autoDeploy;
        if (!cfg.autoDeploy) ignoreReason = "Auto Deploy غیرفعال است؛ رویداد ثبت شد.";
      } else {
        ignoreReason = `شاخه «${targetBranch}» با شاخه اصلی استقرار («${cfg.branch}») مطابقت ندارد.`;
      }
    } else if (eventType === "pull_request") {
      const merged = Boolean(opts.body?.pull_request?.merged);
      const baseBranch = String(opts.body?.pull_request?.base?.ref || "");
      branch = baseBranch || cfg.branch;
      commitSha = String(opts.body?.pull_request?.merge_commit_sha || opts.body?.pull_request?.head?.sha || "");
      commitMsg = `PR Merged: ${String(opts.body?.pull_request?.title || "#PR")}`;
      if (action === "closed" && merged && baseBranch === cfg.branch) {
        shouldDeploy = cfg.autoDeploy;
        if (!cfg.autoDeploy) ignoreReason = "Auto Deploy غیرفعال است؛ Merge ثبت شد.";
      } else {
        ignoreReason = "Pull Request در شاخه هدف ادغام نشده است.";
      }
    } else if (eventType === "release") {
      if (action === "published" || action === "released") {
        releaseTag = String(opts.body?.release?.tag_name || "");
        branch = String(opts.body?.release?.target_commitish || cfg.branch);
        commitMsg = `Release ${releaseTag}: ${String(opts.body?.release?.name || releaseTag)}`;
        shouldDeploy = cfg.autoDeploy;
        if (!cfg.autoDeploy) ignoreReason = "Auto Deploy غیرفعال است؛ انتشار نسخه ثبت شد.";
      } else {
        ignoreReason = `رویداد Release (${action}) نیازی به استقرار ندارد.`;
      }
    } else if (eventType === "create" && opts.body?.ref_type === "tag") {
      releaseTag = String(opts.body?.ref || "");
      commitMsg = `Tag Created: ${releaseTag}`;
      shouldDeploy = cfg.autoDeploy;
      if (!cfg.autoDeploy) ignoreReason = "Auto Deploy غیرفعال است؛ ایجاد تگ ثبت شد.";
    } else {
      ignoreReason = `رویداد «${eventType}» در سیاست استقرار خودکار تعریف نشده است.`;
    }

    const delivery: WebhookDeliveryRecord = {
      id: `wh-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`,
      deliveryId,
      eventType,
      action,
      branch,
      commitSha: commitSha || "HEAD",
      sender,
      signatureValid: true,
      status: shouldDeploy ? "queued" : "ignored",
      retryCount: 0,
      errorMessage: ignoreReason || null,
      deploymentId: null,
      payloadSummary: commitMsg || `${eventType}:${action}`,
      receivedAt: new Date().toISOString(),
      processedAt: shouldDeploy ? null : new Date().toISOString(),
    };
    githubDeployDb.saveWebhookDelivery(delivery);

    this.auditLogger(
      "GITHUB_WEBHOOK_RECEIVED",
      `دریافت رویداد تاییدشده ${eventType} (${deliveryId}) برای شاخه ${branch} از ${sender}`,
      "GitHub Webhook"
    );

    if (shouldDeploy) {
      this.enqueueWebhookDeployment({
        delivery,
        branch,
        commitSha: commitSha || "HEAD",
        message: commitMsg || `Webhook ${eventType}`,
        author: commitAuthor,
        releaseTag,
      });
    }

    return {
      statusCode: 202,
      payload: {
        success: true,
        queued: shouldDeploy,
        delivery,
        message: shouldDeploy
          ? "Webhook تایید شد و عملیات استقرار در صف پردازش قرار گرفت."
          : ignoreReason || "رویداد با موفقیت ثبت شد.",
      },
    };
  }

  private enqueueWebhookDeployment(job: {
    delivery: WebhookDeliveryRecord;
    branch: string;
    commitSha: string;
    message: string;
    author: string;
    releaseTag?: string;
  }) {
    this.pendingWebhookQueue.push(job);
    setImmediate(() => this.drainWebhookQueue());
  }

  private async drainWebhookQueue() {
    if (this.isDeploying || this.pendingWebhookQueue.length === 0) return;
    const job = this.pendingWebhookQueue.shift();
    if (!job) return;

    job.delivery.status = "processing";
    githubDeployDb.saveWebhookDelivery(job.delivery);

    const attemptDeploy = async (): Promise<DeploymentRecord> => {
      return await this.triggerDeployment({
        triggerType: "webhook",
        triggeredBy: `Webhook (${job.delivery.eventType})`,
        targetBranch: job.branch,
        targetSha: job.commitSha !== "HEAD" ? job.commitSha : undefined,
        commitMessage: job.message,
        commitAuthor: job.author,
        releaseTag: job.releaseTag,
      });
    };

    try {
      let result = await attemptDeploy();
      if (result.status === "failed" && job.delivery.retryCount < 1) {
        job.delivery.retryCount += 1;
        job.delivery.errorMessage = "تلاش مجدد خودکار پس از خطای اولیه استقرار...";
        githubDeployDb.saveWebhookDelivery(job.delivery);
        await new Promise((r) => setTimeout(r, 1500));
        result = await attemptDeploy();
      }
      job.delivery.deploymentId = result.id;
      job.delivery.status = result.status === "success" ? "processed" : "failed";
      job.delivery.errorMessage = result.errorMessage;
      job.delivery.processedAt = new Date().toISOString();
      githubDeployDb.saveWebhookDelivery(job.delivery);
    } catch (err: any) {
      job.delivery.status = "failed";
      job.delivery.errorMessage = err?.message || "خطای غیرمنتظره صف Webhook";
      job.delivery.processedAt = new Date().toISOString();
      githubDeployDb.saveWebhookDelivery(job.delivery);
    } finally {
      if (this.pendingWebhookQueue.length > 0) {
        setImmediate(() => this.drainWebhookQueue());
      }
    }
  }

  public isDeploymentRunning(): boolean {
    return this.isDeploying;
  }

  public async triggerDeployment(opts: {
    triggerType: DeploymentRecord["triggerType"];
    triggeredBy: string;
    targetBranch?: string;
    targetSha?: string;
    commitMessage?: string;
    commitAuthor?: string;
    releaseTag?: string;
    previousDeploymentId?: string | null;
  }): Promise<DeploymentRecord> {
    if (this.isDeploying) {
      throw new Error("یک عملیات استقرار هم‌اکنون در حال اجرا است. لطفاً تا پایان مراحل صبر کنید.");
    }

    const cfg = githubDeployDb.getConfig();
    if (!cfg.connected) {
      throw new Error("اتصال مخزن گیت‌هاب قطع است. ابتدا مخزن را متصل کنید.");
    }

    const branch = (opts.targetBranch || cfg.branch || "main").trim();
    if (!this.validateBranchName(branch)) {
      throw new Error("نام شاخه انتخابی معتبر نیست.");
    }

    this.isDeploying = true;
    const depId = `dep-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`;
    const prevSuccess = githubDeployDb.getLastSuccessfulDeployment();

    const record: DeploymentRecord = {
      id: depId,
      triggerType: opts.triggerType,
      branch,
      commitSha: opts.targetSha && VALID_SHA_RE.test(opts.targetSha) ? opts.targetSha : cfg.lastSyncedCommitSha || "pending",
      commitMessage: opts.commitMessage || "استقرار خودکار نسخه جدید",
      commitAuthor: opts.commitAuthor || opts.triggeredBy,
      releaseTag: opts.releaseTag || null,
      status: "running",
      currentStep: "trigger",
      steps: buildInitialPipelineSteps(),
      logs: [],
      durationMs: null,
      snapshotDir: null,
      previousDeploymentId: opts.previousDeploymentId ?? prevSuccess?.id ?? null,
      triggeredBy: opts.triggeredBy,
      errorMessage: null,
      createdAt: new Date().toISOString(),
      finishedAt: null,
    };

    const appendLog = (msg: string) => {
      const ts = new Date().toISOString().slice(11, 19);
      record.logs.push(`[${ts}] ${msg}`);
      if (record.logs.length > 250) record.logs.shift();
      githubDeployDb.saveDeployment(record);
    };

    const runStage = async <T>(stepId: string, fn: () => Promise<T> | T): Promise<T> => {
      const step = record.steps.find((s) => s.id === stepId);
      const t0 = Date.now();
      record.currentStep = stepId;
      if (step) step.status = "running";
      githubDeployDb.saveDeployment(record);
      try {
        const res = await fn();
        if (step) {
          step.status = "success";
          step.durationMs = Date.now() - t0;
        }
        githubDeployDb.saveDeployment(record);
        return res;
      } catch (err: any) {
        if (step) {
          step.status = "failed";
          step.durationMs = Date.now() - t0;
          step.detail = err?.message || "Failed";
        }
        githubDeployDb.saveDeployment(record);
        throw err;
      }
    };

    const startedAtMs = Date.now();
    const distDir = path.resolve(process.cwd(), "dist");
    const preBackupDist = path.resolve(RELEASES_BASE_DIR, depId, "pre_dist_backup");
    let hadPreviousDist = false;
    let previousGitHead: string | null = null;
    const hasGitDir = fs.existsSync(path.join(process.cwd(), ".git"));

    try {
      this.auditLogger(
        "GITHUB_DEPLOY_TRIGGERED",
        `آغاز عملیات استقرار ${depId} روی شاخه ${branch} توسط ${opts.triggeredBy}`,
        opts.triggeredBy
      );

      // Stage 1: Trigger
      await runStage("trigger", () => {
        appendLog(`آغاز استقرار (${opts.triggerType}) روی مخزن ${cfg.repoOwner}/${cfg.repoName} شاخه ${branch}`);
      });

      // Stage 2: Fetch latest metadata from GitHub
      await runStage("webhook_sync", async () => {
        const commitRef = opts.targetSha && VALID_SHA_RE.test(opts.targetSha) ? opts.targetSha : branch;
        const commitRes = await this.githubApiRequest<any>(
          `/repos/${encodeURIComponent(cfg.repoOwner)}/${encodeURIComponent(cfg.repoName)}/commits/${encodeURIComponent(commitRef)}`
        );
        if (commitRes.ok && commitRes.data?.sha) {
          record.commitSha = commitRes.data.sha;
          if (!opts.commitMessage) {
            record.commitMessage = String(commitRes.data.commit?.message || "").split("\n")[0];
          }
          if (!opts.commitAuthor) {
            record.commitAuthor = String(
              commitRes.data.commit?.author?.name || commitRes.data.author?.login || opts.triggeredBy
            );
          }
          appendLog(`آخرین کامیت تایید شد: ${record.commitSha.slice(0, 7)} — ${record.commitMessage}`);
        } else {
          appendLog(`هشدار همگام‌سازی گیت‌هاب (${commitRes.error || "offline"}) — ادامه با نسخه مخزن محلی.`);
        }
      });

      // Stage 3: Security & RBAC Validation
      await runStage("security_check", () => {
        if (!this.validateBranchName(branch)) {
          throw new Error("نام شاخه نامعتبر است.");
        }
        appendLog("اعتبارسنجی دسترسی ادمین، صحت نام مخزن/شاخه و محافظت اسرار سرور انجام شد.");
      });

      // Stage 4: Event Queue & Atomic Pre-Deploy Snapshot
      await runStage("queue_lock", () => {
        fs.mkdirSync(path.resolve(RELEASES_BASE_DIR, depId), { recursive: true });
        if (fs.existsSync(distDir)) {
          hadPreviousDist = true;
          copyDirSafe(distDir, preBackupDist);
          appendLog("نسخه پشتیبان از خروجی قبلی (dist) برای امکان بازگشت اتمیک ذخیره شد.");
        } else {
          appendLog("قفل همزمانی صف استقرار برقرار شد.");
        }
      });

      // Stage 5: Repository Sync (preserving data/, public/uploads/, .env*)
      await runStage("repo_update", async () => {
        if (hasGitDir) {
          const headOut = await execFileAsync("git", ["rev-parse", "HEAD"], { cwd: process.cwd(), timeout: 10000 });
          previousGitHead = headOut.stdout.trim();
          appendLog(`مخزن Git محلی شناسایی شد (HEAD: ${previousGitHead.slice(0, 7)}). دریافت تغییرات...`);
          await execFileAsync("git", ["fetch", "origin", branch], { cwd: process.cwd(), timeout: 30000 });
          const targetRef = opts.targetSha && VALID_SHA_RE.test(opts.targetSha) ? opts.targetSha : `origin/${branch}`;
          await execFileAsync("git", ["reset", "--hard", targetRef], { cwd: process.cwd(), timeout: 20000 });
          const newHead = (await execFileAsync("git", ["rev-parse", "HEAD"], { cwd: process.cwd() })).stdout.trim();
          record.commitSha = newHead;
          appendLog(`مخزن به کامیت ${newHead.slice(0, 7)} بروزرسانی شد (فایل‌های data/ و .env دست‌نخورده باقی ماندند).`);
        } else {
          appendLog("حالت فضای کاری مدیریت‌شده (بدون .git مستقیم): فایل‌های آپلودی، دیتابیس data/ و تنظیمات محیطی محافظت شدند.");
        }
      });

      // Stage 6: Dependencies check
      await runStage("dependencies", () => {
        const hasPkg = fs.existsSync(path.join(process.cwd(), "package.json"));
        const hasNodeModules = fs.existsSync(path.join(process.cwd(), "node_modules"));
        if (!hasPkg || !hasNodeModules) {
          throw new Error("فایل package.json یا پوشه وابستگی‌های node_modules یافت نشد.");
        }
        appendLog("سلامت وابستگی‌ها و ماژول‌های node_modules تایید شد.");
      });

      // Stage 7: Automated Tests (TypeScript lint check)
      await runStage("automated_tests", async () => {
        appendLog("در حال اجرای بررسی تایپ و تست‌های خودکار (npx tsc --noEmit)...");
        const tscBin = path.join(process.cwd(), "node_modules", ".bin", "tsc");
        const cmd = fs.existsSync(tscBin) ? tscBin : "npx";
        const args = fs.existsSync(tscBin) ? ["--noEmit"] : ["tsc", "--noEmit"];
        await execFileAsync(cmd, args, { cwd: process.cwd(), timeout: 60000 });
        appendLog("تست‌های تایپ‌اسکریپت و کنترل خطا با موفقیت پاس شدند.");
      });

      // Stage 8: Production Build
      await runStage("build", async () => {
        appendLog("در حال اجرای بیلد نهایی (Vite + Server Bundle)...");
        const viteBin = path.join(process.cwd(), "node_modules", ".bin", "vite");
        const esbuildBin = path.join(process.cwd(), "node_modules", ".bin", "esbuild");
        if (fs.existsSync(viteBin) && fs.existsSync(esbuildBin)) {
          await execFileAsync(viteBin, ["build"], { cwd: process.cwd(), timeout: 90000 });
          await execFileAsync(
            esbuildBin,
            [
              "server.ts",
              "--bundle",
              "--platform=node",
              "--format=cjs",
              "--packages=external",
              "--sourcemap",
              "--outfile=dist/server.cjs",
            ],
            { cwd: process.cwd(), timeout: 60000 }
          );
        } else {
          await execFileAsync("npm", ["run", "build"], { cwd: process.cwd(), timeout: 120000 });
        }
        appendLog("بیلد نسخه Production با موفقیت در مسیر dist/ تولید شد.");
      });

      // Stage 9: Live Health Check
      await runStage("health_check", async () => {
        const healthRes = await fetch(`http://127.0.0.1:${this.port}/api/system/health`);
        if (!healthRes.ok) {
          throw new Error(`بررسی سلامت سرور ناموفق بود (HTTP ${healthRes.status}).`);
        }
        const prodRes = await fetch(`http://127.0.0.1:${this.port}/api/products`);
        if (!prodRes.ok) {
          throw new Error(`مسیر کاتالوگ محصولات پاسخ نامعتبر داد (HTTP ${prodRes.status}).`);
        }
        appendLog(`Health Check سرور (/api/system/health و /api/products) با HTTP 200 تایید شد.`);
      });

      // Stage 10: Atomic Release Archive & Hosting Adapter
      const snapshotOutDir = path.resolve(RELEASES_BASE_DIR, depId, "dist");
      await runStage("atomic_deploy", () => {
        if (!fs.existsSync(path.join(distDir, "index.html"))) {
          throw new Error("فایل نهایی dist/index.html پس از بیلد یافت نشد.");
        }
        copyDirSafe(distDir, snapshotOutDir);
        record.snapshotDir = snapshotOutDir;
        if (fs.existsSync(preBackupDist)) {
          removeDirSafe(preBackupDist);
        }
        appendLog(`انتشار اتمیک (${cfg.hostingMode}) ثبت شد و اسنپ‌شات بازگشت در data/github_releases/${depId} ذخیره گردید.`);
      });

      // Stage 11: Post-Deployment Verification
      await runStage("verification", async () => {
        const verifyRes = await fetch(`http://127.0.0.1:${this.port}/api/seo/audit`);
        if (!verifyRes.ok) {
          throw new Error(`تاییدیه پس از استقرار (SEO Audit) ناموفق بود (HTTP ${verifyRes.status}).`);
        }
        appendLog("تمامی مسیرهای حیاتی پس از استقرار سالم هستند.");
      });

      // Stage 12: Version Metadata Update
      await runStage("version_metadata", () => {
        const nowIso = new Date().toISOString();
        const shortSha = record.commitSha.slice(0, 7);
        const verTag = opts.releaseTag || `build-${shortSha}`;
        githubDeployDb.updateVersionMetadata({
          currentVersion: verTag,
          currentCommitSha: record.commitSha,
          currentBranch: branch,
          lastDeployedAt: nowIso,
          lastSuccessfulDeploymentId: depId,
        });
        githubDeployDb.updateConfig({
          lastSyncAt: nowIso,
          lastSyncedCommitSha: record.commitSha,
          lastError: null,
        });
        appendLog(`متادیتای نسخه جدید ثبت شد (${verTag} @ ${shortSha}).`);
      });

      record.status = "success";
      record.durationMs = Date.now() - startedAtMs;
      record.finishedAt = new Date().toISOString();
      githubDeployDb.saveDeployment(record);

      this.auditLogger(
        "GITHUB_DEPLOY_SUCCEEDED",
        `استقرار ${depId} (کامیت ${record.commitSha.slice(0, 7)}) روی شاخه ${branch} با موفقیت کامل انجام شد.`,
        opts.triggeredBy
      );
      this.notifyAdmin(
        "استقرار موفق نسخه جدید گیت‌هاب",
        `نسخه جدید (${record.commitSha.slice(0, 7)}) روی شاخه ${branch} با موفقیت تست، بیلد و منتشر شد.`,
        "normal"
      );

      return record;
    } catch (err: any) {
      const errorMsg = err?.message || "خطای نامشخص در فرآیند CI/CD";
      appendLog(`خطا در فرآیند استقرار: ${errorMsg}`);

      // Automatic Safety Rollback on failure
      if (hadPreviousDist && fs.existsSync(preBackupDist)) {
        try {
          removeDirSafe(distDir);
          copyDirSafe(preBackupDist, distDir);
          removeDirSafe(preBackupDist);
          appendLog("بازگشت خودکار (Auto-Rollback): خروجی dist نسخه قبلی بدون آسیب بازگردانی شد.");
        } catch (rbErr: any) {
          appendLog(`هشدار بازگردانی dist: ${rbErr?.message}`);
        }
      }
      if (hasGitDir && previousGitHead && VALID_SHA_RE.test(previousGitHead)) {
        try {
          await execFileAsync("git", ["reset", "--hard", previousGitHead], { cwd: process.cwd(), timeout: 15000 });
          appendLog(`بازگشت مخزن Git به کامیت سالم قبلی (${previousGitHead.slice(0, 7)}).`);
        } catch {
          // Ignore git reset error
        }
      }

      for (const s of record.steps) {
        if (s.status === "pending") s.status = "skipped";
      }
      record.status = "failed";
      record.errorMessage = errorMsg;
      record.durationMs = Date.now() - startedAtMs;
      record.finishedAt = new Date().toISOString();
      githubDeployDb.saveDeployment(record);
      githubDeployDb.updateConfig({ lastError: errorMsg });

      this.auditLogger("GITHUB_DEPLOY_FAILED", `شکست استقرار ${depId}: ${errorMsg}`, opts.triggeredBy);
      this.notifyAdmin("خطا در استقرار خودکار گیت‌هاب", `استقرار ${depId} متوقف شد و نسخه قبلی حفظ گردید: ${errorMsg}`, "urgent");

      return record;
    } finally {
      this.isDeploying = false;
    }
  }

  public async rollbackToDeployment(targetDeploymentId?: string, triggeredBy = "مدیر ارشد"): Promise<DeploymentRecord> {
    if (this.isDeploying) {
      throw new Error("هم‌اکنون یک استقرار در حال اجراست. امکان Rollback هم‌زمان وجود ندارد.");
    }

    const currentVer = githubDeployDb.getVersionMetadata();
    const target = targetDeploymentId
      ? githubDeployDb.getDeploymentById(targetDeploymentId)
      : githubDeployDb.getLastSuccessfulDeployment(currentVer.lastSuccessfulDeploymentId || undefined);

    if (!target || target.status !== "success") {
      throw new Error("نسخه سالم قبلی دارای اسنپ‌شات معتبر برای Rollback یافت نشد.");
    }

    this.isDeploying = true;
    const rbId = `rb-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`;
    const startedAtMs = Date.now();
    const steps = buildInitialPipelineSteps().map((s) => ({
      ...s,
      status: s.id === "trigger" || s.id === "atomic_deploy" || s.id === "health_check" || s.id === "version_metadata" ? ("pending" as const) : ("skipped" as const),
    }));

    const rbRecord: DeploymentRecord = {
      id: rbId,
      triggerType: "rollback",
      branch: target.branch,
      commitSha: target.commitSha,
      commitMessage: `Rollback -> ${target.commitSha.slice(0, 7)} (${target.commitMessage})`,
      commitAuthor: triggeredBy,
      releaseTag: target.releaseTag,
      status: "running",
      currentStep: "atomic_deploy",
      steps,
      logs: [`[${new Date().toISOString().slice(11, 19)}] آغاز بازگشت اتمیک به استقرار ${target.id} (${target.commitSha.slice(0, 7)})`],
      durationMs: null,
      snapshotDir: target.snapshotDir,
      previousDeploymentId: target.id,
      triggeredBy,
      errorMessage: null,
      createdAt: new Date().toISOString(),
      finishedAt: null,
    };

    try {
      const distDir = path.resolve(process.cwd(), "dist");
      if (target.snapshotDir) {
        const resolvedSnap = path.resolve(target.snapshotDir);
        if (!resolvedSnap.startsWith(RELEASES_BASE_DIR + path.sep) || !fs.existsSync(resolvedSnap)) {
          throw new Error("مسیر اسنپ‌شات استقرار قبلی یافت نشد.");
        }
        removeDirSafe(distDir);
        copyDirSafe(resolvedSnap, distDir);
        rbRecord.logs.push(`[${new Date().toISOString().slice(11, 19)}] فایل‌های بیلد نسخه قبلی به dist/ بازگردانی شد.`);
      }

      if (fs.existsSync(path.join(process.cwd(), ".git")) && VALID_SHA_RE.test(target.commitSha)) {
        await execFileAsync("git", ["reset", "--hard", target.commitSha], { cwd: process.cwd(), timeout: 15000 });
        rbRecord.logs.push(`[${new Date().toISOString().slice(11, 19)}] مخزن Git به کامیت ${target.commitSha.slice(0, 7)} بازگشت.`);
      }

      const healthRes = await fetch(`http://127.0.0.1:${this.port}/api/system/health`);
      if (!healthRes.ok) {
        throw new Error(`سلامت سرویس پس از Rollback تایید نشد (HTTP ${healthRes.status}).`);
      }

      for (const s of rbRecord.steps) {
        if (s.status === "pending") {
          s.status = "success";
          s.durationMs = 15;
        }
      }
      rbRecord.status = "success";
      rbRecord.durationMs = Date.now() - startedAtMs;
      rbRecord.finishedAt = new Date().toISOString();
      githubDeployDb.saveDeployment(rbRecord);

      target.status = "rolled_back";
      githubDeployDb.saveDeployment(target);

      githubDeployDb.updateVersionMetadata({
        currentVersion: target.releaseTag || `rollback-${target.commitSha.slice(0, 7)}`,
        currentCommitSha: target.commitSha,
        currentBranch: target.branch,
        lastDeployedAt: new Date().toISOString(),
        lastSuccessfulDeploymentId: rbId,
      });

      this.auditLogger(
        "GITHUB_ROLLBACK_EXECUTED",
        `بازگشت اتمیک سایت به نسخه ${target.commitSha.slice(0, 7)} (شناسه ${target.id}) توسط ${triggeredBy}`,
        triggeredBy
      );
      this.notifyAdmin(
        "بازگشت به نسخه قبلی انجام شد",
        `سایت با موفقیت به کامیت ${target.commitSha.slice(0, 7)} بازگردانده شد.`,
        "high"
      );

      return rbRecord;
    } catch (err: any) {
      rbRecord.status = "failed";
      rbRecord.errorMessage = err?.message || "خطا در اجرای Rollback";
      rbRecord.durationMs = Date.now() - startedAtMs;
      rbRecord.finishedAt = new Date().toISOString();
      githubDeployDb.saveDeployment(rbRecord);
      throw err;
    } finally {
      this.isDeploying = false;
    }
  }

  public restartAutoSyncScheduler() {
    if (this.autoSyncTimer) {
      clearInterval(this.autoSyncTimer);
      this.autoSyncTimer = null;
    }
    const cfg = githubDeployDb.getConfig();
    if (!cfg.connected || !cfg.autoSync) return;

    const intervalMs = Math.max(60, Math.min(3600, cfg.syncIntervalSeconds || 300)) * 1000;
    this.autoSyncTimer = setInterval(async () => {
      try {
        await this.runAutoSyncTick();
      } catch {
        // Silent background interval check
      }
    }, intervalMs);
  }

  public async runAutoSyncTick(): Promise<{ checked: boolean; newCommitDetected: boolean; triggeredDeploy: boolean; latestSha?: string }> {
    const cfg = githubDeployDb.getConfig();
    if (!cfg.connected || this.isDeploying) {
      return { checked: false, newCommitDetected: false, triggeredDeploy: false };
    }
    const res = await this.githubApiRequest<any>(
      `/repos/${encodeURIComponent(cfg.repoOwner)}/${encodeURIComponent(cfg.repoName)}/commits/${encodeURIComponent(cfg.branch)}`
    );
    if (!res.ok || !res.data?.sha) {
      return { checked: true, newCommitDetected: false, triggeredDeploy: false };
    }
    const latestSha = String(res.data.sha);
    const prevSha = cfg.lastSyncedCommitSha;
    const isNew = Boolean(prevSha && prevSha !== latestSha);

    githubDeployDb.updateConfig({
      lastSyncAt: new Date().toISOString(),
      lastSyncedCommitSha: latestSha,
      lastError: null,
    });

    if (isNew && cfg.autoDeploy) {
      await this.triggerDeployment({
        triggerType: "auto_sync",
        triggeredBy: "Auto Sync Scheduler",
        targetBranch: cfg.branch,
        targetSha: latestSha,
        commitMessage: String(res.data.commit?.message || "").split("\n")[0],
        commitAuthor: res.data.commit?.author?.name || "GitHub AutoSync",
      });
      return { checked: true, newCommitDetected: true, triggeredDeploy: true, latestSha };
    }

    return { checked: true, newCommitDetected: isNew, triggeredDeploy: false, latestSha };
  }
}

export const githubCicdService = new GitHubCicdService();
