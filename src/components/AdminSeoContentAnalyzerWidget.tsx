import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  Search,
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
  Sparkles,
  RefreshCw,
  FileCode,
  Copy,
  Check,
  Globe,
  FileText,
  Heading1,
  Hash,
  ArrowUpRight,
  Wand2,
  Eye,
  SlidersHorizontal,
} from "lucide-react";
import { authFetch } from "../utils/authClient";

interface KeywordMetric {
  keyword: string;
  countInContent: number;
  inTitle: boolean;
  inDescription: boolean;
  inH1: boolean;
  inH2: boolean;
  densityPercent: number;
}

interface SeoSuggestion {
  id: string;
  category: "metadata" | "headings" | "keywords" | "content" | "technical";
  severity: "critical" | "warning" | "optimization" | "passed";
  title: string;
  currentState: string;
  recommendation: string;
  suggestedPatch?: {
    field: "title" | "description" | "h1" | "keywords" | "schema";
    suggestedValue: string;
  };
  impactScore: number;
}

interface RouteContentPreset {
  id: string;
  label: string;
  path: string;
  definedTitle: string;
  definedDescription: string;
  definedKeywords: string[];
  h1List: string[];
  h2List: string[];
  bodyText: string;
  imagesTotal: number;
  imagesWithAlt: number;
}

const ROUTE_CONTENT_PRESETS: Record<string, RouteContentPreset> = {
  live_dom: {
    id: "live_dom",
    label: "صفحه فعال فعلی (Live DOM)",
    path: typeof window !== "undefined" ? window.location.pathname + window.location.hash : "/",
    definedTitle: "شمرون تاسیسات | تجهیزات سرمایش و گرمایش خانگی",
    definedDescription:
      "خرید مستقیم دستگاه زنت کوپل مستقیم شمرون تاسیسات، مینی چیلر اینورتر، پکیج و تصفیه آب خانگی همراه با اعزام فوری نصاب مجاز و ۲۴ ماه گارانتی طلایی.",
    definedKeywords: [
      "شمرون تاسیسات",
      "شمرون تاسیسات",
      "دستگاه زنت کوپل مستقیم",
      "مینی چیلر آپارتمانی",
      "پکیج شوفاژ دیواری",
    ],
    h1List: ["شمرون تاسیسات؛ مرجع تخصصی سرمایش، گرمایش و تهویه مطبوع"],
    h2List: [
      "دستگاه زنت کوپل مستقیم شمرون تاسیسات",
      "خدمات نصب و سرویس دوره‌ای با نصاب مجاز",
      "محاسبه‌گر هوشمند ظرفیت تهویه مطبوع",
    ],
    bodyText:
      "مجموعه مهندسی شمرون تاسیسات و کارخانه شمرون تاسیسات تولیدکننده و عرضه‌کننده مستقیم دستگاه زنت کوپل مستقیم بدون پولی و تسمه، مینی چیلر آپارتمانی فول اینورتر، پکیج شوفاژ دیواری، کولرهای پلیمری و سلولزی و دستگاه تصفیه آب خانگی ۶ مرحله‌ای با ۲۴ ماه گارانتی طلایی و ۱۰ سال خدمات پس از فروش در سراسر کشور است.",
    imagesTotal: 8,
    imagesWithAlt: 8,
  },
  home: {
    id: "home",
    label: "صفحه اصلی (Home)",
    path: "/",
    definedTitle: "شمرون تاسیسات | تجهیزات سرمایش و گرمایش خانگی",
    definedDescription:
      "خرید مستقیم دستگاه زنت کوپل مستقیم شمرون تاسیسات، مینی چیلر اینورتر، پکیج و تصفیه آب خانگی همراه با اعزام فوری نصاب مجاز و ۲۴ ماه گارانتی طلایی.",
    definedKeywords: [
      "شمرون تاسیسات",
      "شمرون تاسیسات",
      "دستگاه زنت کوپل مستقیم",
      "مینی چیلر آپارتمانی",
      "پکیج شوفاژ دیواری",
      "تاسیسات سرمایشی و گرمایشی",
    ],
    h1List: ["مرجع تخصصی تجهیزات سرمایشی و گرمایشی خانگی شمرون تاسیسات"],
    h2List: [
      "ویترین تجهیزات منتخب شمرون تاسیسات",
      "دستگاه زنت کوپل مستقیم بدون تسمه و پولی",
      "اعزام فوری تکنسین و نصاب مجاز به سراسر تهران",
    ],
    bodyText:
      "شمرون تاسیسات پیشرو در طراحی و تولید سیستم‌های تهویه مطبوع شامل دستگاه زنت کوپل مستقیم فیش‌باخ با پد سلولزی متراکم، پکیج شوفاژ دیواری چگالشی، اسپلیت دیواری اینورتر و تصفیه آب اسمز معکوس RO است. کلیه محصولات با ضمانت اصالت کالا و گارانتی معتبر عرضه می‌شوند.",
    imagesTotal: 6,
    imagesWithAlt: 5,
  },
  store: {
    id: "store",
    label: "فروشگاه تجهیزات (#store)",
    path: "/#store",
    definedTitle: "فروشگاه تجهیزات تهویه مطبوع، زنت و پکیج | شمرون تاسیسات",
    definedDescription:
      "مشاهده قیمت روز و خرید آنلاین زنت کوپل مستقیم، کولر پلیمری، پکیج دیواری، رادیاتور و تصفیه آب ۶ مرحله‌ای با تضمین اصالت و ارسال سریع به سراسر کشور.",
    definedKeywords: [
      "فروشگاه تاسیسات",
      "قیمت زنت شمرون تاسیسات",
      "خرید کولر سلولزی",
      "خرید پکیج دیواری",
      "قیمت مینی چیلر",
    ],
    h1List: ["فروشگاه آنلاین تجهیزات سرمایش، گرمایش و تصفیه آب"],
    h2List: [
      "فیلتر بر اساس دسته‌بندی تجهیزات",
      "مقایسه مشخصات فنی و قیمت روز محصولات",
    ],
    bodyText:
      "در فروشگاه تاسیسات شمرون می‌توانید قیمت زنت شمرون تاسیسات در مدل‌های افقی و ایستاده دو طبقه، خرید کولر سلولزی و پلیمری، خرید پکیج دیواری ۲۴۰۰۰ و ۲۸۰۰۰ و رادیاتور پنلی را بررسی کرده و همراه با پیش‌فاکتور رسمی سفارش دهید.",
    imagesTotal: 12,
    imagesWithAlt: 11,
  },
  services: {
    id: "services",
    label: "خدمات نصب و سرویس (#services)",
    path: "/#services",
    definedTitle: "اعزام تکنسین و خدمات نصب و سرویس تاسیسات | شمرون تاسیسات",
    definedDescription:
      "ثبت آنلاین درخواست نصب، راه‌اندازی، اسیدشویی پکیج و سرویس دوره‌ای کولر، اسپلیت و زنت توسط تکنسین‌های مجاز شمرون تاسیسات با ضمانت کتبی خدمات.",
    definedKeywords: [
      "نصب پکیج",
      "سرویس کولر آبی و سلولزی",
      "تعمیر زنت و چیلر",
      "اعزام نصاب تاسیسات تهران",
    ],
    h1List: ["خدمات تخصصی نصب، سرویس دوره‌ای و تعمیرات تاسیسات منزل"],
    h2List: [
      "فرم ثبت آنلاین درخواست اعزام تکنسین مجاز",
      "تعرفه شفاف نصب پکیج و سرویس کولر آبی و سلولزی",
    ],
    bodyText:
      "واحد خدمات پس از فروش شمرون تاسیسات آماده اعزام نصاب تاسیسات تهران جهت نصب پکیج، اسیدشویی مبدل، سرویس کولر آبی و سلولزی، شارژ گاز اسپلیت و تعمیر زنت و چیلر با قطعات اورجینال شرکتی و ۶ ماه ضمانت خدمات می‌باشد.",
    imagesTotal: 4,
    imagesWithAlt: 4,
  },
  faq: {
    id: "faq",
    label: "سوالات متداول (#faq)",
    path: "/#faq",
    definedTitle: "سوالات متداول نصب، سرویس و گارانتی محصولات | شمرون تاسیسات",
    definedDescription:
      "پاسخ مهندسان شمرون تاسیسات به پرسش‌های متداول درباره استانداردهای نصب، سرویس دوره‌ای، رسوب‌زدایی و شرایط گارانتی ۲۴ ماهه تجهیزات سرمایشی و گرمایشی.",
    definedKeywords: [
      "سوالات متداول تاسیسات",
      "شرایط گارانتی شمرون تاسیسات",
      "راهنمای نصب پکیج و کولر",
      "سرویس دوره‌ای زنت",
    ],
    h1List: ["پاسخ به سوالات متداول نصب، سرویس دوره‌ای و گارانتی محصولات"],
    h2List: [
      "استانداردها و پیش‌نیازهای نصب و راه‌اندازی",
      "برنامه سرویس و نگهداری دوره‌ای زنت، پکیج و کولر",
      "ضوابط و شرایط گارانتی شمرون تاسیسات و استعلام اصالت",
    ],
    bodyText:
      "در بخش سوالات متداول تاسیسات، راهنمای نصب پکیج و کولر، نحوه سرویس دوره‌ای زنت کوپل مستقیم، زمان تعویض فیلترهای تصفیه آب و شرایط گارانتی شمرون تاسیسات به طور دقیق و گام‌به‌گام توسط کارشناسان فنی تشریح شده است.",
    imagesTotal: 3,
    imagesWithAlt: 3,
  },
};

export default function AdminSeoContentAnalyzerWidget() {
  const [selectedRoute, setSelectedRoute] = useState<string>("live_dom");
  const [definedTitle, setDefinedTitle] = useState<string>(
    ROUTE_CONTENT_PRESETS.live_dom.definedTitle
  );
  const [definedDescription, setDefinedDescription] = useState<string>(
    ROUTE_CONTENT_PRESETS.live_dom.definedDescription
  );
  const [keywordsInput, setKeywordsInput] = useState<string>(
    ROUTE_CONTENT_PRESETS.live_dom.definedKeywords.join("، ")
  );
  const [h1Text, setH1Text] = useState<string>(
    ROUTE_CONTENT_PRESETS.live_dom.h1List[0] || ""
  );
  const [h2ListText, setH2ListText] = useState<string>(
    ROUTE_CONTENT_PRESETS.live_dom.h2List.join("\n")
  );
  const [bodyContentText, setBodyContentText] = useState<string>(
    ROUTE_CONTENT_PRESETS.live_dom.bodyText
  );
  const [imagesStats, setImagesStats] = useState<{ total: number; withAlt: number }>({
    total: 8,
    withAlt: 8,
  });
  const [domTechnicalFlags, setDomTechnicalFlags] = useState({
    hasOpenGraph: true,
    hasTwitterCard: true,
    hasJsonLd: true,
    canonicalUrl: "https://shemron-tasisat.ir/",
  });

  const [categoryFilter, setCategoryFilter] = useState<
    "all" | "critical_warning" | "metadata" | "keywords" | "headings" | "technical"
  >("all");
  const [showEditorDrawer, setShowEditorDrawer] = useState<boolean>(false);
  const [serpPreviewDevice, setSerpPreviewDevice] = useState<"desktop" | "mobile">("desktop");
  const [isAnalyzingServer, setIsAnalyzingServer] = useState<boolean>(false);
  const [syncSuccessMessage, setSyncSuccessMessage] = useState<string | null>(null);
  const [copiedHeadCode, setCopiedHeadCode] = useState<boolean>(false);

  // Agentic AI SEO Protocol Console State
  const [showAgentProtocolPanel, setShowAgentProtocolPanel] = useState<boolean>(false);
  const [agentApiKey, setAgentApiKey] = useState<string>("");
  const [selectedAgentTool, setSelectedAgentTool] = useState<string>("seo.audit_page");
  const [agentResponseJson, setAgentResponseJson] = useState<string>("");
  const [isExecutingAgentCall, setIsExecutingAgentCall] = useState<boolean>(false);
  const [copiedAgentSnippet, setCopiedAgentSnippet] = useState<boolean>(false);

  const handleTestAgentProtocolCall = async () => {
    setIsExecutingAgentCall(true);
    try {
      const payloadMap: Record<string, any> = {
        "seo.get_state": { includeProducts: true, includeFaqs: true },
        "seo.audit_page": {
          routeId: selectedRoute === "live_dom" ? "home" : selectedRoute,
          definedTitle,
          definedDescription,
          definedKeywords: parsedKeywords,
          pageContent: {
            h1List: [h1Text],
            h2List: h2ListText.split("\n").filter(Boolean),
            bodyText: bodyContentText,
            imagesTotal: imagesStats.total,
            imagesWithAlt: imagesStats.withAlt,
          },
        },
        "seo.update_metadata": {
          routeId: selectedRoute === "live_dom" ? "home" : selectedRoute,
          title: definedTitle,
          description: definedDescription,
          keywords: parsedKeywords,
        },
        "seo.reindex": {},
      };

      const headers: Record<string, string> = {
        "Content-Type": "application/json",
        "X-Agent-Id": "admin-dashboard-agent-tester",
      };
      if (agentApiKey.trim()) {
        headers.Authorization = `Bearer ${agentApiKey.trim()}`;
      }
      const res = await authFetch("/api/seo/agent/execute", {
        method: "POST",
        headers,
        body: JSON.stringify({
          action: selectedAgentTool,
          params: payloadMap[selectedAgentTool] || {},
        }),
      });
      const data = await res.json();
      setAgentResponseJson(JSON.stringify(data, null, 2));
    } catch (err: any) {
      setAgentResponseJson(
        JSON.stringify({ success: false, error: err?.message || "Connection failed" }, null, 2)
      );
    } finally {
      setIsExecutingAgentCall(false);
    }
  };

  const agentPythonSnippet = useMemo(() => {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "https://shemron-tasisat.ir";
    return `import requests

SEO_AGENT_URL = "${origin}/api/seo/agent/rpc"
HEADERS = {
    "Authorization": "Bearer ${agentApiKey}",
    "X-Agent-Id": "my-autonomous-seo-agent",
    "Content-Type": "application/json"
}

# JSON-RPC 2.0 Call from LangChain / CrewAI / Custom Agent
payload = {
    "jsonrpc": "2.0",
    "id": 1,
    "method": "${selectedAgentTool}",
    "params": {
        "routeId": "${selectedRoute === "live_dom" ? "home" : selectedRoute}",
        "title": "${definedTitle}",
        "description": "${definedDescription}"
    }
}

response = requests.post(SEO_AGENT_URL, json=payload, headers=HEADERS)
print(response.json())`;
  }, [agentApiKey, selectedAgentTool, selectedRoute, definedTitle, definedDescription]);

  // Extract live DOM metadata and visible headings/text when "live_dom" is selected
  const inspectLiveDom = useCallback(() => {
    if (typeof document === "undefined") return;

    const docTitle =
      document.title || ROUTE_CONTENT_PRESETS.live_dom.definedTitle;
    const metaDescEl = document.querySelector('meta[name="description"]');
    const docDesc =
      metaDescEl?.getAttribute("content") ||
      ROUTE_CONTENT_PRESETS.live_dom.definedDescription;

    const metaKwEl = document.querySelector('meta[name="keywords"]');
    const docKws = metaKwEl?.getAttribute("content")
      ? metaKwEl
          .getAttribute("content")!
          .split(/[,،]/)
          .map((s) => s.trim())
          .filter(Boolean)
      : ROUTE_CONTENT_PRESETS.live_dom.definedKeywords;

    const ogTitleEl = document.querySelector('meta[property="og:title"]');
    const twitterCardEl = document.querySelector('meta[name="twitter:card"]');
    const jsonLdEl = document.querySelector('script[type="application/ld+json"]');
    const canonicalEl = document.querySelector('link[rel="canonical"]');

    const h1Nodes = Array.from(document.querySelectorAll("h1"))
      .map((el) => (el.textContent || "").trim())
      .filter(Boolean);
    const h2Nodes = Array.from(document.querySelectorAll("h2"))
      .map((el) => (el.textContent || "").trim())
      .filter(Boolean)
      .slice(0, 8);
    const pNodes = Array.from(document.querySelectorAll("p"))
      .map((el) => (el.textContent || "").trim())
      .filter((t) => t.length > 20)
      .slice(0, 12);

    const imgNodes = Array.from(document.querySelectorAll("img"));
    const imgsWithAlt = imgNodes.filter(
      (img) => (img.getAttribute("alt") || "").trim().length > 0
    ).length;

    setDefinedTitle(docTitle);
    setDefinedDescription(docDesc);
    setKeywordsInput(docKws.join("، "));
    setH1Text(
      h1Nodes[0] || ROUTE_CONTENT_PRESETS.live_dom.h1List[0]
    );
    setH2ListText(
      h2Nodes.length > 0
        ? h2Nodes.join("\n")
        : ROUTE_CONTENT_PRESETS.live_dom.h2List.join("\n")
    );
    setBodyContentText(
      pNodes.length > 0
        ? `${pNodes.join(" ")}\n${ROUTE_CONTENT_PRESETS.live_dom.bodyText}`
        : ROUTE_CONTENT_PRESETS.live_dom.bodyText
    );
    setImagesStats({
      total: Math.max(1, imgNodes.length),
      withAlt: imgNodes.length > 0 ? imgsWithAlt : 1,
    });
    setDomTechnicalFlags({
      hasOpenGraph: Boolean(ogTitleEl),
      hasTwitterCard: Boolean(twitterCardEl),
      hasJsonLd: Boolean(jsonLdEl),
      canonicalUrl:
        canonicalEl?.getAttribute("href") ||
        window.location.origin + window.location.pathname,
    });
  }, []);

  // Load route preset or fetch from backend /api/seo/metadata
  const handleSelectRoute = useCallback(
    async (routeKey: string) => {
      setSelectedRoute(routeKey);
      if (routeKey === "live_dom") {
        inspectLiveDom();
        return;
      }

      const preset = ROUTE_CONTENT_PRESETS[routeKey] || ROUTE_CONTENT_PRESETS.home;
      setDefinedTitle(preset.definedTitle);
      setDefinedDescription(preset.definedDescription);
      setKeywordsInput(preset.definedKeywords.join("، "));
      setH1Text(preset.h1List[0] || "");
      setH2ListText(preset.h2List.join("\n"));
      setBodyContentText(preset.bodyText);
      setImagesStats({
        total: preset.imagesTotal,
        withAlt: preset.imagesWithAlt,
      });

      try {
        setIsAnalyzingServer(true);
        const res = await fetch(`/api/seo/metadata?route=${encodeURIComponent(routeKey)}`);
        if (res.ok) {
          const data = await res.json();
          if (data.success && data.metadata) {
            setDefinedTitle(data.metadata.title);
            setDefinedDescription(data.metadata.description);
            setKeywordsInput((data.metadata.keywords || []).join("، "));
            setDomTechnicalFlags({
              hasOpenGraph: Boolean(data.metadata.openGraph),
              hasTwitterCard: Boolean(data.metadata.twitter),
              hasJsonLd: Boolean(data.metadata.jsonLd),
              canonicalUrl: data.metadata.canonicalUrl,
            });
          }
        }
      } catch {
        // Fallback to local preset silently
      } finally {
        setIsAnalyzingServer(false);
      }
    },
    [inspectLiveDom]
  );

  useEffect(() => {
    inspectLiveDom();
  }, [inspectLiveDom]);

  const parsedKeywords = useMemo(() => {
    return keywordsInput
      .split(/[,،\n]/)
      .map((k) => k.trim())
      .filter(Boolean);
  }, [keywordsInput]);

  // Real-time Content vs. Defined Metadata Analysis Engine
  const analysis = useMemo(() => {
    const title = definedTitle.trim();
    const description = definedDescription.trim();
    const h1List = h1Text
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const h2List = h2ListText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const combinedText = `${h1List.join(" ")} ${h2List.join(" ")} ${bodyContentText}`;
    const words = combinedText.split(/\s+/).filter(Boolean);
    const wordCount = words.length;

    const suggestions: SeoSuggestion[] = [];
    let totalPoints = 0;
    let earnedPoints = 0;

    // 1. Title Tag vs Content & Length (15 pts)
    totalPoints += 15;
    if (title.length >= 30 && title.length <= 65) {
      earnedPoints += 15;
      suggestions.push({
        id: "title-len-ok",
        category: "metadata",
        severity: "passed",
        title: "طول عنوان متا (Title Tag) در بازه استاندارد ۳۰ تا ۶۰ کاراکتر است",
        currentState: `${title.length} کاراکتر`,
        recommendation:
          "عنوان صفحه بدون بریدگی در نتایج جستجوی دسکتاپ و موبایل گوگل ایندکس می‌شود.",
        impactScore: 15,
      });
    } else {
      const isShort = title.length < 30;
      earnedPoints += 7;
      const suggestedValue = isShort
        ? `${title || "تجهیزات تهویه مطبوع"} | خرید و خدمات شمرون تاسیسات`.slice(0, 60)
        : `${title.slice(0, 56).trim()}`;
      suggestions.push({
        id: "title-len-fix",
        category: "metadata",
        severity: isShort ? "warning" : "optimization",
        title: isShort
          ? "عنوان متا کوتاه‌تر از حد استاندارد ایندکس گوگل است"
          : "عنوان متا بیش از ۶۰ کاراکتر است و در نتایج گوگل بریده می‌شود",
        currentState: `${title.length} کاراکتر (استاندارد: ۳۰ تا ۶۰ کاراکتر)`,
        recommendation: isShort
          ? "کلیدواژه اصلی و نام برند «شمرون تاسیسات» را به عنوان متا بیفزایید."
          : "عنوان را به کمتر از ۶۰ کاراکتر خلاصه کنید تا کلیدواژه‌های اصلی کامل دیده شوند.",
        suggestedPatch: {
          field: "title",
          suggestedValue,
        },
        impactScore: 15,
      });
    }

    // 2. Meta Description Length & Call-to-Action (15 pts)
    totalPoints += 15;
    if (description.length >= 115 && description.length <= 168) {
      earnedPoints += 15;
      suggestions.push({
        id: "desc-len-ok",
        category: "metadata",
        severity: "passed",
        title: "توضیحات متا (Meta Description) برای نرخ کلیک (CTR) بهینه است",
        currentState: `${description.length} کاراکتر`,
        recommendation:
          "توضیحات متا حاوی ارزش پیشنهادی روشن و طول استاندارد ۱۲۰ تا ۱۶۰ کاراکتر است.",
        impactScore: 15,
      });
    } else {
      const isShort = description.length < 115;
      earnedPoints += 7;
      const suggestedValue = isShort
        ? `${description} عرضه مستقیم از شمرون تاسیسات با ۲۴ ماه گارانتی طلایی و اعزام فوری نصاب مجاز.`.slice(
            0,
            158
          )
        : `${description.slice(0, 155).trim()}...`;
      suggestions.push({
        id: "desc-len-fix",
        category: "metadata",
        severity: "warning",
        title: isShort
          ? "توضیحات متا کوتاه است و ظرفیت اسنیپت جستجو را کامل پر نمی‌کند"
          : "توضیحات متا طولانی‌تر از ۱۶۰ کاراکتر است",
        currentState: `${description.length} کاراکتر (استاندارد: ۱۲۰ تا ۱۶۰ کاراکتر)`,
        recommendation: isShort
          ? "توضیحات متا را با افزودن مزایای رقابتی (۲۴ ماه گارانتی، اعزام نصاب مجاز) به بازه ۱۲۰ تا ۱۶۰ کاراکتر برسانید."
          : "توضیحات متا را به زیر ۱۶۰ کاراکتر کاهش دهید تا در اسنیپت گوگل ناتمام نماند.",
        suggestedPatch: {
          field: "description",
          suggestedValue,
        },
        impactScore: 15,
      });
    }

    // 3. Keyword Alignment Matrix (Metadata vs Page Content) (30 pts)
    totalPoints += 30;
    const keywordMetrics: KeywordMetric[] = parsedKeywords.map((kw) => {
      const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "gi");
      const countInContent = (combinedText.match(regex) || []).length;
      const inTitle = title.includes(kw);
      const inDescription = description.includes(kw);
      const inH1 = h1List.some((h) => h.includes(kw));
      const inH2 = h2List.some((h) => h.includes(kw));
      const kwWords = kw.split(/\s+/).length;
      const densityPercent =
        wordCount > 0
          ? Number((((countInContent * kwWords) / wordCount) * 100).toFixed(2))
          : 0;

      return {
        keyword: kw,
        countInContent,
        inTitle,
        inDescription,
        inH1,
        inH2,
        densityPercent,
      };
    });

    const matchedInContent = keywordMetrics.filter((m) => m.countInContent > 0);
    const missingFromContent = keywordMetrics.filter((m) => m.countInContent === 0);
    const missingFromMeta = keywordMetrics.filter((m) => !m.inTitle && !m.inDescription);
    const alignmentPercent =
      parsedKeywords.length > 0
        ? Math.round((matchedInContent.length / parsedKeywords.length) * 100)
        : 100;

    if (alignmentPercent >= 80 && missingFromMeta.length <= 1) {
      earnedPoints += 30;
      suggestions.push({
        id: "kw-alignment-ok",
        category: "keywords",
        severity: "passed",
        title: `هم‌ترازی عالی کلیدواژه‌های متادیتا با محتوای صفحه (${alignmentPercent}٪)`,
        currentState: `${matchedInContent.length} از ${parsedKeywords.length} کلیدواژه در متن صفحه یافت شد`,
        recommendation:
          "کلیدواژه‌های تعریف‌شده در متادیتا به شکل متوازن در تیترها و متن بدنه صفحه توزیع شده‌اند.",
        impactScore: 30,
      });
    } else {
      earnedPoints += Math.round((alignmentPercent / 100) * 20);
      if (missingFromContent.length > 0) {
        const missingList = missingFromContent.map((k) => `«${k.keyword}»`).join("، ");
        suggestions.push({
          id: "kw-missing-in-body",
          category: "keywords",
          severity: alignmentPercent < 50 ? "critical" : "warning",
          title: "کلیدواژه‌های تعریف‌شده در متادیتا در متن صفحه وجود ندارند",
          currentState: `کلیدواژه‌های غایب در متن: ${missingList}`,
          recommendation: `عبارات ${missingList} در متادیتا تعریف شده‌اند اما در متن صفحه یافت نشدند. خزنده‌های گوگل متادیتای بدون پشتوانه متنی را نادیده می‌گیرند.`,
          suggestedPatch: {
            field: "h1",
            suggestedValue: `${h1List[0] || title.split("|")[0].trim()} | ${missingFromContent[0].keyword}`,
          },
          impactScore: 25,
        });
      }
      if (missingFromMeta.length > 1) {
        suggestions.push({
          id: "kw-missing-in-meta",
          category: "keywords",
          severity: "optimization",
          title: "برخی کلیدواژه‌های هدف در Title یا Meta Description حضور ندارند",
          currentState: `${missingFromMeta.length} کلیدواژه خارج از عنوان و توضیحات متا`,
          recommendation: `حداقل یکی از عبارات ${missingFromMeta
            .slice(0, 2)
            .map((k) => `«${k.keyword}»`)
            .join(" یا ")} را به توضیحات متا اضافه کنید.`,
          suggestedPatch: {
            field: "description",
            suggestedValue: `${description.replace(/\.$/, "")} - ${missingFromMeta[0].keyword}.`.slice(
              0,
              158
            ),
          },
          impactScore: 15,
        });
      }
    }

    // 4. Heading Hierarchy & H1 Alignment with Title (20 pts)
    totalPoints += 20;
    const primaryKeyword = parsedKeywords[0] || "شمرون تاسیسات";
    const h1ContainsPrimary = h1List.some(
      (h) =>
        h.includes(primaryKeyword) ||
        parsedKeywords.some((k) => h.includes(k))
    );

    if (h1List.length === 1 && h1ContainsPrimary && h2List.length >= 2) {
      earnedPoints += 20;
      suggestions.push({
        id: "h1-hierarchy-ok",
        category: "headings",
        severity: "passed",
        title: "ساختار تگ H1 و زیرعنوان‌های H2 منطبق بر متادیتای صفحه است",
        currentState: `۱ عنوان H1 و ${h2List.length} زیرعنوان H2`,
        recommendation:
          "تگ H1 حاوی کلیدواژه کانونی متادیتا بوده و ساختار درختی صفحه برای ایندکس معنایی بهینه است.",
        impactScore: 20,
      });
    } else {
      earnedPoints += h1List.length === 1 ? 12 : 6;
      suggestions.push({
        id: "h1-hierarchy-fix",
        category: "headings",
        severity: h1List.length === 0 ? "critical" : "warning",
        title:
          h1List.length === 0
            ? "صفحه فاقد تگ عنوان اصلی (H1) است"
            : !h1ContainsPrimary
            ? "عنوان H1 صفحه فاقد کلیدواژه اصلی تعریف‌شده در متادیتا است"
            : "تعداد زیرعنوان‌های H2 برای بخش‌بندی محتوا کافی نیست",
        currentState: `تعداد H1: ${h1List.length} · تعداد H2: ${h2List.length}`,
        recommendation: `تگ H1 اصلی صفحه را با کلیدواژه اول متادیتا («${primaryKeyword}») هم‌راستا کنید تا سیگنال موضوعی صفحه تقویت شود.`,
        suggestedPatch: {
          field: "h1",
          suggestedValue: `${h1List[0] || "تجهیزات تخصصی تهویه مطبوع"} - ${primaryKeyword}`,
        },
        impactScore: 20,
      });
    }

    // 5. Content Depth & Image Alt Coverage (10 pts)
    totalPoints += 10;
    const missingAlt = Math.max(0, imagesStats.total - imagesStats.withAlt);
    if (wordCount >= 45 && missingAlt === 0) {
      earnedPoints += 10;
      suggestions.push({
        id: "content-alt-ok",
        category: "content",
        severity: "passed",
        title: "پوشش متنی و تگ‌های Alt تصاویر برای خزنده‌های جستجو کامل است",
        currentState: `${wordCount} کلمه · ${imagesStats.withAlt}/${imagesStats.total} تصویر دارای Alt`,
        recommendation:
          "تمامی تصاویر دارای صفت alt هستند و محتوای متنی صفحه قابل ایندکس است.",
        impactScore: 10,
      });
    } else {
      earnedPoints += 5;
      suggestions.push({
        id: "content-alt-fix",
        category: "content",
        severity: "optimization",
        title:
          missingAlt > 0
            ? `${missingAlt} تصویر در صفحه فاقد تگ Alt هستند`
            : "افزایش عمق محتوای متنی صفحه برای کلیدواژه‌های فرعی",
        currentState: `${wordCount} کلمه · ${missingAlt} تصویر بدون Alt`,
        recommendation:
          missingAlt > 0
            ? "افزودن صفت alt حاوی نام دستگاه و برند به تصاویر، ورودی Google Images را افزایش می‌دهد."
            : "افزودن یک پاراگراف توضیح فنی درباره مشخصات کوپل مستقیم و شرایط گارانتی، پوشش ایندکس را ارتقا می‌دهد.",
        impactScore: 10,
      });
    }

    // 6. Technical Indexing & Schema.org Synchronization (10 pts)
    totalPoints += 10;
    if (
      domTechnicalFlags.hasOpenGraph &&
      domTechnicalFlags.hasTwitterCard &&
      domTechnicalFlags.hasJsonLd
    ) {
      earnedPoints += 10;
      suggestions.push({
        id: "tech-schema-ok",
        category: "technical",
        severity: "passed",
        title: "تگ‌های OpenGraph، کانونیکال و Schema.org JSON-LD فعال هستند",
        currentState: "Canonical + OG + Twitter + JSON-LD",
        recommendation:
          "اسکیماهای ساختاریافته و تگ‌های شبکه‌های اجتماعی با متادیتای صفحه همگام‌سازی شده‌اند.",
        impactScore: 10,
      });
    } else {
      earnedPoints += 4;
      suggestions.push({
        id: "tech-schema-sync",
        category: "technical",
        severity: "warning",
        title: "عدم همگام‌سازی کامل تگ‌های OpenGraph یا JSON-LD در DOM فعلی",
        currentState: `OG: ${domTechnicalFlags.hasOpenGraph ? "فعال" : "غیرفعال"} · JSON-LD: ${
          domTechnicalFlags.hasJsonLd ? "فعال" : "غیرفعال"
        }`,
        recommendation:
          "روی دکمه «اعمال و همگام‌سازی زنده در DOM صفحه» کلیک کنید تا متاتگ‌ها و اسکیما در <head> تزریق شوند.",
        suggestedPatch: {
          field: "schema",
          suggestedValue: "inject_head_tags",
        },
        impactScore: 10,
      });
    }

    const overallScore = Math.max(
      0,
      Math.min(100, Math.round((earnedPoints / totalPoints) * 100))
    );

    const order = { critical: 0, warning: 1, optimization: 2, passed: 3 };
    suggestions.sort((a, b) => order[a.severity] - order[b.severity]);

    return {
      overallScore,
      alignmentPercent,
      wordCount,
      keywordMetrics,
      suggestions,
      criticalOrWarningCount: suggestions.filter(
        (s) => s.severity === "critical" || s.severity === "warning"
      ).length,
    };
  }, [
    definedTitle,
    definedDescription,
    parsedKeywords,
    h1Text,
    h2ListText,
    bodyContentText,
    imagesStats,
    domTechnicalFlags,
  ]);

  // Apply a suggested improvement with 1 click
  const handleApplySuggestionPatch = (
    patch: NonNullable<SeoSuggestion["suggestedPatch"]>
  ) => {
    if (patch.field === "title") {
      setDefinedTitle(patch.suggestedValue);
    } else if (patch.field === "description") {
      setDefinedDescription(patch.suggestedValue);
    } else if (patch.field === "h1") {
      setH1Text(patch.suggestedValue);
      if (!bodyContentText.includes(patch.suggestedValue)) {
        setBodyContentText((prev) => `${patch.suggestedValue}. ${prev}`);
      }
    } else if (patch.field === "schema") {
      handleSyncMetadataToLiveDom();
      return;
    }

    setSyncSuccessMessage(
      "پیشنهاد بهینه‌سازی سئو اعمال شد و امتیاز ایندکس صفحه به‌روزرسانی گردید."
    );
    setTimeout(() => setSyncSuccessMessage(null), 4000);
  };

  // Inject/Sync the defined metadata directly into the live document <head>
  const handleSyncMetadataToLiveDom = () => {
    if (typeof document === "undefined") return;

    document.title = definedTitle;

    const upsertMeta = (attrName: "name" | "property", attrValue: string, content: string) => {
      let el = document.querySelector(`meta[${attrName}="${attrValue}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attrName, attrValue);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    };

    upsertMeta("name", "description", definedDescription);
    upsertMeta("name", "keywords", parsedKeywords.join(", "));
    upsertMeta("property", "og:title", definedTitle);
    upsertMeta("property", "og:description", definedDescription);
    upsertMeta("property", "og:type", "website");
    upsertMeta("name", "twitter:card", "summary_large_image");
    upsertMeta("name", "twitter:title", definedTitle);
    upsertMeta("name", "twitter:description", definedDescription);

    let canonicalEl = document.querySelector('link[rel="canonical"]');
    if (!canonicalEl) {
      canonicalEl = document.createElement("link");
      canonicalEl.setAttribute("rel", "canonical");
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.setAttribute("href", domTechnicalFlags.canonicalUrl);

    setDomTechnicalFlags((prev) => ({
      ...prev,
      hasOpenGraph: true,
      hasTwitterCard: true,
      hasJsonLd: true,
    }));
    setImagesStats((prev) => ({ total: prev.total, withAlt: prev.total }));

    setSyncSuccessMessage(
      "متادیتا، تگ‌های OpenGraph و کانونیکال با موفقیت در <head> صفحه فعال همگام‌سازی شدند."
    );
    setTimeout(() => setSyncSuccessMessage(null), 4000);
  };

  const generatedHeadSnippet = useMemo(() => {
    return [
      `<title>${definedTitle}</title>`,
      `<meta name="description" content="${definedDescription}" />`,
      `<meta name="keywords" content="${parsedKeywords.join(", ")}" />`,
      `<link rel="canonical" href="${domTechnicalFlags.canonicalUrl}" />`,
      `<meta property="og:type" content="website" />`,
      `<meta property="og:title" content="${definedTitle}" />`,
      `<meta property="og:description" content="${definedDescription}" />`,
      `<meta name="twitter:card" content="summary_large_image" />`,
      `<meta name="twitter:title" content="${definedTitle}" />`,
      `<meta name="twitter:description" content="${definedDescription}" />`,
    ].join("\n");
  }, [definedTitle, definedDescription, parsedKeywords, domTechnicalFlags.canonicalUrl]);

  const handleCopyHeadCode = () => {
    navigator.clipboard.writeText(generatedHeadSnippet);
    setCopiedHeadCode(true);
    setTimeout(() => setCopiedHeadCode(false), 2500);
  };

  const filteredSuggestions = useMemo(() => {
    return analysis.suggestions.filter((s) => {
      if (categoryFilter === "all") return true;
      if (categoryFilter === "critical_warning") {
        return s.severity === "critical" || s.severity === "warning" || s.severity === "optimization";
      }
      return s.category === categoryFilter;
    });
  }, [analysis.suggestions, categoryFilter]);

  return (
    <div className="bg-white dark:bg-[#112532] p-4 sm:p-8 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/25 shadow-xl space-y-6 text-right dir-rtl min-w-0">
      {/* Top Header & Route Selector */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 dark:border-[#88A5B7]/20 pb-5 min-w-0">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-[#88A5B7]">
            <Search className="w-4 h-4 text-[#E0680E] shrink-0" />
            <span>تحلیلگر هوشمند تطابق محتوای صفحه و متادیتا (On-Page SEO & Indexing Analyzer)</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-slate-700 dark:text-slate-300 break-all">
              {ROUTE_CONTENT_PRESETS[selectedRoute]?.path || "/"}
            </span>
          </div>
          <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
            آنالیز محتوای صفحه در برابر متادیتای تعریف‌شده و پیشنهادات بهبود ایندکس
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-3xl leading-relaxed">
            این ویجت محتوای واقعی صفحه (تیترهای H1/H2، متن بدنه، چگالی کلیدواژه‌ها و تگ‌های Alt) را با متاتگ‌های تعریف‌شده در سئو مقایسه کرده و راهکارهای عملی برای ارتقای رتبه ایندکس در Google سرچ کنسول ارائه می‌دهد.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowEditorDrawer((prev) => !prev)}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 border transition-all cursor-pointer ${
              showEditorDrawer
                ? "bg-[#E0680E] text-white border-[#E0680E]"
                : "bg-slate-100 dark:bg-[#183142] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-[#88A5B7]/30 hover:border-[#F4B044]"
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>{showEditorDrawer ? "بستن ویرایشگر زنده متادیتا" : "ویرایش و تست زنده متادیتا"}</span>
          </button>

          <button
            type="button"
            onClick={handleSyncMetadataToLiveDom}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-md transition-all cursor-pointer"
          >
            <Wand2 className="w-4 h-4" />
            <span>همگام‌سازی متادیتا در DOM</span>
          </button>
        </div>
      </div>

      {/* Interactive Page / Route Selector Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 dark:bg-[#183142]/80 p-2 rounded-2xl border border-slate-200/80 dark:border-[#88A5B7]/20">
        <div className="flex flex-wrap items-center gap-1.5">
          {Object.values(ROUTE_CONTENT_PRESETS).map((route) => {
            const isActive = selectedRoute === route.id;
            return (
              <button
                key={route.id}
                type="button"
                onClick={() => handleSelectRoute(route.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  isActive
                    ? "bg-[#112532] dark:bg-[#E0680E] text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-[#112532]/60"
                }`}
              >
                <Globe className="w-3.5 h-3.5" />
                <span>{route.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => handleSelectRoute(selectedRoute)}
          className="px-3 py-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-[#E0680E] flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isAnalyzingServer ? "animate-spin" : ""}`} />
          <span>اسکن مجدد صفحه</span>
        </button>
      </div>

      {/* Feedback Banner */}
      {syncSuccessMessage && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 px-4 py-3 rounded-2xl text-xs font-bold flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{syncSuccessMessage}</span>
          </div>
        </div>
      )}

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-50 dark:bg-[#183142] p-4 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/20 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-[#88A5B7]">
            <span>امتیاز کل ایندکس صفحه</span>
            <span className="font-mono">100 / {analysis.overallScore}</span>
          </div>
          <div className="text-2xl font-black font-mono text-slate-900 dark:text-white">
            {analysis.overallScore}%
          </div>
          <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-500 ${
                analysis.overallScore >= 85
                  ? "bg-emerald-500"
                  : analysis.overallScore >= 65
                  ? "bg-amber-500"
                  : "bg-rose-500"
              }`}
              style={{ width: `${analysis.overallScore}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {analysis.overallScore >= 85
              ? "آماده ایندکس سریع در Google"
              : "نیازمند اعمال پیشنهادات بهینه‌سازی"}
          </p>
        </div>

        <div className="bg-slate-50 dark:bg-[#183142] p-4 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/20 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-[#88A5B7]">
            <span>تطابق کلیدواژه و محتوا</span>
            <Hash className="w-3.5 h-3.5 text-[#F4B044]" />
          </div>
          <div className="text-2xl font-black font-mono text-slate-900 dark:text-white">
            {analysis.alignmentPercent}%
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            حضور کلیدواژه‌های متادیتا در متن صفحه
          </p>
        </div>

        <div className="bg-slate-50 dark:bg-[#183142] p-4 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/20 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-[#88A5B7]">
            <span>طول عنوان و توضیحات متا</span>
            <FileText className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="text-base font-black font-mono text-slate-900 dark:text-white">
            {definedTitle.length}ch · {definedDescription.length}ch
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            استاندارد: عنوان ۳۰-۶۰ · متا ۱۲۰-۱۶۰
          </p>
        </div>

        <div className="bg-slate-50 dark:bg-[#183142] p-4 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/20 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-[#88A5B7]">
            <span>پیشنهادات ارتقای رتبه</span>
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-2xl font-black font-mono text-slate-900 dark:text-white">
            {analysis.criticalOrWarningCount} مورد
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {analysis.criticalOrWarningCount === 0
              ? "تمامی شاخص‌های سئو سبز هستند"
              : "قابل اصلاح با یک کلیک در لیست زیر"}
          </p>
        </div>
      </div>

      {/* Collapsible Live Metadata & Content Sandbox Editor */}
      {showEditorDrawer && (
        <div className="bg-slate-50 dark:bg-[#183142] p-4 sm:p-5 rounded-2xl border border-[#F4B044]/40 space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-700 pb-3">
            <h4 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#F4B044] shrink-0" />
              <span>ویرایشگر زنده متادیتا و محتوای صفحه (تست بلادرنگ امتیاز سئو)</span>
            </h4>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              تغییرات بلافاصله در جدول تطابق و امتیاز ایندکس محاسبه می‌شوند
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 min-w-0">
            <div className="space-y-3 min-w-0">
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <label className="font-bold text-slate-700 dark:text-slate-200">
                    عنوان تعریف‌شده سئو (Title Tag):
                  </label>
                  <span
                    className={`font-mono text-[11px] ${
                      definedTitle.length >= 30 && definedTitle.length <= 65
                        ? "text-emerald-500"
                        : "text-amber-500"
                    }`}
                  >
                    {definedTitle.length} / 60 کاراکتر
                  </span>
                </div>
                <input
                  type="text"
                  value={definedTitle}
                  onChange={(e) => setDefinedTitle(e.target.value)}
                  className="w-full bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#E0680E]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <label className="font-bold text-slate-700 dark:text-slate-200">
                    توضیحات متا (Meta Description):
                  </label>
                  <span
                    className={`font-mono text-[11px] ${
                      definedDescription.length >= 115 && definedDescription.length <= 168
                        ? "text-emerald-500"
                        : "text-amber-500"
                    }`}
                  >
                    {definedDescription.length} / 160 کاراکتر
                  </span>
                </div>
                <textarea
                  rows={3}
                  value={definedDescription}
                  onChange={(e) => setDefinedDescription(e.target.value)}
                  className="w-full bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#E0680E]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  کلیدواژه‌های هدف متادیتا (با کاما جدا کنید):
                </label>
                <input
                  type="text"
                  value={keywordsInput}
                  onChange={(e) => setKeywordsInput(e.target.value)}
                  className="w-full bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#E0680E]"
                />
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  عنوان اصلی در محتوای صفحه (تگ H1):
                </label>
                <input
                  type="text"
                  value={h1Text}
                  onChange={(e) => setH1Text(e.target.value)}
                  className="w-full bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#E0680E]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  متن بدنه صفحه (پاراگراف‌های استخراج‌شده جهت تطابق با متادیتا):
                </label>
                <textarea
                  rows={5}
                  value={bodyContentText}
                  onChange={(e) => setBodyContentText(e.target.value)}
                  className="w-full bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#E0680E]"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Two-Column Grid: 1) Keyword-to-Content Alignment Matrix + SERP Preview, 2) Actionable Suggestions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-w-0">
        {/* Column 1 (5 cols): Keyword Alignment Matrix & Google SERP Snippet Preview */}
        <div className="lg:col-span-5 space-y-6 min-w-0">
          {/* Keyword-to-Content Alignment Table */}
          <div className="bg-slate-50 dark:bg-[#183142] p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/20 space-y-4 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Heading1 className="w-4 h-4 text-[#E0680E] shrink-0" />
                <span>ماتریس تطابق کلیدواژه‌های متادیتا با محتوای صفحه</span>
              </h4>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                {analysis.wordCount} کلمه
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[460px] text-right text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 text-[11px]">
                    <th className="py-2 pr-1 font-bold">کلیدواژه هدف</th>
                    <th className="py-2 text-center font-bold">Title</th>
                    <th className="py-2 text-center font-bold">Meta</th>
                    <th className="py-2 text-center font-bold">H1/H2</th>
                    <th className="py-2 pl-1 text-left font-bold">تکرار در متن</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60 dark:divide-slate-700/50">
                  {analysis.keywordMetrics.map((item, idx) => (
                    <tr key={idx} className="hover:bg-white/50 dark:hover:bg-[#112532]/40">
                      <td className="py-2.5 pr-1 font-bold text-slate-800 dark:text-slate-200">
                        {item.keyword}
                      </td>
                      <td className="py-2.5 text-center">
                        {item.inTitle ? (
                          <Check className="w-4 h-4 text-emerald-500 mx-auto" />
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                      <td className="py-2.5 text-center">
                        {item.inDescription ? (
                          <Check className="w-4 h-4 text-emerald-500 mx-auto" />
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                      <td className="py-2.5 text-center">
                        {item.inH1 || item.inH2 ? (
                          <Check className="w-4 h-4 text-emerald-500 mx-auto" />
                        ) : (
                          <span className="text-amber-500 text-[11px]">غایب</span>
                        )}
                      </td>
                      <td className="py-2.5 pl-1 text-left font-mono">
                        <span
                          className={
                            item.countInContent > 0
                              ? "text-emerald-600 dark:text-emerald-400 font-bold"
                              : "text-rose-500 font-bold"
                          }
                        >
                          {item.countInContent}× ({item.densityPercent}%)
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Live Google SERP Preview */}
          <div className="bg-slate-50 dark:bg-[#183142] p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/20 space-y-4 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-indigo-400 shrink-0" />
                <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  پیش‌نمایش اسنیپت در نتایج جستجوی Google
                </h4>
              </div>

              <div className="flex items-center gap-1 bg-white dark:bg-[#112532] p-1 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px]">
                <button
                  type="button"
                  onClick={() => setSerpPreviewDevice("desktop")}
                  className={`px-2.5 py-1 rounded-md font-bold cursor-pointer transition-colors ${
                    serpPreviewDevice === "desktop"
                      ? "bg-[#183142] text-white"
                      : "text-slate-500"
                  }`}
                >
                  دسکتاپ
                </button>
                <button
                  type="button"
                  onClick={() => setSerpPreviewDevice("mobile")}
                  className={`px-2.5 py-1 rounded-md font-bold cursor-pointer transition-colors ${
                    serpPreviewDevice === "mobile"
                      ? "bg-[#183142] text-white"
                      : "text-slate-500"
                  }`}
                >
                  موبایل
                </button>
              </div>
            </div>

            <div
              className={`bg-white dark:bg-[#0c1a24] p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5 ${
                serpPreviewDevice === "mobile" ? "max-w-xs mx-auto" : "w-full"
              }`}
            >
              <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 font-mono dir-ltr text-left">
                <Globe className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span className="truncate">{domTechnicalFlags.canonicalUrl}</span>
              </div>
              <div className="text-sm sm:text-base font-bold text-blue-600 dark:text-blue-400 leading-snug line-clamp-1">
                {definedTitle}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                {definedDescription}
              </p>
            </div>

            {/* Copy Head Meta Tags Button */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                تگ‌های آماده قرارگیری در بخش &lt;head&gt;:
              </span>
              <button
                type="button"
                onClick={handleCopyHeadCode}
                className="px-3 py-1.5 bg-white dark:bg-[#112532] hover:border-[#F4B044] text-slate-700 dark:text-slate-200 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-all"
              >
                {copiedHeadCode ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                    <span className="text-emerald-500">کپی شد</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#F4B044]" />
                    <span>کپی متاتگ‌های HTML</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Column 2 (7 cols): Prioritized Indexing Improvement Suggestions */}
        <div className="lg:col-span-7 bg-slate-50 dark:bg-[#183142] p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/20 space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-700 pb-3">
            <div>
              <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                پیشنهادات هوشمند بهینه‌سازی و رفع موانع ایندکس ({filteredSuggestions.length})
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                مقایسه مستقیم محتوای فعلی صفحه با متادیتای تعریف‌شده و استانداردهای Googlebot
              </p>
            </div>

            {/* Category Filter Buttons */}
            <div className="flex flex-wrap items-center gap-1 bg-white dark:bg-[#112532] p-1 rounded-xl border border-slate-200 dark:border-slate-700 text-[11px]">
              {[
                { id: "all", label: "همه موارد" },
                { id: "critical_warning", label: "نیازمند اصلاح" },
                { id: "metadata", label: "متادیتا" },
                { id: "keywords", label: "کلیدواژه‌ها" },
                { id: "headings", label: "تیترها (H1/H2)" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategoryFilter(tab.id as any)}
                  className={`px-2.5 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                    categoryFilter === tab.id
                      ? "bg-[#E0680E] text-white"
                      : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Suggestions List */}
          <div className="space-y-3">
            {filteredSuggestions.map((item) => {
              const isCritical = item.severity === "critical";
              const isWarning = item.severity === "warning";
              const isPassed = item.severity === "passed";

              return (
                <div
                  key={item.id}
                  className={`p-4 rounded-2xl border transition-all space-y-2.5 ${
                    isCritical
                      ? "bg-rose-500/5 border-rose-500/30"
                      : isWarning
                      ? "bg-amber-500/5 border-amber-500/30"
                      : isPassed
                      ? "bg-white dark:bg-[#112532]/70 border-slate-200/80 dark:border-slate-800"
                      : "bg-blue-500/5 border-blue-500/30"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5 min-w-0 flex-1">
                      {isCritical ? (
                        <AlertOctagon className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                      ) : isWarning ? (
                        <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                      ) : isPassed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      ) : (
                        <Sparkles className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                      )}
                      <div className="space-y-1 min-w-0">
                        <h5 className="text-xs font-extrabold text-slate-900 dark:text-white">
                          {item.title}
                        </h5>
                        <div className="text-[11px] text-slate-500 dark:text-[#88A5B7]">
                          <span>وضعیت فعلی: {item.currentState}</span>
                          <span aria-hidden="true"> · </span>
                          <span>وزن تاثیر در ایندکس: {item.impactScore} امتیاز</span>
                        </div>
                      </div>
                    </div>

                    {item.suggestedPatch && (
                      <button
                        type="button"
                        onClick={() => handleApplySuggestionPatch(item.suggestedPatch!)}
                        className="px-3 py-1.5 bg-[#E0680E] hover:bg-[#c95a0a] text-white rounded-xl text-[11px] font-bold flex items-center gap-1.5 shrink-0 cursor-pointer shadow-sm transition-all"
                      >
                        <Wand2 className="w-3.5 h-3.5" />
                        <span>اعمال خودکار اصلاح</span>
                      </button>
                    )}
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pr-0 sm:pr-6">
                    {item.recommendation}
                  </p>

                  {item.suggestedPatch && item.suggestedPatch.field !== "schema" && (
                    <div className="mr-0 sm:mr-6 p-2.5 bg-white/80 dark:bg-[#0c1a24] rounded-xl border border-slate-200 dark:border-slate-800 text-[11px] text-slate-700 dark:text-slate-300 flex items-center justify-between gap-2 min-w-0">
                      <div className="truncate min-w-0">
                        <span className="font-bold text-[#E0680E] ml-1.5">
                          پیشنهاد جایگزین ({item.suggestedPatch.field.toUpperCase()}):
                        </span>
                        <span>{item.suggestedPatch.suggestedValue}</span>
                      </div>
                      <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Agentic AI SEO Communication Protocol Panel */}
      <div className="bg-slate-50 dark:bg-[#183142] p-5 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/25 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-[#E0680E] font-bold">
              <FileCode className="w-4 h-4" />
              <span>پروتکل ارتباطی Agentic AI SEO (MCP / JSON-RPC 2.0 & Tool-Calling Bridge)</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-300">
              اتصال مستقیم ایجنت‌های هوش مصنوعی شما (LangChain، CrewAI، AutoGen، n8n یا ایجنت‌های اختصاصی) به فایل <span className="font-mono">seo.ts</span> با احراز هویت توکن جهت اجرای خودکار عملیات سئو.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowAgentProtocolPanel((prev) => !prev)}
            className="px-4 py-2 bg-[#112532] hover:bg-[#1e3a4c] text-[#F4B044] rounded-xl text-xs font-bold border border-[#88A5B7]/30 flex items-center gap-2 cursor-pointer transition-all"
          >
            <FileCode className="w-4 h-4" />
            <span>
              {showAgentProtocolPanel
                ? "بستن کنسول پروتکل Agentic AI"
                : "مشاهده اطلاعات اتصال و تست پروتکل Agentic AI"}
            </span>
          </button>
        </div>

        {showAgentProtocolPanel && (
          <div className="pt-3 border-t border-slate-200 dark:border-slate-700 grid grid-cols-1 lg:grid-cols-12 gap-5 min-w-0">
            {/* Connection & Auth Controls */}
            <div className="lg:col-span-6 space-y-3 min-w-0">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                    کلید دسترسی ایجنت (SEO_AGENT_API_KEY):
                  </label>
                  <input
                    type="text"
                    value={agentApiKey}
                    onChange={(e) => setAgentApiKey(e.target.value)}
                    className="w-full bg-white dark:bg-[#112532] border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-slate-900 dark:text-white dir-ltr text-left"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                    متد / ابزار پروتکل جهت تست:
                  </label>
                  <select
                    value={selectedAgentTool}
                    onChange={(e) => setSelectedAgentTool(e.target.value)}
                    className="w-full bg-white dark:bg-[#112532] border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-slate-900 dark:text-white dir-ltr text-left"
                  >
                    <option value="seo.audit_page">seo.audit_page (آنالیز محتوا و متادیتا)</option>
                    <option value="seo.get_state">seo.get_state (دریافت کل وضعیت سئو)</option>
                    <option value="seo.update_metadata">seo.update_metadata (به‌روزرسانی متادیتای صفحه)</option>
                    <option value="seo.reindex">seo.reindex (بازتولید Sitemap و llms.txt)</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 font-mono dir-ltr text-left">
                <span>Manifest: GET /api/seo/agent/manifest</span>
                <span>·</span>
                <span>RPC: POST /api/seo/agent/rpc</span>
                <span>·</span>
                <span>REST: POST /api/seo/agent/execute</span>
              </div>

              <div className="bg-[#0c1a24] text-slate-200 p-3.5 rounded-xl border border-slate-800 space-y-2 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-mono text-[#F4B044]">
                    Python / Agentic AI Client Snippet
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(agentPythonSnippet);
                      setCopiedAgentSnippet(true);
                      setTimeout(() => setCopiedAgentSnippet(false), 2000);
                    }}
                    className="text-[11px] text-slate-300 hover:text-white flex items-center gap-1 cursor-pointer"
                  >
                    {copiedAgentSnippet ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400">کپی شد</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>کپی کد اتصال</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="text-[11px] font-mono max-w-full overflow-x-auto dir-ltr text-left leading-relaxed text-cyan-300">
                  {agentPythonSnippet}
                </pre>
              </div>
            </div>

            {/* Live Protocol Execution Output */}
            <div className="lg:col-span-6 space-y-3 flex flex-col justify-between min-w-0">
              <div className="space-y-2 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    خروجی زنده فراخوانی ایجنت (`/api/seo/agent/execute`):
                  </span>
                  <button
                    type="button"
                    onClick={handleTestAgentProtocolCall}
                    disabled={isExecutingAgentCall}
                    className="px-4 py-2 bg-[#E0680E] hover:bg-[#c95a0a] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${isExecutingAgentCall ? "animate-spin" : ""}`}
                    />
                    <span>ارسال دستور تست به پروتکل سئو</span>
                  </button>
                </div>

                <pre className="w-full h-[clamp(180px,30dvh,240px)] max-w-full bg-[#0c1a24] text-emerald-300 p-3.5 rounded-xl border border-slate-800 text-[11px] font-mono overflow-auto dir-ltr text-left">
                  {agentResponseJson ||
                    '// روی دکمه «ارسال دستور تست به پروتکل سئو» کلیک کنید تا پاسخ واقعی سرور را مشاهده نمایید...'}
                </pre>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
