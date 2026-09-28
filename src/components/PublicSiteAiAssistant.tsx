import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Sparkles,
  Search,
  X,
  Send,
  ShieldCheck,
  PackageCheck,
  PackageX,
  ArrowLeft,
  Bot,
  Lock,
  CheckCircle2,
  Database,
  Tag,
  Settings,
  FileCode2,
  ChevronDown,
  ChevronUp,
  Layers,
  RefreshCw,
} from "lucide-react";
import { Product } from "../types";

interface PublicPageMatch {
  id: string;
  title: string;
  description: string;
}

interface ActiveSitePromotion {
  id: string;
  code: string;
  title: string;
  discountBadge: string;
  description: string;
  eligibleCategories: string[];
  validUntil: string;
  isActive: boolean;
}

interface PublicSiteSettingsData {
  maintenanceMode: boolean;
  maintenanceMessage: string;
  announcementBanner: {
    enabled: boolean;
    badge: string;
    text: string;
    type: "promo" | "info" | "warning" | "urgent";
    actionLabel: string;
    targetTab: string;
  };
  modules: {
    storeEnabled: boolean;
    serviceBookingEnabled: boolean;
    calculatorEnabled: boolean;
    supportChatEnabled: boolean;
    orderTrackingEnabled: boolean;
  };
  supportContact: {
    primaryPhone: string;
    emergencyPhone: string;
    factoryPhone: string;
    whatsappNumber: string;
    workingHours: string;
    warrantyLabel: string;
    address: string;
  };
  updatedAt: string;
}

interface RagKnowledgeDoc {
  id: string;
  title: string;
  content: string;
  score?: number;
}

interface RagMessageMetadata {
  approach: string;
  injectedSources: string[];
  retrievedDocs?: RagKnowledgeDoc[];
  systemMessagePreview?: string;
}

interface AiAssistantMessage {
  id: string;
  sender: "user" | "ai";
  text: string;
  time: string;
  privacyGuardTriggered?: boolean;
  matchedProducts?: (Product & { stockLabel?: string })[];
  matchedPages?: PublicPageMatch[];
  ragMetadata?: RagMessageMetadata;
}

interface PublicSiteAiAssistantProps {
  onNavigateTab?: (tab: string) => void;
  onAddToCart?: (product: Product) => void;
}

const QUICK_CUSTOMER_PROMPTS = [
  "چه جشنواره‌ها و کدهای تخفیفی در سایت فعال است؟",
  "قیمت زنت افقی و عمودی آرون تهویه چنده؟",
  "فرق زنت افقی با عمودی دو طبقه چیه؟",
  "برای آپارتمان ۱۴۰ متری چه دستگاهی مناسبه؟",
  "تصفیه آب آنماکس بهتره یا آکوا-ای؟",
  "وضعیت موجودی انبار و شرایط گارانتی سایت",
];

const DEFAULT_SITE_SETTINGS: PublicSiteSettingsData = {
  maintenanceMode: false,
  maintenanceMessage: "",
  announcementBanner: {
    enabled: true,
    badge: "اطلاعیه پشتیبانی",
    text: "فروش مستقیم دستگاه‌های زنت کوپل مستقیم آرون تهویه و تصفیه آب ۶ مرحله‌ای تایوانی با ۲۴ ماه گارانتی طلایی و نصب رایگان",
    type: "promo",
    actionLabel: "مشاهده کاتالوگ",
    targetTab: "store",
  },
  modules: {
    storeEnabled: true,
    serviceBookingEnabled: true,
    calculatorEnabled: true,
    supportChatEnabled: true,
    orderTrackingEnabled: true,
  },
  supportContact: {
    primaryPhone: "۰۲۱-۲۲۴۵۸۹۰۰",
    emergencyPhone: "۰۹۱۲-۱۱۱-۲۲۳۳",
    factoryPhone: "۰۲۱-۵۶۲۳۴۵۰۰",
    whatsappNumber: "09121112233",
    workingHours: "شنبه تا چهارشنبه ۸:۰۰ الی ۲۰:۰۰ | پنجشنبه و جمعه‌ها کشیک پشتیبانی ۲۴ ساعته",
    warrantyLabel: "۲۴ ماه گارانتی طلایی تعویض قطعات و ۱۰ سال خدمات پس از فروش",
    address: "تهران، شمیرانات، بلوار ارتش، مرکز مهندسی شمرون تاسیسات | کارخانه: شهرک صنعتی شمس‌آباد",
  },
  updatedAt: "هم‌اکنون",
};

const DEFAULT_PROMOTIONS: ActiveSitePromotion[] = [
  {
    id: "promo-zent-install",
    code: "ARUN-VIP24",
    title: "جشنواره فروش مستقیم زنت‌های کوپل مستقیم آرون تهویه",
    discountBadge: "نصب رایگان + ۵٪ تخفیف نقدی",
    description:
      "خرید مستقیم انواع زنت افقی و عمودی دوطبقه آرون تهویه از کارخانه با نصب و راه‌اندازی رایگان، ۲۴ ماه گارانتی طلایی و ۵٪ تخفیف تسویه نقدی.",
    eligibleCategories: ["zent", "automation"],
    validUntil: "پایان فصل جاری",
    isActive: true,
  },
  {
    id: "promo-chiller-bundle",
    code: "SHEMRON-PACK",
    title: "پکیج ویژه مینی‌چیلر ۵ تن اینورتر + فن‌کویل سقفی شمرون تاسیسات",
    discountBadge: "۱۰٪ تخفیف پکیج کامل",
    description:
      "در صورت سفارش همزمان مینی‌چیلر ۵ تن اینورتر به همراه حداقل ۳ دستگاه فن‌کویل سقفی توکار ۶۰۰ CFM، ۱۰٪ تخفیف ویژه پروژه و ارسال رایگان اعمال می‌گردد.",
    eligibleCategories: ["cooling", "ventilation", "heating"],
    validUntil: "ویژه پروژه‌های ساختمانی و نوسازی",
    isActive: true,
  },
  {
    id: "promo-water-filter",
    code: "PURE-WATER",
    title: "طرح سلامت آب شرب خانگی (تصفیه آب تایوانی ANMAX و AQUA-e)",
    discountBadge: "ارسال فوری رایگان + پک فیلتر هدیه",
    description:
      "خرید دستگاه‌های تصفیه آب ۶ مرحله‌ای آنماکس یا آکوا-ای نانوسیلور تایوان به همراه ۱ پک فیلتر پیش‌تصفیه اضافی هدیه و تست رایگان سختی آب (TDS).",
    eligibleCategories: ["water"],
    validUntil: "فعال در سراسر کشور",
    isActive: true,
  },
];

function renderFormattedAiText(text: string) {
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-extrabold text-slate-950 dark:text-amber-300">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export default function PublicSiteAiAssistant({
  onNavigateTab,
  onAddToCart,
}: PublicSiteAiAssistantProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeMode, setActiveMode] = useState<"assistant" | "inventory" | "rag">("assistant");
  const [queryInput, setQueryInput] = useState("");
  const [inventorySearchFilter, setInventorySearchFilter] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [expandedSystemPromptMsgId, setExpandedSystemPromptMsgId] = useState<string | null>(null);

  // RAG Context State: siteSettings, inventoryCount, activePromotions, and knowledge docs
  const [siteSettings, setSiteSettings] = useState<PublicSiteSettingsData>(DEFAULT_SITE_SETTINGS);
  const [inventorySummary, setInventorySummary] = useState<{
    totalProducts: number;
    inStockCount: number;
    outOfStockCount: number;
  }>({
    totalProducts: 11,
    inStockCount: 11,
    outOfStockCount: 0,
  });
  const [activePromotions, setActivePromotions] = useState<ActiveSitePromotion[]>(DEFAULT_PROMOTIONS);
  const [ragKnowledgeDocs, setRagKnowledgeDocs] = useState<RagKnowledgeDoc[]>([]);
  const [allPublicProducts, setAllPublicProducts] = useState<(Product & { stockLabel?: string })[]>([]);
  const [publicPages, setPublicPages] = useState<PublicPageMatch[]>([]);

  const [messages, setMessages] = useState<AiAssistantMessage[]>([
    {
      id: "ai-welcome",
      sender: "ai",
      text: "سلام! من «هوش مصنوعی» راهنمای مشتریان و جستجوگر سایت شمرون تاسیسات هستم",
      time: new Date().toLocaleTimeString("fa-IR-u-nu-latn", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    },
  ]);

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Retrieve & synchronize RAG context (siteSettings, inventoryCount, activePromotions, products, RAG docs)
  const loadPublicRagContext = async () => {
    try {
      const [invRes, settingsRes] = await Promise.all([
        fetch("/api/public-ai/inventory"),
        fetch("/api/site-settings"),
      ]);

      if (invRes.ok) {
        const data = await invRes.json();
        if (data.success) {
          if (data.inventorySummary) setInventorySummary(data.inventorySummary);
          if (data.siteSettings) setSiteSettings(data.siteSettings);
          if (Array.isArray(data.activePromotions) && data.activePromotions.length > 0) {
            setActivePromotions(data.activePromotions);
          }
          if (Array.isArray(data.ragKnowledgeDocs)) {
            setRagKnowledgeDocs(data.ragKnowledgeDocs);
          }
          if (Array.isArray(data.products)) setAllPublicProducts(data.products);
          if (Array.isArray(data.pages)) setPublicPages(data.pages);
        }
      }

      if (settingsRes.ok) {
        const sData = await settingsRes.json();
        if (sData.success && sData.settings) {
          setSiteSettings(sData.settings);
        }
      }
    } catch {
      // Ignore network error on background refresh
    }
  };

  /**
   * RAG Step 1 & 2: Retrieve relevant chunks for the user query and build the
   * System Message injecting current `siteSettings`, `inventoryCount`, and `activePromotions`
   * before processing the user query.
   */
  const buildRagSystemMessageForQuery = (userQuery: string) => {
    const cleanQ = userQuery.trim().toLowerCase();
    const terms = cleanQ
      .replace(/[^\w\sآ-ی]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 2);

    // Retrieve top matching products from live catalog
    const scoredProducts = allPublicProducts.map((p) => {
      const hay = `${p.persianName} ${p.brand} ${p.categoryLabel} ${p.description} ${p.capacity}`.toLowerCase();
      let score = 0;
      for (const t of terms) {
        if (hay.includes(t)) score += 5;
      }
      return { p, score };
    });
    scoredProducts.sort((a, b) => b.score - a.score);
    const retrievedProducts =
      scoredProducts.filter((x) => x.score > 0).length > 0
        ? scoredProducts.filter((x) => x.score > 0).slice(0, 5).map((x) => x.p)
        : allPublicProducts.slice(0, 6);

    // Retrieve top matching technical RAG documents
    const scoredDocs = ragKnowledgeDocs.map((d) => {
      const hay = `${d.title} ${d.content}`.toLowerCase();
      let score = 0;
      for (const t of terms) {
        if (hay.includes(t)) score += 4;
      }
      return { d, score };
    });
    scoredDocs.sort((a, b) => b.score - a.score);
    const retrievedDocs =
      scoredDocs.filter((x) => x.score > 0).length > 0
        ? scoredDocs.filter((x) => x.score > 0).slice(0, 3).map((x) => x.d)
        : ragKnowledgeDocs.slice(0, 3);

    const activePromosList = activePromotions.filter((pr) => pr.isActive);

    const systemMessage = `[RAG SYSTEM MESSAGE — INJECTED BEFORE USER QUERY]
نقش سیستم: دستیار هوش مصنوعی مهندسی و مشاور فروش سایت شمرون تاسیسات و آرون تهویه.
اطلاعات زنده زیر از وضعیت فعلی سایت بازیابی (Retrieve) شده و باید مبنای دقیق پاسخگویی به پرسش کاربر قرار گیرد:

=== 1. CURRENT SITE SETTINGS (siteSettings) ===
- وضعیت فعالیت سایت: ${
      siteSettings.maintenanceMode
        ? `حالت تعمیرات (${siteSettings.maintenanceMessage})`
        : "فعال و آنلاین (سفارش‌گیری و پشتیبانی ۲۴ ساعته)"
    }
- بنر اطلاعیه و پروموشن بالای سایت: ${
      siteSettings.announcementBanner?.enabled
        ? `[${siteSettings.announcementBanner.badge}] ${siteSettings.announcementBanner.text}`
        : "غیرفعال"
    }
- وضعیت ماژول‌های سایت: فروشگاه (${siteSettings.modules?.storeEnabled ? "فعال" : "غیرفعال"}) | اعزام تکنسین (${
      siteSettings.modules?.serviceBookingEnabled ? "فعال" : "غیرفعال"
    }) | محاسبه‌گر ظرفیت (${siteSettings.modules?.calculatorEnabled ? "فعال" : "غیرفعال"}) | رهگیری سفارش (${
      siteSettings.modules?.orderTrackingEnabled ? "فعال" : "غیرفعال"
    })
- تلفن‌های رسمی پشتیبانی: ${siteSettings.supportContact?.primaryPhone} | اورژانس فنی: ${
      siteSettings.supportContact?.emergencyPhone
    } | کارخانه: ${siteSettings.supportContact?.factoryPhone}
- شرایط گارانتی رسمی: ${siteSettings.supportContact?.warrantyLabel}
- ساعات کاری: ${siteSettings.supportContact?.workingHours}
- آدرس: ${siteSettings.supportContact?.address}

=== 2. LIVE INVENTORY COUNT (inventoryCount) ===
- تعداد کل محصولات کاتالوگ: ${inventorySummary.totalProducts} دستگاه
- تعداد محصولات موجود در انبار (Inventory Count): ${inventorySummary.inStockCount} دستگاه آماده تحویل فوری
- تعداد محصولات ناموجود: ${inventorySummary.outOfStockCount} دستگاه

=== 3. ACTIVE PROMOTIONS & CAMPAIGNS (activePromotions) ===
${activePromosList
  .map(
    (pr, idx) =>
      `${idx + 1}. ${pr.title} | نشان: ${pr.discountBadge} | کد تخفیف: ${pr.code} | جزئیات: ${pr.description}`
  )
  .join("\n")}

=== 4. RETRIEVED PRODUCT INVENTORY CHUNKS ===
${retrievedProducts
  .map(
    (prod) =>
      `- ${prod.persianName} (${prod.brand}) | قیمت: ${prod.priceFormatted} | وضعیت موجودی: ${
        prod.inStock ? "موجود در انبار" : "ناموجود"
      } | ظرفیت: ${prod.capacity}`
  )
  .join("\n")}

=== 5. RETRIEVED TECHNICAL RAG DOCUMENTS ===
${retrievedDocs.map((doc) => `- ${doc.title}: ${doc.content}`).join("\n")}`;

    return {
      systemMessage,
      ragContext: {
        siteSettings,
        inventoryCount: inventorySummary.inStockCount,
        inventorySummary,
        activePromotions: activePromosList,
        retrievedProductIds: retrievedProducts.map((p) => p.id),
        retrievedDocIds: retrievedDocs.map((d) => d.id),
      },
    };
  };

  const liveSystemPromptPreview = useMemo(() => {
    return buildRagSystemMessageForQuery(queryInput || "موجودی انبار، قیمت محصولات و تخفیف‌های فعال").systemMessage;
  }, [siteSettings, inventorySummary, activePromotions, allPublicProducts, ragKnowledgeDocs, queryInput]);

  useEffect(() => {
    loadPublicRagContext();
    const handleOpenEvent = (e: Event) => {
      const custom = e as CustomEvent<{ initialQuery?: string }>;
      setIsOpen(true);
      if (custom.detail?.initialQuery) {
        handleSubmitQuery(custom.detail.initialQuery);
      }
    };
    window.addEventListener("open-public-site-ai", handleOpenEvent);
    return () => window.removeEventListener("open-public-site-ai", handleOpenEvent);
  }, []);

  useEffect(() => {
    if (isOpen) {
      loadPublicRagContext();
    }
  }, [isOpen]);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isLoading]);

  const handleSubmitQuery = async (rawText?: string) => {
    const q = (rawText ?? queryInput).trim();
    if (!q || isLoading) return;

    const userMsg: AiAssistantMessage = {
      id: "usr-" + Date.now(),
      sender: "user",
      text: q,
      time: new Date().toLocaleTimeString("fa-IR-u-nu-latn", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!rawText) setQueryInput("");
    setActiveMode("assistant");
    setIsLoading(true);

    // Build RAG System Message injecting current siteSettings, inventoryCount, and activePromotions BEFORE sending user query
    const { systemMessage, ragContext } = buildRagSystemMessageForQuery(q);

    try {
      const recentHistory = messages
        .slice(-6)
        .map((m) => ({ sender: m.sender, text: m.text }));

      // Construct full chat prompt array with injected system message first
      const chatPromptMessages = [
        { role: "system", content: systemMessage },
        ...recentHistory.map((m) => ({
          role: m.sender === "user" ? "user" : "assistant",
          content: m.text,
        })),
        { role: "user", content: q },
      ];

      const res = await fetch("/api/public-ai/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: q,
          systemMessage,
          ragContext,
          messages: chatPromptMessages,
          history: recentHistory,
        }),
      });
      const data = await res.json();

      if (data.success) {
        if (data.inventorySummary) {
          setInventorySummary(data.inventorySummary);
        }
        if (data.siteSettings) {
          setSiteSettings(data.siteSettings);
        }
        if (Array.isArray(data.activePromotions) && data.activePromotions.length > 0) {
          setActivePromotions(data.activePromotions);
        }

        const aiMsg: AiAssistantMessage = {
          id: "ai-" + Date.now(),
          sender: "ai",
          text: data.answer || "پاسخ از سرور دریافت شد.",
          time: new Date().toLocaleTimeString("fa-IR-u-nu-latn", {
            hour: "2-digit",
            minute: "2-digit",
          }),
          privacyGuardTriggered: Boolean(data.privacyGuardTriggered),
          matchedProducts: Array.isArray(data.matchedProducts) ? data.matchedProducts.slice(0, 4) : [],
          matchedPages: Array.isArray(data.matchedPages) ? data.matchedPages.slice(0, 3) : [],
          ragMetadata: data.ragMetadata || {
            approach: "Retrieval Augmented Generation (RAG)",
            injectedSources: [
              `siteSettings (${siteSettings.announcementBanner.badge})`,
              `inventoryCount (${inventorySummary.inStockCount}/${inventorySummary.totalProducts} موجود)`,
              `activePromotions (${activePromotions.length} طرح فعال)`,
            ],
            systemMessagePreview: systemMessage,
          },
        };
        setMessages((prev) => [...prev, aiMsg]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: "ai-err-" + Date.now(),
            sender: "ai",
            text: data.error || "خطایی در پردازش سوال رخ داد. لطفاً دوباره تلاش کنید.",
            time: new Date().toLocaleTimeString("fa-IR-u-nu-latn", {
              hour: "2-digit",
              minute: "2-digit",
            }),
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: "ai-fallback-" + Date.now(),
          sender: "ai",
          text: `بر اساس اطلاعات بازیابی‌شده (RAG): در حال حاضر **${inventorySummary.inStockCount} محصول از ${inventorySummary.totalProducts} محصول** در انبار سایت موجود است و **${activePromotions.length} جشنواره تخفیف فعال** (شامل «${siteSettings.announcementBanner.text}») برقرار می‌باشد. برای تماس مستقیم با شماره **${siteSettings.supportContact.primaryPhone}** در ارتباط باشید.`,
          time: new Date().toLocaleTimeString("fa-IR-u-nu-latn", {
            hour: "2-digit",
            minute: "2-digit",
          }),
          matchedProducts: allPublicProducts.slice(0, 3),
          ragMetadata: {
            approach: "Client-Side RAG Fallback",
            injectedSources: [
              `siteSettings (${siteSettings.supportContact.primaryPhone})`,
              `inventoryCount (${inventorySummary.inStockCount} در انبار)`,
              `activePromotions (${activePromotions.length} جشنواره فعال)`,
            ],
            systemMessagePreview: systemMessage,
          },
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredInventory = allPublicProducts.filter((p) => {
    if (!inventorySearchFilter.trim()) return true;
    const q = inventorySearchFilter.toLowerCase();
    return (
      p.persianName.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.categoryLabel.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q)
    );
  });

  return (
    <>
      {/* 1. Floating Circular Button ("هوش مصنوعی") positioned directly ABOVE the SupportChat FAB */}
      <div className="fixed bottom-24 left-6 z-50 no-print flex flex-col items-center">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          id="public-ai-circle-button"
          aria-label="هوش مصنوعی - جستجو و اطلاعات سایت (RAG)"
          className={`relative group w-16 h-16 rounded-full shadow-2xl transition-all duration-300 transform hover:scale-105 flex flex-col items-center justify-center cursor-pointer border-2 ${
            isOpen
              ? "bg-rose-600 hover:bg-rose-500 border-rose-300 text-white"
              : "bg-gradient-to-br from-[#0e1e29] via-[#183142] to-[#E0680E] text-white border-[#F4B044]/80 hover:border-white"
          }`}
        >
          {!isOpen && (
            <span className="absolute inset-0 rounded-full border-2 border-[#F4B044]/50 animate-ping opacity-35 pointer-events-none" />
          )}

          {isOpen ? (
            <X className="w-6 h-6 text-white" />
          ) : (
            <>
              <Sparkles className="w-5 h-5 text-[#F4B044] mb-0.5" />
              <span className="text-[9px] font-black tracking-tight leading-none text-white">
                هوش مصنوعی
              </span>
              <span className="absolute -top-1 -right-1 bg-emerald-500 text-white text-[8px] font-black px-1.5 py-0.5 rounded-full border-2 border-[#0e1e29] shadow">
                RAG
              </span>
            </>
          )}

          {!isOpen && (
            <span className="absolute left-20 bg-[#0e1e29] text-white text-[10px] font-bold px-3.5 py-2 rounded-xl whitespace-nowrap shadow-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none border border-[#F4B044]/40 flex items-center gap-1.5">
              <Bot className="w-3.5 h-3.5 text-[#F4B044]" />
              <span>هوش مصنوعی مجهز به RAG (موجودی، تخفیف‌ها و تنظیمات زنده سایت)</span>
            </span>
          )}
        </button>
      </div>

      {/* 2. Public Customer AI Search & RAG Assistant Modal */}
      {isOpen && (
        <div
          id="public-ai-assistant-modal"
          className="fixed bottom-28 left-6 sm:left-24 z-50 w-[370px] sm:w-[460px] max-w-[calc(100vw-2rem)] h-[610px] max-h-[84vh] bg-white dark:bg-[#0e1e29] rounded-3xl border border-slate-200 dark:border-[#88A5B7]/30 shadow-2xl flex flex-col overflow-hidden animate-fade-in no-print text-right"
          dir="rtl"
        >
          {/* Top Header */}
          <div className="bg-gradient-to-l from-[#0e1e29] via-[#112532] to-[#183142] p-3.5 border-b border-slate-800 flex items-center justify-between text-white">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#E0680E] to-[#F4B044] p-0.5 shadow-lg shrink-0">
                <div className="w-full h-full rounded-full bg-[#0e1e29] flex flex-col items-center justify-center">
                  <Sparkles className="w-4 h-4 text-[#F4B044]" />
                  <span className="text-[7px] font-black text-white">RAG AI</span>
                </div>
              </div>
              <div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h3 className="text-xs sm:text-sm font-black text-white">
                    هوش مصنوعی راهنما و جستجوگر سایت
                  </h3>
                  <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-[9px] font-bold">
                    معماری RAG فعال
                  </span>
                </div>
                <p className="text-[10px] text-[#88A5B7] mt-0.5 flex items-center gap-1">
                  <Lock className="w-3 h-3 text-emerald-400 shrink-0" />
                  <span>تزریق خودکار تنظیمات سایت، موجودی ({inventorySummary.inStockCount}) و تخفیف‌ها</span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-xl bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white transition-colors cursor-pointer"
              aria-label="بستن"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Live RAG Context Status Strip (siteSettings + inventoryCount + activePromotions) */}
          <div className="bg-slate-900/95 text-slate-200 px-3 py-1.5 border-b border-slate-800 flex items-center justify-between gap-2 text-[9px]">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-bold shrink-0">
                <Database className="w-2.5 h-2.5" />
                <span>موجودی: {inventorySummary.inStockCount}/{inventorySummary.totalProducts}</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-300 border border-amber-500/30 font-bold shrink-0">
                <Tag className="w-2.5 h-2.5" />
                <span>{activePromotions.length} پروموشن فعال</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 font-bold shrink-0">
                <Settings className="w-2.5 h-2.5" />
                <span>siteSettings همگام</span>
              </span>
            </div>

            <button
              type="button"
              onClick={loadPublicRagContext}
              title="بروزرسانی زمینه RAG"
              className="text-slate-400 hover:text-white p-1 rounded cursor-pointer shrink-0"
            >
              <RefreshCw className="w-3 h-3" />
            </button>
          </div>

          {/* Mode Tabs */}
          <div className="bg-slate-50 dark:bg-[#112532] px-3 py-2 border-b border-slate-200/70 dark:border-[#88A5B7]/20 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1 bg-slate-200/70 dark:bg-[#0e1e29] p-1 rounded-xl w-full">
              <button
                type="button"
                onClick={() => setActiveMode("assistant")}
                className={`flex-1 px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1 ${
                  activeMode === "assistant"
                    ? "bg-[#E0680E] text-white shadow-sm"
                    : "text-slate-600 dark:text-[#88A5B7] hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <Bot className="w-3 h-3" />
                <span>گفتگوی هوشمند (RAG)</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveMode("inventory")}
                className={`flex-1 px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1 ${
                  activeMode === "inventory"
                    ? "bg-[#E0680E] text-white shadow-sm"
                    : "text-slate-600 dark:text-[#88A5B7] hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <PackageCheck className="w-3 h-3" />
                <span>موجودی ({inventorySummary.inStockCount})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveMode("rag")}
                className={`flex-1 px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1 ${
                  activeMode === "rag"
                    ? "bg-[#E0680E] text-white shadow-sm"
                    : "text-slate-600 dark:text-[#88A5B7] hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <Layers className="w-3 h-3" />
                <span>زمینه RAG و تخفیف‌ها</span>
              </button>
            </div>
          </div>

          {/* TAB 1: AI SEARCH & CUSTOMER Q&A WITH RAG SYSTEM PROMPT INJECTION */}
          {activeMode === "assistant" && (
            <>
              <div className="flex-1 p-3.5 overflow-y-auto space-y-3.5 bg-slate-50/50 dark:bg-[#0b1822]">
                {/* Quick Prompt Chips */}
                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold text-slate-400 dark:text-[#88A5B7] block">
                    پرسش‌های پیشنهادی مشتری (کلیک کنید):
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_CUSTOMER_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => handleSubmitQuery(prompt)}
                        className="text-[10px] bg-white dark:bg-[#112532] hover:bg-orange-50 dark:hover:bg-[#183142] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-[#88A5B7]/30 px-2.5 py-1.5 rounded-xl font-bold transition-all cursor-pointer text-right"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Conversation Thread */}
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      msg.sender === "user" ? "items-start" : "items-end"
                    }`}
                  >
                    <div
                      className={`max-w-[94%] p-3 rounded-2xl text-xs leading-relaxed whitespace-pre-line ${
                        msg.sender === "user"
                          ? "bg-[#E0680E] text-white rounded-tr-none shadow-sm font-medium"
                          : msg.privacyGuardTriggered
                          ? "bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-500/40 rounded-tl-none"
                          : "bg-white dark:bg-[#112532] text-slate-800 dark:text-slate-100 border border-slate-200/80 dark:border-[#88A5B7]/20 rounded-tl-none shadow-sm"
                      }`}
                    >
                      <div>{renderFormattedAiText(msg.text)}</div>

                      {/* RAG Injected Context Sources Badge & System Message Inspector */}
                      {msg.sender === "ai" && msg.ragMetadata && (
                        <div className="mt-2.5 pt-2 border-t border-slate-200/60 dark:border-[#88A5B7]/20 space-y-1.5">
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <span className="text-[9px] font-extrabold text-cyan-600 dark:text-cyan-400 flex items-center gap-1">
                              <Database className="w-2.5 h-2.5" />
                              <span>منابع تزریق‌شده در پیام سیستم (RAG):</span>
                            </span>
                            {msg.ragMetadata.systemMessagePreview && (
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedSystemPromptMsgId(
                                    expandedSystemPromptMsgId === msg.id ? null : msg.id
                                  )
                                }
                                className="text-[9px] font-bold text-slate-500 dark:text-slate-300 hover:text-[#E0680E] flex items-center gap-0.5 cursor-pointer"
                              >
                                <FileCode2 className="w-2.5 h-2.5" />
                                <span>پرامپت سیستم</span>
                                {expandedSystemPromptMsgId === msg.id ? (
                                  <ChevronUp className="w-2.5 h-2.5" />
                                ) : (
                                  <ChevronDown className="w-2.5 h-2.5" />
                                )}
                              </button>
                            )}
                          </div>

                          <div className="flex flex-wrap gap-1">
                            {msg.ragMetadata.injectedSources.map((src, i) => (
                              <span
                                key={i}
                                className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-[#0e1e29] text-slate-600 dark:text-slate-300 border border-slate-200/70 dark:border-[#88A5B7]/20 text-[8px] font-mono"
                              >
                                {src}
                              </span>
                            ))}
                          </div>

                          {expandedSystemPromptMsgId === msg.id && msg.ragMetadata.systemMessagePreview && (
                            <pre className="mt-1.5 p-2 rounded-xl bg-slate-900 text-emerald-300 text-[9px] font-mono overflow-x-auto max-h-40 whitespace-pre-wrap leading-relaxed border border-slate-700">
                              {msg.ragMetadata.systemMessagePreview}
                            </pre>
                          )}
                        </div>
                      )}

                      {/* Matched Public Products */}
                      {msg.matchedProducts && msg.matchedProducts.length > 0 && (
                        <div className="mt-3 pt-2.5 border-t border-slate-200/70 dark:border-[#88A5B7]/20 space-y-2">
                          <span className="text-[10px] font-extrabold text-slate-500 dark:text-[#88A5B7] block">
                            محصولات مرتبط و وضعیت موجودی در سایت:
                          </span>
                          <div className="space-y-1.5">
                            {msg.matchedProducts.map((prod) => (
                              <div
                                key={prod.id}
                                className="p-2 rounded-xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-200/70 dark:border-[#88A5B7]/20 flex items-center justify-between gap-2"
                              >
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-[11px] font-bold text-slate-900 dark:text-white truncate">
                                      {prod.persianName}
                                    </span>
                                  </div>
                                  <div className="flex flex-wrap items-center gap-2 mt-1">
                                    <span
                                      className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md flex items-center gap-1 ${
                                        prod.inStock
                                          ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                                          : "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                                      }`}
                                    >
                                      {prod.inStock ? (
                                        <>
                                          <CheckCircle2 className="w-2.5 h-2.5" />
                                          <span>موجود در انبار</span>
                                        </>
                                      ) : (
                                        <>
                                          <PackageX className="w-2.5 h-2.5" />
                                          <span>ناموجود</span>
                                        </>
                                      )}
                                    </span>
                                    <span className="text-[10px] font-mono font-bold text-[#E0680E] dark:text-[#F4B044]">
                                      {prod.priceFormatted}
                                    </span>
                                  </div>
                                </div>

                                <div className="flex items-center gap-1 shrink-0">
                                  {onAddToCart && prod.inStock && (
                                    <button
                                      type="button"
                                      onClick={() => onAddToCart(prod)}
                                      className="px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[9px] font-bold cursor-pointer"
                                    >
                                      خرید
                                    </button>
                                  )}
                                  {onNavigateTab && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        onNavigateTab("store");
                                        setIsOpen(false);
                                      }}
                                      className="px-2 py-1 rounded-lg bg-slate-200 dark:bg-[#183142] hover:bg-slate-300 text-slate-700 dark:text-white text-[9px] font-bold cursor-pointer flex items-center gap-0.5"
                                    >
                                      <span>مشاهده</span>
                                      <ArrowLeft className="w-2.5 h-2.5" />
                                    </button>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Matched Site Sections */}
                      {msg.matchedPages && msg.matchedPages.length > 0 && onNavigateTab && (
                        <div className="mt-2.5 pt-2 border-t border-slate-200/60 dark:border-[#88A5B7]/20 flex flex-wrap gap-1.5">
                          {msg.matchedPages.map((pg) => (
                            <button
                              key={pg.id}
                              type="button"
                              onClick={() => {
                                onNavigateTab(pg.id);
                                setIsOpen(false);
                              }}
                              className="px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 text-blue-600 dark:text-cyan-400 border border-blue-200/60 dark:border-cyan-500/30 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                            >
                              <span>
                                ورود به {pg.title.split(" ")[0]} {pg.title.split(" ")[1]}
                              </span>
                              <ArrowLeft className="w-3 h-3" />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    <span className="text-[9px] text-slate-400 mt-1 px-1">{msg.time}</span>
                  </div>
                ))}

                {isLoading && (
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-[#88A5B7] bg-white dark:bg-[#112532] p-3 rounded-2xl border border-slate-200/60 dark:border-[#88A5B7]/20 w-fit">
                    <Sparkles className="w-4 h-4 text-[#E0680E] animate-spin" />
                    <span>در حال تزریق System Message (تنظیمات، موجودی و تخفیف‌ها) و تولید پاسخ RAG...</span>
                  </div>
                )}

                <div ref={chatEndRef} />
              </div>

              {/* Search & Question Input */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSubmitQuery();
                }}
                className="p-3 bg-white dark:bg-[#0e1e29] border-t border-slate-200/80 dark:border-[#88A5B7]/20 flex items-center gap-2"
              >
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={queryInput}
                    onChange={(e) => setQueryInput(e.target.value)}
                    placeholder="سوال درباره محصولات، موجودی، تخفیف‌ها یا متراژ ساختمان..."
                    className="w-full pr-9 pl-3 py-2.5 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 focus:border-[#E0680E] rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isLoading || !queryInput.trim()}
                  className="p-2.5 bg-[#E0680E] hover:bg-[#c6580a] disabled:opacity-50 text-white rounded-xl transition-all cursor-pointer flex items-center justify-center shrink-0"
                  aria-label="جستجو و ارسال"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          )}

          {/* TAB 2: DIRECT SITE INVENTORY & FAST SEARCH */}
          {activeMode === "inventory" && (
            <div className="flex-1 flex flex-col overflow-hidden bg-slate-50/50 dark:bg-[#0b1822]">
              <div className="p-3 border-b border-slate-200/70 dark:border-[#88A5B7]/20 bg-white dark:bg-[#0e1e29] space-y-2">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={inventorySearchFilter}
                    onChange={(e) => setInventorySearchFilter(e.target.value)}
                    placeholder="فیلتر سریع نام دستگاه، برند یا دسته‌بندی (مثلاً زنت، دالتون، چیلر)..."
                    className="w-full pr-9 pl-3 py-2 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#E0680E]"
                  />
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-[#88A5B7]">
                  <span>کل محصولات کاتالوگ: {inventorySummary.totalProducts} دستگاه</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                    موجود در انبار: {inventorySummary.inStockCount} دستگاه
                  </span>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
                {filteredInventory.map((prod) => (
                  <div
                    key={prod.id}
                    className="p-3 rounded-2xl bg-white dark:bg-[#112532] border border-slate-200/70 dark:border-[#88A5B7]/20 space-y-2 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-[10px] text-slate-400 dark:text-[#88A5B7] block">
                          {prod.categoryLabel} | {prod.brand}
                        </span>
                        <h4 className="text-xs font-extrabold text-slate-900 dark:text-white mt-0.5">
                          {prod.persianName}
                        </h4>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[9px] font-bold shrink-0 ${
                          prod.inStock
                            ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30"
                            : "bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30"
                        }`}
                      >
                        {prod.inStock ? "موجود در انبار" : "ناموجود"}
                      </span>
                    </div>

                    <p className="text-[10px] text-slate-500 dark:text-[#88A5B7] line-clamp-2 leading-relaxed">
                      {prod.description}
                    </p>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-[#88A5B7]/20">
                      <span className="text-xs font-mono font-black text-[#E0680E] dark:text-[#F4B044]">
                        {prod.priceFormatted}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            handleSubmitQuery(`اطلاعات کامل، قیمت و جشنواره تخفیف ${prod.persianName}`)
                          }
                          className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#183142] hover:bg-slate-200 text-slate-700 dark:text-slate-200 text-[10px] font-bold cursor-pointer"
                        >
                          پرسش از هوش مصنوعی
                        </button>
                        {onNavigateTab && (
                          <button
                            type="button"
                            onClick={() => {
                              onNavigateTab("store");
                              setIsOpen(false);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-[#E0680E] hover:bg-[#c6580a] text-white text-[10px] font-bold cursor-pointer"
                          >
                            مشاهده در فروشگاه
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}

                {publicPages.length > 0 && onNavigateTab && (
                  <div className="pt-3 border-t border-slate-200/70 dark:border-[#88A5B7]/20 space-y-2">
                    <span className="text-[10px] font-extrabold text-slate-500 dark:text-[#88A5B7] block">
                      بخش‌های عمومی سایت:
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      {publicPages.map((pg) => (
                        <button
                          key={pg.id}
                          type="button"
                          onClick={() => {
                            onNavigateTab(pg.id);
                            setIsOpen(false);
                          }}
                          className="p-2.5 rounded-xl bg-white dark:bg-[#112532] hover:border-[#E0680E] border border-slate-200/70 dark:border-[#88A5B7]/20 text-right transition-all cursor-pointer"
                        >
                          <span className="text-[11px] font-bold text-slate-800 dark:text-white block truncate">
                            {pg.title}
                          </span>
                          <span className="text-[9px] text-slate-400 dark:text-[#88A5B7] block truncate mt-0.5">
                            {pg.description}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: RAG CONTEXT INSPECTOR (siteSettings, inventoryCount, activePromotions & System Message) */}
          {activeMode === "rag" && (
            <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5 bg-slate-50/50 dark:bg-[#0b1822]">
              {/* Active Promotions Section */}
              <div className="p-3 rounded-2xl bg-white dark:bg-[#112532] border border-slate-200/80 dark:border-[#88A5B7]/20 space-y-2.5 shadow-sm">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-[#E0680E]" />
                    <span>جشنواره‌ها و تخفیف‌های فعال (Active Promotions)</span>
                  </h4>
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-300 text-[9px] font-bold">
                    {activePromotions.length} طرح فعال
                  </span>
                </div>

                <div className="space-y-2">
                  {activePromotions.map((promo) => (
                    <div
                      key={promo.id}
                      className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-200/70 dark:border-[#88A5B7]/20 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold text-slate-900 dark:text-white">
                          {promo.title}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[9px] font-black shrink-0">
                          {promo.discountBadge}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-600 dark:text-[#88A5B7] leading-relaxed">
                        {promo.description}
                      </p>
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[9px] font-mono font-bold text-[#E0680E] dark:text-[#F4B044]">
                          کد طرح: {promo.code}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleSubmitQuery(`شرایط استفاده از جشنواره «${promo.title}» با کد ${promo.code} چیست؟`)
                          }
                          className="text-[9px] font-bold text-cyan-600 dark:text-cyan-400 hover:underline cursor-pointer"
                        >
                          استعلام از هوش مصنوعی ←
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Live siteSettings & inventoryCount Summary */}
              <div className="p-3 rounded-2xl bg-white dark:bg-[#112532] border border-slate-200/80 dark:border-[#88A5B7]/20 space-y-2 shadow-sm">
                <h4 className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Settings className="w-3.5 h-3.5 text-cyan-500" />
                  <span>تنظیمات زنده سایت (`siteSettings`) و آمار انبار</span>
                </h4>
                <div className="grid grid-cols-2 gap-2 text-[10px]">
                  <div className="p-2 rounded-xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-200/60 dark:border-[#88A5B7]/20">
                    <span className="text-slate-400 block">موجودی کل انبار:</span>
                    <span className="font-black text-emerald-600 dark:text-emerald-400">
                      {inventorySummary.inStockCount} از {inventorySummary.totalProducts} دستگاه آماده ارسال
                    </span>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-200/60 dark:border-[#88A5B7]/20">
                    <span className="text-slate-400 block">تلفن پشتیبانی:</span>
                    <span className="font-mono font-black text-slate-800 dark:text-white">
                      {siteSettings.supportContact.primaryPhone}
                    </span>
                  </div>
                </div>
                <div className="p-2 rounded-xl bg-slate-50 dark:bg-[#0e1e29] border border-slate-200/60 dark:border-[#88A5B7]/20 text-[10px]">
                  <span className="text-slate-400 block">شرایط گارانتی ثبت‌شده در siteSettings:</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    {siteSettings.supportContact.warrantyLabel}
                  </span>
                </div>
              </div>

              {/* Injected System Message Preview */}
              <div className="p-3 rounded-2xl bg-slate-900 text-slate-100 border border-slate-700 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black text-amber-400 flex items-center gap-1.5">
                    <FileCode2 className="w-3.5 h-3.5" />
                    <span>پیش‌نمایش زنده System Message تزریق‌شده به مدل (RAG Prompt):</span>
                  </span>
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                </div>
                <pre className="text-[9px] font-mono text-emerald-300 overflow-x-auto max-h-48 whitespace-pre-wrap leading-relaxed">
                  {liveSystemPromptPreview}
                </pre>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
