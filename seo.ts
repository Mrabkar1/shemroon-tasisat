import { Router, Request, Response } from "express";
import { seoEngine, SeoProductItem } from "./seoEngine";
import { generateProductSeoContent, generateBlogPostDraft } from "./geminiSeoEngine";

/**
 * Backend SEO & Social Metadata Module (seo.ts)
 * Configures advanced Search Engine Optimization (SEO), OpenGraph social cards,
 * Twitter cards, dynamic canonical URLs, and Schema.org JSON-LD structured data
 * for Shemron Tasisat & Arun HVAC.
 */

export interface PageSeoMetadata {
  routeId: string;
  title: string;
  description: string;
  canonicalUrl: string;
  keywords: string[];
  openGraph: {
    type: "website" | "product" | "article";
    title: string;
    description: string;
    siteName: string;
    locale: string;
    url: string;
  };
  twitter: {
    card: "summary_large_image" | "summary";
    title: string;
    description: string;
  };
  jsonLd: Record<string, any>;
}

const BRAND_SITE_NAME = "شمرون تاسیسات و آرون تهویه";

const PAGE_SEO_CONFIGS: Record<
  string,
  {
    title: string;
    description: string;
    path: string;
    keywords: string[];
    schemaType: string;
  }
> = {
  home: {
    title: "شمرون تاسیسات و آرون تهویه | تجهیزات سرمایش و گرمایش خانگی",
    description:
      "خرید مستقیم دستگاه زنت کوپل مستقیم آرون تهویه، مینی چیلر اینورتر، پکیج و تصفیه آب خانگی همراه با اعزام فوری نصاب مجاز و ۲۴ ماه گارانتی طلایی.",
    path: "/",
    keywords: [
      "شمرون تاسیسات",
      "آرون تهویه",
      "دستگاه زنت کوپل مستقیم",
      "مینی چیلر آپارتمانی",
      "پکیج شوفاژ دیواری",
      "تاسیسات سرمایشی و گرمایشی",
    ],
    schemaType: "WebApplication",
  },
  store: {
    title: "فروشگاه تجهیزات تهویه مطبوع، زنت و پکیج | شمرون تاسیسات",
    description:
      "مشاهده قیمت روز و خرید آنلاین زنت کوپل مستقیم، کولر پلیمری، پکیج دیواری، رادیاتور و تصفیه آب ۶ مرحله‌ای با تضمین اصالت و ارسال سریع به سراسر کشور.",
    path: "/#store",
    keywords: [
      "فروشگاه تاسیسات",
      "قیمت زنت آرون تهویه",
      "خرید کولر سلولزی",
      "خرید پکیج دیواری",
      "قیمت مینی چیلر",
    ],
    schemaType: "CollectionPage",
  },
  services: {
    title: "اعزام تکنسین و خدمات نصب و سرویس تاسیسات | شمرون تاسیسات",
    description:
      "ثبت آنلاین درخواست نصب، راه‌اندازی، اسیدشویی پکیج و سرویس دوره‌ای کولر، اسپلیت و زنت توسط تکنسین‌های مجاز شمرون تاسیسات با ضمانت کتبی خدمات.",
    path: "/#services",
    keywords: [
      "نصب پکیج",
      "سرویس کولر آبی و سلولزی",
      "تعمیر زنت و چیلر",
      "اعزام نصاب تاسیسات تهران",
    ],
    schemaType: "Service",
  },
  calculator: {
    title: "محاسبه‌گر هوشمند ظرفیت زنت، چیلر و پکیج | شمرون تاسیسات",
    description:
      "محاسبه آنلاین و دقیق ظرفیت سرمایشی و گرمایشی مورد نیاز آپارتمان و ویلا بر اساس متراژ، اقلیم و عایق‌بندی به همراه پیشنهاد مهندسی دستگاه مناسب.",
    path: "/#calculator",
    keywords: [
      "محاسبه ظرفیت پکیج",
      "محاسبه ظرفیت زنت و چیلر",
      "محاسبه بار برودتی و حرارتی",
      "انتخاب کولر و اسپلیت",
    ],
    schemaType: "SoftwareApplication",
  },
  faq: {
    title: "سوالات متداول نصب، سرویس و گارانتی محصولات | شمرون تاسیسات",
    description:
      "پاسخ مهندسان شمرون تاسیسات به پرسش‌های متداول درباره استانداردهای نصب، سرویس دوره‌ای، رسوب‌زدایی و شرایط گارانتی ۲۴ ماهه تجهیزات سرمایشی و گرمایشی.",
    path: "/#faq",
    keywords: [
      "سوالات متداول تاسیسات",
      "شرایط گارانتی شمرون تاسیسات",
      "راهنمای نصب پکیج و کولر",
      "سرویس دوره‌ای زنت",
    ],
    schemaType: "FAQPage",
  },
  track: {
    title: "پیگیری سفارشات خرید و استعلام اصالت گارانتی | شمرون تاسیسات",
    description:
      "سامانه رهگیری لحظه‌ای وضعیت سفارشات تجهیزات، نوبت اعزام تکنسین و استعلام اصالت گارانتی محصولات شمرون تاسیسات و آرون تهویه با کد رهگیری.",
    path: "/#track",
    keywords: [
      "پیگیری سفارش شمرون تاسیسات",
      "استعلام گارانتی تاسیسات",
      "پیگیری نوبت نصاب",
    ],
    schemaType: "WebPage",
  },
};

/**
 * Resolves the canonical base URL using process.env.APP_URL or seoEngine base URL
 */
export function resolveBaseUrl(req?: Request): string {
  if (process.env.APP_URL && process.env.APP_URL.startsWith("http")) {
    return process.env.APP_URL.replace(/\/$/, "");
  }
  if (req && req.headers.host) {
    const forwardedProto = req.headers["x-forwarded-proto"];
    const proto =
      typeof forwardedProto === "string"
        ? forwardedProto.split(",")[0].trim()
        : req.protocol || "https";
    return `${proto}://${req.headers.host}`;
  }
  return seoEngine.getBaseUrl();
}

/**
 * Builds structured FAQPage JSON-LD schema covering installation, maintenance, and warranty
 */
export function generateFaqPageSchema(baseUrl: string) {
  const faqItems = [
    {
      question: "آیا برای فعال‌سازی گارانتی، نصب باید حتماً توسط تکنسین مجاز انجام شود؟",
      answer:
        "بله؛ مطابق استانداردهای ایمنی و ضوابط شرکت، بازگشایی کارتن، نصب و راه‌اندازی اولیه تمامی تجهیزات (پکیج، کولر، اسپلیت، زنت و تصفیه آب) باید منحصراً توسط تکنسین‌های مجاز شمرون تاسیسات انجام و مهر تایید در برگ ضمانت ثبت شود.",
    },
    {
      question: "پیش از حضور تکنسین برای نصب، چه زیرساخت‌هایی باید در محل آماده باشد؟",
      answer:
        "تامین انشعاب استاندارد برق (مجهز به فیوز مینیاتوری یا محافظ ولتاژ)، شیر فلکه ورودی آب، مسیر تخلیه فاضلاب، دودکش استاندارد (برای پکیج‌های گازی) و شاسی یا پایه تراز جهت استقرار دستگاه الزامی است.",
    },
    {
      question: "زمان‌بندی استاندارد سرویس دوره‌ای تجهیزات سرمایشی و گرمایشی چگونه است؟",
      answer:
        "تجهیزات سرمایشی (زنت، کولر پلیمری/سلولزی و اسپلیت) سالی یک‌بار پیش از شروع فصل گرما (اردیبهشت) و تجهیزات گرمایشی (پکیج شوفاژ دیواری و رادیاتورها) سالی یک‌بار پیش از شروع فصل سرما (مهرماه) نیازمند سرویس دوره‌ای هستند.",
    },
    {
      question: "مدت زمان پوشش گارانتی و خدمات پس از فروش محصولات چقدر است؟",
      answer:
        "کلیه دستگاه‌های زنت آرون تهویه، مینی‌چیلرها، پکیج‌ها و کولرهای عرضه شده دارای ۲۴ ماه ضمانت طلایی تعویض و تعمیر قطعات اصلی و ۱۰ سال تعهد تامین قطعات یدکی اورجینال و خدمات پس از فروش در سراسر کشور می‌باشند.",
    },
  ];

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${baseUrl}/#faq-schema`,
    mainEntity: faqItems.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

/**
 * Generates complete SEO, OpenGraph, Twitter Card, and Schema.org JSON-LD metadata for a route or product
 */
export function getPageSeoMetadata(
  routeId: string = "home",
  baseUrl: string,
  product?: SeoProductItem
): PageSeoMetadata {
  if (product) {
    const productTitle = `${product.persianName} | خرید و قیمت ${BRAND_SITE_NAME}`;
    const productDesc =
      product.description.length >= 110
        ? product.description.slice(0, 158)
        : `${product.description} - خرید مستقیم با ۲۴ ماه گارانتی طلایی و نصب تخصصی از ${BRAND_SITE_NAME}.`;
    const canonicalUrl = `${baseUrl}/#product-${product.id}`;

    return {
      routeId: `product-${product.id}`,
      title: productTitle,
      description: productDesc,
      canonicalUrl,
      keywords: [
        product.persianName,
        product.brand,
        product.categoryLabel,
        `خرید ${product.persianName}`,
        `قیمت ${product.persianName}`,
      ],
      openGraph: {
        type: "product",
        title: productTitle,
        description: productDesc,
        siteName: BRAND_SITE_NAME,
        locale: "fa_IR",
        url: canonicalUrl,
      },
      twitter: {
        card: "summary_large_image",
        title: productTitle,
        description: productDesc,
      },
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "Product",
        name: product.persianName,
        description: product.detailedDescription || product.description,
        sku: product.id,
        brand: {
          "@type": "Brand",
          name: product.brand,
        },
        offers: {
          "@type": "Offer",
          url: canonicalUrl,
          priceCurrency: "IRR",
          price: product.price * 10,
          availability: product.inStock
            ? "https://schema.org/InStock"
            : "https://schema.org/OutOfStock",
        },
      },
    };
  }

  const normalizedRoute = PAGE_SEO_CONFIGS[routeId] ? routeId : "home";
  const cfg = PAGE_SEO_CONFIGS[normalizedRoute];
  const canonicalUrl = `${baseUrl}${cfg.path}`;

  const jsonLd =
    normalizedRoute === "faq"
      ? generateFaqPageSchema(baseUrl)
      : {
          "@context": "https://schema.org",
          "@type": cfg.schemaType,
          name: cfg.title,
          applicationCategory: "BusinessApplication",
          operatingSystem: "All",
          url: canonicalUrl,
          description: cfg.description,
          provider: {
            "@type": "HVACBusiness",
            name: BRAND_SITE_NAME,
            telephone: "+98-21-28424135",
            address: {
              "@type": "PostalAddress",
              addressLocality: "تهران",
              addressCountry: "IR",
            },
          },
          offers: {
            "@type": "Offer",
            price: "0",
            priceCurrency: "IRR",
          },
        };

  return {
    routeId: normalizedRoute,
    title: cfg.title,
    description: cfg.description,
    canonicalUrl,
    keywords: cfg.keywords,
    openGraph: {
      type: "website",
      title: cfg.title,
      description: cfg.description,
      siteName: BRAND_SITE_NAME,
      locale: "fa_IR",
      url: canonicalUrl,
    },
    twitter: {
      card: "summary_large_image",
      title: cfg.title,
      description: cfg.description,
    },
    jsonLd,
  };
}

/**
 * Renders HTML <head> snippet for server-side or dynamic SEO inspection
 */
export function renderSeoHeadTags(meta: PageSeoMetadata): string {
  const escapeHtml = (str: string) =>
    str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  return [
    `<title>${escapeHtml(meta.title)}</title>`,
    `<meta name="description" content="${escapeHtml(meta.description)}" />`,
    `<meta name="keywords" content="${escapeHtml(meta.keywords.join(", "))}" />`,
    `<link rel="canonical" href="${escapeHtml(meta.canonicalUrl)}" />`,
    `<meta property="og:type" content="${meta.openGraph.type}" />`,
    `<meta property="og:title" content="${escapeHtml(meta.openGraph.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(meta.openGraph.description)}" />`,
    `<meta property="og:site_name" content="${escapeHtml(meta.openGraph.siteName)}" />`,
    `<meta property="og:locale" content="${meta.openGraph.locale}" />`,
    `<meta property="og:url" content="${escapeHtml(meta.openGraph.url)}" />`,
    `<meta name="twitter:card" content="${meta.twitter.card}" />`,
    `<meta name="twitter:title" content="${escapeHtml(meta.twitter.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(meta.twitter.description)}" />`,
    `<script type="application/ld+json">\n${JSON.stringify(meta.jsonLd, null, 2)}\n</script>`,
  ].join("\n");
}

/**
 * Evaluates a given SEO title, description, and keyword set against SEO best practices
 */
export function evaluateSeoQuality(input: {
  title?: string;
  description?: string;
  keywords?: string[];
}) {
  const title = (input.title || "").trim();
  const description = (input.description || "").trim();
  const keywords = Array.isArray(input.keywords) ? input.keywords : [];

  const titleLen = title.length;
  const descLen = description.length;

  const checks = [
    {
      id: "title_length",
      label: "طول استاندارد عنوان سئو (۳۰ تا ۶۰ کاراکتر)",
      passed: titleLen >= 30 && titleLen <= 65,
      value: `${titleLen} کاراکتر`,
    },
    {
      id: "desc_length",
      label: "طول توضیحات متا (۱۲۰ تا ۱۶۰ کاراکتر)",
      passed: descLen >= 110 && descLen <= 170,
      value: `${descLen} کاراکتر`,
    },
    {
      id: "brand_presence",
      label: "حضور نام برند در عنوان یا توضیحات",
      passed:
        title.includes("شمرون") ||
        title.includes("آرون") ||
        description.includes("شمرون") ||
        description.includes("آرون"),
      value:
        title.includes("شمرون") || title.includes("آرون") ? "موجود" : "ناموجود",
    },
    {
      id: "keywords_count",
      label: "تعداد کلیدواژه‌های هدفمند (حداقل ۳ عبارت)",
      passed: keywords.length >= 3,
      value: `${keywords.length} کلیدواژه`,
    },
  ];

  const passedCount = checks.filter((c) => c.passed).length;
  const score = Math.round((passedCount / checks.length) * 100);

  return {
    score,
    status: score >= 80 ? "OPTIMAL" : score >= 50 ? "GOOD" : "NEEDS_IMPROVEMENT",
    checks,
  };
}

export interface ContentVsMetadataAnalysisInput {
  routeId?: string;
  definedTitle: string;
  definedDescription: string;
  definedKeywords: string[];
  canonicalUrl?: string;
  hasOpenGraph?: boolean;
  hasTwitterCard?: boolean;
  hasJsonLd?: boolean;
  pageContent: {
    h1List: string[];
    h2List: string[];
    h3List?: string[];
    bodyText: string;
    imagesTotal?: number;
    imagesWithAlt?: number;
    internalLinksCount?: number;
  };
}

export interface SeoImprovementSuggestion {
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

/**
 * Analyzes page content (headings, body copy, images, links) against defined SEO metadata
 * and generates prioritized indexing improvement suggestions.
 */
export function analyzePageContentAgainstMetadata(
  input: ContentVsMetadataAnalysisInput
) {
  const title = (input.definedTitle || "").trim();
  const description = (input.definedDescription || "").trim();
  const keywords = (input.definedKeywords || []).map((k) => k.trim()).filter(Boolean);
  const h1List = (input.pageContent?.h1List || []).map((h) => h.trim()).filter(Boolean);
  const h2List = (input.pageContent?.h2List || []).map((h) => h.trim()).filter(Boolean);
  const bodyText = (input.pageContent?.bodyText || "").trim();
  const combinedText = `${h1List.join(" ")} ${h2List.join(" ")} ${bodyText}`;
  const words = combinedText.split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  const suggestions: SeoImprovementSuggestion[] = [];
  let totalPoints = 0;
  let earnedPoints = 0;

  // 1. Title Tag Length & Brand Check (15 pts)
  totalPoints += 15;
  if (title.length >= 30 && title.length <= 65) {
    earnedPoints += 15;
    suggestions.push({
      id: "title-length-ok",
      category: "metadata",
      severity: "passed",
      title: "طول عنوان متا (Title Tag) در بازه استاندارد قرار دارد",
      currentState: `${title.length} کاراکتر (استاندارد ۳۰ تا ۶۰ کاراکتر)`,
      recommendation: "عنوان فعلی بدون بریدگی در نتایج دسکتاپ و موبایل گوگل نمایش داده می‌شود.",
      impactScore: 15,
    });
  } else {
    const isShort = title.length < 30;
    earnedPoints += isShort ? 7 : 9;
    const suggestedTitle = isShort
      ? `${title} | خرید و خدمات تخصصی ${BRAND_SITE_NAME}`.slice(0, 60)
      : `${title.slice(0, 55).trim()}...`;
    suggestions.push({
      id: "title-length-fix",
      category: "metadata",
      severity: isShort ? "warning" : "optimization",
      title: isShort
        ? "عنوان متا کوتاه‌تر از حد بهینه ایندکس گوگل است"
        : "عنوان متا بیش از ۶۰ کاراکتر است و در SERP بریده می‌شود",
      currentState: `طول فعلی: ${title.length} کاراکتر`,
      recommendation: isShort
        ? "کلیدواژه اصلی و نام برند «شمرون تاسیسات» را به عنوان صفحه اضافه کنید تا به بازه ۳۰ تا ۶۰ کاراکتر برسد."
        : "عنوان صفحه را به کمتر از ۶۰ کاراکتر خلاصه کنید تا کلیدواژه‌های انتهایی در نتایج جستجو حذف نشوند.",
      suggestedPatch: {
        field: "title",
        suggestedValue: suggestedTitle,
      },
      impactScore: 15,
    });
  }

  // 2. Meta Description Length & CTA Check (15 pts)
  totalPoints += 15;
  if (description.length >= 115 && description.length <= 168) {
    earnedPoints += 15;
    suggestions.push({
      id: "desc-length-ok",
      category: "metadata",
      severity: "passed",
      title: "توضیحات متا (Meta Description) برای نرخ کلیک (CTR) بهینه است",
      currentState: `${description.length} کاراکتر (استاندارد ۱۲۰ تا ۱۶۰ کاراکتر)`,
      recommendation: "توضیحات متا پوشش معنایی مناسبی برای خزنده‌های گوگل و موتورهای پاسخ دارد.",
      impactScore: 15,
    });
  } else {
    const isShort = description.length < 115;
    earnedPoints += 7;
    const suggestedDesc = isShort
      ? `${description} ارائه مستقیم توسط ${BRAND_SITE_NAME} همراه با ۲۴ ماه گارانتی طلایی، مشاوره مهندسی و اعزام فوری تکنسین مجاز.`.slice(0, 158)
      : `${description.slice(0, 155).trim()}...`;
    suggestions.push({
      id: "desc-length-fix",
      category: "metadata",
      severity: "warning",
      title: isShort
        ? "توضیحات متا کوتاه است و ظرفیت اسنیپت گوگل را کامل پوشش نمی‌دهد"
        : "توضیحات متا طولانی‌تر از ۱۶۰ کاراکتر است",
      currentState: `طول فعلی: ${description.length} کاراکتر`,
      recommendation: isShort
        ? "توضیحات متا را بین ۱۲۰ تا ۱۶۰ کاراکتر تنظیم کرده و عبارت دعوت به اقدام (مانند «همراه با ۲۴ ماه گارانتی و اعزام تکنسین») اضافه نمایید."
        : "توضیحات متا را به زیر ۱۶۰ کاراکتر کاهش دهید تا پیام فراخوان (CTA) در نتایج جستجو کامل دیده شود.",
      suggestedPatch: {
        field: "description",
        suggestedValue: suggestedDesc,
      },
      impactScore: 15,
    });
  }

  // 3. Keyword Alignment Between Metadata and Page Content (25 pts)
  totalPoints += 25;
  const keywordBreakdown = keywords.map((kw) => {
    const regex = new RegExp(kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
    const matchesInBody = (combinedText.match(regex) || []).length;
    const inTitle = title.includes(kw);
    const inDescription = description.includes(kw);
    const inH1 = h1List.some((h) => h.includes(kw));
    const inH2 = h2List.some((h) => h.includes(kw));
    const density =
      wordCount > 0
        ? Number((((matchesInBody * kw.split(/\s+/).length) / wordCount) * 100).toFixed(2))
        : 0;

    return {
      keyword: kw,
      countInContent: matchesInBody,
      inTitle,
      inDescription,
      inH1,
      inH2,
      densityPercent: density,
    };
  });

  const matchedKeywords = keywordBreakdown.filter((k) => k.countInContent > 0);
  const missingKeywords = keywordBreakdown.filter((k) => k.countInContent === 0);
  const alignmentRatio =
    keywords.length > 0 ? Math.round((matchedKeywords.length / keywords.length) * 100) : 100;

  if (alignmentRatio >= 80 && keywords.length >= 3) {
    earnedPoints += 25;
    suggestions.push({
      id: "keyword-alignment-ok",
      category: "keywords",
      severity: "passed",
      title: `هم‌ترازی بالای کلیدواژه‌های متادیتا با متن صفحه (${alignmentRatio}٪)`,
      currentState: `${matchedKeywords.length} از ${keywords.length} کلیدواژه هدف در متن صفحه به کار رفته‌اند`,
      recommendation: "تطابق معنایی بین متاتگ‌های تعریف‌شده و محتوای متنی صفحه برای ایندکس گوگل ایده‌آل است.",
      impactScore: 25,
    });
  } else {
    earnedPoints += Math.round((alignmentRatio / 100) * 20);
    suggestions.push({
      id: "keyword-alignment-gap",
      category: "keywords",
      severity: alignmentRatio < 50 ? "critical" : "warning",
      title: "عدم تطابق کامل کلیدواژه‌های متادیتا با متن بدنه صفحه",
      currentState: `${missingKeywords.length} کلیدواژه تعریف‌شده در متادیتا در متن صفحه یافت نشد (${missingKeywords
        .map((m) => `«${m.keyword}»`)
        .join("، ")})`,
      recommendation: `عبارات کلیدی ${missingKeywords
        .map((m) => `«${m.keyword}»`)
        .join(" و ")} در متادیتای صفحه تعریف شده‌اند اما در متن یا زیرعنوان‌های (H2) صفحه حضور ندارند؛ درج طبیعی آن‌ها در پاراگراف اول رتبه ایندکس را ارتقا می‌دهد.`,
      suggestedPatch:
        missingKeywords.length > 0
          ? {
              field: "h1",
              suggestedValue: `${h1List[0] || title.split("|")[0].trim()} - ${missingKeywords[0].keyword}`,
            }
          : undefined,
      impactScore: 25,
    });
  }

  // 4. H1 & Heading Hierarchy Analysis (20 pts)
  totalPoints += 20;
  const primaryKw = keywords[0] || "شمرون تاسیسات";
  const h1HasKeyword = h1List.some((h) =>
    keywords.some((k) => h.includes(k) || k.split(" ").some((part) => part.length > 3 && h.includes(part)))
  );

  if (h1List.length === 1 && h1HasKeyword && h2List.length >= 2) {
    earnedPoints += 20;
    suggestions.push({
      id: "headings-hierarchy-ok",
      category: "headings",
      severity: "passed",
      title: "ساختار سلسله‌مراتبی تیترهای H1 و H2 کاملاً استاندارد است",
      currentState: `۱ تگ H1 اصلی و ${h2List.length} زیرعنوان H2 منطبق با کلیدواژه`,
      recommendation: "ساختار سمانتیک تیترها به خزنده Googlebot کمک می‌کند موضوع اصلی صفحه را به سرعت استخراج کند.",
      impactScore: 20,
    });
  } else if (h1List.length === 0) {
    earnedPoints += 4;
    suggestions.push({
      id: "headings-missing-h1",
      category: "headings",
      severity: "critical",
      title: "تگ عنوان اصلی (H1) در محتوای صفحه یافت نشد",
      currentState: "تعداد تگ H1: ۰",
      recommendation: `یک تگ <h1> یکتا حاوی کلیدواژه اصلی «${primaryKw}» در بالاترین بخش محتوای صفحه قرار دهید.`,
      suggestedPatch: {
        field: "h1",
        suggestedValue: title.split("|")[0].trim(),
      },
      impactScore: 20,
    });
  } else {
    earnedPoints += 13;
    suggestions.push({
      id: "headings-improve",
      category: "headings",
      severity: "optimization",
      title:
        h1List.length > 1
          ? `وجود چند تگ H1 در یک صفحه (${h1List.length} مورد)`
          : "بهینه‌سازی کلیدواژه‌ها در تیتر H1 و زیرعنوان‌های H2",
      currentState: `${h1List.length} تگ H1 و ${h2List.length} تگ H2 شناسایی شد`,
      recommendation:
        h1List.length > 1
          ? "برای جلوگیری از سردرگمی خزنده موتور جستجو، تنها یک تگ H1 اصلی نگه دارید و سایر عناوین بخش‌ها را به H2 تبدیل کنید."
          : `کلیدواژه هدف «${primaryKw}» را در عنوان H1 یا حداقل یکی از زیرعنوان‌های H2 بگنجانید.`,
      impactScore: 15,
    });
  }

  // 5. Content Depth & Image Alt Accessibility (15 pts)
  totalPoints += 15;
  const imagesTotal = input.pageContent?.imagesTotal ?? 0;
  const imagesWithAlt = input.pageContent?.imagesWithAlt ?? imagesTotal;
  const missingAltCount = Math.max(0, imagesTotal - imagesWithAlt);

  if (wordCount >= 180 && missingAltCount === 0) {
    earnedPoints += 15;
    suggestions.push({
      id: "content-depth-ok",
      category: "content",
      severity: "passed",
      title: "عمق محتوای متنی و تگ‌های Alt تصاویر مطلوب است",
      currentState: `${wordCount} کلمه متن تخصصی · ${imagesWithAlt}/${imagesTotal} تصویر دارای Alt`,
      recommendation: "حجم محتوای متنی صفحه برای جلوگیری از خطای Thin Content در Google Search Console کافی است.",
      impactScore: 15,
    });
  } else {
    earnedPoints += wordCount >= 100 ? 9 : 5;
    suggestions.push({
      id: "content-depth-warning",
      category: "content",
      severity: wordCount < 100 ? "warning" : "optimization",
      title:
        wordCount < 180
          ? "حجم محتوای متنی صفحه برای رقابت در کلیدواژه‌های تخصصی کم است"
          : `${missingAltCount} تصویر فاقد ویژگی متن جایگزین (Alt Text) هستند`,
      currentState: `${wordCount} کلمه در صفحه · ${missingAltCount} تصویر بدون Alt`,
      recommendation:
        wordCount < 180
          ? "حداقل ۲۰۰ تا ۳۵۰ کلمه توضیحات فنی، جدول مشخصات یا پرسش و پاسخ مرتبط با متادیتا به صفحه اضافه کنید."
          : "برای تمامی تصاویر محصولات و دیاگرام‌های فنی صفت alt حاوی نام محصول و برند درج نمایید.",
      impactScore: 15,
    });
  }

  // 6. Technical Indexing: Canonical, OpenGraph & Schema.org JSON-LD (10 pts)
  totalPoints += 10;
  const hasOg = input.hasOpenGraph !== false;
  const hasTwitter = input.hasTwitterCard !== false;
  const hasJsonLd = input.hasJsonLd !== false;
  const hasCanonical = Boolean(input.canonicalUrl);

  if (hasOg && hasTwitter && hasJsonLd && hasCanonical) {
    earnedPoints += 10;
    suggestions.push({
      id: "technical-indexing-ok",
      category: "technical",
      severity: "passed",
      title: "تگ‌های کانونیکال، OpenGraph و اسکیما JSON-LD فعال و معتبرند",
      currentState: "Canonical + OG + Twitter Card + Schema.org JSON-LD",
      recommendation: "صفحه برای ایندکس غنی (Rich Snippets) و اشتراک‌گذاری در شبکه‌های اجتماعی کاملاً آماده است.",
      impactScore: 10,
    });
  } else {
    earnedPoints += 5;
    suggestions.push({
      id: "technical-indexing-fix",
      category: "technical",
      severity: "warning",
      title: "نقص در متاتگ‌های فنی ایندکس یا داده‌های ساختاریافته Schema.org",
      currentState: `Canonical: ${hasCanonical ? "فعال" : "ناقص"} · JSON-LD: ${hasJsonLd ? "فعال" : "ناقص"} · OG: ${hasOg ? "فعال" : "ناقص"}`,
      recommendation: "با استفاده از دکمه «اعمال و همگام‌سازی متادیتا در DOM»، تگ‌های کانونیکال، OpenGraph و اسکیما JSON-LD را به <head> صفحه تزریق کنید.",
      impactScore: 10,
    });
  }

  const overallScore = Math.max(0, Math.min(100, Math.round((earnedPoints / totalPoints) * 100)));

  return {
    overallScore,
    alignmentRatio,
    wordCount,
    status:
      overallScore >= 85
        ? "OPTIMAL"
        : overallScore >= 65
        ? "GOOD"
        : "NEEDS_IMPROVEMENT",
    keywordBreakdown,
    suggestions: suggestions.sort((a, b) => {
      const order = { critical: 0, warning: 1, optimization: 2, passed: 3 };
      return order[a.severity] - order[b.severity];
    }),
  };
}

/**
 * Express Router factory for Backend SEO Endpoints (/api/seo/*)
 */
export function createSeoRouter(getProducts: () => SeoProductItem[]): Router {
  const router = Router();

  // GET /api/seo/routes
  router.get("/routes", (req: Request, res: Response) => {
    const baseUrl = resolveBaseUrl(req);
    const routes = Object.keys(PAGE_SEO_CONFIGS).map((routeId) =>
      getPageSeoMetadata(routeId, baseUrl)
    );
    res.json({
      success: true,
      routes,
    });
  });

  // GET /api/seo/metadata?route=home&productId=...
  router.get("/metadata", (req: Request, res: Response) => {
    const baseUrl = resolveBaseUrl(req);
    const route = String(req.query.route || "home").toLowerCase();
    const productId = req.query.productId ? String(req.query.productId) : undefined;

    const products = getProducts();
    const matchedProduct = productId
      ? products.find((p) => p.id === productId)
      : undefined;

    const metadata = getPageSeoMetadata(route, baseUrl, matchedProduct);
    res.json({
      success: true,
      metadata,
      htmlHeadSnippet: renderSeoHeadTags(metadata),
    });
  });

  // GET /api/seo/faq-schema
  router.get("/faq-schema", (req: Request, res: Response) => {
    const baseUrl = resolveBaseUrl(req);
    const schema = generateFaqPageSchema(baseUrl);
    res.setHeader("Content-Type", "application/ld+json; charset=utf-8");
    res.json(schema);
  });

  // POST /api/seo/evaluate
  router.post("/evaluate", (req: Request, res: Response) => {
    const { title, description, keywords } = req.body || {};
    const evaluation = evaluateSeoQuality({ title, description, keywords });
    res.json({
      success: true,
      evaluation,
    });
  });

  // POST /api/seo/analyze-content
  router.post("/analyze-content", (req: Request, res: Response) => {
    const baseUrl = resolveBaseUrl(req);
    const body = req.body || {};
    const routeId = String(body.routeId || "home").toLowerCase();
    const defaultMeta = getPageSeoMetadata(routeId, baseUrl);

    const analysis = analyzePageContentAgainstMetadata({
      routeId,
      definedTitle: body.definedTitle ?? defaultMeta.title,
      definedDescription: body.definedDescription ?? defaultMeta.description,
      definedKeywords: Array.isArray(body.definedKeywords)
        ? body.definedKeywords
        : defaultMeta.keywords,
      canonicalUrl: body.canonicalUrl ?? defaultMeta.canonicalUrl,
      hasOpenGraph: body.hasOpenGraph ?? true,
      hasTwitterCard: body.hasTwitterCard ?? true,
      hasJsonLd: body.hasJsonLd ?? true,
      pageContent: body.pageContent || {
        h1List: [],
        h2List: [],
        bodyText: "",
      },
    });

    res.json({
      success: true,
      analysis,
    });
  });

  return router;
}

export { seoEngine, generateProductSeoContent, generateBlogPostDraft };
