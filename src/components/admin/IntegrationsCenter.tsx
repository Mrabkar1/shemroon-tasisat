import React, { useState, useEffect } from "react";
import {
  PlugZap,
  Server,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Power,
  Activity,
  ShieldCheck,
} from "lucide-react";
import { authFetch } from "../../utils/authClient";
import {
  SectionHeader,
  AdminStatCard,
  StatusBadge,
  FeedbackBanner,
} from "./AdminUi";
import ApiConnectionsControlPanel from "../ApiConnectionsControlPanel";
import McpAndGenAiHub from "../McpAndGenAiHub";
import DjangoBackendCenter from "../DjangoBackendCenter";

interface BuiltInIntegration {
  id: string;
  name: string;
  group: "services" | "infrastructure" | "automation";
  subCategory: string;
  description: string;
  enabled: boolean;
  status: "CONNECTED" | "READY" | "DEGRADED" | "DISABLED";
  health: "OPTIMAL" | "WARNING" | "OFFLINE";
  endpointOrHost: string;
  configFields: Record<string, string>;
  hasSecretConfigured: boolean;
  lastCheckedAt: string;
  lastLatencyMs: number | null;
  lastError: string | null;
}

export default function IntegrationsCenter({
  section,
  adminTheme,
}: {
  section: "int_services" | "int_apis" | "int_webhooks" | "int_infra";
  adminTheme: "dark" | "light" | "midnight" | "global";
}) {
  const [services, setServices] = useState<BuiltInIntegration[]>([]);
  const [counts, setCounts] = useState({ totalBuiltIn: 0, activeBuiltIn: 0, totalCustomApis: 0, activeCustomApis: 0 });
  const [loading, setLoading] = useState(true);
  const [testingId, setTestingId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [configDraft, setConfigDraft] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<{ tone: "success" | "error" | "info"; message: string } | null>(null);

  const loadSummary = async () => {
    setLoading(true);
    try {
      const res = await authFetch("/api/admin/integrations/summary");
      const data = await res.json();
      if (res.ok && data.success) {
        setServices(data.services || []);
        if (data.counts) setCounts(data.counts);
      }
    } catch {
      setFeedback({ tone: "error", message: "خطا در دریافت وضعیت یکپارچه‌سازی‌ها." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSummary();
  }, [section]);

  const handleToggleService = async (svc: BuiltInIntegration) => {
    setFeedback(null);
    try {
      const res = await authFetch(`/api/admin/integrations/service-config/${encodeURIComponent(svc.id)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: !svc.enabled }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setServices((prev) => prev.map((s) => (s.id === svc.id ? data.service : s)));
        setFeedback({
          tone: "info",
          message: `سرویس «${svc.name}» ${data.service.enabled ? "فعال" : "غیرفعال"} شد.`,
        });
      }
    } catch {
      setFeedback({ tone: "error", message: "تغییر وضعیت سرویس ناموفق بود." });
    }
  };

  const handleTestService = async (svc: BuiltInIntegration) => {
    setTestingId(svc.id);
    setFeedback(null);
    try {
      const res = await authFetch(`/api/admin/integrations/test/${encodeURIComponent(svc.id)}`, {
        method: "POST",
      });
      const data = await res.json();
      if (data.service) {
        setServices((prev) => prev.map((s) => (s.id === svc.id ? data.service : s)));
      }
      setFeedback({
        tone: data.success ? "success" : "error",
        message: data.message || (data.success ? "اتصال برقرار است." : "تست اتصال ناموفق بود."),
      });
    } catch {
      setFeedback({ tone: "error", message: "خطا در اجرای تست سلامت سرویس." });
    } finally {
      setTestingId(null);
    }
  };

  const handleSaveConfig = async (svc: BuiltInIntegration) => {
    try {
      const res = await authFetch(`/api/admin/integrations/service-config/${encodeURIComponent(svc.id)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ configFields: configDraft }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setServices((prev) => prev.map((s) => (s.id === svc.id ? data.service : s)));
        setEditingId(null);
        setFeedback({ tone: "success", message: `تنظیمات غیرمحرمانه سرویس «${svc.name}» ذخیره شد.` });
      }
    } catch {
      setFeedback({ tone: "error", message: "خطا در ذخیره تنظیمات سرویس." });
    }
  };

  const renderServiceCards = (groupFilter: BuiltInIntegration["group"]) => {
    const items = services.filter((s) => s.group === groupFilter);
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((svc) => {
          const isEditing = editingId === svc.id;
          return (
            <div
              key={svc.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1d29] p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[11px] font-bold text-[#E0680E]">{svc.subCategory}</div>
                  <h3 className="text-sm font-black text-slate-900 dark:text-white truncate">{svc.name}</h3>
                </div>
                <StatusBadge
                  tone={
                    svc.status === "CONNECTED"
                      ? "success"
                      : svc.status === "READY"
                      ? "info"
                      : svc.status === "DEGRADED"
                      ? "warning"
                      : "neutral"
                  }
                >
                  {svc.status}
                </StatusBadge>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{svc.description}</p>

              <div className="grid grid-cols-3 gap-2 p-2.5 rounded-lg bg-slate-50 dark:bg-[#09151d] border border-slate-200 dark:border-slate-800 text-[11px]">
                <div className="min-w-0">
                  <span className="text-slate-400 block">مقصد</span>
                  <span className="font-mono dir-ltr text-slate-700 dark:text-slate-200 truncate block" title={svc.endpointOrHost}>
                    {svc.endpointOrHost}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">آخرین بررسی</span>
                  <span className="font-bold text-slate-700 dark:text-slate-200">{svc.lastCheckedAt}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">تاخیر / سلامت</span>
                  <span className="font-mono tabular-nums font-bold text-emerald-600 dark:text-emerald-400">
                    {svc.lastLatencyMs !== null ? `${svc.lastLatencyMs}ms` : "-"} · {svc.health}
                  </span>
                </div>
              </div>

              {svc.lastError && (
                <div className="text-[11px] text-rose-500 bg-rose-500/10 border border-rose-500/20 rounded-lg px-2.5 py-1.5">
                  آخرین خطا: {svc.lastError}
                </div>
              )}

              {isEditing && (
                <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] space-y-2">
                  {Object.entries(configDraft).map(([key, val]) => (
                    <div key={key} className="grid grid-cols-3 gap-2 items-center">
                      <span className="text-[11px] font-mono text-slate-500 truncate">{key}</span>
                      <input
                        type="text"
                        value={val}
                        onChange={(e) => setConfigDraft((p) => ({ ...p, [key]: e.target.value }))}
                        className="col-span-2 px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0d1d29] text-xs font-mono dir-ltr"
                      />
                    </div>
                  ))}
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="px-2.5 py-1 rounded border border-slate-300 dark:border-slate-700 text-[11px] cursor-pointer"
                    >
                      انصراف
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSaveConfig(svc)}
                      className="px-2.5 py-1 rounded bg-[#E0680E] text-white text-[11px] font-bold cursor-pointer"
                    >
                      ذخیره
                    </button>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <span className="text-[11px] text-slate-500 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                  {svc.hasSecretConfigured ? "کلید سرور تنظیم‌شده (محرمانه)" : "نیازمند تنظیم Secret محیط"}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(isEditing ? null : svc.id);
                      setConfigDraft({ ...svc.configFields });
                    }}
                    className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-bold hover:border-[#E0680E] cursor-pointer"
                  >
                    تنظیمات
                  </button>
                  <button
                    type="button"
                    disabled={testingId === svc.id}
                    onClick={() => handleTestService(svc)}
                    className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-bold hover:border-sky-500 cursor-pointer"
                  >
                    {testingId === svc.id ? "در حال تست..." : "تست اتصال"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleService(svc)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
                      svc.enabled
                        ? "bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/25"
                        : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25"
                    }`}
                  >
                    <Power className="w-3 h-3" />
                    {svc.enabled ? "غیرفعال" : "فعال"}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  if (section === "int_apis") {
    return (
      <div className="space-y-6">
        <SectionHeader
          title="مدیریت API Connections و سیاست‌های درگاه"
          subtitle="افزودن، ویرایش، تست زنده، توقف یا حذف APIهای خارجی و مدیریت ۱۷ متغیر اتصال سرور بدون افشای کلیدها"
        />
        <ApiConnectionsControlPanel />
      </div>
    );
  }

  if (section === "int_webhooks") {
    return (
      <div className="space-y-6">
        <SectionHeader
          title="وب‌هوک‌ها، پروتکل MCP و اتوماسیون ایجنت‌ها"
          subtitle="مدیریت ابزارهای Model Context Protocol و اتصالات خودکار ایجنت‌های خارجی"
        />
        {feedback && (
          <FeedbackBanner tone={feedback.tone} message={feedback.message} onClose={() => setFeedback(null)} />
        )}
        {renderServiceCards("automation")}
        <McpAndGenAiHub />
      </div>
    );
  }

  if (section === "int_infra") {
    return (
      <div className="space-y-6">
        <SectionHeader
          title="زیرساخت، دیتابیس، Storage، CDN، GitHub CI/CD و Django"
          subtitle="پایش سلامت و تنظیم سرویس‌های پایه زیرساختی و استقرار"
          actions={
            <button
              type="button"
              onClick={loadSummary}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              بروزرسانی
            </button>
          }
        />
        {feedback && (
          <FeedbackBanner tone={feedback.tone} message={feedback.message} onClose={() => setFeedback(null)} />
        )}
        {renderServiceCards("infrastructure")}
        <DjangoBackendCenter />
      </div>
    );
  }

  // Default: int_services
  return (
    <div className="space-y-6">
      <SectionHeader
        title="مرکز سرویس‌ها، درگاه پرداخت، پیامک، ایمیل و احراز هویت"
        subtitle="وضعیت سلامت، آخرین زمان بررسی، خطاها، تست اتصال و فعال/غیرفعال‌سازی سرویس‌های خارجی"
        actions={
          <button
            type="button"
            onClick={loadSummary}
            className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            بروزرسانی
          </button>
        }
      />

      {feedback && (
        <FeedbackBanner tone={feedback.tone} message={feedback.message} onClose={() => setFeedback(null)} />
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <AdminStatCard
          label="سرویس‌های داخلی فعال"
          value={`${counts.activeBuiltIn} / ${counts.totalBuiltIn}`}
          icon={<PlugZap className="w-4 h-4" />}
          tone="success"
        />
        <AdminStatCard
          label="APIهای سفارشی فعال"
          value={`${counts.activeCustomApis} / ${counts.totalCustomApis}`}
          icon={<Server className="w-4 h-4" />}
          tone="info"
        />
        <AdminStatCard
          label="وضعیت محافظت اسرار"
          value="فعال (Server-Only)"
          icon={<ShieldCheck className="w-4 h-4" />}
          tone="success"
        />
        <AdminStatCard
          label="پایش سلامت اتصالات"
          value="آماده تست زنده"
          icon={<Activity className="w-4 h-4" />}
          tone="neutral"
        />
      </div>

      {renderServiceCards("services")}
    </div>
  );
}
