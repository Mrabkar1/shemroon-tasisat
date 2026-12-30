import fs from "fs";
import path from "path";
import { createRequire } from "module";

export type GitHubHostingMode = "auto" | "node" | "docker" | "vps-atomic" | "cpanel-git";

export interface GitHubConfigRecord {
  connected: boolean;
  repoOwner: string;
  repoName: string;
  repoUrl: string;
  branch: string;
  autoSync: boolean;
  autoDeploy: boolean;
  syncIntervalSeconds: number;
  hostingMode: GitHubHostingMode;
  webhookEvents: string[];
  lastSyncAt: string | null;
  lastSyncedCommitSha: string | null;
  lastError: string | null;
  updatedAt: string;
}

export type PipelineStepStatus = "pending" | "running" | "success" | "failed" | "skipped";

export interface DeploymentPipelineStep {
  id: string;
  label: string;
  status: PipelineStepStatus;
  durationMs: number | null;
  detail?: string;
}

export interface DeploymentRecord {
  id: string;
  triggerType: "manual" | "webhook" | "auto_sync" | "retry" | "rollback";
  branch: string;
  commitSha: string;
  commitMessage: string;
  commitAuthor: string;
  releaseTag?: string | null;
  status: "queued" | "running" | "success" | "failed" | "rolled_back";
  currentStep: string;
  steps: DeploymentPipelineStep[];
  logs: string[];
  durationMs: number | null;
  snapshotDir: string | null;
  previousDeploymentId: string | null;
  triggeredBy: string;
  errorMessage: string | null;
  createdAt: string;
  finishedAt: string | null;
}

export interface WebhookDeliveryRecord {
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

export interface VersionMetadataRecord {
  currentVersion: string;
  currentCommitSha: string;
  currentBranch: string;
  lastDeployedAt: string | null;
  lastSuccessfulDeploymentId: string | null;
  hostingEnvironment: string;
}

interface PersistedSnapshot {
  config: GitHubConfigRecord;
  version: VersionMetadataRecord;
  deployments: DeploymentRecord[];
  webhookDeliveries: WebhookDeliveryRecord[];
}

const DATA_DIR = path.join(process.cwd(), "data");
const JSON_FILE = path.join(DATA_DIR, "github_cicd.json");
const SQLITE_FILE = path.join(DATA_DIR, "github_cicd.sqlite");

const GITHUB_CICD_DDL = `
CREATE TABLE IF NOT EXISTS github_config (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  payload_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS github_version_metadata (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  payload_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS github_deployments (
  id TEXT PRIMARY KEY,
  trigger_type TEXT NOT NULL,
  branch TEXT NOT NULL,
  commit_sha TEXT NOT NULL,
  status TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_github_deployments_status ON github_deployments(status);
CREATE INDEX IF NOT EXISTS idx_github_deployments_created ON github_deployments(created_at);

CREATE TABLE IF NOT EXISTS github_webhook_deliveries (
  id TEXT PRIMARY KEY,
  delivery_id TEXT UNIQUE NOT NULL,
  event_type TEXT NOT NULL,
  status TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  received_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_github_webhook_event ON github_webhook_deliveries(event_type);
CREATE INDEX IF NOT EXISTS idx_github_webhook_received ON github_webhook_deliveries(received_at);
`.trim();

function parseDefaultRepo(): { owner: string; name: string } {
  const raw = (process.env.GITHUB_REPO || "Mrabkar1/shemroon-tasisat").trim();
  const clean = raw
    .replace(/^https?:\/\/(www\.)?github\.com\//i, "")
    .replace(/\.git$/i, "")
    .replace(/^\/+|\/+$/g, "");
  const parts = clean.split("/");
  if (parts.length >= 2 && parts[0] && parts[1]) {
    return { owner: parts[0], name: parts[1] };
  }
  return { owner: "Mrabkar1", name: "shemroon-tasisat" };
}

function readPackageVersion(): string {
  try {
    const pkgPath = path.join(process.cwd(), "package.json");
    if (fs.existsSync(pkgPath)) {
      const parsed = JSON.parse(fs.readFileSync(pkgPath, "utf-8"));
      if (parsed?.version) return String(parsed.version);
    }
  } catch {
    // Ignore read error
  }
  return "1.0.0";
}

function createInitialState(): PersistedSnapshot {
  const repo = parseDefaultRepo();
  const branch = (process.env.GITHUB_BRANCH || "main").trim() || "main";
  const hostingModeRaw = (process.env.GITHUB_HOSTING_MODE || "auto").trim() as GitHubHostingMode;
  const hostingMode: GitHubHostingMode = ["auto", "node", "docker", "vps-atomic", "cpanel-git"].includes(hostingModeRaw)
    ? hostingModeRaw
    : "auto";
  const nowIso = new Date().toISOString();

  return {
    config: {
      connected: true,
      repoOwner: repo.owner,
      repoName: repo.name,
      repoUrl: `https://github.com/${repo.owner}/${repo.name}`,
      branch,
      autoSync: process.env.GITHUB_AUTO_SYNC === "true",
      autoDeploy: process.env.GITHUB_AUTO_DEPLOY === "true",
      syncIntervalSeconds: 300,
      hostingMode,
      webhookEvents: ["push", "pull_request", "release", "create"],
      lastSyncAt: null,
      lastSyncedCommitSha: null,
      lastError: null,
      updatedAt: nowIso,
    },
    version: {
      currentVersion: `v${readPackageVersion()}`,
      currentCommitSha: "local-workspace",
      currentBranch: branch,
      lastDeployedAt: null,
      lastSuccessfulDeploymentId: null,
      hostingEnvironment: fs.existsSync("/.dockerenv")
        ? "Docker Container"
        : fs.existsSync(path.join(process.cwd(), ".git"))
        ? "Git Workspace (Node/Express)"
        : "Managed Node Runtime (Express + Vite)",
    },
    deployments: [],
    webhookDeliveries: [],
  };
}

class GitHubDeployDatabase {
  private state: PersistedSnapshot = createInitialState();
  private sqliteDb: any = null;
  private storageEngine: "node:sqlite + json_mirror" | "persistent_json_table" = "persistent_json_table";

  constructor() {
    this.initStorage();
  }

  private initStorage() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
    } catch {
      // Ignore directory creation errors
    }

    try {
      if (fs.existsSync(JSON_FILE)) {
        const parsed = JSON.parse(fs.readFileSync(JSON_FILE, "utf-8"));
        if (parsed && parsed.config && parsed.version) {
          this.state = {
            config: { ...createInitialState().config, ...parsed.config },
            version: { ...createInitialState().version, ...parsed.version },
            deployments: Array.isArray(parsed.deployments) ? parsed.deployments : [],
            webhookDeliveries: Array.isArray(parsed.webhookDeliveries) ? parsed.webhookDeliveries : [],
          };
        }
      }
    } catch {
      this.state = createInitialState();
    }

    try {
      const req = createRequire(import.meta.url);
      const sqliteModule = req("node:sqlite");
      if (sqliteModule && sqliteModule.DatabaseSync) {
        this.sqliteDb = new sqliteModule.DatabaseSync(SQLITE_FILE);
        this.sqliteDb.exec(GITHUB_CICD_DDL);
        this.storageEngine = "node:sqlite + json_mirror";

        const cfgRow = this.sqliteDb.prepare(`SELECT payload_json FROM github_config WHERE id = 1`).get() as any;
        if (cfgRow?.payload_json) {
          this.state.config = { ...this.state.config, ...JSON.parse(cfgRow.payload_json) };
        } else {
          this.sqliteDb
            .prepare(`INSERT OR REPLACE INTO github_config (id, payload_json, updated_at) VALUES (1, ?, ?)`)
            .run(JSON.stringify(this.state.config), this.state.config.updatedAt);
        }

        const verRow = this.sqliteDb.prepare(`SELECT payload_json FROM github_version_metadata WHERE id = 1`).get() as any;
        if (verRow?.payload_json) {
          this.state.version = { ...this.state.version, ...JSON.parse(verRow.payload_json) };
        } else {
          this.sqliteDb
            .prepare(`INSERT OR REPLACE INTO github_version_metadata (id, payload_json, updated_at) VALUES (1, ?, ?)`)
            .run(JSON.stringify(this.state.version), new Date().toISOString());
        }

        const depRows = this.sqliteDb
          .prepare(`SELECT payload_json FROM github_deployments ORDER BY created_at DESC LIMIT 100`)
          .all() as any[];
        if (Array.isArray(depRows) && depRows.length > 0) {
          this.state.deployments = depRows.map((r) => JSON.parse(r.payload_json));
        } else if (this.state.deployments.length > 0) {
          const ins = this.sqliteDb.prepare(
            `INSERT OR IGNORE INTO github_deployments (id, trigger_type, branch, commit_sha, status, payload_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`
          );
          for (const d of this.state.deployments) {
            ins.run(d.id, d.triggerType, d.branch, d.commitSha, d.status, JSON.stringify(d), d.createdAt);
          }
        }

        const hookRows = this.sqliteDb
          .prepare(`SELECT payload_json FROM github_webhook_deliveries ORDER BY received_at DESC LIMIT 150`)
          .all() as any[];
        if (Array.isArray(hookRows) && hookRows.length > 0) {
          this.state.webhookDeliveries = hookRows.map((r) => JSON.parse(r.payload_json));
        }
      }
    } catch {
      this.sqliteDb = null;
      this.storageEngine = "persistent_json_table";
    }

    // Ensure no orphaned "running"/"queued" state remains across server restarts
    let recovered = false;
    for (const d of this.state.deployments) {
      if (d.status === "running" || d.status === "queued") {
        d.status = "failed";
        d.errorMessage = "عملیات استقرار به دلیل راه‌اندازی مجدد سرور متوقف شد و قابل Retry است.";
        d.finishedAt = d.finishedAt || new Date().toISOString();
        recovered = true;
      }
    }
    if (recovered) {
      this.persistAll();
    } else {
      this.persistJsonMirror();
    }
  }

  private persistJsonMirror() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(JSON_FILE, JSON.stringify(this.state, null, 2), "utf-8");
    } catch (err) {
      console.error("[GitHubDeployDB JSON persist error]", err);
    }
  }

  private persistAll() {
    this.persistJsonMirror();
    if (!this.sqliteDb) return;
    try {
      this.sqliteDb
        .prepare(`INSERT OR REPLACE INTO github_config (id, payload_json, updated_at) VALUES (1, ?, ?)`)
        .run(JSON.stringify(this.state.config), this.state.config.updatedAt);
      this.sqliteDb
        .prepare(`INSERT OR REPLACE INTO github_version_metadata (id, payload_json, updated_at) VALUES (1, ?, ?)`)
        .run(JSON.stringify(this.state.version), new Date().toISOString());
    } catch (err) {
      console.error("[GitHubDeployDB SQLite persist error]", err);
    }
  }

  public getStorageEngine() {
    return this.storageEngine;
  }

  public getConfig(): GitHubConfigRecord {
    return { ...this.state.config, webhookEvents: [...this.state.config.webhookEvents] };
  }

  public updateConfig(patch: Partial<GitHubConfigRecord>): GitHubConfigRecord {
    this.state.config = {
      ...this.state.config,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    this.persistAll();
    return this.getConfig();
  }

  public getVersionMetadata(): VersionMetadataRecord {
    return { ...this.state.version };
  }

  public updateVersionMetadata(patch: Partial<VersionMetadataRecord>): VersionMetadataRecord {
    this.state.version = {
      ...this.state.version,
      ...patch,
    };
    this.persistAll();
    return this.getVersionMetadata();
  }

  public getDeployments(limit = 40): DeploymentRecord[] {
    return this.state.deployments.slice(0, limit).map((d) => ({
      ...d,
      steps: d.steps.map((s) => ({ ...s })),
      logs: [...d.logs],
    }));
  }

  public getDeploymentById(id: string): DeploymentRecord | null {
    const found = this.state.deployments.find((d) => d.id === id);
    if (!found) return null;
    return {
      ...found,
      steps: found.steps.map((s) => ({ ...s })),
      logs: [...found.logs],
    };
  }

  public getLastSuccessfulDeployment(excludeId?: string): DeploymentRecord | null {
    const found = this.state.deployments.find(
      (d) => d.status === "success" && (!excludeId || d.id !== excludeId)
    );
    return found ? this.getDeploymentById(found.id) : null;
  }

  public saveDeployment(record: DeploymentRecord): void {
    const idx = this.state.deployments.findIndex((d) => d.id === record.id);
    if (idx >= 0) {
      this.state.deployments[idx] = record;
    } else {
      this.state.deployments.unshift(record);
      if (this.state.deployments.length > 80) {
        this.state.deployments = this.state.deployments.slice(0, 80);
      }
    }
    this.persistJsonMirror();

    if (this.sqliteDb) {
      try {
        this.sqliteDb
          .prepare(
            `INSERT OR REPLACE INTO github_deployments (id, trigger_type, branch, commit_sha, status, payload_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`
          )
          .run(
            record.id,
            record.triggerType,
            record.branch,
            record.commitSha,
            record.status,
            JSON.stringify(record),
            record.createdAt
          );
      } catch (err) {
        console.error("[GitHubDeployDB SQLite saveDeployment error]", err);
      }
    }
  }

  public hasWebhookDeliveryId(deliveryId: string): boolean {
    if (!deliveryId) return false;
    if (this.state.webhookDeliveries.some((w) => w.deliveryId === deliveryId)) {
      return true;
    }
    if (this.sqliteDb) {
      try {
        const row = this.sqliteDb
          .prepare(`SELECT id FROM github_webhook_deliveries WHERE delivery_id = ? LIMIT 1`)
          .get(deliveryId);
        return Boolean(row);
      } catch {
        return false;
      }
    }
    return false;
  }

  public saveWebhookDelivery(record: WebhookDeliveryRecord): void {
    const idx = this.state.webhookDeliveries.findIndex((w) => w.id === record.id);
    if (idx >= 0) {
      this.state.webhookDeliveries[idx] = record;
    } else {
      this.state.webhookDeliveries.unshift(record);
      if (this.state.webhookDeliveries.length > 150) {
        this.state.webhookDeliveries = this.state.webhookDeliveries.slice(0, 150);
      }
    }
    this.persistJsonMirror();

    if (this.sqliteDb) {
      try {
        this.sqliteDb
          .prepare(
            `INSERT OR REPLACE INTO github_webhook_deliveries (id, delivery_id, event_type, status, payload_json, received_at) VALUES (?, ?, ?, ?, ?, ?)`
          )
          .run(
            record.id,
            record.deliveryId,
            record.eventType,
            record.status,
            JSON.stringify(record),
            record.receivedAt
          );
      } catch (err) {
        console.error("[GitHubDeployDB SQLite saveWebhookDelivery error]", err);
      }
    }
  }

  public getWebhookDeliveries(limit = 50): WebhookDeliveryRecord[] {
    return this.state.webhookDeliveries.slice(0, limit).map((w) => ({ ...w }));
  }
}

export const githubDeployDb = new GitHubDeployDatabase();
