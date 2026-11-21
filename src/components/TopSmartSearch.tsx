import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Search,
  Sparkles,
  X,
  ShoppingBag,
  ArrowLeft,
  Calculator,
  Wrench,
  HelpCircle,
  CheckCircle2,
  Loader2,
  CornerDownLeft,
  Compass,
  Cpu,
} from "lucide-react";
import { HVAC_PRODUCTS } from "../data";
import { Product } from "../types";

interface TopSmartSearchProps {
  setCurrentTab: (tab: string) => void;
  addToCart?: (product: Product) => void;
}

interface QuickSectionItem {
  id: string;
  tab: string;
  title: string;
  subtitle: string;
  keywords: string[];
}

interface QuickKnowledgeItem {
  id: string;
  question: string;
  answer: string;
  keywords: string[];
  relatedTab: string;
}

const QUICK_SECTIONS: QuickSectionItem[] = [
  {
    id: "sec-store",
    tab: "store",
    title: "فروشگاه تجهیزات تهویه مطبوع",
    subtitle: "مشاهده لیست قیمت روز انواع زنت کوپل مستقیم، مینی‌چیلر، فن‌کویل و پکیج",
    keywords: ["فروشگاه", "خرید", "قیمت", "کاتالوگ", "محصولات", "زنت", "چیلر", "پکیج", "فن کویل"],
  },
  {
    id: "sec-calc",
    tab: "calculator",
    title: "محاسبه‌گر آنلاین ظرفیت (CFM و بار برودتی)",
    subtitle: "محاسبه دقیق ظرفیت زنت، چیلر و گرمایش بر اساس متراژ و شهر",
    keywords: ["محاسبه", "ظرفیت", "متر", "متراژ", "بی تی یو", "btu", "cfm", "طن", "تن تبرید"],
  },
  {
    id: "sec-services",
    tab: "services",
    title: "خدمات نصب، سرویس فصلی و تعمیرات تخصصی",
    subtitle: "اعزام تکنسین مجاز در سراسر استان تهران و تعویض پد سلولزی",
    keywords: ["تعمیر", "سرویس", "نصب", "تکنسین", "نصاب", "پد سلولزی", "کویل", "اسیدشویی", "خدمات"],
  },
  {
    id: "sec-maintenance",
    tab: "maintenance",
    title: "سامانه تخصصی تعمیر و نگهداری (PM) و یادآور هوشمند پیامکی",
    subtitle: "رزرو آنلاین سرویس دوره‌ای زنت، چیلر، دیاگ عیب‌یابی و پایش پیامکی سلامت دستگاه",
    keywords: ["تعمیر و نگهداری", "نگهداری", "تعمیرات", "pm", "سرویس دوره‌ای", "یادآور", "پیامک", "دیاگ", "عیب یابی"],
  },
  {
    id: "sec-track",
    tab: "track",
    title: "پیگیری وضعیت سفارش و اعزام سرویسکار",
    subtitle: "استعلام آنلاین مرحله ارسال بار یا زمان حضور تکنسین با کد پیگیری",
    keywords: ["پیگیری", "سفارش", "کد پیگیری", "ارسال", "باربری", "وضعیت"],
  },
  {
    id: "sec-agency",
    tab: "supervisor",
    title: "دریافت نمایندگی مجاز و همکاری",
    subtitle: "ثبت درخواست نمایندگی فروش، نصب و خدمات پس از فروش شمرون تاسیسات",
    keywords: ["نمایندگی", "همکاری", "پورسانت", "نصاب", "پیمانکار", "عامل فروش", "همکار"],
  },
  {
    id: "sec-faq",
    tab: "faq",
    title: "سوالات متداول و شرایط گارانتی ۲۴ ماهه",
    subtitle: "راهنمای فنی کوپل مستقیم، مصرف آب و برق، ابعاد کانال و شرایط ضمانت",
    keywords: ["گارانتی", "ضمانت", "سوال", "سوالات", "مصرف برق", "مصرف آب", "کانال"],
  },
];

const QUICK_KNOWLEDGE: QuickKnowledgeItem[] = [
  {
    id: "kn-direct-drive",
    question: "مزیت زنت کوپل مستقیم نسبت به مدل‌های تسمه‌ای چیست؟",
    answer:
      "در زنت‌های کوپل مستقیم شمرون تاسیسات، پولی، تسمه و یاتاقان حذف شده و فن مستقیماً به الکتروموتور ضدآب (IP55) متصل است؛ در نتیجه لرزش و صدا تا ۴۰٪ کاهش یافته، راندمان هوادهی بالاتر رفته و نیاز به رگلاژ یا تعویض تسمه فصلی کاملاً از بین می‌رود.",
    keywords: ["کوپل", "مستقیم", "تسمه", "یاتاقان", "صدا", "لرزش", "فیش باخ", "الکتروموتور"],
    relatedTab: "store",
  },
  {
    id: "kn-pad",
    question: "پد سلولزی ۱۰ و ۱۵ سانت چه تفاوتی با پوشال دارد؟",
    answer:
      "پد سلولزی فنلاندی شمرون تاسیسات راندمان تبخیر بالای ۸۵٪ ایجاد کرده، برخلاف پوشال نشست نمی‌کند، بوی نامطبوع یا جلبک تولید نمی‌کند، ذرات گرد و غبار هوا را فیلتر کرده و بین ۳ تا ۵ سال عمر مفید دارد.",
    keywords: ["پد", "سلولزی", "پوشال", "خنک", "راندمان", "تعویض پد"],
    relatedTab: "store",
  },
  {
    id: "kn-warranty",
    question: "شرایط گارانتی و خدمات پس از فروش شمرون تاسیسات چگونه است؟",
    answer:
      "کلیه دستگاه‌های زنت و تجهیزات تولیدی دارای ۲۴ ماه گارانتی طلایی تعویض قطعات و ۱۰ سال تامین قطعات و پشتیبانی فنی در سراسر استان تهران هستند.",
    keywords: ["گارانتی", "ضمانت", "خدمات پس از فروش", "پشتیبانی"],
    relatedTab: "faq",
  },
  {
    id: "kn-thermostat",
    question: "ترموستات لمسی هوشمند چه قابلیت‌هایی دارد؟",
    answer:
      "ترموستات دیجیتال لمسی دارای کنترل ۵ دور فن، تغییر حالت تابستانه/زمستانه، کنترل پمپ آب و شیر برقی کویل آبگرم، تایمر خواب و قابلیت اتصال به وای‌فای موبایل است.",
    keywords: ["ترموستات", "لمسی", "هوشمند", "وای فای", "دور فن", "کنترل"],
    relatedTab: "store",
  },
];

const SUGGESTED_CHIPS = [
  "زنت کوپل مستقیم",
  "دستگاه مناسب ۱۵۰ متر",
  "مینی چیلر",
  "ترموستات لمسی وای‌فای",
  "سرویس و نصب در تهران",
  "شرایط گارانتی ۲۴ ماهه",
];

function normalizeSearchText(input: string): string {
  if (!input) return "";
  const persianDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
  const arabicDigits = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
  let out = input.trim().toLowerCase();
  for (let i = 0; i < 10; i++) {
    out = out.replace(new RegExp(persianDigits[i], "g"), String(i));
    out = out.replace(new RegExp(arabicDigits[i], "g"), String(i));
  }
  return out
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/\u200c/g, " ")
    .replace(/\s+/g, " ");
}

export default function TopSmartSearch({ setCurrentTab, addToCart }: TopSmartSearchProps) {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [catalog, setCatalog] = useState<Product[]>(HVAC_PRODUCTS);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiAnswer, setAiAnswer] = useState<string | null>(null);
  const [aiLastQuery, setAiLastQuery] = useState<string>("");

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Sync live product catalog from server or localStorage
  useEffect(() => {
    const fetchCatalog = async () => {
      try {
        const res = await fetch("/api/admin/products");
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.products) && data.products.length > 0) {
            setCatalog(data.products);
            return;
          }
        }
      } catch {
        // Fallback to localStorage or static data
      }
      try {
        const cached = localStorage.getItem("behafarin_custom_products_catalog");
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setCatalog(parsed);
          }
        }
      } catch {
        // Ignore
      }
    };

    fetchCatalog();
    window.addEventListener("behafarin-products-updated", fetchCatalog);
    return () => window.removeEventListener("behafarin-products-updated", fetchCatalog);
  }, []);

  // Close dropdown on click outside or Escape
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsOpen(true);
        inputRef.current?.focus();
      } else if (e.key === "Escape") {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const normalizedQuery = useMemo(() => normalizeSearchText(query), [query]);

  // Smart Area Extraction (e.g., "140 متر" or "۱۵۰ متر" or "واحد 120 متری")
  const areaRecommendation = useMemo(() => {
    if (!normalizedQuery) return null;
    const areaMatch = normalizedQuery.match(/(\d{2,4})\s*(متر|متری|مترمربع|m2)/);
    const pureNumberMatch = !areaMatch ? normalizedQuery.match(/^(\d{2,3})$/) : null;
    const sqm = areaMatch ? parseInt(areaMatch[1], 10) : pureNumberMatch ? parseInt(pureNumberMatch[1], 10) : 0;

    if (!sqm || sqm < 30 || sqm > 2500) return null;

    const estimatedCfm = Math.round((sqm * 3 * 0.35 * 25) / 50) * 50;
    const estimatedBtu = sqm * 450;
    const estimatedTon = Number((estimatedBtu / 12000).toFixed(1));

    // Find best matching product from catalog
    let recommendedProduct = catalog[0];
    if (sqm <= 110) {
      recommendedProduct =
        catalog.find((p) => p.category === "zent" && normalizeSearchText(p.persianName).includes("3000")) ||
        catalog.find((p) => p.category === "zent") ||
        catalog[0];
    } else if (sqm <= 170) {
      recommendedProduct =
        catalog.find((p) => p.category === "zent" && normalizeSearchText(p.persianName).includes("4500")) ||
        catalog.find((p) => p.category === "zent") ||
        catalog[0];
    } else {
      recommendedProduct =
        catalog.find((p) => p.category === "zent" && normalizeSearchText(p.persianName).includes("6500")) ||
        catalog.find((p) => p.category === "cooling") ||
        catalog[0];
    }

    return {
      sqm,
      estimatedCfm,
      estimatedTon,
      recommendedProduct,
    };
  }, [normalizedQuery, catalog]);

  // Filter matching products
  const matchedProducts = useMemo(() => {
    if (!normalizedQuery) return catalog.slice(0, 3);
    const terms = normalizedQuery.split(" ").filter((t) => t.length > 1);
    if (terms.length === 0) return catalog.slice(0, 3);

    const scored = catalog
      .map((product) => {
        const specsText = Array.isArray(product.specs)
          ? product.specs.map((s) => `${s.label} ${s.value}`).join(" ")
          : "";
        const haystack = normalizeSearchText(
          `${product.persianName} ${product.name} ${product.description} ${product.category} ${(
            product.features || []
          ).join(" ")} ${specsText}`
        );
        let score = 0;
        if (haystack.includes(normalizedQuery)) score += 10;
        for (const term of terms) {
          if (haystack.includes(term)) score += 3;
          if (normalizeSearchText(product.persianName).includes(term)) score += 5;
        }
        return { product, score };
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score);

    return scored.slice(0, 4).map((s) => s.product);
  }, [normalizedQuery, catalog]);

  // Filter matching sections
  const matchedSections = useMemo(() => {
    if (!normalizedQuery) return QUICK_SECTIONS.slice(0, 3);
    return QUICK_SECTIONS.filter((sec) => {
      const hay = normalizeSearchText(`${sec.title} ${sec.subtitle} ${sec.keywords.join(" ")}`);
      return normalizedQuery.split(" ").some((w) => w.length > 1 && hay.includes(w));
    }).slice(0, 3);
  }, [normalizedQuery]);

  // Filter matching technical FAQ / Knowledge
  const matchedKnowledge = useMemo(() => {
    if (!normalizedQuery) return [];
    return QUICK_KNOWLEDGE.filter((kn) => {
      const hay = normalizeSearchText(`${kn.question} ${kn.answer} ${kn.keywords.join(" ")}`);
      return normalizedQuery.split(" ").some((w) => w.length > 1 && hay.includes(w));
    }).slice(0, 2);
  }, [normalizedQuery]);

  // Trigger AI Search against backend `/api/public-ai/search`
  const handleAskSmartAi = async (customQuery?: string) => {
    const targetQuery = (customQuery ?? query).trim();
    if (!targetQuery) return;
    setIsOpen(true);
    setAiLoading(true);
    setAiLastQuery(targetQuery);

    try {
      const res = await fetch("/api/public-ai/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: targetQuery }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.answer) {
          setAiAnswer(data.answer);
          setAiLoading(false);
          return;
        }
      }
    } catch {
      // Fallback below
    }

    // Resilient local engineering fallback if offline
    if (areaRecommendation) {
      setAiAnswer(
        `برای متراژ ${areaRecommendation.sqm} متر مربع، ظرفیت هوادهی پیشنهادی حدود ${areaRecommendation.estimatedCfm.toLocaleString(
          "fa-IR"
        )} CFM (معادل ${areaRecommendation.estimatedTon} تن تبرید) است. پیشنهاد اول مهندسی: «${
          areaRecommendation.recommendedProduct?.persianName
        }» با گارانتی ۲۴ ماهه شمرون تاسیسات.`
      );
    } else if (matchedProducts.length > 0) {
      const top = matchedProducts[0];
      setAiAnswer(
        `بر اساس جستجوی شما، دستگاه «${top.persianName}» با قیمت ${top.price.toLocaleString(
          "fa-IR"
        )} تومان (${top.inStock ? "موجود در انبار" : "سفارشی"}) بالاترین تطابق فنی را دارد.`
      );
    } else {
      setAiAnswer(
        `برای استعلام دقیق «${targetQuery}» می‌توانید از محاسبه‌گر آنلاین ظرفیت استفاده کنید یا با خط ویژه مهندسی شمرون تاسیسات (۰۲۱-۳۳۰۰۳۶۵۸) تماس بگیرید.`
      );
    }
    setAiLoading(false);
  };

  // Select a product and jump to StoreView with product filter or detail modal
  const handleSelectProduct = (product: Product, openModal: boolean = true) => {
    setIsOpen(false);
    setCurrentTab("store");
    setTimeout(() => {
      window.dispatchEvent(
        new CustomEvent("behafarin-smart-search-select", {
          detail: {
            query: product.persianName,
            productId: product.id,
            openModal,
          },
        })
      );
    }, 60);
  };

  const handleSearchInStore = () => {
    if (!query.trim()) {
      setCurrentTab("store");
      setIsOpen(false);
      return;
    }
    setIsOpen(false);
    setCurrentTab("store");
    setTimeout(() => {
      window.dispatchEvent(
        new CustomEvent("behafarin-smart-search-select", {
          detail: {
            query: query.trim(),
            openModal: false,
          },
        })
      );
    }, 60);
  };

  return (
    <div ref={containerRef} className="relative w-full md:w-52 lg:w-64 xl:w-72 max-w-full min-w-0">
      {/* Search Input Bar */}
      <div
        className={`flex items-center w-full h-9 px-2.5 rounded-xl bg-[#183142]/95 border transition-all duration-200 ${
          isOpen
            ? "border-[#F4B044] ring-2 ring-[#F4B044]/25 shadow-lg shadow-black/30"
            : "border-[#88A5B7]/30 hover:border-[#88A5B7]/60"
        }`}
      >
        <Search className="w-3.5 h-3.5 text-[#F4B044] shrink-0 ml-2" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
            if (!e.target.value.trim()) {
              setAiAnswer(null);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleAskSmartAi();
            }
          }}
          placeholder="جستجوی هوشمند..."
          className="w-full bg-transparent text-sm font-medium text-white placeholder-[#88A5B7] focus:outline-none border-none"
          aria-label="جستجوی هوشمند سایت"
        />

        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setAiAnswer(null);
              inputRef.current?.focus();
            }}
            className="p-0.5 text-[#88A5B7] hover:text-white rounded-lg transition-colors cursor-pointer shrink-0 ml-1"
            title="پاک کردن جستجو"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        <button
          type="button"
          onClick={() => handleAskSmartAi()}
          className="h-7 px-2.5 rounded-lg bg-gradient-to-r from-[#E0680E] to-[#F4B044] text-[#112532] font-extrabold text-xs flex items-center gap-1 shrink-0 hover:brightness-110 transition-all cursor-pointer shadow-sm"
          title="تحلیل و پاسخ هوشمند"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#112532]" />
          <span>هوشمند</span>
        </button>
      </div>

      {/* Smart Dropdown Results Panel */}
      {isOpen && (
        <div className="absolute right-0 left-0 sm:left-auto w-full sm:w-[min(460px,calc(100vw-2rem))] max-w-[calc(100vw-1.5rem)] mt-2 bg-[#0e1e29] border border-[#88A5B7]/35 rounded-2xl shadow-2xl z-50 overflow-hidden text-right animate-fade-in max-h-[75dvh] flex flex-col">
          {/* Top Bar: Suggested Chips when query is empty, or AI Trigger when typing */}
          <div className="p-3 bg-[#112532] border-b border-[#88A5B7]/20">
            {!query.trim() ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] text-[#88A5B7]">
                  <span className="flex items-center gap-1.5 font-bold text-slate-200">
                    <Sparkles className="w-3.5 h-3.5 text-[#F4B044]" />
                    پیشنهادهای جستجوی هوشمند شمرون تاسیسات:
                  </span>
                  <span className="hidden sm:inline text-[10px] text-[#88A5B7]">میانبر: Ctrl+K</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {SUGGESTED_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => {
                        setQuery(chip);
                        handleAskSmartAi(chip);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-[#183142] hover:bg-[#234358] text-slate-200 hover:text-[#F4B044] text-[11px] border border-[#88A5B7]/25 transition-colors cursor-pointer"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs text-slate-200">
                  <Cpu className="w-4 h-4 text-[#F4B044] shrink-0" />
                  <span>
                    نتایج زنده برای <strong className="text-[#F4B044]">«{query}»</strong>
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleAskSmartAi()}
                    disabled={aiLoading}
                    className="px-2.5 py-1 rounded-lg bg-[#E0680E] hover:bg-[#c6580a] text-white text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    {aiLoading ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>در حال تحلیل مهندسی...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>پاسخ مشاور هوشمند</span>
                        <CornerDownLeft className="w-3 h-3 opacity-80" />
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleSearchInStore}
                    className="px-2.5 py-1 rounded-lg bg-[#183142] hover:bg-[#234358] text-slate-200 text-[11px] border border-[#88A5B7]/30 transition-colors cursor-pointer"
                  >
                    فیلتر در فروشگاه
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Scrollable Results Body */}
          <div className="p-3.5 overflow-y-auto space-y-4">
            {/* 1. Smart Area / Meterage Calculation Banner (if user typed e.g. "150 متر") */}
            {areaRecommendation && (
              <div className="p-3.5 rounded-xl bg-gradient-to-l from-[#183142] to-[#112532] border border-[#F4B044]/40 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#F4B044] flex items-center gap-1.5">
                    <Calculator className="w-4 h-4" />
                    محاسبه هوشمند ظرفیت برای متراژ {areaRecommendation.sqm.toLocaleString("fa-IR")} متر مربع
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setIsOpen(false);
                      setCurrentTab("calculator");
                    }}
                    className="text-[11px] text-cyan-300 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <span>باز کردن محاسبه‌گر دقیق</span>
                    <ArrowLeft className="w-3 h-3" />
                  </button>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">
                  ظرفیت هوادهی پیشنهادی:{" "}
                  <strong className="text-white">
                    {areaRecommendation.estimatedCfm.toLocaleString("fa-IR")} CFM
                  </strong>{" "}
                  · بار برودتی تخمینی:{" "}
                  <strong className="text-white">{areaRecommendation.estimatedTon} تن تبرید</strong>
                </p>
                {areaRecommendation.recommendedProduct && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#88A5B7]/20">
                    <div className="text-xs">
                      <span className="text-[#88A5B7]">دستگاه پیشنهادی: </span>
                      <strong className="text-white">
                        {areaRecommendation.recommendedProduct.persianName}
                      </strong>
                      <span className="mr-2 text-[#F4B044] font-bold">
                        ({areaRecommendation.recommendedProduct.price.toLocaleString("fa-IR")} تومان)
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleSelectProduct(areaRecommendation.recommendedProduct, true)}
                        className="px-2.5 py-1 rounded-lg bg-[#234358] hover:bg-[#2d546e] text-white text-[11px] cursor-pointer"
                      >
                        مشاهده مشخصات
                      </button>
                      {addToCart && (
                        <button
                          type="button"
                          onClick={() => {
                            addToCart(areaRecommendation.recommendedProduct);
                            setIsOpen(false);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-[#E0680E] hover:bg-[#c6580a] text-white text-[11px] font-bold cursor-pointer"
                        >
                          افزودن به سبد
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 2. AI Smart Response Box (When Enter or Smart Button is clicked) */}
            {(aiLoading || aiAnswer) && (
              <div className="p-3.5 rounded-xl bg-[#183142]/90 border border-emerald-500/40 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-emerald-400 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" />
                    پاسخ هوشمند مهندسی شمرون تاسیسات
                  </span>
                  {aiLastQuery && (
                    <span className="text-[10px] text-[#88A5B7]">پرسش: «{aiLastQuery}»</span>
                  )}
                </div>
                {aiLoading ? (
                  <div className="flex items-center gap-2 py-2 text-xs text-slate-300">
                    <Loader2 className="w-4 h-4 animate-spin text-[#F4B044]" />
                    <span>در حال بررسی کاتالوگ فنی و محاسبه پاسخ...</span>
                  </div>
                ) : (
                  <p className="text-xs text-slate-100 leading-relaxed whitespace-pre-line">
                    {aiAnswer}
                  </p>
                )}
              </div>
            )}

            {/* 3. Matching Products Section */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-[#88A5B7]">
                  {query.trim() ? "تجهیزات و محصولات مرتبط" : "محصولات منتخب و پرفروش"}
                </span>
                <button
                  type="button"
                  onClick={handleSearchInStore}
                  className="text-[11px] text-[#F4B044] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>مشاهده همه در فروشگاه</span>
                  <ArrowLeft className="w-3 h-3" />
                </button>
              </div>

              {matchedProducts.length === 0 ? (
                <div className="p-3 rounded-xl bg-[#183142]/50 border border-[#88A5B7]/15 text-xs text-[#88A5B7] flex flex-wrap items-center justify-between gap-2">
                  <span>محصولی با این عبارت در فیلتر مستقیم یافت نشد.</span>
                  <button
                    type="button"
                    onClick={() => handleAskSmartAi()}
                    className="text-[#F4B044] font-bold hover:underline cursor-pointer"
                  >
                    پرسش از مشاور هوشمند ←
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  {matchedProducts.map((product) => (
                    <div
                      key={product.id}
                      className="p-2.5 rounded-xl bg-[#183142]/75 hover:bg-[#183142] border border-[#88A5B7]/20 hover:border-[#F4B044]/40 transition-all flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 sm:gap-3"
                    >
                      <div
                        onClick={() => handleSelectProduct(product, true)}
                        className="flex items-center gap-3 min-w-0 flex-1 cursor-pointer"
                      >
                        <img
                          src={product.image}
                          alt={product.persianName}
                          className="w-12 h-12 rounded-lg object-cover border border-[#88A5B7]/25 shrink-0 bg-[#112532]"
                          referrerPolicy="no-referrer"
                        />
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="flex items-center gap-2">
                            <p className="text-xs font-extrabold text-white truncate">
                              {product.persianName}
                            </p>
                            <span
                              className={`text-[10px] shrink-0 ${
                                product.inStock ? "text-emerald-400" : "text-amber-400"
                              }`}
                            >
                              · {product.inStock ? "موجود" : "سفارشی"}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#88A5B7] truncate">{product.description}</p>
                          <p className="text-xs font-extrabold text-[#F4B044]">
                            {product.price.toLocaleString("fa-IR")}{" "}
                            <span className="text-[10px] font-normal text-slate-300">تومان</span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleSelectProduct(product, true)}
                          className="px-2.5 py-1.5 rounded-lg bg-[#112532] hover:bg-[#234358] text-slate-200 hover:text-white text-[11px] border border-[#88A5B7]/25 transition-colors cursor-pointer"
                        >
                          مشخصات
                        </button>
                        {addToCart && (
                          <button
                            type="button"
                            onClick={() => {
                              addToCart(product);
                              setIsOpen(false);
                            }}
                            className="p-2 rounded-lg bg-[#E0680E] hover:bg-[#c6580a] text-white transition-colors cursor-pointer"
                            title="افزودن سریع به سبد خرید"
                          >
                            <ShoppingBag className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 4. Instant Technical Knowledge Matches */}
            {matchedKnowledge.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-[#88A5B7]/15">
                <span className="text-[11px] font-bold text-[#88A5B7] flex items-center gap-1.5">
                  <HelpCircle className="w-3.5 h-3.5 text-[#F4B044]" />
                  پاسخ‌های سریع دانشنامه فنی
                </span>
                <div className="space-y-2">
                  {matchedKnowledge.map((kn) => (
                    <div
                      key={kn.id}
                      className="p-2.5 rounded-xl bg-[#112532] border border-[#88A5B7]/20 space-y-1"
                    >
                      <p className="text-xs font-bold text-[#F4B044]">{kn.question}</p>
                      <p className="text-[11px] text-slate-200 leading-relaxed">{kn.answer}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 5. Quick Site Sections Navigation */}
            {matchedSections.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-[#88A5B7]/15">
                <span className="text-[11px] font-bold text-[#88A5B7] flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 text-[#F4B044]" />
                  دسترسی سریع به بخش‌های سایت
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {matchedSections.map((sec) => (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => {
                        setCurrentTab(sec.tab);
                        setIsOpen(false);
                      }}
                      className="p-2.5 rounded-xl bg-[#112532] hover:bg-[#183142] border border-[#88A5B7]/20 hover:border-[#F4B044]/40 text-right transition-all cursor-pointer group"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-bold text-white group-hover:text-[#F4B044] transition-colors truncate">
                          {sec.title}
                        </span>
                        <ArrowLeft className="w-3.5 h-3.5 text-[#88A5B7] group-hover:text-[#F4B044] shrink-0" />
                      </div>
                      <p className="text-[10px] text-[#88A5B7] truncate mt-0.5">{sec.subtitle}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
