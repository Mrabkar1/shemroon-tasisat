import React, { useState, useEffect, useCallback, useMemo } from "react";
import { authFetch } from "../utils/authClient";
import {
  Bot,
  Wifi,
  WifiOff,
  RefreshCw,
  ShieldCheck,
  SearchCheck,
  CheckCircle2,
  AlertTriangle,
  Package,
  FileCode,
  Clock,
  Activity,
  KeyRound,
  Play,
  Layers,
  TrendingUp,
  Target,
  Sparkles,
  Wand2,
  Copy,
  Check,
  BarChart3,
  Award,
  Flame,
  Zap,
  LayoutGrid,
  Globe,
  Scale,
  ArrowUpRight,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ScatterChart,
  Scatter,
  ZAxis,
  Cell,
} from "recharts";

interface AgentLogEntry {
  id: string;
  timestamp: string;
  agentId: string;
  tool: string;
  target: string;
  status: "SUCCESS" | "ERROR";
  summary: string;
}

interface RouteAuditItem {
  routeId: string;
  path: string;
  title: string;
  titleLength: number;
  descriptionLength: number;
  keywordsCount: number;
  schemaType: string;
  score: number;
  status: "OPTIMAL" | "GOOD" | "NEEDS_IMPROVEMENT";
  issuesCount: number;
}

interface ProductAuditItem {
  id: string;
  persianName: string;
  category: string;
  inStock: boolean;
  seoScore: number;
  schemaReady: boolean;
  status: string;
}

interface FullSiteAuditResult {
  compositeScore: number;
  aeoReadinessScore: number;
  scanDurationMs: number;
  scannedAt: string;
  summary: {
    totalPagesScanned: number;
    totalProductsScanned: number;
    totalFaqSchemas: number;
    healthyPagesCount: number;
    warningsCount: number;
  };
  technicalFeeds: {
    sitemapXml: string;
    robotsTxt: string;
    llmsTxt: string;
    jsonLdGraph: string;
    openGraphCards: string;
  };
  routeAudits: RouteAuditItem[];
  productAudits: ProductAuditItem[];
}

interface HighIntentKeywordItem {
  keyword: string;
  searchIntent: "transactional" | "commercial_investigation" | "technical_spec";
  intentLabel: string;
  industryTrendGrowth: string;
  monthlySearchVolume: number;
  conversionScore: number;
  priorityTier: "tier_1" | "tier_2" | "tier_3";
  tierLabel: string;
  priorityScore: number;
  competitionLevel: "Low" | "Medium" | "High";
  recommendedPlacement: string;
  rationale: string;
  alreadyPresentInProduct: boolean;
}

interface ProductKeywordSuggestionsResult {
  productId: string;
  productName: string;
  category: string;
  brand: string;
  suggestedTitleOptimization: string;
  suggestedMetaDescriptionOptimization: string;
  industryTrendSummary: string;
  keywords: HighIntentKeywordItem[];
  generationSource: "gemini" | "industry_engine";
  generatedAt: string;
}

interface FlattenedTierKeywordItem extends HighIntentKeywordItem {
  productId: string;
  productName: string;
  category: string;
  brand: string;
  productSuggestionRef: ProductKeywordSuggestionsResult;
}

interface CompetitorComparisonReport {
  comparedAt: string;
  scoreDelta: number;
  verdict: string;
  ourPage: {
    routeId: string;
    url: string;
    title: string;
    description: string;
    overallScore: number;
    metrics: {
      titleLength: number;
      descriptionLength: number;
      h1Count: number;
      h2Count: number;
      hasCanonical: boolean;
      hasOpenGraph: boolean;
      hasTwitterCard: boolean;
      schemaTypes: string[];
      hasLlmsTxt: boolean;
      imagesAltRatio: number;
    };
  };
  competitor: {
    url: string;
    domain: string;
    fetchMode: "live_html" | "heuristic_benchmark";
    title: string;
    description: string;
    overallScore: number;
    metrics: {
      titleLength: number;
      descriptionLength: number;
      h1Count: number;
      h2Count: number;
      hasCanonical: boolean;
      hasOpenGraph: boolean;
      hasTwitterCard: boolean;
      schemaTypes: string[];
      hasLlmsTxt: boolean;
      imagesAltRatio: number;
    };
  };
  dimensionComparisons: {
    dimension: string;
    ourScore: number;
    competitorScore: number;
    winner: "our_page" | "competitor";
    insight: string;
  }[];
  keywordGaps: {
    keyword: string;
    competitorUsage: string;
    searchIntent: string;
    suggestedAction: string;
  }[];
  actionableRecommendations: {
    id: string;
    priority: string;
    title: string;
    description: string;
    suggestedTitle?: string;
    suggestedDescription?: string;
  }[];
}

interface SEOControlPanelProps {
  onAuditComplete?: (score: number, pagesCount: number, productsCount: number) => void;
}

const ROUTE_LABELS: Record<string, string> = {
  home: "صفحه اصلی (Home)",
  store: "فروشگاه تجهیزات (#store)",
  services: "خدمات نصب و سرویس (#services)",
  calculator: "محاسبه‌گر هوشمند ظرفیت (#calculator)",
  faq: "سوالات متداول (#faq)",
  track: "پیگیری سفارش و گارانتی (#track)",
};

const TIER_META: Record<
  "tier_1" | "tier_2" | "tier_3",
  {
    id: "tier_1" | "tier_2" | "tier_3";
    shortTitle: string;
    title: string;
    subtitle: string;
    badgeText: string;
    colorHex: string;
    borderClass: string;
    bgClass: string;
    textClass: string;
  }
> = {
  tier_1: {
    id: "tier_1",
    shortTitle: "سطح ۱: اولویت فوری (Quick Wins)",
    title: "سطح ۱ (Tier 1) — کلیدواژه‌های طلایی با حجم جستجو و نرخ تبدیل بالا",
    subtitle:
      "بیشترین بازدهی فوری: عبارات مستقیم خرید با حجم جستجوی ماهانه بالا (≥۱,۵۰۰) و پتانسیل تبدیل عالی (≥۹۳٪).",
    badgeText: "اولویت ۱ · اقدام فوری",
    colorHex: "#10b981",
    borderClass: "border-emerald-500/35",
    bgClass: "bg-emerald-500/5",
    textClass: "text-emerald-500",
  },
  tier_2: {
    id: "tier_2",
    shortTitle: "سطح ۲: پیشران ترافیک (High Volume)",
    title: "سطح ۲ (Tier 2) — کلیدواژه‌های رشد ترافیک هدفمند و استعلام تجاری",
    subtitle:
      "مناسب ارتقای جایگاه صفحه محصول در سرچ ارگانیک با حجم جستجوی مناسب و پتانسیل تبدیل بالا.",
    badgeText: "اولویت ۲ · رشد ترافیک",
    colorHex: "#E0680E",
    borderClass: "border-[#E0680E]/35",
    bgClass: "bg-[#E0680E]/5",
    textClass: "text-[#E0680E]",
  },
  tier_3: {
    id: "tier_3",
    shortTitle: "سطح ۳: تخصصی و کم‌رقابت (AEO Long-Tail)",
    title: "سطح ۳ (Tier 3) — کلیدواژه‌های فنی، مهندسی و استناد در موتورهای هوش مصنوعی",
    subtitle:
      "عبارات تخصصی با رقابت کم که شانس انتخاب محصول را در Perplexity، ChatGPT Search و Google AI بالا می‌برند.",
    badgeText: "اولویت ۳ · تخصصی AEO",
    colorHex: "#6366f1",
    borderClass: "border-indigo-500/35",
    bgClass: "bg-indigo-500/5",
    textClass: "text-indigo-500",
  },
};

export default function SEOControlPanel({ onAuditComplete }: SEOControlPanelProps) {
  const [agentApiKey, setAgentApiKey] = useState<string>("");
  const [showKeyConfig, setShowKeyConfig] = useState<boolean>(false);

  // Connection State
  const [connectionState, setConnectionState] = useState<
    "connected" | "checking" | "disconnected"
  >("checking");
  const [protocolVersion, setProtocolVersion] = useState<string>("2026.1.0-MCP-SEO");
  const [latencyMs, setLatencyMs] = useState<number>(12);
  const [scopes, setScopes] = useState<string[]>([
    "seo:read",
    "seo:write",
    "seo:audit",
    "seo:generate",
    "seo:reindex",
  ]);
  const [recentLogs, setRecentLogs] = useState<AgentLogEntry[]>([]);

  // Full Site Audit Scan State
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanStepIndex, setScanStepIndex] = useState<number>(0);
  const [auditResult, setAuditResult] = useState<FullSiteAuditResult | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const [activeResultTab, setActiveResultTab] = useState<
    "keywords" | "competitor" | "routes" | "products" | "logs"
  >("keywords");

  // Competitor URL Comparison Module State (via Agentic AI connection)
  const [competitorUrlInput, setCompetitorUrlInput] = useState<string>(
    "https://tahvieh-market.ir/products/zent-direct"
  );
  const [competitorTargetRoute, setCompetitorTargetRoute] =
    useState<string>("store");
  const [isComparingCompetitor, setIsComparingCompetitor] =
    useState<boolean>(false);
  const [competitorReport, setCompetitorReport] =
    useState<CompetitorComparisonReport | null>(null);
  const [isApplyingCompetitorBoost, setIsApplyingCompetitorBoost] =
    useState<boolean>(false);

  // High-Intent Product Keywords Intelligence State (via Agentic AI connection)
  const [keywordSuggestions, setKeywordSuggestions] = useState<
    ProductKeywordSuggestionsResult[]
  >([]);
  const [keywordViewMode, setKeywordViewMode] = useState<"tiered" | "by_product">(
    "tiered"
  );
  const [selectedTierFilter, setSelectedTierFilter] = useState<
    "all" | "tier_1" | "tier_2" | "tier_3"
  >("all");
  const [selectedProductId, setSelectedProductId] = useState<string>("all");
  const [intentFilter, setIntentFilter] = useState<
    "all" | "transactional" | "commercial_investigation" | "technical_spec"
  >("all");
  const [useGeminiModelForKeywords, setUseGeminiModelForKeywords] =
    useState<boolean>(false);
  const [isFetchingKeywords, setIsFetchingKeywords] = useState<boolean>(false);
  const [applyingKeywordId, setApplyingKeywordId] = useState<string | null>(null);
  const [keywordActionToast, setKeywordActionToast] = useState<string | null>(null);
  const [copiedKeywordText, setCopiedKeywordText] = useState<string | null>(null);

  const scanSteps = [
    "برقراری ارتباط امن با پروتکل Agentic AI SEO...",
    "بررسی متادیتا، تگ‌های کانونیکال و OpenGraph صفحات اصلی...",
    "ممیزی کاتالوگ محصولات و داده‌های ساختاریافته Schema.org...",
    "استخراج و لایه‌بندی کلیدواژه‌های High-Intent بر اساس حجم جستجو و نرخ تبدیل...",
  ];

  // Check connection status to Agentic AI SEO Protocol
  const checkAgentConnection = useCallback(async () => {
    setConnectionState("checking");
    const start = performance.now();
    try {
      const res = await authFetch("/api/seo/agent/status", {
        headers: {
          ...(agentApiKey.trim() ? { Authorization: `Bearer ${agentApiKey.trim()}` } : {}),
          "X-Agent-Id": "admin-seo-control-panel",
        },
      });
      const elapsed = Math.max(4, Math.round(performance.now() - start));
      setLatencyMs(elapsed);

      if (!res.ok) {
        setConnectionState("disconnected");
        return;
      }

      const data = await res.json();
      if (data.success && data.connected) {
        setConnectionState("connected");
        if (data.protocolVersion) setProtocolVersion(data.protocolVersion);
        if (Array.isArray(data.scopes)) setScopes(data.scopes);
        if (Array.isArray(data.recentLogs)) setRecentLogs(data.recentLogs);
      } else {
        setConnectionState("disconnected");
      }
    } catch {
      setConnectionState("disconnected");
    }
  }, [agentApiKey]);

  // Fetch High-Intent Product Keyword Suggestions via the Agentic AI connection
  const handleFetchHighIntentKeywords = useCallback(
    async (targetProdId?: string, forceAi?: boolean) => {
      setIsFetchingKeywords(true);
      setScanError(null);
      try {
        const prodParam =
          targetProdId !== undefined
            ? targetProdId === "all"
              ? ""
              : targetProdId
            : selectedProductId === "all"
            ? ""
            : selectedProductId;

        const res = await authFetch("/api/seo/agent/execute", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(agentApiKey.trim() ? { Authorization: `Bearer ${agentApiKey.trim()}` } : {}),
            "X-Agent-Id": "seo-control-panel-keyword-strategist",
          },
          body: JSON.stringify({
            action: "seo.suggest_high_intent_keywords",
            params: {
              productId: prodParam || undefined,
              useAiModel:
                forceAi !== undefined ? forceAi : useGeminiModelForKeywords,
            },
          }),
        });

        const payload = await res.json();
        if (!res.ok || !payload.success) {
          setConnectionState("disconnected");
          setScanError(
            payload.error ||
              "خطا در دریافت پیشنهادات کلیدواژه از پروتکل Agentic AI."
          );
          return;
        }

        setConnectionState("connected");
        const list: ProductKeywordSuggestionsResult[] =
          payload.data?.suggestionsByProduct || [];
        setKeywordSuggestions(list);
        checkAgentConnection();
      } catch (err: any) {
        setScanError(
          err?.message || "خطا در تحلیل کلیدواژه‌های High-Intent محصولات."
        );
      } finally {
        setIsFetchingKeywords(false);
      }
    },
    [agentApiKey, selectedProductId, useGeminiModelForKeywords, checkAgentConnection]
  );

  // Apply a suggested High-Intent Keyword or full optimization directly to a Product Page via Agentic AI
  const handleApplyKeywordToProduct = async (
    productSuggestion: ProductKeywordSuggestionsResult,
    keywordItem?: HighIntentKeywordItem
  ) => {
    const actionKey = keywordItem
      ? `${productSuggestion.productId}-${keywordItem.keyword}`
      : `${productSuggestion.productId}-all`;
    setApplyingKeywordId(actionKey);

    try {
      const updatedDescription = keywordItem
        ? `${productSuggestion.suggestedMetaDescriptionOptimization.replace(/\.$/, "")} (${
            keywordItem.keyword
          }).`
        : productSuggestion.suggestedMetaDescriptionOptimization;

      const updatedFeatures = keywordItem
        ? [keywordItem.keyword]
        : productSuggestion.keywords.slice(0, 3).map((k) => k.keyword);

      const res = await authFetch("/api/seo/agent/execute", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(agentApiKey.trim() ? { Authorization: `Bearer ${agentApiKey.trim()}` } : {}),
          "X-Agent-Id": "seo-control-panel-keyword-applier",
        },
        body: JSON.stringify({
          action: "seo.update_product",
          params: {
            productId: productSuggestion.productId,
            description: updatedDescription,
            detailedDescription: `${updatedDescription} کلیدواژه‌های تجاری: ${productSuggestion.keywords
              .map((k) => k.keyword)
              .join("، ")}.`,
            features: updatedFeatures,
          },
        }),
      });

      const payload = await res.json();
      if (res.ok && payload.success) {
        setKeywordSuggestions((prev) =>
          prev.map((prod) => {
            if (prod.productId !== productSuggestion.productId) return prod;
            return {
              ...prod,
              keywords: prod.keywords.map((kw) =>
                !keywordItem || kw.keyword === keywordItem.keyword
                  ? { ...kw, alreadyPresentInProduct: true }
                  : kw
              ),
            };
          })
        );

        setKeywordActionToast(
          keywordItem
            ? `کلیدواژه «${keywordItem.keyword}» از طریق پروتکل Agentic AI در صفحه محصول «${productSuggestion.productName}» اعمال شد.`
            : `تمامی کلیدواژه‌های High-Intent و توضیحات متا در صفحه محصول «${productSuggestion.productName}» اعمال شدند.`
        );
        setTimeout(() => setKeywordActionToast(null), 4500);
        checkAgentConnection();
      } else {
        setScanError(payload?.error || "اعمال کلیدواژه روی صفحه محصول ناموفق بود.");
      }
    } catch {
      setScanError("خطا در ارتباط با سرور هنگام اعمال کلیدواژه.");
    } finally {
      setApplyingKeywordId(null);
    }
  };

  // Batch apply all keywords of a specific Priority Tier across products
  const handleBatchApplyTier = async (tierId: "tier_1" | "tier_2" | "tier_3") => {
    setApplyingKeywordId(`batch-${tierId}`);
    setScanError(null);
    const updatedProductIds = new Set<string>();
    let failedCount = 0;
    try {
      const targetProducts = keywordSuggestions.filter((prod) =>
        prod.keywords.some(
          (k) => k.priorityTier === tierId && !k.alreadyPresentInProduct
        )
      );

      for (const prod of targetProducts) {
        const tierKeywords = prod.keywords
          .filter((k) => k.priorityTier === tierId)
          .map((k) => k.keyword);

        if (tierKeywords.length === 0) continue;

        const res = await authFetch("/api/seo/agent/execute", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(agentApiKey.trim() ? { Authorization: `Bearer ${agentApiKey.trim()}` } : {}),
            "X-Agent-Id": "seo-control-panel-tier-batch-optimizer",
          },
          body: JSON.stringify({
            action: "seo.update_product",
            params: {
              productId: prod.productId,
              description: prod.suggestedMetaDescriptionOptimization,
              features: tierKeywords,
            },
          }),
        });
        const payload = await res.json().catch(() => ({}));
        if (res.ok && payload?.success) {
          updatedProductIds.add(prod.productId);
        } else {
          failedCount++;
        }
      }

      if (updatedProductIds.size > 0) {
        setKeywordSuggestions((prev) =>
          prev.map((prod) =>
            updatedProductIds.has(prod.productId)
              ? {
                  ...prod,
                  keywords: prod.keywords.map((kw) =>
                    kw.priorityTier === tierId
                      ? { ...kw, alreadyPresentInProduct: true }
                      : kw
                  ),
                }
              : prod
          )
        );
      }

      if (failedCount > 0) {
        setScanError(
          `اعمال ${updatedProductIds.size} محصول انجام شد اما ${failedCount} مورد با خطا مواجه گردید.`
        );
      } else if (updatedProductIds.size > 0) {
        setKeywordActionToast(
          `تمامی کلیدواژه‌های «${TIER_META[tierId].shortTitle}» به صورت یکجا در صفحات محصولات مرتبط اعمال شدند.`
        );
        setTimeout(() => setKeywordActionToast(null), 4500);
      }
      checkAgentConnection();
    } catch {
      setScanError("خطا در ارتباط با سرور هنگام اعمال دسته‌ای کلیدواژه‌ها.");
    } finally {
      setApplyingKeywordId(null);
    }
  };

  // Trigger manual Full Site Audit scan via the Agentic AI SEO Protocol
  const handleTriggerFullSiteAudit = async () => {
    setIsScanning(true);
    setScanError(null);
    setScanStepIndex(0);

    const stepTimer = setInterval(() => {
      setScanStepIndex((prev) => (prev < scanSteps.length - 1 ? prev + 1 : prev));
    }, 260);

    try {
      const res = await authFetch("/api/seo/agent/execute", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(agentApiKey.trim() ? { Authorization: `Bearer ${agentApiKey.trim()}` } : {}),
          "X-Agent-Id": "seo-control-panel-manual-scanner",
        },
        body: JSON.stringify({
          action: "seo.full_site_audit",
          params: { deepScanProducts: true },
        }),
      });

      const payload = await res.json();

      if (!res.ok || !payload.success) {
        setConnectionState("disconnected");
        setScanError(
          payload.error ||
            "خطا در ارتباط با پروتکل Agentic AI. لطفاً کلید دسترسی (SEO_AGENT_API_KEY) را بررسی نمایید."
        );
        return;
      }

      setConnectionState("connected");
      const resultData: FullSiteAuditResult = payload.data;
      setAuditResult(resultData);

      await handleFetchHighIntentKeywords("all", false);
      await handleCompareCompetitor(
        "https://tahvieh-market.ir/products/zent-direct",
        "store",
        resultData
      );

      if (onAuditComplete && resultData) {
        onAuditComplete(
          resultData.compositeScore,
          resultData.summary.totalPagesScanned,
          resultData.summary.totalProductsScanned
        );
      }
    } catch (err: any) {
      setScanError(err?.message || "خطا در اجرای اسکن جامع کل سایت.");
    } finally {
      clearInterval(stepTimer);
      setIsScanning(false);
    }
  };

  useEffect(() => {
    checkAgentConnection();
    handleTriggerFullSiteAudit();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Run Competitor URL SEO Comparison via Agentic AI Protocol
  const handleCompareCompetitor = async (
    overrideUrl?: string,
    overrideRoute?: string,
    latestAudit?: FullSiteAuditResult | null
  ) => {
    const urlToAnalyze = (overrideUrl ?? competitorUrlInput).trim();
    const targetRoute = overrideRoute ?? competitorTargetRoute;
    if (!urlToAnalyze) {
      setScanError("لطفاً آدرس اینترنتی صفحه رقیب (Competitor URL) را وارد نمایید.");
      return;
    }

    setIsComparingCompetitor(true);
    setScanError(null);

    try {
      const activeAudit = latestAudit || auditResult;
      const matchedRouteScore = activeAudit?.routeAudits.find(
        (r) => r.routeId === targetRoute
      )?.score;

      const res = await authFetch("/api/seo/agent/execute", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(agentApiKey.trim() ? { Authorization: `Bearer ${agentApiKey.trim()}` } : {}),
          "X-Agent-Id": "seo-control-panel-competitor-analyzer",
        },
        body: JSON.stringify({
          action: "seo.compare_competitor",
          params: {
            competitorUrl: urlToAnalyze,
            routeId: targetRoute,
            currentPageScore: matchedRouteScore,
          },
        }),
      });

      const payload = await res.json();
      if (!res.ok || !payload.success) {
        setScanError(
          payload.error || "خطا در دریافت گزارش مقایسه سئو رقیب از Agentic AI."
        );
        return;
      }

      setConnectionState("connected");
      setCompetitorReport(payload.data as CompetitorComparisonReport);
      checkAgentConnection();
    } catch (err: any) {
      setScanError(
        err?.message || "خطا در برقراری ارتباط جهت آنالیز صفحه رقیب."
      );
    } finally {
      setIsComparingCompetitor(false);
    }
  };

  // Apply Competitor Outranking Metadata Boost via Agentic AI
  const handleApplyCompetitorBoost = async (
    rec: CompetitorComparisonReport["actionableRecommendations"][0]
  ) => {
    if (!competitorReport || !rec.suggestedTitle || !rec.suggestedDescription) return;
    setIsApplyingCompetitorBoost(true);
    try {
      const res = await authFetch("/api/seo/agent/execute", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(agentApiKey.trim() ? { Authorization: `Bearer ${agentApiKey.trim()}` } : {}),
          "X-Agent-Id": "seo-control-panel-competitor-outranker",
        },
        body: JSON.stringify({
          action: "seo.update_metadata",
          params: {
            routeId: competitorReport.ourPage.routeId,
            title: rec.suggestedTitle,
            description: rec.suggestedDescription,
          },
        }),
      });

      const payload = await res.json();
      if (res.ok && payload.success) {
        setKeywordActionToast(
          `بهینه‌سازی رقابتی عنوان و متای صفحه «${
            ROUTE_LABELS[competitorReport.ourPage.routeId] ||
            competitorReport.ourPage.routeId
          }» برای پیشی گرفتن از «${competitorReport.competitor.domain}» اعمال شد.`
        );
        setTimeout(() => setKeywordActionToast(null), 4500);
        await handleCompareCompetitor(
          competitorReport.competitor.url,
          competitorReport.ourPage.routeId
        );
      }
    } catch {
      // Ignore transient error
    } finally {
      setIsApplyingCompetitorBoost(false);
    }
  };

  // Filtered product-grouped suggestions
  const visibleProductSuggestions = useMemo(() => {
    return keywordSuggestions
      .filter(
        (prod) =>
          selectedProductId === "all" || prod.productId === selectedProductId
      )
      .map((prod) => ({
        ...prod,
        keywords: prod.keywords.filter(
          (k) =>
            (intentFilter === "all" || k.searchIntent === intentFilter) &&
            (selectedTierFilter === "all" || k.priorityTier === selectedTierFilter)
        ),
      }))
      .filter((prod) => prod.keywords.length > 0);
  }, [keywordSuggestions, selectedProductId, intentFilter, selectedTierFilter]);

  // Flattened & enriched keywords across selected products for Tiered View & Charts
  const allFilteredKeywords = useMemo<FlattenedTierKeywordItem[]>(() => {
    const list: FlattenedTierKeywordItem[] = [];
    keywordSuggestions.forEach((prod) => {
      if (selectedProductId !== "all" && prod.productId !== selectedProductId) {
        return;
      }
      prod.keywords.forEach((kw, idx) => {
        if (intentFilter !== "all" && kw.searchIntent !== intentFilter) {
          return;
        }
        const fallbackVol = 2200 - idx * 260;
        const monthlySearchVolume = kw.monthlySearchVolume || fallbackVol;
        const conv = kw.conversionScore || 90;
        const priorityTier: "tier_1" | "tier_2" | "tier_3" =
          kw.priorityTier ||
          (conv >= 93 && monthlySearchVolume >= 1500
            ? "tier_1"
            : monthlySearchVolume >= 1350 || conv >= 89
            ? "tier_2"
            : "tier_3");
        const priorityScore =
          kw.priorityScore ||
          Math.round(
            conv * 0.6 + Math.min(100, (monthlySearchVolume / 2800) * 100) * 0.4
          );

        list.push({
          ...kw,
          monthlySearchVolume,
          priorityTier,
          tierLabel: kw.tierLabel || TIER_META[priorityTier].shortTitle,
          priorityScore,
          productId: prod.productId,
          productName: prod.productName,
          category: prod.category,
          brand: prod.brand,
          productSuggestionRef: prod,
        });
      });
    });

    return list.sort((a, b) => b.priorityScore - a.priorityScore);
  }, [keywordSuggestions, selectedProductId, intentFilter]);

  // Group flattened keywords into Tier 1, Tier 2, Tier 3
  const tieredBuckets = useMemo(() => {
    const buckets: Record<"tier_1" | "tier_2" | "tier_3", FlattenedTierKeywordItem[]> = {
      tier_1: [],
      tier_2: [],
      tier_3: [],
    };
    allFilteredKeywords.forEach((item) => {
      buckets[item.priorityTier].push(item);
    });
    return buckets;
  }, [allFilteredKeywords]);

  // Chart 1 Data: Tier Summary (Search Volume vs. Conversion Potential by Tier)
  const tierComparisonChartData = useMemo(() => {
    return (["tier_1", "tier_2", "tier_3"] as const).map((tierKey) => {
      const items = tieredBuckets[tierKey];
      const count = items.length;
      const avgVolume =
        count > 0
          ? Math.round(
              items.reduce((acc, k) => acc + k.monthlySearchVolume, 0) / count
            )
          : 0;
      const totalVolume = items.reduce((acc, k) => acc + k.monthlySearchVolume, 0);
      const avgConversion =
        count > 0
          ? Math.round(items.reduce((acc, k) => acc + k.conversionScore, 0) / count)
          : 0;
      const avgPriority =
        count > 0
          ? Math.round(items.reduce((acc, k) => acc + k.priorityScore, 0) / count)
          : 0;

      return {
        tierKey,
        name:
          tierKey === "tier_1"
            ? "سطح ۱ (فوری)"
            : tierKey === "tier_2"
            ? "سطح ۲ (ترافیک)"
            : "سطح ۳ (تخصصی AEO)",
        fullTitle: TIER_META[tierKey].shortTitle,
        avgVolume,
        totalVolume,
        avgConversion,
        avgPriority,
        count,
        color: TIER_META[tierKey].colorHex,
      };
    });
  }, [tieredBuckets]);

  // Chart 2 Data: Scatter Matrix (Search Volume X vs. Conversion Potential Y)
  const scatterMatrixData = useMemo(() => {
    return allFilteredKeywords
      .filter(
        (k) => selectedTierFilter === "all" || k.priorityTier === selectedTierFilter
      )
      .map((k) => ({
        keyword: k.keyword,
        productName: k.productName,
        monthlySearchVolume: k.monthlySearchVolume,
        conversionScore: k.conversionScore,
        priorityScore: k.priorityScore,
        priorityTier: k.priorityTier,
        tierTitle: TIER_META[k.priorityTier].shortTitle,
        fill: TIER_META[k.priorityTier].colorHex,
      }));
  }, [allFilteredKeywords, selectedTierFilter]);

  const totalSuggestedKeywordsCount = useMemo(() => {
    return keywordSuggestions.reduce((acc, p) => acc + p.keywords.length, 0);
  }, [keywordSuggestions]);

  return (
    <div className="bg-white dark:bg-[#112532] p-4 sm:p-6 lg:p-8 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/25 shadow-xl space-y-6 text-right dir-rtl min-w-0">
      {/* Header Row: Title, Visual Connection Status Indicator & Primary Scan Action */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 border-b border-slate-200 dark:border-[#88A5B7]/20 pb-5">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-200">
              <Bot className="w-4 h-4 text-[#E0680E]" />
              <span>پنل کنترل سئو و وضعیت اتصال Agentic AI (SEOControlPanel)</span>
            </div>
            <span aria-hidden="true" className="text-slate-400">
              ·
            </span>
            <span className="font-mono text-[11px] text-slate-500 dark:text-[#88A5B7]">
              پروتکل: {protocolVersion}
            </span>
          </div>

          <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
            مانیتورینگ اتصال ایجنت هوشمند، اسکن جامع سایت و اولویت‌بندی لایه‌ای کلیدواژه‌ها
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-3xl leading-relaxed">
            وضعیت ارتباط زنده با پروتکل <span className="font-mono">seo.ts</span> را پایش کرده، ممیزی کامل کل سایت را اجرا نمایید و کلیدواژه‌های پیشنهادی محصولات را بر اساس <strong>حجم جستجو (Search Volume)</strong> و <strong>پتانسیل تبدیل (Conversion Potential)</strong> در ۳ سطح اولویت تحلیل و اعمال کنید.
          </p>
        </div>

        {/* Right Controls: Connection Status + Trigger Full Site Audit Button */}
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setShowKeyConfig((prev) => !prev)}
            className="px-3.5 py-2.5 bg-slate-100 dark:bg-[#183142] hover:border-[#F4B044] text-slate-700 dark:text-slate-200 rounded-xl border border-slate-200 dark:border-[#88A5B7]/30 text-xs font-bold flex items-center gap-2 cursor-pointer transition-all"
            title="تنظیم کلید دسترسی ایجنت"
          >
            <KeyRound className="w-4 h-4 text-[#F4B044]" />
            <span>تنظیمات اتصال</span>
          </button>

          <button
            type="button"
            onClick={handleTriggerFullSiteAudit}
            disabled={isScanning}
            className="px-5 py-2.5 bg-[#E0680E] hover:bg-[#c85a0a] text-white rounded-xl text-xs font-black flex items-center gap-2 shadow-lg shadow-[#E0680E]/25 cursor-pointer transition-all disabled:opacity-60"
          >
            {isScanning ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>در حال اسکن کل سایت...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" />
                <span>اجرای اسکن جامع کل سایت (Full Site Audit)</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Visual Connection Status Banner */}
      <div
        className={`p-4 sm:p-5 rounded-2xl border transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 ${
          connectionState === "connected"
            ? "bg-emerald-500/5 border-emerald-500/30"
            : connectionState === "checking"
            ? "bg-amber-500/5 border-amber-500/30"
            : "bg-rose-500/5 border-rose-500/30"
        }`}
      >
        <div className="flex items-start sm:items-center gap-3.5">
          <div
            className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
              connectionState === "connected"
                ? "bg-emerald-500/15 text-emerald-500"
                : connectionState === "checking"
                ? "bg-amber-500/15 text-amber-500"
                : "bg-rose-500/15 text-rose-500"
            }`}
          >
            {connectionState === "connected" ? (
              <Wifi className="w-5 h-5" />
            ) : connectionState === "checking" ? (
              <RefreshCw className="w-5 h-5 animate-spin" />
            ) : (
              <WifiOff className="w-5 h-5" />
            )}
          </div>

          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  connectionState === "connected"
                    ? "bg-emerald-500 animate-pulse"
                    : connectionState === "checking"
                    ? "bg-amber-500 animate-ping"
                    : "bg-rose-500"
                }`}
              />
              <h4 className="text-sm font-black text-slate-900 dark:text-white">
                {connectionState === "connected"
                  ? "اتصال به هسته Agentic AI SEO برقرار و احراز هویت شده است"
                  : connectionState === "checking"
                  ? "در حال بررسی دست‌دهی (Handshake) با پروتکل Agentic AI..."
                  : "عدم اتصال به Agentic AI (کلید دسترسی نامعتبر یا سرور در دسترس نیست)"}
              </h4>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-[#88A5B7]">
              <span>درگاه RPC: /api/seo/agent/rpc</span>
              <span aria-hidden="true">·</span>
              <span>پاسخ‌دهی: {latencyMs} میلی‌ثانیه</span>
              <span aria-hidden="true">·</span>
              <span>دسترسی‌ها: {scopes.join(", ")}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end md:self-center">
          <button
            type="button"
            onClick={checkAgentConnection}
            className="px-3.5 py-2 bg-white dark:bg-[#183142] hover:border-emerald-500/50 text-slate-700 dark:text-slate-200 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all"
          >
            <Activity className="w-3.5 h-3.5 text-emerald-500" />
            <span>بررسی مجدد اتصال</span>
          </button>
        </div>
      </div>

      {/* Optional API Key Configuration Drawer */}
      {showKeyConfig && (
        <div className="bg-slate-50 dark:bg-[#183142] p-4 rounded-2xl border border-[#F4B044]/40 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex-1 space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">
              کلید احراز هویت پروتکل ایجنت (`SEO_AGENT_API_KEY`):
            </label>
            <input
              type="text"
              value={agentApiKey}
              onChange={(e) => setAgentApiKey(e.target.value)}
              placeholder="اختیاری (خالی = نشست مدیریت فعلی)"
              className="w-full bg-white dark:bg-[#112532] border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs font-mono text-slate-900 dark:text-white dir-ltr text-left"
            />
          </div>
          <button
            type="button"
            onClick={checkAgentConnection}
            className="px-4 py-2 bg-[#112532] dark:bg-[#E0680E] text-white rounded-xl text-xs font-bold cursor-pointer"
          >
            اعمال و تست کلید
          </button>
        </div>
      )}

      {/* Toast Notification for Applied Keywords */}
      {keywordActionToast && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 px-4 py-3 rounded-2xl text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{keywordActionToast}</span>
        </div>
      )}

      {/* Live Progress Bar During Manual Scan */}
      {isScanning && (
        <div className="bg-slate-50 dark:bg-[#183142] p-5 rounded-2xl border border-[#E0680E]/40 space-y-3">
          <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-200">
            <div className="flex items-center gap-2">
              <RefreshCw className="w-4 h-4 text-[#E0680E] animate-spin" />
              <span>{scanSteps[scanStepIndex]}</span>
            </div>
            <span className="font-mono text-[#E0680E]">
              {Math.round(((scanStepIndex + 1) / scanSteps.length) * 100)}%
            </span>
          </div>
          <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#E0680E] transition-all duration-300"
              style={{
                width: `${Math.round(((scanStepIndex + 1) / scanSteps.length) * 100)}%`,
              }}
            />
          </div>
        </div>
      )}

      {/* Error Alert if Scan Fails */}
      {scanError && (
        <div className="bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 p-4 rounded-2xl text-xs font-bold flex items-center gap-2.5">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{scanError}</span>
        </div>
      )}

      {/* Full Site Audit & High-Intent Keyword Intelligence Dashboard */}
      {auditResult && (
        <div className="space-y-6">
          {/* Top 4 Audit KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-slate-50 dark:bg-[#183142] p-4 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/20 space-y-1 min-w-0">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-[#88A5B7]">
                <span>امتیاز کل ممیزی سایت</span>
                <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
              </div>
              <div className="text-xl sm:text-2xl font-black font-mono text-emerald-500">
                {auditResult.compositeScore}%
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                میانگین وزنی صفحات، محصولات و اسکیما
              </p>
            </div>

            <div className="bg-slate-50 dark:bg-[#183142] p-4 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/20 space-y-1 min-w-0">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-[#88A5B7]">
                <span>کلیدواژه‌های سطح ۱ (اولویت فوری)</span>
                <Flame className="w-4 h-4 text-[#E0680E] shrink-0" />
              </div>
              <div className="text-lg sm:text-2xl font-black font-mono text-slate-900 dark:text-white">
                {tieredBuckets.tier_1.length} از {totalSuggestedKeywordsCount} عبارت
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                بالاترین حجم جستجو + نرخ تبدیل بالای ۹۳٪
              </p>
            </div>

            <div className="bg-slate-50 dark:bg-[#183142] p-4 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/20 space-y-1 min-w-0">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-[#88A5B7]">
                <span>کاتالوگ محصولات و صفحات</span>
                <Package className="w-4 h-4 text-[#F4B044] shrink-0" />
              </div>
              <div className="text-lg sm:text-2xl font-black font-mono text-slate-900 dark:text-white">
                {auditResult.summary.totalProductsScanned} محصول · {auditResult.summary.totalPagesScanned} صفحه
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                آماده استناد در Google و موتورهای AEO
              </p>
            </div>

            <div className="bg-slate-50 dark:bg-[#183142] p-4 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/20 space-y-1 min-w-0">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-[#88A5B7]">
                <span>زمان اسکن و وضعیت فیدها</span>
                <Clock className="w-4 h-4 text-indigo-400 shrink-0" />
              </div>
              <div className="text-xl sm:text-2xl font-black font-mono text-slate-900 dark:text-white">
                {auditResult.scanDurationMs} ms
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                sitemap.xml · robots.txt · llms.txt فعال
              </p>
            </div>
          </div>

          {/* Segmented View Selector */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-700 pb-3">
            <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 dark:bg-[#183142] p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setActiveResultTab("keywords")}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                  activeResultTab === "keywords"
                    ? "bg-white dark:bg-[#112532] text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-300"
                }`}
              >
                <Target className="w-3.5 h-3.5 text-[#E0680E]" />
                <span>لایه‌بندی کلیدواژه‌ها و نمودارهای اولویت ({totalSuggestedKeywordsCount})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveResultTab("competitor")}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                  activeResultTab === "competitor"
                    ? "bg-white dark:bg-[#112532] text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-300"
                }`}
              >
                <Scale className="w-3.5 h-3.5 text-emerald-500" />
                <span>مقایسه سئو با رقیب (Competitor Benchmark)</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveResultTab("routes")}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                  activeResultTab === "routes"
                    ? "bg-white dark:bg-[#112532] text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-300"
                }`}
              >
                <Layers className="w-3.5 h-3.5 text-indigo-400" />
                <span>نتایج ممیزی صفحات ({auditResult.routeAudits.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveResultTab("products")}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                  activeResultTab === "products"
                    ? "bg-white dark:bg-[#112532] text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-300"
                }`}
              >
                <Package className="w-3.5 h-3.5 text-[#F4B044]" />
                <span>ممیزی سئو محصولات ({auditResult.productAudits.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveResultTab("logs")}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                  activeResultTab === "logs"
                    ? "bg-white dark:bg-[#112532] text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-300"
                }`}
              >
                <FileCode className="w-3.5 h-3.5 text-cyan-400" />
                <span>لاگ ارتباطی Agentic AI ({recentLogs.length})</span>
              </button>
            </div>

            <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-2">
              <SearchCheck className="w-4 h-4 text-emerald-500" />
              <span>
                آخرین اسکن:{" "}
                {new Date(auditResult.scannedAt).toLocaleTimeString("fa-IR-u-nu-latn")}
              </span>
            </div>
          </div>

          {/* Competitor URL Quick Input Bar (Always Accessible in Dashboard) */}
          <div className="bg-slate-50 dark:bg-[#183142] p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/25 space-y-3">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2 text-xs font-black text-slate-900 dark:text-white">
                  <Scale className="w-4 h-4 text-[#E0680E]" />
                  <span>ماژول مقایسه سئو صفحه فعلی با آدرس رقیب (Agentic AI Competitor Comparison)</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  آدرس اینترنتی صفحه رقیب را وارد کنید تا ایجنت هوشمند، امتیاز سئو، متادیتا، اسکیما و آمادگی AEO آن را در برابر صفحه انتخابی شما تحلیل کند.
                </p>
              </div>

              {/* Preset Competitor URLs */}
              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="text-slate-400">نمونه رقبا:</span>
                {[
                  {
                    label: "تهویه مارکت (زنت)",
                    url: "https://tahvieh-market.ir/products/zent-direct",
                    route: "store",
                  },
                  {
                    label: "دماوند تاسیسات (سرمایش)",
                    url: "https://damavand-tasisat.com/cooling-systems",
                    route: "home",
                  },
                  {
                    label: "ساراول کلینیک (پکیج)",
                    url: "https://saravel-hvac.ir/package-installation",
                    route: "services",
                  },
                ].map((preset) => (
                  <button
                    key={preset.url}
                    type="button"
                    onClick={() => {
                      setCompetitorUrlInput(preset.url);
                      setCompetitorTargetRoute(preset.route);
                      setActiveResultTab("competitor");
                      handleCompareCompetitor(preset.url, preset.route);
                    }}
                    className="px-2.5 py-1 bg-white dark:bg-[#112532] hover:border-[#E0680E] text-slate-600 dark:text-slate-300 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer transition-colors"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3 min-w-0">
              <div className="md:w-64 shrink-0 min-w-0">
                <select
                  value={competitorTargetRoute}
                  onChange={(e) => setCompetitorTargetRoute(e.target.value)}
                  className="w-full bg-white dark:bg-[#112532] border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:border-[#E0680E]"
                >
                  {Object.entries(ROUTE_LABELS).map(([routeKey, label]) => (
                    <option key={routeKey} value={routeKey}>
                      صفحه مرجع: {label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="relative flex-1 min-w-0">
                <Globe className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="url"
                  value={competitorUrlInput}
                  onChange={(e) => setCompetitorUrlInput(e.target.value)}
                  placeholder="https://competitor-domain.ir/products/hvac"
                  className="w-full bg-white dark:bg-[#112532] border border-slate-200 dark:border-slate-700 rounded-xl pl-10 pr-3.5 py-2.5 text-xs font-mono text-slate-900 dark:text-white dir-ltr text-left focus:outline-none focus:border-[#E0680E]"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  setActiveResultTab("competitor");
                  handleCompareCompetitor();
                }}
                disabled={isComparingCompetitor}
                className="px-5 py-2.5 bg-[#112532] dark:bg-[#E0680E] hover:opacity-95 text-white rounded-xl text-xs font-black flex items-center justify-center gap-2 shrink-0 cursor-pointer shadow-sm transition-all disabled:opacity-50"
              >
                {isComparingCompetitor ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>در حال آنالیز رقیب...</span>
                  </>
                ) : (
                  <>
                    <Scale className="w-4 h-4" />
                    <span>مقایسه سئو با ایجنت هوشمند</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Tab: Competitor URL Comparison Report */}
          {activeResultTab === "competitor" && competitorReport && (
            <div className="space-y-6">
              {/* Top Score Comparison Battle Banner */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Our Page Score Card */}
                <div className="bg-emerald-500/5 border border-emerald-500/30 p-5 rounded-2xl space-y-2 min-w-0">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-black text-emerald-500">
                      صفحه فعلی شما (شمرون تاسیسات)
                    </span>
                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      {ROUTE_LABELS[competitorReport.ourPage.routeId] ||
                        competitorReport.ourPage.routeId}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between">
                    <div className="text-3xl font-black font-mono text-emerald-500">
                      {competitorReport.ourPage.overallScore}%
                    </div>
                    <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                      اسکیما + OpenGraph + AEO فعال
                    </span>
                  </div>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                    {competitorReport.ourPage.title}
                  </p>
                </div>

                {/* Center Verdict & Delta Card */}
                <div className="bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 p-5 rounded-2xl flex flex-col justify-between gap-2 min-w-0">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-500 dark:text-slate-400">
                      نتیجه مقایسه Agentic AI
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-lg font-mono text-xs font-black ${
                        competitorReport.scoreDelta >= 0
                          ? "bg-emerald-500/15 text-emerald-500"
                          : "bg-amber-500/15 text-amber-500"
                      }`}
                    >
                      {competitorReport.scoreDelta >= 0
                        ? `+${competitorReport.scoreDelta}% برتری شما`
                        : `${competitorReport.scoreDelta}% عقب‌تر از رقیب`}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed font-medium">
                    {competitorReport.verdict}
                  </p>
                  <div className="text-[10px] text-slate-400 flex items-center justify-between pt-1 border-t border-slate-200/60 dark:border-slate-700/60">
                    <span>
                      حالت اسکن:{" "}
                      {competitorReport.competitor.fetchMode === "live_html"
                        ? "استخراج مستقیم HTML زنده رقیب"
                        : "بنچمارک ساختاری دامنه رقیب"}
                    </span>
                    <span className="font-mono">
                      {new Date(competitorReport.comparedAt).toLocaleTimeString(
                        "fa-IR-u-nu-latn"
                      )}
                    </span>
                  </div>
                </div>

                {/* Competitor Page Score Card */}
                <div className="bg-amber-500/5 border border-amber-500/30 p-5 rounded-2xl space-y-2 min-w-0">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-black text-amber-500">
                      صفحه رقیب ({competitorReport.competitor.domain})
                    </span>
                    <a
                      href={competitorReport.competitor.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-mono text-slate-500 hover:text-[#E0680E] flex items-center gap-1 dir-ltr"
                    >
                      <span>URL</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </a>
                  </div>
                  <div className="flex items-baseline justify-between">
                    <div className="text-3xl font-black font-mono text-amber-500">
                      {competitorReport.competitor.overallScore}%
                    </div>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      {competitorReport.competitor.metrics.hasLlmsTxt
                        ? "دارای فید AEO"
                        : "فاقد استاندارد llms.txt"}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                    {competitorReport.competitor.title}
                  </p>
                </div>
              </div>

              {/* Chart + Technical Metadata Diff Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {/* 5-Dimension Grouped BarChart: Our Page vs Competitor */}
                <div className="bg-slate-50 dark:bg-[#183142] p-5 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/25 space-y-3 min-w-0">
                  <div>
                    <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                      <BarChart3 className="w-4 h-4 text-[#E0680E] shrink-0" />
                      <span>نمودار مقایسه‌ای ۵ شاخص کلیدی سئو و AEO (شما در برابر رقیب)</span>
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      مقایسه امتیاز صفحه انتخابی شمرون تاسیسات (سبز) با صفحه رقیب (نارنجی)
                    </p>
                  </div>

                  <div className="h-[clamp(230px,30dvh,320px)] w-full min-w-0 dir-ltr">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={competitorReport.dimensionComparisons}
                        margin={{ top: 10, right: 16, left: 0, bottom: 8 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="#334155"
                          opacity={0.25}
                        />
                        <XAxis
                          dataKey="dimension"
                          tick={{ fill: "#94a3b8", fontSize: 10 }}
                        />
                        <YAxis
                          domain={[0, 100]}
                          tick={{ fill: "#94a3b8", fontSize: 11 }}
                        />
                        <Tooltip
                          content={({ active, payload }) => {
                            if (!active || !payload || !payload.length) return null;
                            const d = payload[0].payload;
                            return (
                              <div className="bg-[#112532] text-white p-3 rounded-xl border border-slate-700 shadow-xl text-xs dir-rtl text-right space-y-1 max-w-xs">
                                <div className="font-black text-[#F4B044]">
                                  {d.dimension}
                                </div>
                                <div className="flex items-center justify-between gap-4">
                                  <span className="text-emerald-400 font-bold">
                                    امتیاز صفحه شما: {d.ourScore}%
                                  </span>
                                  <span className="text-amber-400 font-bold">
                                    امتیاز رقیب: {d.competitorScore}%
                                  </span>
                                </div>
                                <p className="text-[11px] text-slate-300 pt-1 border-t border-slate-700">
                                  {d.insight}
                                </p>
                              </div>
                            );
                          }}
                        />
                        <Bar
                          dataKey="ourScore"
                          name="صفحه شما"
                          fill="#10b981"
                          radius={[6, 6, 0, 0]}
                          barSize={22}
                        />
                        <Bar
                          dataKey="competitorScore"
                          name="صفحه رقیب"
                          fill="#f59e0b"
                          radius={[6, 6, 0, 0]}
                          barSize={22}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Side-by-Side Technical & Metadata Comparison Table */}
                <div className="bg-slate-50 dark:bg-[#183142] p-5 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/25 space-y-3 min-w-0">
                  <h4 className="text-sm font-black text-slate-900 dark:text-white">
                    جدول کالبدشکافی فنی و متادیتا (Side-by-Side Audit)
                  </h4>

                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[520px] text-right text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 text-[11px]">
                          <th className="py-2 font-bold">شاخص سئو / فنی</th>
                          <th className="py-2 text-center font-bold text-emerald-500">
                            صفحه شما
                          </th>
                          <th className="py-2 text-center font-bold text-amber-500">
                            صفحه رقیب
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/60 dark:divide-slate-700/50">
                        <tr>
                          <td className="py-2.5 font-bold text-slate-700 dark:text-slate-200">
                            طول تگ عنوان (Title Length)
                          </td>
                          <td className="py-2.5 text-center font-mono font-bold text-emerald-500">
                            {competitorReport.ourPage.metrics.titleLength} کاراکتر
                          </td>
                          <td className="py-2.5 text-center font-mono text-slate-600 dark:text-slate-300">
                            {competitorReport.competitor.metrics.titleLength} کاراکتر
                          </td>
                        </tr>
                        <tr>
                          <td className="py-2.5 font-bold text-slate-700 dark:text-slate-200">
                            طول توضیحات متا (Meta Description)
                          </td>
                          <td className="py-2.5 text-center font-mono font-bold text-emerald-500">
                            {competitorReport.ourPage.metrics.descriptionLength} کاراکتر
                          </td>
                          <td className="py-2.5 text-center font-mono text-slate-600 dark:text-slate-300">
                            {competitorReport.competitor.metrics.descriptionLength} کاراکتر
                          </td>
                        </tr>
                        <tr>
                          <td className="py-2.5 font-bold text-slate-700 dark:text-slate-200">
                            ساختار تیترها (H1 / H2)
                          </td>
                          <td className="py-2.5 text-center font-mono font-bold text-emerald-500">
                            {competitorReport.ourPage.metrics.h1Count} H1 ·{" "}
                            {competitorReport.ourPage.metrics.h2Count} H2
                          </td>
                          <td className="py-2.5 text-center font-mono text-slate-600 dark:text-slate-300">
                            {competitorReport.competitor.metrics.h1Count} H1 ·{" "}
                            {competitorReport.competitor.metrics.h2Count} H2
                          </td>
                        </tr>
                        <tr>
                          <td className="py-2.5 font-bold text-slate-700 dark:text-slate-200">
                            اسکیماهای Schema.org JSON-LD
                          </td>
                          <td className="py-2.5 text-center font-mono text-[11px] text-emerald-500 font-bold">
                            {competitorReport.ourPage.metrics.schemaTypes.join(", ")}
                          </td>
                          <td className="py-2.5 text-center font-mono text-[11px] text-slate-500">
                            {competitorReport.competitor.metrics.schemaTypes.length > 0
                              ? competitorReport.competitor.metrics.schemaTypes.join(", ")
                              : "فاقد اسکیما"}
                          </td>
                        </tr>
                        <tr>
                          <td className="py-2.5 font-bold text-slate-700 dark:text-slate-200">
                            استاندارد هوش مصنوعی (llms.txt / AEO)
                          </td>
                          <td className="py-2.5 text-center font-bold text-emerald-500">
                            فعال (کامل)
                          </td>
                          <td className="py-2.5 text-center font-bold text-rose-500">
                            {competitorReport.competitor.metrics.hasLlmsTxt
                              ? "فعال"
                              : "ندارد"}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Competitor Keyword Gaps & Outranking Action Cards */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {/* Keyword Gaps Discovered from Competitor */}
                <div className="bg-slate-50 dark:bg-[#183142] p-5 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/25 space-y-3 min-w-0">
                  <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                    <Target className="w-4 h-4 text-[#E0680E]" />
                    <span>شکاف کلیدواژه‌ای کشف‌شده از صفحه رقیب (Keyword Gaps)</span>
                  </h4>
                  <div className="space-y-2.5">
                    {competitorReport.keywordGaps.map((gap, i) => (
                      <div
                        key={i}
                        className="p-3.5 bg-white dark:bg-[#112532] rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-black text-slate-900 dark:text-white">
                            «{gap.keyword}»
                          </span>
                          <span className="text-[10px] font-mono text-[#E0680E] font-bold">
                            {gap.searchIntent}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          وضعیت در سایت رقیب: {gap.competitorUsage}
                        </p>
                        <p className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                          پیشنهاد ایجنت: {gap.suggestedAction}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Actionable Outranking Recommendations with 1-Click Apply */}
                <div className="bg-slate-50 dark:bg-[#183142] p-5 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/25 space-y-3 min-w-0">
                  <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-emerald-500" />
                    <span>راهکارهای عملیاتی ایجنت برای پیشی گرفتن از رقیب</span>
                  </h4>
                  <div className="space-y-3">
                    {competitorReport.actionableRecommendations.map((rec) => (
                      <div
                        key={rec.id}
                        className="p-4 bg-white dark:bg-[#112532] rounded-xl border border-slate-200 dark:border-slate-800 space-y-2.5 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-black text-slate-900 dark:text-white">
                            {rec.title}
                          </span>
                          <span className="text-[10px] font-mono font-bold text-[#E0680E]">
                            اولویت: {rec.priority}
                          </span>
                        </div>
                        <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                          {rec.description}
                        </p>
                        {rec.suggestedTitle && (
                          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                            <span className="text-[11px] text-slate-400 truncate min-w-0">
                              تگ پیشنهادی: {rec.suggestedTitle}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleApplyCompetitorBoost(rec)}
                              disabled={isApplyingCompetitorBoost}
                              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[11px] font-bold flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors disabled:opacity-50"
                            >
                              <Wand2 className="w-3.5 h-3.5" />
                              <span>
                                {isApplyingCompetitorBoost
                                  ? "در حال اعمال..."
                                  : "اعمال بهینه‌سازی رقابتی"}
                              </span>
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 0: Tiered High-Intent Product Keywords & Visual Prioritization Charts */}
          {activeResultTab === "keywords" && (
            <div className="space-y-6">
              {/* Filter & View Mode Controls Bar */}
              <div className="bg-slate-50 dark:bg-[#183142] p-4 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/20 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-3">
                  {/* View Mode Toggle: Tiered Priority View vs By Product View */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
                      نحوه نمایش و اولویت‌بندی:
                    </label>
                    <div className="flex flex-wrap items-center gap-1 bg-white dark:bg-[#112532] p-1 rounded-xl border border-slate-200 dark:border-slate-700 text-[11px]">
                      <button
                        type="button"
                        onClick={() => setKeywordViewMode("tiered")}
                        className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                          keywordViewMode === "tiered"
                            ? "bg-[#E0680E] text-white"
                            : "text-slate-600 dark:text-slate-300"
                        }`}
                      >
                        <BarChart3 className="w-3.5 h-3.5" />
                        <span>نمای لایه‌بندی اولویت (Tiered View)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setKeywordViewMode("by_product")}
                        className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                          keywordViewMode === "by_product"
                            ? "bg-[#E0680E] text-white"
                            : "text-slate-600 dark:text-slate-300"
                        }`}
                      >
                        <LayoutGrid className="w-3.5 h-3.5" />
                        <span>نمای تفکیکی محصولات</span>
                      </button>
                    </div>
                  </div>

                  {/* Product Filter */}
                  <div className="min-w-0 max-w-full">
                    <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
                      فیلتر صفحه محصول:
                    </label>
                    <select
                      value={selectedProductId}
                      onChange={(e) => setSelectedProductId(e.target.value)}
                      className="w-full sm:w-auto max-w-full bg-white dark:bg-[#112532] border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:border-[#E0680E]"
                    >
                      <option value="all">همه محصولات کاتالوگ ({keywordSuggestions.length})</option>
                      {keywordSuggestions.map((prod) => (
                        <option key={prod.productId} value={prod.productId}>
                          {prod.productName}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Search Intent Filter */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
                      قصد جستجو (Search Intent):
                    </label>
                    <div className="flex flex-wrap items-center gap-1 bg-white dark:bg-[#112532] p-1 rounded-xl border border-slate-200 dark:border-slate-700 text-[11px]">
                      {[
                        { id: "all", label: "همه" },
                        { id: "transactional", label: "خرید مستقیم" },
                        { id: "commercial_investigation", label: "مقایسه تجاری" },
                        { id: "technical_spec", label: "فنی و مهندسی" },
                      ].map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setIntentFilter(item.id as any)}
                          className={`px-2.5 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                            intentFilter === item.id
                              ? "bg-[#112532] dark:bg-[#E0680E] text-white"
                              : "text-slate-600 dark:text-slate-300"
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right AI Refresh Controls */}
                <div className="flex flex-wrap items-center gap-3 self-end xl:self-center">
                  <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={useGeminiModelForKeywords}
                      onChange={(e) => setUseGeminiModelForKeywords(e.target.checked)}
                      className="rounded border-slate-300 text-[#E0680E] focus:ring-[#E0680E]"
                    />
                    <span>تحلیل عمیق با هوش مصنوعی سرور</span>
                  </label>

                  <button
                    type="button"
                    onClick={() =>
                      handleFetchHighIntentKeywords(
                        selectedProductId,
                        useGeminiModelForKeywords
                      )
                    }
                    disabled={isFetchingKeywords}
                    className="px-4 py-2 bg-[#112532] dark:bg-[#E0680E] hover:opacity-95 text-white rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <Sparkles
                      className={`w-3.5 h-3.5 ${isFetchingKeywords ? "animate-spin" : ""}`}
                    />
                    <span>
                      {isFetchingKeywords
                        ? "در حال استخراج کلیدواژه‌ها..."
                        : "به‌روزرسانی کلیدواژه‌ها با Agentic AI"}
                    </span>
                  </button>
                </div>
              </div>

              {/* Interactive Tier Selector Cards (Tier 1, Tier 2, Tier 3) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
                <button
                  type="button"
                  onClick={() => setSelectedTierFilter("all")}
                  className={`p-4 rounded-2xl border text-right transition-all cursor-pointer space-y-1.5 ${
                    selectedTierFilter === "all"
                      ? "bg-[#112532] text-white border-[#E0680E] shadow-md"
                      : "bg-slate-50 dark:bg-[#183142] text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-[#E0680E]/50"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold opacity-85">همه سطوح اولویت</span>
                    <Award className="w-4 h-4 text-[#F4B044]" />
                  </div>
                  <div className="text-xl font-black font-mono">
                    {allFilteredKeywords.length} کلیدواژه
                  </div>
                  <div className="text-[11px] opacity-75">
                    مجموع حجم جستجو:{" "}
                    {allFilteredKeywords
                      .reduce((acc, k) => acc + k.monthlySearchVolume, 0)
                      .toLocaleString("fa-IR")}{" "}
                    / ماه
                  </div>
                </button>

                {(["tier_1", "tier_2", "tier_3"] as const).map((tierKey) => {
                  const meta = TIER_META[tierKey];
                  const stats = tierComparisonChartData.find(
                    (d) => d.tierKey === tierKey
                  );
                  const isSelected = selectedTierFilter === tierKey;

                  return (
                    <button
                      key={tierKey}
                      type="button"
                      onClick={() =>
                        setSelectedTierFilter((prev) =>
                          prev === tierKey ? "all" : tierKey
                        )
                      }
                      className={`p-4 rounded-2xl border text-right transition-all cursor-pointer space-y-1.5 ${
                        isSelected
                          ? `${meta.bgClass} ${meta.borderClass} ring-2 ring-[#E0680E]/40 shadow-md`
                          : "bg-slate-50 dark:bg-[#183142] border-slate-200 dark:border-slate-700 hover:border-slate-400"
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className={`font-black ${meta.textClass}`}>
                          {meta.shortTitle}
                        </span>
                        <span className="font-mono text-xs font-bold text-slate-500 dark:text-slate-300">
                          {stats?.count || 0} مورد
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between gap-2 pt-0.5">
                        <div>
                          <span className="text-[10px] text-slate-400 block">
                            میانگین حجم جستجو
                          </span>
                          <span className="text-sm font-black font-mono text-slate-900 dark:text-white">
                            {(stats?.avgVolume || 0).toLocaleString("fa-IR")} / ماه
                          </span>
                        </div>
                        <div className="text-left">
                          <span className="text-[10px] text-slate-400 block">
                            پتانسیل تبدیل
                          </span>
                          <span className={`text-sm font-black font-mono ${meta.textClass}`}>
                            {stats?.avgConversion || 0}%
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Dual Prioritization Charts: Search Volume vs Conversion Potential */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {/* Chart 1: Tiered Comparison Bar Chart (Search Volume & Conversion Potential) */}
                <div className="bg-slate-50 dark:bg-[#183142] p-5 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/25 space-y-3 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 text-[#E0680E] shrink-0" />
                        <span>نمودار حجم جستجوی ماهانه و پتانسیل تبدیل به تفکیک سطح اولویت</span>
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        مقایسه میانگین حجم جستجو (Search Volume) و نرخ تبدیل (Conversion Potential) در ۳ لایه سئو
                      </p>
                    </div>
                  </div>

                  <div className="h-[clamp(230px,30dvh,320px)] w-full min-w-0 dir-ltr">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={tierComparisonChartData}
                        margin={{ top: 10, right: 16, left: 0, bottom: 8 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="#334155"
                          opacity={0.25}
                        />
                        <XAxis
                          dataKey="name"
                          tick={{ fill: "#94a3b8", fontSize: 11, fontWeight: 700 }}
                        />
                        <YAxis
                          yAxisId="volume"
                          orientation="left"
                          tick={{ fill: "#94a3b8", fontSize: 11 }}
                          label={{
                            value: "حجم جستجو / ماه",
                            angle: -90,
                            position: "insideLeft",
                            fill: "#94a3b8",
                            fontSize: 10,
                          }}
                        />
                        <YAxis
                          yAxisId="conversion"
                          orientation="right"
                          domain={[0, 100]}
                          tick={{ fill: "#10b981", fontSize: 11 }}
                          label={{
                            value: "پتانسیل تبدیل (%)",
                            angle: 90,
                            position: "insideRight",
                            fill: "#10b981",
                            fontSize: 10,
                          }}
                        />
                        <Tooltip
                          content={({ active, payload }) => {
                            if (!active || !payload || !payload.length) return null;
                            const item = payload[0].payload;
                            return (
                              <div className="bg-[#112532] text-white p-3 rounded-xl border border-slate-700 shadow-xl text-xs dir-rtl text-right space-y-1">
                                <div className="font-black text-[#F4B044]">
                                  {item.fullTitle}
                                </div>
                                <div>
                                  میانگین حجم جستجو:{" "}
                                  <span className="font-mono font-bold">
                                    {item.avgVolume} جستجو در ماه
                                  </span>
                                </div>
                                <div>
                                  میانگین پتانسیل تبدیل:{" "}
                                  <span className="font-mono font-bold text-emerald-400">
                                    {item.avgConversion}%
                                  </span>
                                </div>
                                <div>
                                  تعداد کلیدواژه‌های این سطح:{" "}
                                  <span className="font-mono font-bold">
                                    {item.count} عبارت
                                  </span>
                                </div>
                              </div>
                            );
                          }}
                        />
                        <Bar
                          yAxisId="volume"
                          dataKey="avgVolume"
                          name="میانگین حجم جستجو"
                          radius={[8, 8, 0, 0]}
                          barSize={34}
                        >
                          {tierComparisonChartData.map((entry, index) => (
                            <Cell key={`cell-vol-${index}`} fill={entry.color} />
                          ))}
                        </Bar>
                        <Bar
                          yAxisId="conversion"
                          dataKey="avgConversion"
                          name="پتانسیل تبدیل (%)"
                          fill="#F4B044"
                          radius={[8, 8, 0, 0]}
                          barSize={24}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Chart 2: Search Volume vs Conversion Potential Matrix (ScatterChart) */}
                <div className="bg-slate-50 dark:bg-[#183142] p-5 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/25 space-y-3 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-emerald-500 shrink-0" />
                        <span>ماتریس اولویت‌بندی: حجم جستجو در برابر پتانسیل تبدیل</span>
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        هر نقطه نشان‌دهنده یک کلیدواژه پیشنهادی است (محور افقی: حجم جستجو · محور عمودی: نرخ تبدیل به خرید)
                      </p>
                    </div>
                  </div>

                  <div className="h-[clamp(230px,30dvh,320px)] w-full min-w-0 dir-ltr">
                    <ResponsiveContainer width="100%" height="100%">
                      <ScatterChart
                        margin={{ top: 12, right: 20, bottom: 10, left: 0 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="#334155"
                          opacity={0.25}
                        />
                        <XAxis
                          type="number"
                          dataKey="monthlySearchVolume"
                          name="حجم جستجوی ماهانه"
                          unit="/m"
                          tick={{ fill: "#94a3b8", fontSize: 11 }}
                          domain={["dataMin - 150", "dataMax + 150"]}
                        />
                        <YAxis
                          type="number"
                          dataKey="conversionScore"
                          name="پتانسیل تبدیل"
                          unit="%"
                          domain={[80, 100]}
                          tick={{ fill: "#94a3b8", fontSize: 11 }}
                        />
                        <ZAxis
                          type="number"
                          dataKey="priorityScore"
                          range={[80, 260]}
                          name="امتیاز اولویت"
                        />
                        <Tooltip
                          cursor={{ strokeDasharray: "3 3" }}
                          content={({ active, payload }) => {
                            if (!active || !payload || !payload.length) return null;
                            const pt = payload[0].payload;
                            return (
                              <div className="bg-[#112532] text-white p-3 rounded-xl border border-slate-700 shadow-xl text-xs dir-rtl text-right space-y-1 max-w-xs">
                                <div className="font-black text-[#F4B044]">
                                  «{pt.keyword}»
                                </div>
                                <div className="text-[11px] text-slate-300">
                                  محصول: {pt.productName}
                                </div>
                                <div className="flex items-center justify-between gap-3 pt-1 border-t border-slate-700">
                                  <span>حجم جستجو: {pt.monthlySearchVolume}/ماه</span>
                                  <span className="text-emerald-400 font-bold">
                                    نرخ تبدیل: {pt.conversionScore}%
                                  </span>
                                </div>
                                <div className="text-[10px] text-slate-400">
                                  {pt.tierTitle} · امتیاز اولویت: {pt.priorityScore}/100
                                </div>
                              </div>
                            );
                          }}
                        />
                        <Scatter name="کلیدواژه‌ها" data={scatterMatrixData}>
                          {scatterMatrixData.map((entry, idx) => (
                            <Cell key={`scatter-cell-${idx}`} fill={entry.fill} />
                          ))}
                        </Scatter>
                      </ScatterChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* VIEW MODE 1: TIERED PRIORITY VIEW */}
              {keywordViewMode === "tiered" && (
                <div className="space-y-6">
                  {(["tier_1", "tier_2", "tier_3"] as const)
                    .filter(
                      (tierKey) =>
                        selectedTierFilter === "all" ||
                        selectedTierFilter === tierKey
                    )
                    .map((tierKey) => {
                      const meta = TIER_META[tierKey];
                      const items = tieredBuckets[tierKey];
                      if (items.length === 0) return null;

                      const unappliedCount = items.filter(
                        (i) => !i.alreadyPresentInProduct
                      ).length;

                      return (
                        <div
                          key={tierKey}
                          className={`p-5 rounded-2xl border ${meta.borderClass} ${meta.bgClass} space-y-4`}
                        >
                          {/* Tier Header & Batch Optimization Action */}
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-200/70 dark:border-slate-700/70 pb-4">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={`px-2.5 py-0.5 rounded-lg text-[11px] font-black ${meta.textClass} bg-white dark:bg-[#112532] border ${meta.borderClass}`}
                                >
                                  {meta.badgeText}
                                </span>
                                <h4 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                                  {meta.title}
                                </h4>
                              </div>
                              <p className="text-xs text-slate-600 dark:text-slate-300">
                                {meta.subtitle}
                              </p>
                            </div>

                            {unappliedCount > 0 ? (
                              <button
                                type="button"
                                onClick={() => handleBatchApplyTier(tierKey)}
                                disabled={applyingKeywordId === `batch-${tierKey}`}
                                className="px-4 py-2.5 bg-[#112532] dark:bg-[#E0680E] hover:opacity-95 text-white rounded-xl text-xs font-bold flex items-center gap-2 shrink-0 cursor-pointer shadow-sm transition-all disabled:opacity-50"
                              >
                                <Zap className="w-4 h-4 text-[#F4B044]" />
                                <span>
                                  {applyingKeywordId === `batch-${tierKey}`
                                    ? "در حال اعمال کلیدواژه‌های این سطح..."
                                    : `اعمال یکجای کلیدواژه‌های ${meta.shortTitle.split(":")[0]} (${unappliedCount} مورد)`}
                                </span>
                              </button>
                            ) : (
                              <span className="text-xs font-bold text-emerald-500 flex items-center gap-1.5 shrink-0">
                                <CheckCircle2 className="w-4 h-4" />
                                <span>تمامی کلیدواژه‌های این سطح در محصولات درج شده‌اند</span>
                              </span>
                            )}
                          </div>

                          {/* Tiered Keywords Cards Grid */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                            {items.map((kw, idx) => {
                              const isCopying = copiedKeywordText === kw.keyword;
                              const isApplying =
                                applyingKeywordId ===
                                `${kw.productId}-${kw.keyword}`;
                              const volumePercent = Math.min(
                                100,
                                Math.round((kw.monthlySearchVolume / 2900) * 100)
                              );

                              return (
                                <div
                                  key={`${kw.productId}-${kw.keyword}-${idx}`}
                                  className="p-4 bg-white dark:bg-[#112532] rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-3 shadow-sm"
                                >
                                  <div className="space-y-3">
                                    <div className="flex items-start justify-between gap-2">
                                      <div className="space-y-1">
                                        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                                          <span className="font-mono font-black text-[#E0680E]">
                                            #{idx + 1}
                                          </span>
                                          <span className="text-slate-400">·</span>
                                          <span className="font-bold text-slate-600 dark:text-slate-300">
                                            {kw.productName}
                                          </span>
                                          <span className="text-slate-400">·</span>
                                          <span className="font-mono text-[10px] text-emerald-500 font-bold">
                                            {kw.industryTrendGrowth}
                                          </span>
                                        </div>

                                        <h5 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
                                          «{kw.keyword}»
                                        </h5>
                                      </div>

                                      <button
                                        type="button"
                                        onClick={() => {
                                          navigator.clipboard.writeText(kw.keyword);
                                          setCopiedKeywordText(kw.keyword);
                                          setTimeout(
                                            () => setCopiedKeywordText(null),
                                            2000
                                          );
                                        }}
                                        className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer shrink-0"
                                        title="کپی کلیدواژه"
                                      >
                                        {isCopying ? (
                                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                                        ) : (
                                          <Copy className="w-3.5 h-3.5" />
                                        )}
                                      </button>
                                    </div>

                                    {/* Visual Bars for Search Volume & Conversion Potential */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 dark:bg-[#183142] p-2.5 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
                                      <div className="space-y-1">
                                        <div className="flex items-center justify-between text-[10px]">
                                          <span className="text-slate-500 dark:text-slate-400">
                                            حجم جستجوی ماهانه
                                          </span>
                                          <span className="font-mono font-black text-slate-900 dark:text-white">
                                            {kw.monthlySearchVolume.toLocaleString(
                                              "fa-IR"
                                            )}
                                          </span>
                                        </div>
                                        <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                          <div
                                            className="h-full bg-[#E0680E] rounded-full"
                                            style={{ width: `${volumePercent}%` }}
                                          />
                                        </div>
                                      </div>

                                      <div className="space-y-1">
                                        <div className="flex items-center justify-between text-[10px]">
                                          <span className="text-slate-500 dark:text-slate-400">
                                            پتانسیل تبدیل
                                          </span>
                                          <span className="font-mono font-black text-emerald-500">
                                            {kw.conversionScore}%
                                          </span>
                                        </div>
                                        <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                          <div
                                            className="h-full bg-emerald-500 rounded-full"
                                            style={{
                                              width: `${kw.conversionScore}%`,
                                            }}
                                          />
                                        </div>
                                      </div>
                                    </div>

                                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                                      {kw.rationale}
                                    </p>
                                  </div>

                                  <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                                    <div className="text-slate-500 dark:text-slate-400 truncate min-w-0">
                                      <span>جایگاه: </span>
                                      <span className="font-bold text-slate-700 dark:text-slate-200">
                                        {kw.recommendedPlacement}
                                      </span>
                                    </div>

                                    {kw.alreadyPresentInProduct ? (
                                      <span className="text-emerald-500 font-bold flex items-center gap-1 shrink-0">
                                        <CheckCircle2 className="w-3.5 h-3.5" />
                                        <span>درج‌شده در محصول</span>
                                      </span>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleApplyKeywordToProduct(
                                            kw.productSuggestionRef,
                                            kw
                                          )
                                        }
                                        disabled={isApplying}
                                        className="px-3 py-1 bg-[#E0680E]/10 hover:bg-[#E0680E] text-[#E0680E] hover:text-white rounded-lg font-bold transition-colors cursor-pointer shrink-0"
                                      >
                                        {isApplying
                                          ? "در حال ثبت..."
                                          : "افزودن به صفحه محصول"}
                                      </button>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}

              {/* VIEW MODE 2: BY PRODUCT PAGE VIEW */}
              {keywordViewMode === "by_product" && (
                <div className="space-y-6">
                  {visibleProductSuggestions.map((prod) => (
                    <div
                      key={prod.productId}
                      className="bg-slate-50 dark:bg-[#183142] p-5 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/25 space-y-4"
                    >
                      {/* Product Header & Trend Summary */}
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-700 pb-4">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-[#88A5B7]">
                            <span className="font-bold text-[#E0680E]">{prod.category}</span>
                            <span aria-hidden="true">·</span>
                            <span>{prod.brand}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono text-[11px]">ID: {prod.productId}</span>
                          </div>
                          <h4 className="text-base font-black text-slate-900 dark:text-white">
                            {prod.productName}
                          </h4>
                          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                            {prod.industryTrendSummary}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleApplyKeywordToProduct(prod)}
                          disabled={applyingKeywordId === `${prod.productId}-all`}
                          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 shrink-0 cursor-pointer shadow-sm transition-all disabled:opacity-50"
                        >
                          <Wand2 className="w-4 h-4" />
                          <span>اعمال یکجای کلیدواژه‌ها در صفحه محصول</span>
                        </button>
                      </div>

                      {/* Suggested Title & Meta Description Box */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 text-xs">
                        <div className="p-3.5 bg-white dark:bg-[#112532] rounded-xl border border-slate-200 dark:border-slate-700 space-y-1">
                          <span className="text-[11px] font-bold text-slate-400 block">
                            عنوان سئو پیشنهادی (High-Intent Title Tag):
                          </span>
                          <p className="font-bold text-slate-900 dark:text-white">
                            {prod.suggestedTitleOptimization}
                          </p>
                        </div>

                        <div className="p-3.5 bg-white dark:bg-[#112532] rounded-xl border border-slate-200 dark:border-slate-700 space-y-1">
                          <span className="text-[11px] font-bold text-slate-400 block">
                            توضیحات متا پیشنهادی (High-Converting Meta Description):
                          </span>
                          <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                            {prod.suggestedMetaDescriptionOptimization}
                          </p>
                        </div>
                      </div>

                      {/* Keywords Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {prod.keywords.map((kw, idx) => {
                          const isCopying = copiedKeywordText === kw.keyword;
                          const isApplying =
                            applyingKeywordId === `${prod.productId}-${kw.keyword}`;
                          const tierMeta =
                            TIER_META[kw.priorityTier || "tier_2"];

                          return (
                            <div
                              key={idx}
                              className="p-4 bg-white dark:bg-[#112532] rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-3"
                            >
                              <div className="space-y-2">
                                <div className="flex items-start justify-between gap-2">
                                  <div className="space-y-1">
                                    <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                                      <span
                                        className={`font-black ${tierMeta.textClass}`}
                                      >
                                        {tierMeta.badgeText}
                                      </span>
                                      <span className="text-slate-400">·</span>
                                      <span className="font-mono text-slate-500 dark:text-slate-300">
                                        حجم جستجو:{" "}
                                        {(kw.monthlySearchVolume || 1600).toLocaleString(
                                          "fa-IR"
                                        )}
                                        /ماه
                                      </span>
                                    </div>
                                    <h5 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
                                      «{kw.keyword}»
                                    </h5>
                                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-[#88A5B7]">
                                      <span className="font-bold text-[#E0680E]">
                                        {kw.intentLabel}
                                      </span>
                                      <span aria-hidden="true">·</span>
                                      <span className="text-emerald-500 font-bold">
                                        {kw.industryTrendGrowth}
                                      </span>
                                      <span aria-hidden="true">·</span>
                                      <span>نرخ تبدیل: {kw.conversionScore}%</span>
                                    </div>
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() => {
                                      navigator.clipboard.writeText(kw.keyword);
                                      setCopiedKeywordText(kw.keyword);
                                      setTimeout(() => setCopiedKeywordText(null), 2000);
                                    }}
                                    className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer shrink-0"
                                    title="کپی کلیدواژه"
                                  >
                                    {isCopying ? (
                                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                                    ) : (
                                      <Copy className="w-3.5 h-3.5" />
                                    )}
                                  </button>
                                </div>

                                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                                  {kw.rationale}
                                </p>
                              </div>

                              <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                                <div className="text-slate-500 dark:text-slate-400 truncate min-w-0">
                                  <span>جایگاه پیشنهادی: </span>
                                  <span className="font-bold text-slate-700 dark:text-slate-200">
                                    {kw.recommendedPlacement}
                                  </span>
                                </div>

                                {kw.alreadyPresentInProduct ? (
                                  <span className="text-emerald-500 font-bold flex items-center gap-1 shrink-0">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    <span>درج‌شده در محصول</span>
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => handleApplyKeywordToProduct(prod, kw)}
                                    disabled={isApplying}
                                    className="px-3 py-1 bg-[#E0680E]/10 hover:bg-[#E0680E] text-[#E0680E] hover:text-white rounded-lg font-bold transition-colors cursor-pointer shrink-0"
                                  >
                                    {isApplying ? "در حال ثبت..." : "افزودن به صفحه محصول"}
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tab 1: Routes Audit Table */}
          {activeResultTab === "routes" && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-right text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 text-[11px]">
                    <th className="py-2.5 pr-2 font-bold">صفحه / مسیر</th>
                    <th className="py-2.5 font-bold">عنوان سئو (Title)</th>
                    <th className="py-2.5 text-center font-bold">طول Title / Meta</th>
                    <th className="py-2.5 text-center font-bold">نوع Schema.org</th>
                    <th className="py-2.5 pl-2 text-left font-bold">امتیاز ایندکس</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60 dark:divide-slate-700/50">
                  {auditResult.routeAudits.map((route) => (
                    <tr
                      key={route.routeId}
                      className="hover:bg-slate-50 dark:hover:bg-[#183142]/60 transition-colors"
                    >
                      <td className="py-3 pr-2 font-bold text-slate-900 dark:text-white">
                        <div>{ROUTE_LABELS[route.routeId] || route.routeId}</div>
                        <div className="text-[10px] font-mono text-slate-400 dir-ltr text-right">
                          {route.path}
                        </div>
                      </td>
                      <td className="py-3 text-slate-600 dark:text-slate-300 max-w-xs truncate">
                        {route.title}
                      </td>
                      <td className="py-3 text-center font-mono text-[11px] text-slate-600 dark:text-slate-300">
                        {route.titleLength}ch · {route.descriptionLength}ch
                      </td>
                      <td className="py-3 text-center font-mono text-[11px] text-indigo-500 dark:text-indigo-400">
                        {route.schemaType}
                      </td>
                      <td className="py-3 pl-2 text-left font-mono font-bold">
                        <span
                          className={
                            route.score >= 85
                              ? "text-emerald-500"
                              : route.score >= 65
                              ? "text-amber-500"
                              : "text-rose-500"
                          }
                        >
                          {route.score}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Tab 2: Products SEO Audit Grid */}
          {activeResultTab === "products" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {auditResult.productAudits.map((prod) => (
                <div
                  key={prod.id}
                  className="p-3.5 bg-slate-50 dark:bg-[#183142] rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {prod.persianName}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      <span>{prod.category}</span>
                      <span aria-hidden="true"> · </span>
                      <span>اسکیما Product فعال</span>
                    </div>
                  </div>
                  <div className="text-left shrink-0">
                    <span className="text-sm font-black font-mono text-emerald-500">
                      {prod.seoScore}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Tab 3: Recent Agentic AI Protocol Logs */}
          {activeResultTab === "logs" && (
            <div className="space-y-2">
              {recentLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-3 bg-slate-50 dark:bg-[#183142] rounded-xl border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span className="font-mono font-bold text-[#E0680E]">{log.tool}</span>
                    <span className="text-slate-700 dark:text-slate-200">{log.summary}</span>
                  </div>
                  <div className="text-[11px] text-slate-400 font-mono">
                    <span>{log.agentId}</span>
                    <span aria-hidden="true"> · </span>
                    <span>
                      {new Date(log.timestamp).toLocaleTimeString("fa-IR-u-nu-latn")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
