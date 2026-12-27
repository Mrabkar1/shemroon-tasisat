import React, { useState, useEffect } from "react";
import {
  Globe,
  Save,
  RefreshCw,
  ArrowLeftRight,
  Plus,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  SearchCode,
  FileCode,
  Link2Off,
  Image as ImageIcon,
  Network,
} from "lucide-react";
import { authFetch } from "../../utils/authClient";
import { Product } from "../../types";
import {
  SectionHeader,
  AdminStatCard,
  StatusBadge,
  FeedbackBanner,
  DataTable,
} from "./AdminUi";
import SEOControlPanel from "../SEOControlPanel";
import AdminSeoContentAnalyzerWidget from "../AdminSeoContentAnalyzerWidget";
import AdminSeoContentGenerator from "../AdminSeoContentGenerator";

interface SeoRouteMeta {
  routeId: string;
  path?: string;
  title: string;
  description: string;
  canonicalUrl: string;
  robotsMeta: string;
  h1Override?: string;
  keywords: string[];
  schemaType?: string;
  openGraph: {
    type: "website" | "product" | "article";
    title: string;
    description: string;
    image?: string;
  };
  twitter: {
    card: "summary_large_image" | "summary";
    title: string;
    description: string;
  };
  jsonLd: Record<string, any>;
}

interface SeoRedirectItem {
  id: string;
  fromPath: string;
  toPath: string;
  statusCode: 301 | 302;
  enabled: boolean;
  hits: number;
  note: string;
}

export default function SeoManagementCenter({
  section,
  products,
}: {
  section: "seo_settings" | "seo_analyzer" | "seo_technical" | "seo_redirects" | "seo_ai_content";
  products: Product[];
}) {
  const [routes, setRoutes] = useState<SeoRouteMeta[]>([]);
  const [selectedRouteId, setSelectedRouteId] = useState<string>("home");
  const [draft, setDraft] = useState<{
    title: string;
    description: string;
    canonicalUrl: string;
    robotsMeta: string;
    keywordsText: string;
    ogTitle: string;
    ogDescription: string;
    ogImage: string;
    twitterCard: "summary_large_image" | "summary";
    twitterTitle: string;
    twitterDescription: string;
    h1Override: string;
    customJsonLdText: string;
  } | null>(null);

  const [savingRoute, setSavingRoute] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: "success" | "error" | "info"; message: string } | null>(null);

  // Technical Scan State
  const [scanReport, setScanReport] = useState<any>(null);
  const [scanning, setScanning] = useState(false);
  const [altDrafts, setAltDrafts] = useState<Record<string, string>>({});

  // Redirects State
  const [redirects, setRedirects] = useState<SeoRedirectItem[]>([]);
  const [loadingRedirects, setLoadingRedirects] = useState(false);
  const [newRedirect, setNewRedirect] = useState({
    fromPath: "",
    toPath: "",
    statusCode: 301 as 301 | 302,
    note: "",
  });

  // Robots & Sitemap Config State
  const [techConfig, setTechConfig] = useState<{
    customRobotsDirectives: string;
    excludedSitemapPathsText: string;
    extraSitemapPathsText: string;
    previewRobotsTxt: string;
    previewSitemapXml: string;
  } | null>(null);
  const [schemaGraphText, setSchemaGraphText] = useState("");
  const [savingTech, setSavingTech] = useState(false);

  const loadRoutes = async () => {
    try {
      const res = await fetch("/api/seo/routes");
      const data = await res.json();
      if (res.ok && Array.isArray(data.routes)) {
        setRoutes(data.routes);
        const current = data.routes.find((r: SeoRouteMeta) => r.routeId === selectedRouteId) || data.routes[0];
        if (current) syncDraftFromRoute(current);
      }
    } catch {
      // Ignore
    }
  };

  const syncDraftFromRoute = (r: SeoRouteMeta) => {
    setSelectedRouteId(r.routeId);
    setDraft({
      title: r.title || "",
      description: r.description || "",
      canonicalUrl: r.canonicalUrl || "",
      robotsMeta: r.robotsMeta || "index, follow",
      keywordsText: (r.keywords || []).join("، "),
      ogTitle: r.openGraph?.title || r.title || "",
      ogDescription: r.openGraph?.description || r.description || "",
      ogImage: r.openGraph?.image || "",
      twitterCard: r.twitter?.card || "summary_large_image",
      twitterTitle: r.twitter?.title || r.title || "",
      twitterDescription: r.twitter?.description || r.description || "",
      h1Override: r.h1Override || "",
      customJsonLdText: JSON.stringify(r.jsonLd || {}, null, 2),
    });
  };

  const loadRedirects = async () => {
    setLoadingRedirects(true);
    try {
      const res = await authFetch("/api/seo/redirects");
      const data = await res.json();
      if (res.ok && Array.isArray(data.redirects)) {
        setRedirects(data.redirects);
      }
    } catch {
      // Ignore
    } finally {
      setLoadingRedirects(false);
    }
  };

  const runScan = async (postTrigger = false) => {
    setScanning(true);
    try {
      const res = await authFetch("/api/seo/technical-scan", {
        method: postTrigger ? "POST" : "GET",
      });
      const data = await res.json();
      if (res.ok && data.report) {
        setScanReport(data.report);
        const map: Record<string, string> = {};
        for (const img of data.report.imageAudits || []) {
          map[img.url] = img.altText || "";
        }
        setAltDrafts(map);
      }
    } catch {
      // Ignore
    } finally {
      setScanning(false);
    }
  };

  const loadTechConfig = async () => {
    try {
      const [cfgRes, graphRes] = await Promise.all([
        authFetch("/api/seo/technical-config"),
        fetch("/api/seo/schema-graph"),
      ]);
      const cfgData = await cfgRes.json();
      if (cfgRes.ok && cfgData.config) {
        setTechConfig({
          customRobotsDirectives: cfgData.config.customRobotsDirectives || "",
          excludedSitemapPathsText: (cfgData.config.excludedSitemapPaths || []).join("\n"),
          extraSitemapPathsText: (cfgData.config.extraSitemapPaths || [])
            .map((e: any) => `${e.path}|${e.priority}|${e.changefreq}`)
            .join("\n"),
          previewRobotsTxt: cfgData.previewRobotsTxt || "",
          previewSitemapXml: cfgData.previewSitemapXml || "",
        });
      }
      if (graphRes.ok) {
        const g = await graphRes.json();
        setSchemaGraphText(JSON.stringify(g, null, 2));
      }
    } catch {
      // Ignore
    }
  };

  useEffect(() => {
    loadRoutes();
    if (section === "seo_redirects") loadRedirects();
    if (section === "seo_analyzer") runScan(false);
    if (section === "seo_technical") loadTechConfig();
  }, [section]);

  const handleSaveRouteSeo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    setSavingRoute(true);
    setFeedback(null);
    try {
      const keywords = draft.keywordsText
        .split(/[،,]/)
        .map((k) => k.trim())
        .filter(Boolean);
      const res = await authFetch(`/api/seo/routes/${encodeURIComponent(selectedRouteId)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: draft.title,
          description: draft.description,
          canonicalUrl: draft.canonicalUrl,
          robotsMeta: draft.robotsMeta,
          keywords,
          ogTitle: draft.ogTitle,
          ogDescription: draft.ogDescription,
          ogImage: draft.ogImage,
          twitterCard: draft.twitterCard,
          twitterTitle: draft.twitterTitle,
          twitterDescription: draft.twitterDescription,
          h1Override: draft.h1Override,
          customJsonLd: draft.customJsonLdText,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setFeedback({ tone: "success", message: `متادیتا، OpenGraph، Twitter و Schema صفحه «${selectedRouteId}» ذخیره شد.` });
        loadRoutes();
      } else {
        setFeedback({ tone: "error", message: data.error || "خطا در ذخیره متادیتا." });
      }
    } catch {
      setFeedback({ tone: "error", message: "خطای ارتباط با سرور در ذخیره متادیتا." });
    } finally {
      setSavingRoute(false);
    }
  };

  const handleAddRedirect = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      const res = await authFetch("/api/seo/redirects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newRedirect),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setRedirects(data.redirects || []);
        setNewRedirect({ fromPath: "", toPath: "", statusCode: 301, note: "" });
        setFeedback({ tone: "success", message: "قانون ریدایرکت جدید ثبت و در سرور فعال شد." });
      } else {
        setFeedback({ tone: "error", message: data.error || "خطا در ثبت ریدایرکت." });
      }
    } catch {
      setFeedback({ tone: "error", message: "خطای ارتباط با سرور." });
    }
  };

  const handleToggleRedirect = async (rule: SeoRedirectItem) => {
    try {
      const res = await authFetch(`/api/seo/redirects/${encodeURIComponent(rule.id)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: !rule.enabled }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setRedirects((prev) => prev.map((r) => (r.id === rule.id ? data.redirect : r)));
      }
    } catch {
      // Ignore
    }
  };

  const handleDeleteRedirect = async (id: string) => {
    try {
      const res = await authFetch(`/api/seo/redirects/${encodeURIComponent(id)}`, { method: "DELETE" });
      const data = await res.json();
      if (res.ok && data.success) {
        setRedirects(data.redirects || []);
        setFeedback({ tone: "info", message: "قانون ریدایرکت حذف شد." });
      }
    } catch {
      // Ignore
    }
  };

  const handleSaveTechConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!techConfig) return;
    setSavingTech(true);
    setFeedback(null);
    try {
      const excludedSitemapPaths = techConfig.excludedSitemapPathsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
      const extraSitemapPaths = techConfig.extraSitemapPathsText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [p, prio = "0.7", freq = "weekly"] = line.split("|").map((x) => x.trim());
          return { path: p, priority: prio, changefreq: freq };
        });
      const res = await authFetch("/api/seo/technical-config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customRobotsDirectives: techConfig.customRobotsDirectives,
          excludedSitemapPaths,
          extraSitemapPaths,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setTechConfig((prev) =>
          prev
            ? {
                ...prev,
                previewRobotsTxt: data.previewRobotsTxt,
                previewSitemapXml: data.previewSitemapXml,
              }
            : null
        );
        setFeedback({ tone: "success", message: "تنظیمات زنده robots.txt و sitemap.xml ذخیره و اعمال شد." });
      } else {
        setFeedback({ tone: "error", message: data.error || "ذخیره تنظیمات فنی سئو ناموفق بود." });
      }
    } catch {
      setFeedback({ tone: "error", message: "خطا در ذخیره تنظیمات فنی سئو." });
    } finally {
      setSavingTech(false);
    }
  };

  const handleSaveAlt = async (url: string) => {
    try {
      const res = await authFetch("/api/seo/image-alt", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageUrl: url, altText: altDrafts[url] || "" }),
      });
      if (res.ok) {
        setFeedback({ tone: "success", message: `متن Alt تصویر ${url} ذخیره شد.` });
        runScan(false);
      }
    } catch {
      // Ignore
    }
  };

  if (section === "seo_ai_content") {
    return (
      <div className="space-y-6">
        <SectionHeader
          title="تولید محتوای سئو و استراتژی کلمات کلیدی (AI)"
          subtitle="تولید توضیحات سئو محصول، مقالات تخصصی وبلاگ و پیشنهاد کلمات کلیدی پربازده"
        />
        <AdminSeoContentGenerator />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {feedback && (
        <FeedbackBanner tone={feedback.tone} message={feedback.message} onClose={() => setFeedback(null)} />
      )}

      {/* 1. SEO SETTINGS: Per-Route Meta, Canonical, OG, Twitter, Robots & Schema */}
      {section === "seo_settings" && (
        <div className="space-y-6">
          <SectionHeader
            title="مدیریت متادیتا، Open Graph، Twitter Cards، Canonical و Robots"
            subtitle="ویرایش مستقیم و زنده تنظیمات سئو صفحات واقعی سایت و پیش‌نمایش نتایج جستجوی گوگل"
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-4 space-y-2">
              {routes.map((r) => (
                <button
                  key={r.routeId}
                  type="button"
                  onClick={() => syncDraftFromRoute(r)}
                  className={`w-full text-right p-3.5 rounded-xl border transition-colors cursor-pointer ${
                    selectedRouteId === r.routeId
                      ? "border-[#E0680E] bg-[#E0680E]/5 dark:bg-[#E0680E]/10"
                      : "border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1d29] hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5 text-[#E0680E]" />
                      {r.routeId}
                    </span>
                    <StatusBadge tone={r.robotsMeta?.includes("noindex") ? "warning" : "success"}>
                      {r.robotsMeta || "index, follow"}
                    </StatusBadge>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-1">
                    {r.title}
                  </div>
                </button>
              ))}
            </div>

            <div className="lg:col-span-8">
              {draft && (
                <form
                  onSubmit={handleSaveRouteSeo}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1d29] p-5 space-y-4"
                >
                  {/* Live Google SERP Preview */}
                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#09151d] space-y-1">
                    <div className="text-[10px] font-bold text-slate-400">پیش‌نمایش اسنیپت گوگل (SERP)</div>
                    <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-mono dir-ltr truncate">
                      {draft.canonicalUrl}
                    </div>
                    <div className="text-sm font-bold text-sky-700 dark:text-sky-400">
                      {draft.title}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {draft.description}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold mb-1">
                        Meta Title ({draft.title.length} کاراکتر)
                      </label>
                      <input
                        type="text"
                        value={draft.title}
                        onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-xs"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">Robots Meta (Indexability)</label>
                      <select
                        value={draft.robotsMeta}
                        onChange={(e) => setDraft({ ...draft, robotsMeta: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-xs"
                      >
                        <option value="index, follow">index, follow (ایندکس استاندارد)</option>
                        <option value="noindex, follow">noindex, follow</option>
                        <option value="index, nofollow">index, nofollow</option>
                        <option value="noindex, nofollow">noindex, nofollow</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1">
                      Meta Description ({draft.description.length} کاراکتر)
                    </label>
                    <textarea
                      rows={2}
                      value={draft.description}
                      onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-xs"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold mb-1">Canonical URL</label>
                      <input
                        type="text"
                        value={draft.canonicalUrl}
                        onChange={(e) => setDraft({ ...draft, canonicalUrl: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-xs font-mono dir-ltr"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">کلمات کلیدی (جداشده با ویرگول)</label>
                      <input
                        type="text"
                        value={draft.keywordsText}
                        onChange={(e) => setDraft({ ...draft, keywordsText: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200 dark:border-slate-800">
                    <div>
                      <label className="block text-xs font-bold mb-1">Open Graph Title</label>
                      <input
                        type="text"
                        value={draft.ogTitle}
                        onChange={(e) => setDraft({ ...draft, ogTitle: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">Open Graph Image URL</label>
                      <input
                        type="text"
                        value={draft.ogImage}
                        onChange={(e) => setDraft({ ...draft, ogImage: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-xs font-mono dir-ltr"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">Twitter Card Type</label>
                      <select
                        value={draft.twitterCard}
                        onChange={(e) =>
                          setDraft({ ...draft, twitterCard: e.target.value as "summary" | "summary_large_image" })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-xs"
                      >
                        <option value="summary_large_image">summary_large_image</option>
                        <option value="summary">summary</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">Twitter Title</label>
                      <input
                        type="text"
                        value={draft.twitterTitle}
                        onChange={(e) => setDraft({ ...draft, twitterTitle: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1">Schema.org JSON-LD اختصاصی صفحه</label>
                    <textarea
                      rows={4}
                      value={draft.customJsonLdText}
                      onChange={(e) => setDraft({ ...draft, customJsonLdText: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-[11px] font-mono dir-ltr"
                    />
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={savingRoute}
                      className="px-4 py-2 rounded-lg bg-[#E0680E] hover:bg-[#c85a0b] text-white text-xs font-bold flex items-center gap-2 cursor-pointer"
                    >
                      <Save className="w-4 h-4" />
                      {savingRoute ? "در حال ذخیره..." : "ذخیره متادیتا و اسکیما"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. SEO ANALYZER: Real Technical Scanner, Broken Links, Duplicates, Alt & Content Widget */}
      {section === "seo_analyzer" && (
        <div className="space-y-6">
          <SectionHeader
            title="تحلیل فنی صفحات، لینک‌های شکسته، صفحات تکراری و Alt تصاویر"
            subtitle="اسکن واقعی صفحات، محصولات کاتالوگ، فایل‌های دیسک و وضعیت Indexability"
            actions={
              <button
                type="button"
                onClick={() => runScan(true)}
                disabled={scanning}
                className="px-3.5 py-2 rounded-lg bg-[#E0680E] hover:bg-[#c85a0b] text-white text-xs font-bold flex items-center gap-2 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${scanning ? "animate-spin" : ""}`} />
                اجرای اسکن فنی مجدد
              </button>
            }
          />

          {scanReport && (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <AdminStatCard
                  label="امتیاز سلامت فنی سئو"
                  value={`${scanReport.score}%`}
                  hint={`آخرین اسکن: ${scanReport.scannedAtPersian}`}
                  icon={<SearchCode className="w-4 h-4" />}
                  tone={scanReport.score >= 85 ? "success" : "warning"}
                />
                <AdminStatCard
                  label="وضعیت Indexability"
                  value={`${scanReport.indexableRoutes} / ${scanReport.totalRoutes}`}
                  hint="مسیرهای قابل ایندکس"
                  icon={<CheckCircle2 className="w-4 h-4" />}
                  tone="info"
                />
                <AdminStatCard
                  label="لینک‌ها و تصاویر شکسته"
                  value={scanReport.brokenLinks?.length || 0}
                  hint="بررسی مسیرهای دیسک"
                  icon={<Link2Off className="w-4 h-4" />}
                  tone={(scanReport.brokenLinks?.length || 0) === 0 ? "success" : "error"}
                />
                <AdminStatCard
                  label="خطاهای تکراری (Duplicates)"
                  value={scanReport.duplicateFindings?.length || 0}
                  hint={`${scanReport.warningCount} هشدار فنی`}
                  icon={<AlertTriangle className="w-4 h-4" />}
                  tone={(scanReport.duplicateFindings?.length || 0) === 0 ? "success" : "warning"}
                />
              </div>

              <DataTable
                rows={scanReport.issues || []}
                rowKey={(r: any) => r.id}
                searchableText={(r: any) => `${r.target} ${r.message} ${r.category}`}
                searchPlaceholder="جستجو در گزارش خطاهای سئو..."
                columns={[
                  {
                    key: "severity",
                    header: "سطح",
                    render: (r: any) => (
                      <StatusBadge
                        tone={r.severity === "error" ? "error" : r.severity === "warning" ? "warning" : "info"}
                      >
                        {r.severity === "error" ? "خطا" : r.severity === "warning" ? "هشدار" : "اطلاع"}
                      </StatusBadge>
                    ),
                  },
                  {
                    key: "target",
                    header: "مسیر / هدف",
                    render: (r: any) => <span className="font-bold text-slate-800 dark:text-white">{r.target}</span>,
                  },
                  {
                    key: "message",
                    header: "تشخیص فنی",
                    render: (r: any) => (
                      <div>
                        <div className="font-bold text-slate-700 dark:text-slate-200">{r.message}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">{r.recommendation}</div>
                      </div>
                    ),
                  },
                ]}
              />

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1d29] p-5 space-y-4">
                <h3 className="text-sm font-black flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-[#E0680E]" />
                  <span>ممیزی و ویرایش متن جایگزین تصاویر محصولات (Alt Text)</span>
                </h3>
                <div className="space-y-2.5">
                  {(scanReport.imageAudits || []).map((img: any) => (
                    <div
                      key={img.url}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#09151d]"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 dark:text-white">{img.source}</div>
                        <div className="text-[11px] font-mono text-slate-500 dir-ltr truncate">{img.url}</div>
                      </div>
                      <div className="flex items-center gap-2 sm:w-1/2">
                        <input
                          type="text"
                          value={altDrafts[img.url] ?? ""}
                          onChange={(e) => setAltDrafts((p) => ({ ...p, [img.url]: e.target.value }))}
                          className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0d1d29] text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveAlt(img.url)}
                          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-[#E0680E] text-white text-xs font-bold cursor-pointer"
                        >
                          ذخیره Alt
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          <AdminSeoContentAnalyzerWidget />
        </div>
      )}

      {/* 3. SEO TECHNICAL: Robots.txt, Sitemap.xml, Schema Graph & AEO */}
      {section === "seo_technical" && (
        <div className="space-y-6">
          <SectionHeader
            title="مدیریت Sitemap XML، Robots.txt، Schema.org و AEO"
            subtitle="تنظیم مستقیم دستورات خزنده‌ها، مسیرهای نقشه سایت و بازبینی گراف داده‌های ساختاریافته"
          />

          {techConfig && (
            <form
              onSubmit={handleSaveTechConfig}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1d29] p-5 space-y-4"
            >
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold mb-1.5">
                    دستورات سفارشی Robots.txt (افزوده‌شونده به فایل زنده)
                  </label>
                  <textarea
                    rows={5}
                    value={techConfig.customRobotsDirectives}
                    onChange={(e) =>
                      setTechConfig({ ...techConfig, customRobotsDirectives: e.target.value })
                    }
                    placeholder="مثال:&#10;Disallow: /private-draft/"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-xs font-mono dir-ltr"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1.5">
                    مسیرهای مستثنی از Sitemap XML (هر خط یک مسیر)
                  </label>
                  <textarea
                    rows={5}
                    value={techConfig.excludedSitemapPathsText}
                    onChange={(e) =>
                      setTechConfig({ ...techConfig, excludedSitemapPathsText: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-xs font-mono dir-ltr"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1.5">
                  مسیرهای اضافی Sitemap (فرمت: /path|0.8|weekly)
                </label>
                <textarea
                  rows={2}
                  value={techConfig.extraSitemapPathsText}
                  onChange={(e) =>
                    setTechConfig({ ...techConfig, extraSitemapPathsText: e.target.value })
                  }
                  placeholder="/#education|0.85|weekly"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-xs font-mono dir-ltr"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={savingTech}
                  className="px-4 py-2 rounded-lg bg-[#E0680E] hover:bg-[#c85a0b] text-white text-xs font-bold flex items-center gap-2 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  {savingTech ? "در حال ذخیره..." : "ذخیره و بازتولید Robots و Sitemap"}
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-3 border-t border-slate-200 dark:border-slate-800">
                <div>
                  <div className="text-xs font-bold mb-1 flex items-center gap-1.5">
                    <FileCode className="w-3.5 h-3.5 text-[#E0680E]" />
                    پیش‌نمایش زنده /robots.txt
                  </div>
                  <pre className="p-3 rounded-lg bg-slate-950 text-emerald-400 text-[11px] font-mono dir-ltr overflow-x-auto max-h-56">
                    {techConfig.previewRobotsTxt}
                  </pre>
                </div>
                <div>
                  <div className="text-xs font-bold mb-1 flex items-center gap-1.5">
                    <Network className="w-3.5 h-3.5 text-[#E0680E]" />
                    پیش‌نمایش زنده /sitemap.xml
                  </div>
                  <pre className="p-3 rounded-lg bg-slate-950 text-sky-300 text-[11px] font-mono dir-ltr overflow-x-auto max-h-56">
                    {techConfig.previewSitemapXml}
                  </pre>
                </div>
              </div>
            </form>
          )}

          {schemaGraphText && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1d29] p-5 space-y-2">
              <h3 className="text-xs font-black">گراف زنده Schema.org JSON-LD (/api/seo/schema-graph)</h3>
              <pre className="p-3 rounded-lg bg-slate-950 text-amber-300 text-[11px] font-mono dir-ltr overflow-x-auto max-h-60">
                {schemaGraphText}
              </pre>
            </div>
          )}

          <SEOControlPanel />
        </div>
      )}

      {/* 4. SEO REDIRECTS: 301 & 302 Manager */}
      {section === "seo_redirects" && (
        <div className="space-y-6">
          <SectionHeader
            title="مدیریت ریدایرکت‌های ۳۰۱ و ۳۰۲"
            subtitle="تعریف تغییر مسیرهای دائمی (301) و موقت (302) با محافظت در برابر حلقه و Open Redirect"
          />

          <form
            onSubmit={handleAddRedirect}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1d29] p-4 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
          >
            <div className="sm:col-span-3">
              <label className="block text-[11px] font-bold mb-1">مسیر مبدا (From Path)</label>
              <input
                type="text"
                placeholder="/old-zent"
                value={newRedirect.fromPath}
                onChange={(e) => setNewRedirect({ ...newRedirect, fromPath: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-xs font-mono dir-ltr"
                required
              />
            </div>
            <div className="sm:col-span-4">
              <label className="block text-[11px] font-bold mb-1">مسیر مقصد (To Path / URL)</label>
              <input
                type="text"
                placeholder="/#store"
                value={newRedirect.toPath}
                onChange={(e) => setNewRedirect({ ...newRedirect, toPath: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-xs font-mono dir-ltr"
                required
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold mb-1">کد وضعیت</label>
              <select
                value={newRedirect.statusCode}
                onChange={(e) =>
                  setNewRedirect({ ...newRedirect, statusCode: Number(e.target.value) === 302 ? 302 : 301 })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-xs font-mono"
              >
                <option value={301}>301 (دائمی)</option>
                <option value={302}>302 (موقت)</option>
              </select>
            </div>
            <div className="sm:col-span-3 flex gap-2">
              <input
                type="text"
                placeholder="یادداشت..."
                value={newRedirect.note}
                onChange={(e) => setNewRedirect({ ...newRedirect, note: e.target.value })}
                className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-xs"
              />
              <button
                type="submit"
                className="px-3.5 py-2 rounded-lg bg-[#E0680E] hover:bg-[#c85a0b] text-white text-xs font-bold flex items-center gap-1 shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                افزودن
              </button>
            </div>
          </form>

          <DataTable<SeoRedirectItem>
            rows={redirects}
            rowKey={(r) => r.id}
            loading={loadingRedirects}
            searchableText={(r) => `${r.fromPath} ${r.toPath} ${r.note}`}
            searchPlaceholder="جستجو در قوانین ریدایرکت..."
            columns={[
              {
                key: "from",
                header: "مبدا",
                render: (r) => <span className="font-mono dir-ltr font-bold text-slate-900 dark:text-white">{r.fromPath}</span>,
              },
              {
                key: "to",
                header: "مقصد",
                render: (r) => <span className="font-mono dir-ltr text-sky-600 dark:text-sky-400">{r.toPath}</span>,
              },
              {
                key: "code",
                header: "نوع و وضعیت",
                render: (r) => (
                  <div className="flex items-center gap-1.5">
                    <StatusBadge tone="info">{r.statusCode}</StatusBadge>
                    <StatusBadge tone={r.enabled ? "success" : "neutral"}>
                      {r.enabled ? "فعال" : "متوقف"}
                    </StatusBadge>
                  </div>
                ),
              },
              {
                key: "hits",
                header: "تعداد برخورد",
                render: (r) => <span className="font-mono tabular-nums">{r.hits}</span>,
              },
              {
                key: "actions",
                header: "مدیریت",
                render: (r) => (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleToggleRedirect(r)}
                      className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-bold hover:border-[#E0680E] cursor-pointer"
                    >
                      {r.enabled ? "توقف" : "فعال‌سازی"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteRedirect(r.id)}
                      className="p-1.5 rounded-lg border border-rose-500/30 text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                      title="حذف ریدایرکت"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ),
              },
            ]}
          />
        </div>
      )}
    </div>
  );
}
