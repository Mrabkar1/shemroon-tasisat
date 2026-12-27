import React, { useState, useEffect } from "react";
import {
  ScrollText,
  ShieldCheck,
  HardDriveDownload,
  Activity,
  Settings,
  RefreshCw,
  Trash2,
  Save,
  FileSpreadsheet,
  FileCode,
  Play,
  RotateCcw,
} from "lucide-react";
import { authFetch } from "../../utils/authClient";
import { Order, Product } from "../../types";
import {
  SectionHeader,
  AdminStatCard,
  StatusBadge,
  FeedbackBanner,
  DataTable,
} from "./AdminUi";
import { AdminDashboardTheme } from "./AdminSidebarLayout";
import InfrastructureHealthMonitor from "../InfrastructureHealthMonitor";
import {
  downloadSalesAndInventoryCsv,
  downloadSalesReportCsv,
  downloadInventoryReportCsv,
} from "../../utils/csvExport";

export default function SystemAndSettingsSection({
  section,
  orders,
  products,
  adminTheme,
  onChangeTheme,
}: {
  section: "sys_logs" | "sys_security" | "sys_backups" | "sys_health" | "settings";
  orders: Order[];
  products: Product[];
  adminTheme: AdminDashboardTheme;
  onChangeTheme: (t: AdminDashboardTheme) => void;
}) {
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [trafficLogs, setTrafficLogs] = useState<any[]>([]);
  const [logView, setLogView] = useState<"audit" | "traffic">("audit");

  const [securityInfo, setSecurityInfo] = useState<any>(null);
  const [testSuiteResult, setTestSuiteResult] = useState<any>(null);
  const [runningTests, setRunningTests] = useState(false);

  const [siteSettings, setSiteSettings] = useState<any>(null);
  const [savingSettings, setSavingSettings] = useState(false);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: "success" | "error" | "info"; message: string } | null>(null);

  const loadLogs = async () => {
    setLoading(true);
    try {
      const [auditRes, trafficRes] = await Promise.all([
        authFetch("/api/admin/system/audit-logs"),
        authFetch("/api/admin/connections/traffic-logs"),
      ]);
      const auditData = await auditRes.json();
      const trafficData = await trafficRes.json();
      if (auditRes.ok && Array.isArray(auditData.logs)) setAuditLogs(auditData.logs);
      if (trafficRes.ok && Array.isArray(trafficData.logs)) setTrafficLogs(trafficData.logs);
    } catch {
      // Ignore
    } finally {
      setLoading(false);
    }
  };

  const loadSecurity = async () => {
    setLoading(true);
    try {
      const res = await authFetch("/api/admin/system/security");
      const data = await res.json();
      if (res.ok && data.success) setSecurityInfo(data);
    } catch {
      // Ignore
    } finally {
      setLoading(false);
    }
  };

  const loadSettings = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/site-settings");
      const data = await res.json();
      if (res.ok && data.settings) setSiteSettings(data.settings);
    } catch {
      // Ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (section === "sys_logs") loadLogs();
    if (section === "sys_security") loadSecurity();
    if (section === "settings") loadSettings();
  }, [section]);

  const handleRevokeSession = async (prefix: string) => {
    setFeedback(null);
    try {
      const res = await authFetch(`/api/admin/system/sessions/${encodeURIComponent(prefix)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setFeedback({ tone: "success", message: data.message });
        loadSecurity();
      } else {
        setFeedback({ tone: "error", message: data.error || "لغو نشست ناموفق بود." });
      }
    } catch {
      setFeedback({ tone: "error", message: "خطا در لغو نشست." });
    }
  };

  const handleResetRateLimit = async () => {
    setFeedback(null);
    try {
      const res = await authFetch("/api/admin/system/reset-rate-limit", { method: "POST" });
      const data = await res.json();
      if (res.ok && data.success) {
        setFeedback({ tone: "success", message: data.message });
        loadSecurity();
      }
    } catch {
      setFeedback({ tone: "error", message: "خطا در بازنشانی محدودیت‌ها." });
    }
  };

  const handleRunDiagnostics = async () => {
    setRunningTests(true);
    try {
      const res = await authFetch("/api/system/test-suite");
      const data = await res.json();
      if (res.ok) setTestSuiteResult(data);
    } catch {
      setFeedback({ tone: "error", message: "خطا در اجرای تست‌های سیستم." });
    } finally {
      setRunningTests(false);
    }
  };

  const handleDownloadFullBackup = async () => {
    setFeedback(null);
    try {
      const res = await authFetch("/api/admin/system/full-backup");
      if (!res.ok) {
        setFeedback({ tone: "error", message: "دریافت نسخه پشتیبان مجاز نیست یا ناموفق بود." });
        return;
      }
      const text = await res.text();
      const blob = new Blob([text], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `shemron-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setFeedback({ tone: "success", message: "فایل پشتیبان استاندارد (Redacted JSON) با موفقیت دانلود شد." });
    } catch {
      setFeedback({ tone: "error", message: "خطا در ایجاد فایل پشتیبان." });
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!siteSettings) return;
    setSavingSettings(true);
    setFeedback(null);
    try {
      const res = await authFetch("/api/admin/site-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...siteSettings,
          adminPanelTheme: adminTheme === "global" ? undefined : adminTheme,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSiteSettings(data.settings);
        window.dispatchEvent(new CustomEvent("behafarin-site-settings-updated", { detail: data.settings }));
        setFeedback({ tone: "success", message: "تنظیمات عمومی سایت با موفقیت ذخیره و در کل سایت اعمال شد." });
      } else {
        setFeedback({ tone: "error", message: data.error || "ذخیره تنظیمات ناموفق بود." });
      }
    } catch {
      setFeedback({ tone: "error", message: "خطای ارتباط با سرور در ذخیره تنظیمات." });
    } finally {
      setSavingSettings(false);
    }
  };

  if (section === "sys_logs") {
    return (
      <div className="space-y-6">
        <SectionHeader
          title="گزارش فعالیت مدیران (Audit Logs) و ترافیک API"
          subtitle="پایش دقیق تغییرات حساس سیستم، ورودها و درخواست‌های عبوری از درگاه"
          actions={
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLogView("audit")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  logView === "audit" ? "bg-[#E0680E] text-white" : "border border-slate-200 dark:border-slate-700"
                }`}
              >
                گزارش ممیزی مدیران ({auditLogs.length})
              </button>
              <button
                type="button"
                onClick={() => setLogView("traffic")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  logView === "traffic" ? "bg-[#E0680E] text-white" : "border border-slate-200 dark:border-slate-700"
                }`}
              >
                ترافیک زنده API ({trafficLogs.length})
              </button>
            </div>
          }
        />

        {logView === "audit" ? (
          <DataTable<any>
            rows={auditLogs}
            rowKey={(r) => r.id}
            loading={loading}
            searchableText={(r) => `${r.actionType} ${r.description} ${r.actor}`}
            searchPlaceholder="جستجو در گزارش ممیزی..."
            columns={[
              {
                key: "action",
                header: "نوع عملیات",
                render: (r) => <StatusBadge tone="info">{r.actionType}</StatusBadge>,
              },
              {
                key: "desc",
                header: "شرح رویداد",
                render: (r) => <span className="font-bold text-slate-800 dark:text-slate-200">{r.description}</span>,
              },
              {
                key: "actor",
                header: "اجراکننده",
                render: (r) => <span className="text-slate-600 dark:text-slate-400">{r.actor}</span>,
              },
              {
                key: "time",
                header: "زمان",
                render: (r) => <span className="font-mono text-[11px] text-slate-500">{r.timestamp}</span>,
              },
            ]}
          />
        ) : (
          <DataTable<any>
            rows={trafficLogs}
            rowKey={(r, ) => r.id || `${r.timestamp}-${r.path}`}
            loading={loading}
            searchableText={(r) => `${r.method} ${r.path} ${r.statusCode}`}
            searchPlaceholder="جستجو در مسیر API..."
            columns={[
              {
                key: "method",
                header: "متد",
                render: (r) => <StatusBadge tone="neutral">{r.method}</StatusBadge>,
              },
              {
                key: "path",
                header: "مسیر",
                render: (r) => <span className="font-mono dir-ltr">{r.path}</span>,
              },
              {
                key: "status",
                header: "کد پاسخ",
                render: (r) => (
                  <StatusBadge tone={r.statusCode >= 400 ? "error" : "success"}>{r.statusCode}</StatusBadge>
                ),
              },
              {
                key: "duration",
                header: "زمان پاسخ",
                render: (r) => <span className="font-mono tabular-nums">{r.durationMs ?? 0}ms</span>,
              },
            ]}
          />
        )}
      </div>
    );
  }

  if (section === "sys_security") {
    return (
      <div className="space-y-6">
        <SectionHeader
          title="مرکز کنترل امنیت، نشست‌های فعال و فایروال Rate Limit"
          subtitle="مشاهده و لغو نشست‌های کاری باز، بررسی سیاست‌های CORS و وضعیت محدودیت نرخ درخواست"
          actions={
            <button
              type="button"
              onClick={handleResetRateLimit}
              className="px-3 py-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              بازنشانی شمارنده‌های Rate Limit
            </button>
          }
        />

        {feedback && (
          <FeedbackBanner tone={feedback.tone} message={feedback.message} onClose={() => setFeedback(null)} />
        )}

        {securityInfo && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <AdminStatCard
                label="نشست‌های فعال"
                value={securityInfo.sessions?.length || 0}
                icon={<ShieldCheck className="w-4 h-4" />}
                tone="success"
              />
              <AdminStatCard
                label="سقف نرخ عمومی (دقیقه)"
                value={securityInfo.rateLimiting?.globalLimitPerMin || 600}
                hint={`${securityInfo.rateLimiting?.trackedBuckets || 0} گروه مسیر محافظت‌شده`}
                icon={<Activity className="w-4 h-4" />}
                tone="info"
              />
              <AdminStatCard
                label="مبداهای مجاز CORS"
                value={securityInfo.corsAllowlistCount || 1}
                icon={<ScrollText className="w-4 h-4" />}
                tone="neutral"
              />
              <AdminStatCard
                label="حساب‌های مدیریتی"
                value={securityInfo.adminConfigured && securityInfo.seoAdminConfigured ? "هر دو پیکربندی‌شده" : "نیازمند تکمیل"}
                icon={<ShieldCheck className="w-4 h-4" />}
                tone="success"
              />
            </div>

            <DataTable
              rows={securityInfo.sessions || []}
              rowKey={(s: any) => s.sessionIdPrefix}
              searchableText={(s: any) => `${s.username} ${s.role} ${s.sessionIdPrefix}`}
              searchPlaceholder="جستجو در نشست‌های فعال..."
              columns={[
                {
                  key: "prefix",
                  header: "شناسه نشست",
                  render: (s: any) => <span className="font-mono dir-ltr">{s.sessionIdPrefix}...</span>,
                },
                {
                  key: "user",
                  header: "کاربر",
                  render: (s: any) => <span className="font-bold">{s.username}</span>,
                },
                {
                  key: "role",
                  header: "نقش (Role)",
                  render: (s: any) => <StatusBadge tone={s.role === "admin" ? "success" : "info"}>{s.role}</StatusBadge>,
                },
                {
                  key: "exp",
                  header: "انقضا",
                  render: (s: any) => <span className="text-xs text-slate-500">{s.expiresAt}</span>,
                },
                {
                  key: "action",
                  header: "کنترل نشست",
                  render: (s: any) =>
                    s.isCurrent ? (
                      <StatusBadge tone="info">نشست فعلی شما</StatusBadge>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleRevokeSession(s.sessionIdPrefix)}
                        className="px-2.5 py-1 rounded-lg border border-rose-500/30 text-rose-500 hover:bg-rose-500/10 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        لغو نشست
                      </button>
                    ),
                },
              ]}
            />
          </>
        )}
      </div>
    );
  }

  if (section === "sys_backups") {
    return (
      <div className="space-y-6">
        <SectionHeader
          title="پشتیبان‌گیری استاندارد و خروجی گزارش‌های سامانه"
          subtitle="دریافت نسخه پشتیبان JSON با حذف خودکار داده‌های محرمانه (Secrets Redacted) و خروجی اکسل/CSV"
        />

        {feedback && (
          <FeedbackBanner tone={feedback.tone} message={feedback.message} onClose={() => setFeedback(null)} />
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1d29] p-5 space-y-3">
            <h3 className="text-sm font-black flex items-center gap-2">
              <FileCode className="w-4 h-4 text-[#E0680E]" />
              پشتیبان جامع پلتفرم (Redacted JSON)
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              شامل تنظیمات سایت، محصولات، سفارشات، نوبت‌های خدمات، صفحات، کدهای تخفیف و گزارش ممیزی بدون هیچ‌گونه رمز عبور یا کلید API.
            </p>
            <button
              type="button"
              onClick={handleDownloadFullBackup}
              className="px-4 py-2 rounded-lg bg-[#E0680E] hover:bg-[#c85a0b] text-white text-xs font-bold flex items-center gap-2 cursor-pointer"
            >
              <HardDriveDownload className="w-4 h-4" />
              دانلود فایل پشتیبان JSON
            </button>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1d29] p-5 space-y-3">
            <h3 className="text-sm font-black flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-emerald-500" />
              خروجی‌های CSV ایمن (Sales & Inventory)
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              گزارش کامل سفارشات و موجودی انبار مطابق استاندارد RFC 4180 با محافظت Formula Injection و کدگذاری UTF-8 برای اکسل.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => downloadSalesAndInventoryCsv(orders, products)}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold hover:border-[#E0680E] cursor-pointer"
              >
                فروش و انبار (جامع)
              </button>
              <button
                type="button"
                onClick={() => downloadSalesReportCsv(orders)}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold hover:border-[#E0680E] cursor-pointer"
              >
                گزارش فروش
              </button>
              <button
                type="button"
                onClick={() => downloadInventoryReportCsv(products)}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold hover:border-[#E0680E] cursor-pointer"
              >
                موجودی انبار
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (section === "sys_health") {
    return (
      <div className="space-y-6">
        <SectionHeader
          title="سلامت زیرساخت، سنجش زمان پاسخ و عیب‌یابی خودکار"
          subtitle="پایش لحظه‌ای سرور، دیتابیس، ایندکس وکتور و اجرای مجموعه تست‌های سلامت"
          actions={
            <button
              type="button"
              onClick={handleRunDiagnostics}
              disabled={runningTests}
              className="px-3.5 py-2 rounded-lg bg-[#E0680E] hover:bg-[#c85a0b] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              {runningTests ? "در حال تست..." : "اجرای تست‌های عیب‌یابی"}
            </button>
          }
        />

        {testSuiteResult && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1d29] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black">نتیجه مجموعه تست سرور</span>
              <StatusBadge tone={testSuiteResult.overallStatus === "PASSED" ? "success" : "error"}>
                {testSuiteResult.overallStatus}
              </StatusBadge>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {(testSuiteResult.tests || []).map((t: any, idx: number) => (
                <div
                  key={idx}
                  className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#09151d] space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold truncate">{t.name}</span>
                    <StatusBadge tone={t.status === "PASSED" ? "success" : "error"}>{t.status}</StatusBadge>
                  </div>
                  <div className="text-[11px] font-mono text-slate-500">{t.durationMs}ms</div>
                </div>
              ))}
            </div>
          </div>
        )}

        <InfrastructureHealthMonitor />
      </div>
    );
  }

  // Default: settings
  return (
    <div className="space-y-6">
      <SectionHeader
        title="تنظیمات عمومی سایت، ماژول‌ها، بنر اطلاع‌رسانی و اطلاعات تماس"
        subtitle="پیکربندی متمرکز رفتار کل وب‌سایت با اعمال فوری روی ویترین مشتریان"
      />

      {feedback && (
        <FeedbackBanner tone={feedback.tone} message={feedback.message} onClose={() => setFeedback(null)} />
      )}

      {siteSettings && (
        <form
          onSubmit={handleSaveSettings}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1d29] p-5 space-y-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1">عنوان اصلی سایت</label>
              <input
                type="text"
                value={siteSettings.siteTitle || ""}
                onChange={(e) => setSiteSettings({ ...siteSettings, siteTitle: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">توضیح کوتاه برند</label>
              <input
                type="text"
                value={siteSettings.siteDescription || ""}
                onChange={(e) => setSiteSettings({ ...siteSettings, siteDescription: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-xs"
              />
            </div>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#09151d] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black">نوار اعلان بالای سایت (Announcement Banner)</span>
              <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(siteSettings.announcementBanner?.enabled)}
                  onChange={(e) =>
                    setSiteSettings({
                      ...siteSettings,
                      announcementBanner: { ...siteSettings.announcementBanner, enabled: e.target.checked },
                    })
                  }
                  className="accent-[#E0680E] w-4 h-4"
                />
                نمایش بنر فعال باشد
              </label>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                placeholder="برچسب بنر"
                value={siteSettings.announcementBanner?.badge || ""}
                onChange={(e) =>
                  setSiteSettings({
                    ...siteSettings,
                    announcementBanner: { ...siteSettings.announcementBanner, badge: e.target.value },
                  })
                }
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0d1d29] text-xs"
              />
              <select
                value={siteSettings.announcementBanner?.type || "promo"}
                onChange={(e) =>
                  setSiteSettings({
                    ...siteSettings,
                    announcementBanner: { ...siteSettings.announcementBanner, type: e.target.value },
                  })
                }
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0d1d29] text-xs"
              >
                <option value="promo">تخفیف و فروش (نارنجی)</option>
                <option value="info">اطلاع‌رسانی فنی (آبی)</option>
                <option value="warning">هشدار (کهربایی)</option>
                <option value="urgent">فوری / ویژه (قرمز)</option>
              </select>
              <input
                type="text"
                placeholder="متن دکمه بنر"
                value={siteSettings.announcementBanner?.actionLabel || ""}
                onChange={(e) =>
                  setSiteSettings({
                    ...siteSettings,
                    announcementBanner: { ...siteSettings.announcementBanner, actionLabel: e.target.value },
                  })
                }
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0d1d29] text-xs"
              />
            </div>
            <input
              type="text"
              placeholder="متن اطلاعیه بالای سایت"
              value={siteSettings.announcementBanner?.text || ""}
              onChange={(e) =>
                setSiteSettings({
                  ...siteSettings,
                  announcementBanner: { ...siteSettings.announcementBanner, text: e.target.value },
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0d1d29] text-xs"
            />
          </div>

          <div className="space-y-2">
            <div className="text-xs font-black">فعال / غیرفعال‌سازی ماژول‌های سایت</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {[
                { key: "storeEnabled", label: "فروشگاه آنلاین" },
                { key: "serviceBookingEnabled", label: "نوبت سرویسکار" },
                { key: "calculatorEnabled", label: "محاسبه‌گر ظرفیت" },
                { key: "supportChatEnabled", label: "چت پشتیبانی" },
                { key: "orderTrackingEnabled", label: "پیگیری سفارش" },
              ].map((m) => (
                <label
                  key={m.key}
                  className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#09151d] flex items-center gap-2 text-xs font-bold cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(siteSettings.modules?.[m.key])}
                    onChange={(e) =>
                      setSiteSettings({
                        ...siteSettings,
                        modules: { ...siteSettings.modules, [m.key]: e.target.checked },
                      })
                    }
                    className="accent-[#E0680E] w-4 h-4"
                  />
                  {m.label}
                </label>
              ))}
              <label className="p-2.5 rounded-lg border border-rose-500/30 bg-rose-500/10 flex items-center gap-2 text-xs font-bold text-rose-600 dark:text-rose-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(siteSettings.maintenanceMode)}
                  onChange={(e) => setSiteSettings({ ...siteSettings, maintenanceMode: e.target.checked })}
                  className="accent-rose-500 w-4 h-4"
                />
                حالت تعمیرات
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1">شماره تماس اصلی</label>
              <input
                type="text"
                value={siteSettings.supportContact?.primaryPhone || ""}
                onChange={(e) =>
                  setSiteSettings({
                    ...siteSettings,
                    supportContact: { ...siteSettings.supportContact, primaryPhone: e.target.value },
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-xs font-mono dir-ltr"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">تلفن کارخانه</label>
              <input
                type="text"
                value={siteSettings.supportContact?.factoryPhone || ""}
                onChange={(e) =>
                  setSiteSettings({
                    ...siteSettings,
                    supportContact: { ...siteSettings.supportContact, factoryPhone: e.target.value },
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-xs font-mono dir-ltr"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">واتس‌اپ پشتیبانی</label>
              <input
                type="text"
                value={siteSettings.supportContact?.whatsappNumber || ""}
                onChange={(e) =>
                  setSiteSettings({
                    ...siteSettings,
                    supportContact: { ...siteSettings.supportContact, whatsappNumber: e.target.value },
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-xs font-mono dir-ltr"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold mb-1">نشانی مرکز و کارخانه</label>
              <input
                type="text"
                value={siteSettings.supportContact?.address || ""}
                onChange={(e) =>
                  setSiteSettings({
                    ...siteSettings,
                    supportContact: { ...siteSettings.supportContact, address: e.target.value },
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">پوسته پنل مدیریت</label>
              <select
                value={adminTheme}
                onChange={(e) => onChangeTheme(e.target.value as AdminDashboardTheme)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-xs"
              >
                <option value="dark">تیره صنعتی</option>
                <option value="light">روشن روز</option>
                <option value="midnight">کنتراست بالا (Midnight)</option>
                <option value="global">هماهنگ با سایت</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingSettings}
              className="px-5 py-2.5 rounded-lg bg-[#E0680E] hover:bg-[#c85a0b] text-white text-xs font-bold flex items-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {savingSettings ? "در حال ذخیره..." : "ذخیره و اعمال تنظیمات سایت"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
