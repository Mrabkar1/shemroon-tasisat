import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Search,
  X,
  ShoppingBag,
  ArrowLeft,
  Calculator,
  HelpCircle,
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
    title: "سامانه تخصصی تعمیر و نگهداری (PM)",
    subtitle: "رزرو آنلاین سرویس دوره‌ای زنت، چیلر، دیاگ عیب‌یابی و یادآور پیامکی",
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
    question: "ترموستات لمسی وای‌فای چه قابلیت‌هایی دارد؟",
    answer:
      "ترموستات دیجیتال لمسی دارای کنترل ۵ دور فن، تغییر حالت تابستانه/زمستانه، کنترل پمپ آب و شیر برقی کویل آبگرم، تایمر خواب و قابلیت اتصال به وای‌فای موبایل است.",
    keywords: ["ترموستات", "لمسی", "هوشمند", "وای فای", "دور فن", "کنترل"],
    relatedTab: "store",
  },
];

const SUGGESTED_QUERIES = [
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
        const res = await fetch("/api/products");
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

  // Smart Area Extraction (e.g., "140 متر" or "۱۵۰ متر")
  const areaRecommendation = useMemo(() => {
    if (!normalizedQuery) return null;
    const areaMatch = normalizedQuery.match(/(\d{2,4})\s*(متر|متری|مترمربع|m2)/);
    const pureNumberMatch = !areaMatch ? normalizedQuery.match(/^(\d{2,3})$/) : null;
    const sqm = areaMatch ? parseInt(areaMatch[1], 10) : pureNumberMatch ? parseInt(pureNumberMatch[1], 10) : 0;

    if (!sqm || sqm < 30 || sqm > 2500) return null;

    const estimatedCfm = Math.round((sqm * 3 * 0.35 * 25) / 50) * 50;
    const estimatedBtu = sqm * 450;
    const estimatedTon = Number((estimatedBtu / 12000).toFixed(1));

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

  const matchedSections = useMemo(() => {
    if (!normalizedQuery) return QUICK_SECTIONS.slice(0, 3);
    return QUICK_SECTIONS.filter((sec) => {
      const hay = normalizeSearchText(`${sec.title} ${sec.subtitle} ${sec.keywords.join(" ")}`);
      return normalizedQuery.split(" ").some((w) => w.length > 1 && hay.includes(w));
    }).slice(0, 3);
  }, [normalizedQuery]);

  const matchedKnowledge = useMemo(() => {
    if (!normalizedQuery) return [];
    return QUICK_KNOWLEDGE.filter((kn) => {
      const hay = normalizeSearchText(`${kn.question} ${kn.answer} ${kn.keywords.join(" ")}`);
      return normalizedQuery.split(" ").some((w) => w.length > 1 && hay.includes(w));
    }).slice(0, 2);
  }, [normalizedQuery]);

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
        `برای استعلام دقیق «${targetQuery}» می‌توانید از محاسبه‌گر آنلاین ظرفیت استفاده کنید یا با خط ویژه مهندسی شمرون تاسیسات (۰۲۱-۲۸۴۲۴۱۳۵) تماس بگیرید.`
      );
    }
    setAiLoading(false);
  };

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
    <div ref={containerRef} className="relative w-full max-w-full min-w-0">
      {/* Compact Header Search Field */}
      <div
        className={`flex items-center w-full h-9 px-2.5 rounded-lg bg-[#183142] border transition-colors ${
          isOpen
            ? "border-[#F4B044]"
            : "border-slate-700 hover:border-slate-500"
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
          placeholder="جستجوی محصول، متراژ یا کد..."
          className="w-full bg-transparent text-xs font-medium text-white placeholder-slate-400 focus:outline-none border-none"
          aria-label="جستجوی سایت و محصولات"
        />

        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setAiAnswer(null);
              inputRef.current?.focus();
            }}
            className="p-0.5 text-slate-400 hover:text-white rounded transition-colors cursor-pointer shrink-0 ml-1"
            title="پاک کردن"
            aria-label="پاک کردن"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}

        <button
          type="button"
          onClick={() => handleAskSmartAi()}
          className="h-6 px-2 rounded bg-[#E0680E] hover:bg-[#C6580A] text-white font-bold text-[11px] flex items-center gap-1 shrink-0 transition-colors cursor-pointer whitespace-nowrap"
          title="تحلیل و جستجو"
        >
          <CornerDownLeft className="w-3 h-3" />
          <span className="hidden sm:inline">جستجو</span>
        </button>
      </div>

      {/* Results Dropdown */}
      {isOpen && (
        <div className="absolute right-0 left-0 sm:left-auto w-full sm:w-[min(460px,calc(100vw-2rem))] max-w-[calc(100vw-1.5rem)] mt-2 bg-[#0E1E29] border border-slate-700 rounded-xl shadow-2xl z-50 overflow-hidden text-right animate-fade-in max-h-[75dvh] flex flex-col">
          {/* Top Bar */}
          <div className="p-3 bg-[#112532] border-b border-slate-700/70">
            {!query.trim() ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span className="font-bold text-slate-200">
                    جستجوهای پرتکرار
                  </span>
                  <span className="hidden sm:inline text-[10px] font-mono text-slate-400">
                    Ctrl + K
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {SUGGESTED_QUERIES.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => {
                        setQuery(chip);
                        handleAskSmartAi(chip);
                      }}
                      className="px-2.5 py-1 rounded-md bg-[#183142] hover:bg-[#234358] text-slate-200 hover:text-[#F4B044] text-[11px] border border-slate-700 transition-colors cursor-pointer"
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
                    نتایج برای <strong className="text-[#F4B044]">«{query}»</strong>
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleAskSmartAi()}
                    disabled={aiLoading}
                    className="px-2.5 py-1 rounded-md bg-[#E0680E] hover:bg-[#C6580A] text-white text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    {aiLoading ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>در حال تحلیل...</span>
                      </>
                    ) : (
                      <>
                        <span>پیشنهاد مهندسی</span>
                        <CornerDownLeft className="w-3 h-3 opacity-80" />
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleSearchInStore}
                    className="px-2.5 py-1 rounded-md bg-[#183142] hover:bg-[#234358] text-slate-200 text-[11px] border border-slate-700 transition-colors cursor-pointer"
                  >
                    نمایش در فروشگاه
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Results Body */}
          <div className="p-3.5 overflow-y-auto space-y-4">
            {areaRecommendation && (
              <div className="p-3.5 rounded-lg bg-[#183142] border border-[#F4B044]/40 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#F4B044] flex items-center gap-1.5">
                    <Calculator className="w-4 h-4" />
                    تخمین ظرفیت برای متراژ {areaRecommendation.sqm.toLocaleString("fa-IR")} متر مربع
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setIsOpen(false);
                      setCurrentTab("calculator");
                    }}
                    className="text-[11px] text-slate-300 hover:text-white hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <span>محاسبه‌گر دقیق</span>
                    <ArrowLeft className="w-3 h-3" />
                  </button>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">
                  هوادهی پیشنهادی:{" "}
                  <strong className="font-mono text-white">
                    {areaRecommendation.estimatedCfm.toLocaleString("fa-IR")} CFM
                  </strong>{" "}
                  · بار برودتی تخمینی:{" "}
                  <strong className="font-mono text-white">{areaRecommendation.estimatedTon} تن تبرید</strong>
                </p>
                {areaRecommendation.recommendedProduct && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-700">
                    <div className="text-xs">
                      <span className="text-slate-400">پیشنهاد مناسب: </span>
                      <strong className="text-white">
                        {areaRecommendation.recommendedProduct.persianName}
                      </strong>
                      <span className="mr-2 font-mono text-[#F4B044] font-bold">
                        ({areaRecommendation.recommendedProduct.price.toLocaleString("fa-IR")} تومان)
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleSelectProduct(areaRecommendation.recommendedProduct, true)}
                        className="px-2.5 py-1 rounded bg-[#112532] hover:bg-[#234358] text-white text-[11px] cursor-pointer border border-slate-700"
                      >
                        مشخصات
                      </button>
                      {addToCart && (
                        <button
                          type="button"
                          onClick={() => {
                            addToCart(areaRecommendation.recommendedProduct);
                            setIsOpen(false);
                          }}
                          className="px-2.5 py-1 rounded bg-[#E0680E] hover:bg-[#C6580A] text-white text-[11px] font-bold cursor-pointer"
                        >
                          افزودن به سبد
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {(aiLoading || aiAnswer) && (
              <div className="p-3.5 rounded-lg bg-[#183142] border border-emerald-500/40 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-emerald-400">
                    پاسخ فنی شمرون تاسیسات
                  </span>
                  {aiLastQuery && (
                    <span className="text-[10px] text-slate-400">پرسش: «{aiLastQuery}»</span>
                  )}
                </div>
                {aiLoading ? (
                  <div className="flex items-center gap-2 py-2 text-xs text-slate-300">
                    <Loader2 className="w-4 h-4 animate-spin text-[#F4B044]" />
                    <span>در حال بررسی کاتالوگ فنی...</span>
                  </div>
                ) : (
                  <p className="text-xs text-slate-100 leading-relaxed whitespace-pre-line">
                    {aiAnswer}
                  </p>
                )}
              </div>
            )}

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-400">
                  {query.trim() ? "تجهیزات مرتبط" : "تجهیزات پرفروش"}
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
                <div className="p-3 rounded-lg bg-[#183142]/60 border border-slate-700 text-xs text-slate-400 flex flex-wrap items-center justify-between gap-2">
                  <span>محصولی با این عبارت یافت نشد.</span>
                  <button
                    type="button"
                    onClick={() => handleAskSmartAi()}
                    className="text-[#F4B044] font-bold hover:underline cursor-pointer"
                  >
                    استعلام فنی ←
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  {matchedProducts.map((product) => (
                    <div
                      key={product.id}
                      className="p-2.5 rounded-lg bg-[#183142]/80 hover:bg-[#183142] border border-slate-700 hover:border-[#F4B044]/40 transition-colors flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 sm:gap-3"
                    >
                      <div
                        onClick={() => handleSelectProduct(product, true)}
                        className="flex items-center gap-3 min-w-0 flex-1 cursor-pointer"
                      >
                        <img
                          src={product.image}
                          alt={product.persianName}
                          className="w-12 h-12 rounded-md object-cover border border-slate-700 shrink-0 bg-[#112532]"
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
                          <p className="text-[11px] text-slate-400 truncate">{product.description}</p>
                          <p className="text-xs font-mono font-extrabold text-[#F4B044]">
                            {product.price.toLocaleString("fa-IR")}{" "}
                            <span className="text-[10px] font-sans font-normal text-slate-300">تومان</span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleSelectProduct(product, true)}
                          className="px-2.5 py-1.5 rounded bg-[#112532] hover:bg-[#234358] text-slate-200 hover:text-white text-[11px] border border-slate-700 transition-colors cursor-pointer"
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
                            className="p-2 rounded bg-[#E0680E] hover:bg-[#C6580A] text-white transition-colors cursor-pointer"
                            title="افزودن به سبد خرید"
                            aria-label="افزودن به سبد خرید"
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

            {matchedKnowledge.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-slate-700/70">
                <span className="text-[11px] font-bold text-slate-400 flex items-center gap-1.5">
                  <HelpCircle className="w-3.5 h-3.5 text-[#F4B044]" />
                  پاسخ‌های دانشنامه فنی
                </span>
                <div className="space-y-2">
                  {matchedKnowledge.map((kn) => (
                    <div
                      key={kn.id}
                      className="p-2.5 rounded-lg bg-[#112532] border border-slate-700 space-y-1"
                    >
                      <p className="text-xs font-bold text-[#F4B044]">{kn.question}</p>
                      <p className="text-[11px] text-slate-200 leading-relaxed">{kn.answer}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {matchedSections.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-slate-700/70">
                <span className="text-[11px] font-bold text-slate-400 flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 text-[#F4B044]" />
                  بخش‌های سایت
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
                      className="p-2.5 rounded-lg bg-[#112532] hover:bg-[#183142] border border-slate-700 hover:border-[#F4B044]/40 text-right transition-colors cursor-pointer group"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-bold text-white group-hover:text-[#F4B044] transition-colors truncate">
                          {sec.title}
                        </span>
                        <ArrowLeft className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#F4B044] shrink-0" />
                      </div>
                      <p className="text-[10px] text-slate-400 truncate mt-0.5">{sec.subtitle}</p>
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
