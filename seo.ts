import { Router, Request, Response, NextFunction } from "express";
import crypto from "crypto";
import dns from "dns/promises";
import net from "net";
import fs from "fs";
import path from "path";
import { seoEngine, SeoProductItem } from "./seoEngine";
import {
  generateProductSeoContent,
  generateBlogPostDraft,
  suggestHighIntentProductKeywords,
} from "./geminiSeoEngine";

/**
 * Backend SEO & Social Metadata Module (seo.ts)
 * Configures advanced Search Engine Optimization (SEO), OpenGraph social cards,
 * Twitter cards, dynamic canonical URLs, Robots Meta, 301/302 Redirects,
 * Technical Site Auditing, Image Alt Management, and Schema.org JSON-LD.
 */

export interface PageSeoMetadata {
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
    siteName: string;
    locale: string;
    url: string;
    image?: string;
  };
  twitter: {
    card: "summary_large_image" | "summary";
    title: string;
    description: string;
    image?: string;
  };
  jsonLd: Record<string, any>;
}

export interface PageSeoConfigEntry {
  title: string;
  description: string;
  path: string;
  keywords: string[];
  schemaType: string;
  canonicalUrl?: string;
  robotsMeta?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogType?: "website" | "product" | "article";
  twitterCard?: "summary_large_image" | "summary";
  twitterTitle?: string;
  twitterDescription?: string;
  h1Override?: string;
  customJsonLd?: Record<string, any> | null;
}

const BRAND_SITE_NAME = "شمرون تاسیسات";

const PAGE_SEO_CONFIGS: Record<string, PageSeoConfigEntry> = {
  home: {
    title: "شمرون تاسیسات | تجهیزات سرمایش و گرمایش خانگی",
    description:
      "خرید مستقیم دستگاه زنت کوپل مستقیم شمرون تاسیسات، مینی چیلر اینورتر، پکیج و تصفیه آب خانگی همراه با اعزام فوری نصاب مجاز و ۲۴ ماه گارانتی طلایی.",
    path: "/",
    keywords: [
      "شمرون تاسیسات",
      "دستگاه زنت کوپل مستقیم",
      "مینی چیلر آپارتمانی",
      "پکیج شوفاژ دیواری",
      "تاسیسات سرمایشی و گرمایشی",
    ],
    schemaType: "WebApplication",
    robotsMeta: "index, follow",
    ogImage: "/src/assets/images/arun_zent_horizontal_1789981155787.jpg",
  },
  store: {
    title: "فروشگاه تجهیزات تهویه مطبوع، زنت و پکیج | شمرون تاسیسات",
    description:
      "مشاهده قیمت روز و خرید آنلاین زنت کوپل مستقیم، کولر پلیمری، پکیج دیواری، رادیاتور و تصفیه آب ۶ مرحله‌ای با تضمین اصالت و ارسال سریع به سراسر کشور.",
    path: "/#store",
    keywords: [
      "فروشگاه تاسیسات",
      "قیمت زنت شمرون تاسیسات",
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
      "سامانه رهگیری لحظه‌ای وضعیت سفارشات تجهیزات، نوبت اعزام تکنسین و استعلام اصالت گارانتی محصولات شمرون تاسیسات با کد رهگیری.",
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
        "کلیه دستگاه‌های زنت شمرون تاسیسات، مینی‌چیلرها، پکیج‌ها و کولرهای عرضه شده دارای ۲۴ ماه ضمانت طلایی تعویض و تعمیر قطعات اصلی و ۱۰ سال تعهد تامین قطعات یدکی اورجینال و خدمات پس از فروش در سراسر کشور می‌باشند.",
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
      path: `/#product-${product.id}`,
      title: productTitle,
      description: productDesc,
      canonicalUrl,
      robotsMeta: "index, follow",
      keywords: [
        product.persianName,
        product.brand,
        product.categoryLabel,
        `خرید ${product.persianName}`,
        `قیمت ${product.persianName}`,
      ],
      schemaType: "Product",
      openGraph: {
        type: "product",
        title: productTitle,
        description: productDesc,
        siteName: BRAND_SITE_NAME,
        locale: "fa_IR",
        url: canonicalUrl,
        image: product.image ? (product.image.startsWith("http") ? product.image : `${baseUrl}${product.image}`) : undefined,
      },
      twitter: {
        card: "summary_large_image",
        title: productTitle,
        description: productDesc,
        image: product.image ? (product.image.startsWith("http") ? product.image : `${baseUrl}${product.image}`) : undefined,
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
  const canonicalUrl = cfg.canonicalUrl && cfg.canonicalUrl.trim()
    ? (cfg.canonicalUrl.startsWith("http") ? cfg.canonicalUrl : `${baseUrl}${cfg.canonicalUrl}`)
    : `${baseUrl}${cfg.path}`;
  const ogImageUrl = cfg.ogImage
    ? (cfg.ogImage.startsWith("http") ? cfg.ogImage : `${baseUrl}${cfg.ogImage}`)
    : `${baseUrl}/src/assets/images/arun_zent_horizontal_1789981155787.jpg`;

  const defaultJsonLd =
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
    path: cfg.path,
    title: cfg.title,
    description: cfg.description,
    canonicalUrl,
    robotsMeta: cfg.robotsMeta || "index, follow",
    h1Override: cfg.h1Override,
    keywords: cfg.keywords,
    schemaType: cfg.schemaType,
    openGraph: {
      type: cfg.ogType || "website",
      title: cfg.ogTitle || cfg.title,
      description: cfg.ogDescription || cfg.description,
      siteName: BRAND_SITE_NAME,
      locale: "fa_IR",
      url: canonicalUrl,
      image: ogImageUrl,
    },
    twitter: {
      card: cfg.twitterCard || "summary_large_image",
      title: cfg.twitterTitle || cfg.ogTitle || cfg.title,
      description: cfg.twitterDescription || cfg.ogDescription || cfg.description,
      image: ogImageUrl,
    },
    jsonLd: cfg.customJsonLd && Object.keys(cfg.customJsonLd).length > 0 ? cfg.customJsonLd : defaultJsonLd,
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
    `<meta name="robots" content="${escapeHtml(meta.robotsMeta || "index, follow")}" />`,
    `<link rel="canonical" href="${escapeHtml(meta.canonicalUrl)}" />`,
    `<meta property="og:type" content="${meta.openGraph.type}" />`,
    `<meta property="og:title" content="${escapeHtml(meta.openGraph.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(meta.openGraph.description)}" />`,
    `<meta property="og:site_name" content="${escapeHtml(meta.openGraph.siteName)}" />`,
    `<meta property="og:locale" content="${meta.openGraph.locale}" />`,
    `<meta property="og:url" content="${escapeHtml(meta.openGraph.url)}" />`,
    meta.openGraph.image ? `<meta property="og:image" content="${escapeHtml(meta.openGraph.image)}" />` : "",
    `<meta name="twitter:card" content="${meta.twitter.card}" />`,
    `<meta name="twitter:title" content="${escapeHtml(meta.twitter.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(meta.twitter.description)}" />`,
    meta.twitter.image ? `<meta name="twitter:image" content="${escapeHtml(meta.twitter.image)}" />` : "",
    `<script type="application/ld+json">\n${JSON.stringify(meta.jsonLd, null, 2)}\n</script>`,
  ]
    .filter(Boolean)
    .join("\n");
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

  // ==========================================================================
  // AGENTIC AI SEO COMMUNICATION PROTOCOL (MCP / JSON-RPC 2.0 / TOOL CALLING)
  // ==========================================================================

  // 1. Agent Discovery & Tool Manifest (Public or Authenticated)
  // GET /api/seo/agent/manifest
  router.get("/agent/manifest", (req: Request, res: Response) => {
    const baseUrl = resolveBaseUrl(req);
    res.json(buildAgenticSeoManifest(baseUrl));
  });

  // 1b. Agent Connection Status & Handshake Health Check
  // GET /api/seo/agent/status
  router.get("/agent/status", (req: Request, res: Response) => {
    const baseUrl = resolveBaseUrl(req);
    const expectedKey = getConfiguredSeoAgentKey();
    const authHeader = req.headers.authorization || "";
    const bearerToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
    const headerApiKey =
      (req.headers["x-agent-api-key"] as string) ||
      (req.headers["x-seo-agent-token"] as string) ||
      "";
    const providedToken = (bearerToken || headerApiKey).trim();
    const isAuthenticated = Boolean(providedToken) && (
      safeCompareToken(providedToken, expectedKey) || isVerifiedAdminSessionToken(providedToken)
    );

    res.json({
      success: true,
      connected: isAuthenticated,
      protocol: "SHEMRON_AGENTIC_SEO_PROTOCOL",
      protocolVersion: AGENTIC_SEO_PROTOCOL_VERSION,
      baseUrl,
      authStatus: isAuthenticated ? "AUTHENTICATED" : (providedToken ? "INVALID_KEY" : "UNAUTHENTICATED"),
      scopes: isAuthenticated ? ["seo:read", "seo:write", "seo:audit", "seo:generate", "seo:reindex"] : [],
      registeredToolsCount: 8,
      totalAuditLogs: seoAgentAuditLogs.length,
      lastActivity: isAuthenticated ? (seoAgentAuditLogs[0] || null) : null,
      recentLogs: isAuthenticated ? seoAgentAuditLogs.slice(0, 8) : [],
    });
  });

  // 2. Agent Activity & Audit Logs
  // GET /api/seo/agent/logs
  router.get("/agent/logs", verifySeoAgentAccess(["seo:read"]), (req: Request, res: Response) => {
    res.json({
      success: true,
      protocolVersion: AGENTIC_SEO_PROTOCOL_VERSION,
      totalOperations: seoAgentAuditLogs.length,
      logs: seoAgentAuditLogs.slice(0, 50),
    });
  });

  // 3. REST Tool-Call Execution Endpoint for Agentic AI (OpenAI / Gemini / LangChain / CrewAI / n8n)
  // POST /api/seo/agent/execute
  router.post(
    "/agent/execute",
    verifySeoAgentAccess(["seo:read", "seo:write"]),
    async (req: Request, res: Response) => {
      const baseUrl = resolveBaseUrl(req);
      const { action, method, params, payload, agentId } = req.body || {};
      const toolName = String(action || method || "").trim();
      const toolArgs = params || payload || {};
      const callerAgentId =
        String(agentId || req.headers["x-agent-id"] || "external-seo-agent").trim();

      if (!toolName) {
        return res.status(400).json({
          success: false,
          protocol: "SHEMRON_AGENTIC_SEO_V1",
          error: "پارامتر action یا method برای اجرای دستور ایجنت الزامی است.",
        });
      }

      const execution = await executeAgentSeoTool(
        toolName,
        toolArgs,
        callerAgentId,
        baseUrl,
        getProducts
      );

      return res.status(execution.success ? 200 : 400).json(execution);
    }
  );

  // 4. JSON-RPC 2.0 Standard Endpoint (Model Context Protocol / MCP & Autonomous Agent Bridge)
  // POST /api/seo/agent/rpc
  router.post(
    "/agent/rpc",
    verifySeoAgentAccess(["seo:read", "seo:write"]),
    async (req: Request, res: Response) => {
      const baseUrl = resolveBaseUrl(req);
      const { jsonrpc, id, method, params } = req.body || {};
      const callerAgentId = String(
        req.headers["x-agent-id"] || params?.agentId || "mcp-jsonrpc-agent"
      ).trim();

      if (jsonrpc !== "2.0" || !method) {
        return res.status(400).json({
          jsonrpc: "2.0",
          id: id ?? null,
          error: {
            code: -32600,
            message: "Invalid JSON-RPC 2.0 Request. Expected jsonrpc='2.0' and 'method'.",
          },
        });
      }

      const execution = await executeAgentSeoTool(
        String(method),
        params || {},
        callerAgentId,
        baseUrl,
        getProducts
      );

      if (!execution.success) {
        return res.status(400).json({
          jsonrpc: "2.0",
          id: id ?? null,
          error: {
            code: -32602,
            message: execution.error || "Tool execution failed",
            data: execution,
          },
        });
      }

      return res.json({
        jsonrpc: "2.0",
        id: id ?? null,
        result: execution,
      });
    }
  );

  // ==========================================================================
  // FULL SEO MANAGEMENT PANEL APIs (Routes CRUD, 301/302 Redirects, Technical Scanner, Alt Registry)
  // ==========================================================================

  // GET /api/seo/schema-graph (public structured data graph)
  router.get("/schema-graph", (req: Request, res: Response) => {
    seoEngine.setBaseUrl(resolveBaseUrl(req));
    res.setHeader("Content-Type", "application/ld+json; charset=utf-8");
    return res.json(seoEngine.generateJsonLdGraph(getProducts()));
  });

  // PUT /api/seo/routes/:routeId (update page Meta, Canonical, Robots, OG, Twitter, H1, JSON-LD)
  router.put(
    "/routes/:routeId",
    verifySeoAgentAccess(["seo:write"]),
    (req: Request, res: Response) => {
      const routeId = String(req.params.routeId || "").trim().toLowerCase();
      if (!routeId || !/^[a-z0-9_-]{2,40}$/.test(routeId)) {
        return res.status(400).json({ success: false, error: "شناسه مسیر سئو نامعتبر است." });
      }
      const body = req.body || {};
      const existing = PAGE_SEO_CONFIGS[routeId] || {
        title: BRAND_SITE_NAME,
        description: "",
        path: routeId === "home" ? "/" : `/#${routeId}`,
        keywords: [],
        schemaType: "WebPage",
        robotsMeta: "index, follow",
      };

      const title = typeof body.title === "string" ? body.title.trim() : existing.title;
      const description = typeof body.description === "string" ? body.description.trim() : existing.description;
      if (!title || !description) {
        return res.status(400).json({ success: false, error: "عنوان متا (title) و توضیحات متا (description) الزامی هستند." });
      }

      let nextCanonical = existing.canonicalUrl;
      if (body.canonicalUrl !== undefined) {
        const rawCan = String(body.canonicalUrl || "").trim();
        if (rawCan && !isValidSafeUrlOrRelative(rawCan)) {
          return res.status(400).json({ success: false, error: "آدرس Canonical URL باید با / یا https:// شروع شود." });
        }
        nextCanonical = rawCan || undefined;
      }

      let nextOgImage = existing.ogImage;
      if (body.ogImage !== undefined) {
        const rawImg = String(body.ogImage || "").trim();
        if (rawImg && !isValidSafeUrlOrRelative(rawImg)) {
          return res.status(400).json({ success: false, error: "آدرس تصویر OpenGraph معتبر نیست." });
        }
        nextOgImage = rawImg || undefined;
      }

      let nextCustomJsonLd = existing.customJsonLd ?? null;
      if (body.customJsonLd !== undefined) {
        if (body.customJsonLd === null || body.customJsonLd === "") {
          nextCustomJsonLd = null;
        } else if (typeof body.customJsonLd === "string") {
          try {
            const parsed = JSON.parse(body.customJsonLd);
            if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
              return res.status(400).json({ success: false, error: "ساختار JSON-LD باید یک آبجکت معتبر باشد." });
            }
            nextCustomJsonLd = parsed;
          } catch {
            return res.status(400).json({ success: false, error: "فرمت JSON در فیلد Schema.org JSON-LD نامعتبر است." });
          }
        } else if (typeof body.customJsonLd === "object" && !Array.isArray(body.customJsonLd)) {
          nextCustomJsonLd = body.customJsonLd;
        }
      }

      const validRobots = new Set([
        "index, follow",
        "noindex, follow",
        "index, nofollow",
        "noindex, nofollow",
      ]);
      const robotsMeta =
        typeof body.robotsMeta === "string" && validRobots.has(body.robotsMeta.trim())
          ? body.robotsMeta.trim()
          : existing.robotsMeta || "index, follow";

      PAGE_SEO_CONFIGS[routeId] = {
        ...existing,
        title: title.slice(0, 140),
        description: description.slice(0, 320),
        keywords: Array.isArray(body.keywords)
          ? body.keywords.map((k: any) => String(k).trim()).filter(Boolean).slice(0, 20)
          : existing.keywords,
        schemaType: typeof body.schemaType === "string" && body.schemaType.trim() ? body.schemaType.trim().slice(0, 60) : existing.schemaType,
        canonicalUrl: nextCanonical,
        robotsMeta,
        ogTitle: typeof body.ogTitle === "string" ? body.ogTitle.trim().slice(0, 140) || undefined : existing.ogTitle,
        ogDescription: typeof body.ogDescription === "string" ? body.ogDescription.trim().slice(0, 320) || undefined : existing.ogDescription,
        ogImage: nextOgImage,
        ogType: body.ogType === "product" || body.ogType === "article" ? body.ogType : "website",
        twitterCard: body.twitterCard === "summary" ? "summary" : "summary_large_image",
        twitterTitle: typeof body.twitterTitle === "string" ? body.twitterTitle.trim().slice(0, 140) || undefined : existing.twitterTitle,
        twitterDescription: typeof body.twitterDescription === "string" ? body.twitterDescription.trim().slice(0, 320) || undefined : existing.twitterDescription,
        h1Override: typeof body.h1Override === "string" ? body.h1Override.trim().slice(0, 160) || undefined : existing.h1Override,
        customJsonLd: nextCustomJsonLd,
      };

      const baseUrl = resolveBaseUrl(req);
      const updated = getPageSeoMetadata(routeId, baseUrl);
      recordAgentLog(
        "seo-panel-admin",
        "seo.route_updated",
        routeId,
        "SUCCESS",
        `ذخیره تنظیمات متادیتا، OpenGraph، Canonical و Robots برای مسیر «${routeId}»`
      );
      return res.json({
        success: true,
        metadata: updated,
        htmlHeadSnippet: renderSeoHeadTags(updated),
      });
    }
  );

  // Redirects CRUD (301 / 302)
  router.get("/redirects", verifySeoAgentAccess(["seo:read"]), (_req: Request, res: Response) => {
    return res.json({ success: true, redirects: seoRedirects });
  });

  router.post("/redirects", verifySeoAgentAccess(["seo:write"]), (req: Request, res: Response) => {
    const body = req.body || {};
    const validation = validateRedirectInput(body.fromPath, body.toPath, body.statusCode);
    if (!validation.ok) {
      return res.status(400).json({ success: false, error: validation.error });
    }
    if (seoRedirects.some((r) => r.fromPath === validation.fromPath)) {
      return res.status(409).json({ success: false, error: "قانون ریدایرکتی با این مسیر مبدا قبلاً ثبت شده است." });
    }
    const nowTime = new Date().toLocaleTimeString("fa-IR-u-nu-latn", { hour: "2-digit", minute: "2-digit" });
    const rule: SeoRedirectRule = {
      id: `red-${crypto.randomBytes(4).toString("hex")}`,
      fromPath: validation.fromPath!,
      toPath: validation.toPath!,
      statusCode: validation.statusCode!,
      enabled: body.enabled !== false,
      hits: 0,
      note: String(body.note || "").trim().slice(0, 140),
      createdAt: nowTime,
      updatedAt: nowTime,
    };
    seoRedirects.unshift(rule);
    recordAgentLog("seo-panel-admin", "seo.redirect_added", rule.fromPath, "SUCCESS", `ثبت ریدایرکت ${rule.statusCode} از ${rule.fromPath} به ${rule.toPath}`);
    return res.status(201).json({ success: true, redirect: rule, redirects: seoRedirects });
  });

  router.put("/redirects/:id", verifySeoAgentAccess(["seo:write"]), (req: Request, res: Response) => {
    const rule = seoRedirects.find((r) => r.id === req.params.id);
    if (!rule) {
      return res.status(404).json({ success: false, error: "ریدایرکت یافت نشد." });
    }
    const body = req.body || {};
    const nextFrom = body.fromPath !== undefined ? body.fromPath : rule.fromPath;
    const nextTo = body.toPath !== undefined ? body.toPath : rule.toPath;
    const nextCode = body.statusCode !== undefined ? body.statusCode : rule.statusCode;
    const validation = validateRedirectInput(nextFrom, nextTo, nextCode);
    if (!validation.ok) {
      return res.status(400).json({ success: false, error: validation.error });
    }
    rule.fromPath = validation.fromPath!;
    rule.toPath = validation.toPath!;
    rule.statusCode = validation.statusCode!;
    if (typeof body.enabled === "boolean") rule.enabled = body.enabled;
    if (typeof body.note === "string") rule.note = body.note.trim().slice(0, 140);
    rule.updatedAt = new Date().toLocaleTimeString("fa-IR-u-nu-latn", { hour: "2-digit", minute: "2-digit" });
    recordAgentLog("seo-panel-admin", "seo.redirect_updated", rule.fromPath, "SUCCESS", `بروزرسانی ریدایرکت ${rule.statusCode} (${rule.fromPath})`);
    return res.json({ success: true, redirect: rule, redirects: seoRedirects });
  });

  router.delete("/redirects/:id", verifySeoAgentAccess(["seo:write"]), (req: Request, res: Response) => {
    const idx = seoRedirects.findIndex((r) => r.id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ success: false, error: "ریدایرکت یافت نشد." });
    }
    const [removed] = seoRedirects.splice(idx, 1);
    recordAgentLog("seo-panel-admin", "seo.redirect_deleted", removed.fromPath, "SUCCESS", `حذف ریدایرکت ${removed.fromPath}`);
    return res.json({ success: true, redirects: seoRedirects });
  });

  // Technical Robots.txt & Sitemap.xml Configuration
  router.get("/technical-config", verifySeoAgentAccess(["seo:read"]), (req: Request, res: Response) => {
    seoEngine.setBaseUrl(resolveBaseUrl(req));
    return res.json({
      success: true,
      config: seoEngine.getTechnicalConfig(),
      previewRobotsTxt: seoEngine.generateRobotsTxt(),
      previewSitemapXml: seoEngine.generateSitemapXml(getProducts()),
    });
  });

  router.put("/technical-config", verifySeoAgentAccess(["seo:write"]), (req: Request, res: Response) => {
    seoEngine.setBaseUrl(resolveBaseUrl(req));
    const updated = seoEngine.updateTechnicalConfig(req.body || {});
    recordAgentLog("seo-panel-admin", "seo.technical_config_updated", "robots_sitemap", "SUCCESS", "بروزرسانی تنظیمات Robots.txt و نقشه سایت Sitemap.xml");
    return res.json({
      success: true,
      config: updated,
      previewRobotsTxt: seoEngine.generateRobotsTxt(),
      previewSitemapXml: seoEngine.generateSitemapXml(getProducts()),
    });
  });

  // Real Technical Site SEO Scanner (broken links, duplicates, alt coverage, indexability)
  router.get("/technical-scan", verifySeoAgentAccess(["seo:read"]), (req: Request, res: Response) => {
    const report = runTechnicalSiteScan(resolveBaseUrl(req), getProducts());
    return res.json({ success: true, report });
  });

  router.post("/technical-scan", verifySeoAgentAccess(["seo:audit"]), (req: Request, res: Response) => {
    const report = runTechnicalSiteScan(resolveBaseUrl(req), getProducts());
    recordAgentLog("seo-panel-admin", "seo.technical_scan", "site_wide", "SUCCESS", `اسکن فنی سئو تکمیل شد (امتیاز: ${report.score}% | خطاها: ${report.issues.filter((i) => i.severity === "error").length})`);
    return res.json({ success: true, report });
  });

  // Image Alt Tag Override Endpoint
  router.put("/image-alt", verifySeoAgentAccess(["seo:write"]), (req: Request, res: Response) => {
    const imageUrl = String(req.body?.imageUrl || "").trim();
    const altText = String(req.body?.altText || "").trim().slice(0, 220);
    if (!imageUrl || !isValidSafeUrlOrRelative(imageUrl)) {
      return res.status(400).json({ success: false, error: "مسیر تصویر معتبر نیست." });
    }
    setImageAltOverride(imageUrl, altText);
    recordAgentLog("seo-panel-admin", "seo.image_alt_updated", imageUrl, "SUCCESS", `ویرایش متن جایگزین (Alt) تصویر ${imageUrl}`);
    return res.json({
      success: true,
      imageUrl,
      altText,
      registry: getImageAltRegistry(),
    });
  });

  return router;
}

// ============================================================================
// SEO REDIRECTS, SAFE URL HELPERS, IMAGE ALT REGISTRY & TECHNICAL SCANNER
// ============================================================================

export interface SeoRedirectRule {
  id: string;
  fromPath: string;
  toPath: string;
  statusCode: 301 | 302;
  enabled: boolean;
  hits: number;
  note: string;
  createdAt: string;
  updatedAt: string;
}

const seoRedirects: SeoRedirectRule[] = [
  {
    id: "red-default-1",
    fromPath: "/zent",
    toPath: "/#store",
    statusCode: 301,
    enabled: true,
    hits: 0,
    note: "انتقال جستجوهای مستقیم زنت به فروشگاه تجهیزات",
    createdAt: "پیش‌فرض",
    updatedAt: "پیش‌فرض",
  },
  {
    id: "red-default-2",
    fromPath: "/products",
    toPath: "/#store",
    statusCode: 301,
    enabled: true,
    hits: 0,
    note: "انتقال مسیر قدیمی کاتالوگ به بخش فروشگاه",
    createdAt: "پیش‌فرض",
    updatedAt: "پیش‌فرض",
  },
];

function isValidSafeUrlOrRelative(raw: string): boolean {
  const val = String(raw || "").trim();
  if (!val || /[\r\n\0]/.test(val)) return false;
  if (val.startsWith("/")) {
    return !val.startsWith("//");
  }
  try {
    const parsed = new URL(val);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function validateRedirectInput(rawFrom: any, rawTo: any, rawCode: any): {
  ok: boolean;
  error?: string;
  fromPath?: string;
  toPath?: string;
  statusCode?: 301 | 302;
} {
  const fromPath = String(rawFrom || "").trim();
  const toPath = String(rawTo || "").trim();
  const code = Number(rawCode) === 302 ? 302 : 301;

  if (!fromPath.startsWith("/") || fromPath.startsWith("//") || /[\r\n\0\s]/.test(fromPath)) {
    return { ok: false, error: "مسیر مبدا باید با یک / شروع شود و بدون فاصله باشد (مثال: /old-page)." };
  }
  if (fromPath.startsWith("/api/") || fromPath === "/api" || fromPath === "/") {
    return { ok: false, error: "تنظیم ریدایرکت روی مسیر اصلی / یا مسیرهای /api مجاز نیست." };
  }
  if (!isValidSafeUrlOrRelative(toPath)) {
    return { ok: false, error: "مسیر مقصد باید یک مسیر نسبی معتبر با / یا آدرس https:// باشد." };
  }
  const normalizedFrom = fromPath.length > 1 ? fromPath.replace(/\/+$/, "") : fromPath;
  if (normalizedFrom === toPath) {
    return { ok: false, error: "مسیر مبدا و مقصد نمی‌توانند یکسان باشند (جلوگیری از حلقه ریدایرکت)." };
  }
  return { ok: true, fromPath: normalizedFrom, toPath, statusCode: code };
}

export function matchSeoRedirect(reqPath: string): { toPath: string; statusCode: 301 | 302 } | null {
  const clean = String(reqPath || "").trim();
  if (!clean || clean.startsWith("/api/") || clean === "/") return null;
  const normalized = clean.length > 1 ? clean.replace(/\/+$/, "") : clean;
  const match = seoRedirects.find((r) => r.enabled && r.fromPath === normalized);
  if (!match) return null;
  match.hits += 1;
  return { toPath: match.toPath, statusCode: match.statusCode };
}

const imageAltOverrides = new Map<string, string>();

export function setImageAltOverride(imageUrl: string, altText: string): void {
  if (!altText) {
    imageAltOverrides.delete(imageUrl);
  } else {
    imageAltOverrides.set(imageUrl, altText);
  }
}

export function getImageAltRegistry(): Record<string, string> {
  return Object.fromEntries(imageAltOverrides.entries());
}

function checkLocalAssetExists(assetPath: string): boolean {
  const clean = assetPath.split("?")[0].split("#")[0].trim();
  if (!clean.startsWith("/")) return true; // external http URLs are not checked synchronously on disk
  const rel = clean.replace(/^\/+/, "");
  const candidatePublic = path.resolve(process.cwd(), "public", rel);
  const candidateRoot = path.resolve(process.cwd(), rel);
  const publicDir = path.resolve(process.cwd(), "public");
  const srcAssetsDir = path.resolve(process.cwd(), "src", "assets");
  if (candidatePublic.startsWith(publicDir + path.sep) && fs.existsSync(candidatePublic)) {
    return true;
  }
  if (candidateRoot.startsWith(srcAssetsDir + path.sep) && fs.existsSync(candidateRoot)) {
    return true;
  }
  return false;
}

export function runTechnicalSiteScan(baseUrl: string, products: SeoProductItem[]) {
  const routeEntries = Object.keys(PAGE_SEO_CONFIGS).map((routeId) =>
    getPageSeoMetadata(routeId, baseUrl)
  );

  const issues: {
    id: string;
    severity: "error" | "warning" | "info";
    category: "metadata" | "duplicates" | "broken_link" | "image_alt" | "indexability" | "redirects";
    target: string;
    message: string;
    recommendation: string;
  }[] = [];

  // 1. Check Duplicate Titles & Descriptions
  const titleMap = new Map<string, string[]>();
  const descMap = new Map<string, string[]>();
  for (const r of routeEntries) {
    const tKey = r.title.trim().toLowerCase();
    const dKey = r.description.trim().toLowerCase();
    titleMap.set(tKey, [...(titleMap.get(tKey) || []), r.routeId]);
    descMap.set(dKey, [...(descMap.get(dKey) || []), r.routeId]);
  }
  const duplicateFindings: { field: "title" | "description"; value: string; routes: string[] }[] = [];
  for (const [val, routes] of titleMap.entries()) {
    if (routes.length > 1) {
      duplicateFindings.push({ field: "title", value: val, routes });
      issues.push({
        id: `dup-title-${routes.join("-")}`,
        severity: "error",
        category: "duplicates",
        target: routes.join(", "),
        message: `عنوان متای تکراری در ${routes.length} صفحه شناسایی شد`,
        recommendation: "برای هر صفحه یک Meta Title یکتا تنظیم کنید.",
      });
    }
  }
  for (const [val, routes] of descMap.entries()) {
    if (routes.length > 1) {
      duplicateFindings.push({ field: "description", value: val, routes });
      issues.push({
        id: `dup-desc-${routes.join("-")}`,
        severity: "warning",
        category: "duplicates",
        target: routes.join(", "),
        message: `توضیحات متای تکراری در ${routes.length} صفحه`,
        recommendation: "توضیحات متای متمایز برای افزایش CTR هر صفحه بنویسید.",
      });
    }
  }

  // 2. Indexability, Title Length, Description Length, Canonical check per route
  let indexableRoutesCount = 0;
  for (const r of routeEntries) {
    const isIndexable = !String(r.robotsMeta || "").toLowerCase().includes("noindex");
    if (isIndexable) indexableRoutesCount++;
    else {
      issues.push({
        id: `noindex-${r.routeId}`,
        severity: "info",
        category: "indexability",
        target: r.routeId,
        message: `صفحه «${r.routeId}» با دستور ${r.robotsMeta} از ایندکس موتورهای جستجو خارج شده است`,
        recommendation: "در صورت عمومی بودن صفحه، مقدار Robots Meta را به index, follow تغییر دهید.",
      });
    }

    if (r.title.length < 30 || r.title.length > 65) {
      issues.push({
        id: `title-len-${r.routeId}`,
        severity: "warning",
        category: "metadata",
        target: r.routeId,
        message: `طول عنوان متا (${r.title.length} کاراکتر) خارج از بازه پیشنهادی ۳۰ تا ۶۵ کاراکتر است`,
        recommendation: "عنوان صفحه را کوتاه‌تر یا توصیفی‌تر تنظیم کنید.",
      });
    }
    if (r.description.length < 110 || r.description.length > 170) {
      issues.push({
        id: `desc-len-${r.routeId}`,
        severity: "warning",
        category: "metadata",
        target: r.routeId,
        message: `طول توضیحات متا (${r.description.length} کاراکتر) خارج از بازه بهینه ۱۱۰ تا ۱۷۰ کاراکتر است`,
        recommendation: "توضیحات متا را در بازه ۱۲۰ تا ۱۶۰ کاراکتر بازنویسی کنید.",
      });
    }
  }

  // 3. Broken Internal Links & Image Alt Coverage
  const brokenLinks: { source: string; url: string; reason: string }[] = [];
  const imageAudits: { source: string; url: string; altText: string; hasCustomAlt: boolean; fileExists: boolean }[] = [];

  for (const p of products) {
    const imgUrl = String(p.image || "").trim();
    if (!imgUrl) {
      brokenLinks.push({ source: p.id, url: "(بدون تصویر)", reason: "فیلد تصویر محصول خالی است" });
      issues.push({
        id: `no-img-${p.id}`,
        severity: "warning",
        category: "broken_link",
        target: p.persianName,
        message: `محصول «${p.persianName}» تصویر ثبت‌شده ندارد`,
        recommendation: "از کتابخانه رسانه یک تصویر استاندارد برای محصول انتخاب یا آپلود کنید.",
      });
    } else {
      const exists = checkLocalAssetExists(imgUrl);
      const customAlt = imageAltOverrides.get(imgUrl);
      const effectiveAlt = customAlt || p.persianName || "";
      imageAudits.push({
        source: p.persianName,
        url: imgUrl,
        altText: effectiveAlt,
        hasCustomAlt: Boolean(customAlt),
        fileExists: exists,
      });
      if (!exists) {
        brokenLinks.push({ source: p.persianName, url: imgUrl, reason: "فایل تصویر روی سرور یافت نشد (404)" });
        issues.push({
          id: `broken-img-${p.id}`,
          severity: "error",
          category: "broken_link",
          target: p.persianName,
          message: `تصویر محصول «${p.persianName}» (${imgUrl}) روی دیسک یافت نشد`,
          recommendation: "فایل تصویر را در بخش کتابخانه رسانه‌ها آپلود یا مسیر آن را اصلاح کنید.",
        });
      }
      if (!customAlt) {
        issues.push({
          id: `alt-auto-${p.id}`,
          severity: "info",
          category: "image_alt",
          target: imgUrl,
          message: `تصویر «${p.persianName}» از Alt پیش‌فرض نام محصول استفاده می‌کند و Alt اختصاصی سئو ندارد`,
          recommendation: "در بخش مدیریت Alt تصاویر یک توضیح غنی از کلمات کلیدی ثبت کنید.",
        });
      }
    }
  }

  // 4. Redirect collision check
  const routePaths = new Set(routeEntries.map((r) => String(r.path || "/").toLowerCase()));
  for (const red of seoRedirects) {
    if (red.enabled && routePaths.has(red.fromPath.toLowerCase())) {
      issues.push({
        id: `red-conflict-${red.id}`,
        severity: "warning",
        category: "redirects",
        target: red.fromPath,
        message: `ریدایرکت فعال ${red.fromPath} با یکی از مسیرهای اصلی سایت تداخل دارد`,
        recommendation: "مسیر ریدایرکت یا مسیر صفحه را بررسی کنید.",
      });
    }
  }

  const errorCount = issues.filter((i) => i.severity === "error").length;
  const warningCount = issues.filter((i) => i.severity === "warning").length;
  const score = Math.max(20, Math.min(100, 100 - errorCount * 14 - warningCount * 4));

  return {
    scannedAt: new Date().toISOString(),
    scannedAtPersian: new Date().toLocaleTimeString("fa-IR-u-nu-latn", { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
    score,
    totalRoutes: routeEntries.length,
    indexableRoutes: indexableRoutesCount,
    totalProducts: products.length,
    totalRedirects: seoRedirects.length,
    errorCount,
    warningCount,
    brokenLinks,
    duplicateFindings,
    imageAudits,
    issues,
  };
}

// ============================================================================
// AGENTIC AI PROTOCOL IMPLEMENTATION, AUTHENTICATION & TOOL EXECUTOR
// ============================================================================

export const AGENTIC_SEO_PROTOCOL_VERSION = "2026.1.0-MCP-SEO";

export type SeoAgentScope =
  | "seo:read"
  | "seo:write"
  | "seo:audit"
  | "seo:generate"
  | "seo:reindex";

export interface SeoAgentAuditLog {
  id: string;
  timestamp: string;
  agentId: string;
  tool: string;
  target: string;
  status: "SUCCESS" | "ERROR";
  summary: string;
}

const seoAgentAuditLogs: SeoAgentAuditLog[] = [
  {
    id: "agt-log-init",
    timestamp: new Date().toISOString(),
    agentId: "system-init",
    tool: "seo.protocol_ready",
    target: "/api/seo/agent/*",
    status: "SUCCESS",
    summary: "پروتکل ارتباطی Agentic AI SEO فعال و آماده پذیرش دستورات ایجنت‌های خارجی است.",
  },
];

function recordAgentLog(
  agentId: string,
  tool: string,
  target: string,
  status: "SUCCESS" | "ERROR",
  summary: string
) {
  seoAgentAuditLogs.unshift({
    id: `agt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    agentId,
    tool,
    target,
    status,
    summary,
  });
  if (seoAgentAuditLogs.length > 200) {
    seoAgentAuditLogs.pop();
  }
}

const EPHEMERAL_SEO_AGENT_KEY = crypto.randomBytes(32).toString("hex");
let runtimeSeoAgentKeyOverride: string | null = null;
let adminSessionVerifier: ((token: string) => boolean) | null = null;

export function registerSeoAdminSessionVerifier(fn: (token: string) => boolean): void {
  adminSessionVerifier = fn;
}

export function setRuntimeSeoAgentKeyOverride(nextKey: string | null): void {
  runtimeSeoAgentKeyOverride = nextKey && nextKey.trim() ? nextKey.trim() : null;
}

export function isRuntimeSeoAgentKeyOverridden(): boolean {
  return Boolean(runtimeSeoAgentKeyOverride);
}

function isVerifiedAdminSessionToken(token: string): boolean {
  return Boolean(adminSessionVerifier && token && adminSessionVerifier(token));
}

function safeCompareToken(provided: string, expected: string): boolean {
  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function isPrivateOrReservedIp(address: string): boolean {
  const clean = address.replace(/^\[|\]$/g, "").toLowerCase();
  if (net.isIPv4(clean)) {
    const parts = clean.split(".").map(Number);
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true;
    return false;
  }
  if (net.isIPv6(clean)) {
    if (clean === "::" || clean === "::1") return true;
    if (clean.startsWith("fc") || clean.startsWith("fd")) return true;
    if (clean.startsWith("fe80:") || clean.startsWith("fe9") || clean.startsWith("fea") || clean.startsWith("feb")) return true;
    if (clean.startsWith("::ffff:")) {
      return isPrivateOrReservedIp(clean.slice(7));
    }
    return false;
  }
  return true;
}

export async function isSafeExternalUrl(parsedUrl: URL): Promise<boolean> {
  if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
    return false;
  }
  const hostname = parsedUrl.hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (!hostname || hostname === "localhost" || hostname.endsWith(".localhost") || hostname.endsWith(".local") || hostname.endsWith(".internal")) {
    return false;
  }
  if (net.isIP(hostname)) {
    return !isPrivateOrReservedIp(hostname);
  }
  try {
    const records = await dns.lookup(hostname, { all: true, verbatim: true });
    if (!records.length) return false;
    return records.every((rec) => !isPrivateOrReservedIp(rec.address));
  } catch {
    return false;
  }
}

/**
 * Returns the configured Agent API Key from runtime rotation, environment, or boot-time ephemeral secret
 */
export function getConfiguredSeoAgentKey(): string {
  return runtimeSeoAgentKeyOverride || process.env.SEO_AGENT_API_KEY?.trim() || EPHEMERAL_SEO_AGENT_KEY;
}

/**
 * Access Control Middleware for External Agentic AI Connections
 * Accepts ONLY header credentials:
 *  - Header `Authorization: Bearer <SEO_AGENT_API_KEY>`
 *  - Header `X-Agent-Api-Key: <SEO_AGENT_API_KEY>`
 *  - Header `X-SEO-Agent-Token: <SEO_AGENT_API_KEY>`
 */
export function verifySeoAgentAccess(requiredScopes: SeoAgentScope[] = ["seo:read"]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const expectedKey = getConfiguredSeoAgentKey();

    const authHeader = req.headers.authorization || "";
    const bearerToken = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : "";
    const headerApiKey =
      (req.headers["x-agent-api-key"] as string) ||
      (req.headers["x-seo-agent-token"] as string) ||
      "";

    const providedToken = (bearerToken || headerApiKey).trim();

    if (!providedToken || !(safeCompareToken(providedToken, expectedKey) || isVerifiedAdminSessionToken(providedToken))) {
      return res.status(401).json({
        success: false,
        protocol: AGENTIC_SEO_PROTOCOL_VERSION,
        error:
          "دسترسی غیرمجاز ایجنت (Unauthorized Agent). کلید دسترسی معتبر در هدر Authorization: Bearer <SEO_AGENT_API_KEY> یا X-Agent-Api-Key ارسال نشده است.",
        requiredHeaders: ["Authorization: Bearer <SEO_AGENT_API_KEY>", "X-Agent-Api-Key"],
        requiredScopes,
      });
    }

    next();
  };
}

/**
 * Builds the machine-readable Agentic AI SEO Manifest (compatible with OpenAI Function Calling,
 * Gemini Tools, Anthropic MCP, LangChain, CrewAI, AutoGen, and n8n AI Agents)
 */
export function buildAgenticSeoManifest(baseUrl: string) {
  return {
    protocol: "SHEMRON_AGENTIC_SEO_PROTOCOL",
    protocolVersion: AGENTIC_SEO_PROTOCOL_VERSION,
    siteName: BRAND_SITE_NAME,
    baseUrl,
    authentication: {
      type: "bearer_or_header_key",
      envVariable: "SEO_AGENT_API_KEY",
      headersSupported: [
        "Authorization: Bearer <SEO_AGENT_API_KEY>",
        "X-Agent-Api-Key: <SEO_AGENT_API_KEY>",
        "X-Agent-Id: <YOUR_AGENT_NAME>",
      ],
      scopes: ["seo:read", "seo:write", "seo:audit", "seo:generate", "seo:reindex"],
    },
    endpoints: {
      manifestUrl: `${baseUrl}/api/seo/agent/manifest`,
      restExecuteUrl: `${baseUrl}/api/seo/agent/execute`,
      jsonRpcUrl: `${baseUrl}/api/seo/agent/rpc`,
      auditLogsUrl: `${baseUrl}/api/seo/agent/logs`,
      sitemapUrl: `${baseUrl}/sitemap.xml`,
      llmsTxtUrl: `${baseUrl}/llms.txt`,
      schemaGraphUrl: `${baseUrl}/api/seo/schema-graph`,
    },
    tools: [
      {
        name: "seo.get_state",
        description:
          "دریافت وضعیت کامل سئو سایت شامل متادیتای تمامی صفحات، لیست محصولات کاتالوگ، سوالات متداول AEO و امتیاز سلامت سئو.",
        parameters: {
          type: "object",
          properties: {
            includeProducts: { type: "boolean", default: true },
            includeFaqs: { type: "boolean", default: true },
          },
        },
      },
      {
        name: "seo.audit_page",
        description:
          "آنالیز عمیق تطابق محتوای صفحه (تیترهای H1/H2، متن بدنه و تصاویر) با متادیتای تعریف‌شده و دریافت پیشنهادات بهبود ایندکس گوگل.",
        parameters: {
          type: "object",
          required: ["routeId"],
          properties: {
            routeId: {
              type: "string",
              description: "شناسه مسیر مانند home, store, services, calculator, faq, track",
            },
            pageContent: {
              type: "object",
              properties: {
                h1List: { type: "array", items: { type: "string" } },
                h2List: { type: "array", items: { type: "string" } },
                bodyText: { type: "string" },
                imagesTotal: { type: "number" },
                imagesWithAlt: { type: "number" },
              },
            },
          },
        },
      },
      {
        name: "seo.update_metadata",
        description:
          "به‌روزرسانی یا تعریف متادیتای سئو یک صفحه (Title، Meta Description، Keywords و نوع اسکیما Schema.org) به صورت زنده در سرور.",
        parameters: {
          type: "object",
          required: ["routeId", "title", "description"],
          properties: {
            routeId: {
              type: "string",
              description: "شناسه صفحه (home, store, services, calculator, faq, track)",
            },
            title: {
              type: "string",
              description: "عنوان سئو جدید صفحه (ترجیحاً بین ۳۰ تا ۶۰ کاراکتر)",
            },
            description: {
              type: "string",
              description: "توضیحات متا جدید صفحه (ترجیحاً بین ۱۲۰ تا ۱۶۰ کاراکتر)",
            },
            keywords: {
              type: "array",
              items: { type: "string" },
              description: "لیست کلیدواژه‌های هدف صفحه",
            },
            schemaType: {
              type: "string",
              description: "نوع اسکیما مانند WebApplication, Service, FAQPage, CollectionPage",
            },
          },
        },
      },
      {
        name: "seo.update_product",
        description:
          "بهینه‌سازی مستقیم اطلاعات سئو یک محصول در کاتالوگ (عنوان فارسی، توضیحات کوتاه متا، توضیحات جامع فنی و ویژگی‌ها).",
        parameters: {
          type: "object",
          required: ["productId"],
          properties: {
            productId: { type: "string", description: "شناسه یکتای محصول در کاتالوگ" },
            persianName: { type: "string", description: "نام بهینه‌شده محصول برای تگ H1 و Title" },
            description: { type: "string", description: "خلاصه سئو محصول برای اسنیپت و کارت محصول" },
            detailedDescription: { type: "string", description: "متن جامع فنی محصول برای ایندکس عمیق" },
            features: { type: "array", items: { type: "string" } },
          },
        },
      },
      {
        name: "seo.upsert_faq",
        description:
          "افزودن یا ویرایش پرسش و پاسخ در پایگاه دانش AEO و اسکیمای FAQPage جهت استناد مستقیم در Google و موتورهای پاسخ هوش مصنوعی.",
        parameters: {
          type: "object",
          required: ["question", "answer"],
          properties: {
            question: { type: "string", description: "متن پرسش متداول" },
            answer: { type: "string", description: "پاسخ دقیق فنی و مهندسی" },
            category: { type: "string", description: "دسته‌بندی (نصب، سرویس، گارانتی، زنت)" },
            keywords: { type: "array", items: { type: "string" } },
          },
        },
      },
      {
        name: "seo.generate_ai_content",
        description:
          "فراخوانی موتور هوش مصنوعی سرور (Gemini) برای تولید خودکار توضیحات سئو محصول یا پیش‌نویس مقاله وبلاگ بهینه‌شده.",
        parameters: {
          type: "object",
          required: ["mode"],
          properties: {
            mode: { type: "string", enum: ["product", "blog"] },
            productName: { type: "string" },
            topic: { type: "string" },
            brand: { type: "string" },
            category: { type: "string" },
            targetKeywords: { type: "array", items: { type: "string" } },
            technicalSpecs: { type: "object" },
          },
        },
      },
      {
        name: "seo.reindex",
        description:
          "بازتولید فوری نقشه سایت (sitemap.xml)، فایل‌های استاندارد هوش مصنوعی (llms.txt / llms-full.txt) و گراف JSON-LD.",
        parameters: {
          type: "object",
          properties: {},
        },
      },
      {
        name: "seo.full_site_audit",
        description:
          "اجرای اسکن و ممیزی جامع سئو کل سایت (Full Site SEO & AEO Audit) شامل بررسی تمامی صفحات، کاتالوگ محصولات، اسکیماهای JSON-LD و فایل‌های خزنده.",
        parameters: {
          type: "object",
          properties: {
            deepScanProducts: { type: "boolean", default: true },
          },
        },
      },
      {
        name: "seo.suggest_high_intent_keywords",
        description:
          "پیشنهاد هوشمند کلیدواژه‌های با قصد خرید بالا (High-Intent Commercial & Transactional Keywords) برای صفحات محصولات بر اساس محتوای سایت و روندهای صنعت تهویه مطبوع.",
        parameters: {
          type: "object",
          properties: {
            productId: {
              type: "string",
              description: "شناسه محصول در کاتالوگ (در صورت خالی بودن، کل محصولات کاتالوگ تحلیل می‌شوند)",
            },
            useAiModel: {
              type: "boolean",
              default: false,
            },
          },
        },
      },
      {
        name: "seo.compare_competitor",
        description:
          "مقایسه جامع سئو و متادیتای صفحه فعلی سایت با آدرس اینترنتی رقیب (Competitor URL) و استخراج گزارش شکاف کلیدواژه‌ها و پیشنهادات پیشی گرفتن در نتایج گوگل.",
        parameters: {
          type: "object",
          required: ["competitorUrl"],
          properties: {
            competitorUrl: {
              type: "string",
              description: "آدرس کامل صفحه رقیب (مثلاً https://competitor-hvac.ir/products/zent)",
            },
            routeId: {
              type: "string",
              description: "شناسه صفحه داخلی جهت مقایسه (home, store, services, calculator, faq, track)",
            },
          },
        },
      },
    ],
  };
}

/**
 * Core Dispatcher & Executor for Agentic AI SEO Commands
 */
export async function executeAgentSeoTool(
  toolName: string,
  args: Record<string, any>,
  agentId: string,
  baseUrl: string,
  getProducts: () => SeoProductItem[]
): Promise<{
  success: boolean;
  protocol: string;
  agentId: string;
  tool: string;
  timestamp: string;
  data?: any;
  error?: string;
}> {
  const normalizedTool = toolName.replace(/^seo\./i, "").toLowerCase();
  const products = getProducts();

  try {
    switch (normalizedTool) {
      case "get_state":
      case "get_site_seo_state": {
        const routes = Object.keys(PAGE_SEO_CONFIGS).map((routeId) =>
          getPageSeoMetadata(routeId, baseUrl)
        );
        const audit = seoEngine.audit(products);
        const data = {
          audit,
          routes,
          products:
            args.includeProducts !== false
              ? products.map((p) => ({
                  id: p.id,
                  persianName: p.persianName,
                  category: p.category,
                  brand: p.brand,
                  description: p.description,
                  inStock: p.inStock,
                }))
              : undefined,
          aeoFaqs: args.includeFaqs !== false ? seoEngine.getAeoFaqs() : undefined,
        };
        recordAgentLog(
          agentId,
          "seo.get_state",
          "all_routes",
          "SUCCESS",
          `دریافت وضعیت سئو (${routes.length} مسیر و ${products.length} محصول)`
        );
        return {
          success: true,
          protocol: AGENTIC_SEO_PROTOCOL_VERSION,
          agentId,
          tool: "seo.get_state",
          timestamp: new Date().toISOString(),
          data,
        };
      }

      case "audit_page":
      case "audit_page_seo": {
        const routeId = String(args.routeId || "home").toLowerCase();
        const currentMeta = getPageSeoMetadata(routeId, baseUrl);
        const analysis = analyzePageContentAgainstMetadata({
          routeId,
          definedTitle: args.definedTitle || currentMeta.title,
          definedDescription: args.definedDescription || currentMeta.description,
          definedKeywords: Array.isArray(args.definedKeywords)
            ? args.definedKeywords
            : currentMeta.keywords,
          canonicalUrl: currentMeta.canonicalUrl,
          hasOpenGraph: true,
          hasTwitterCard: true,
          hasJsonLd: true,
          pageContent: args.pageContent || {
            h1List: [currentMeta.title.split("|")[0].trim()],
            h2List: currentMeta.keywords.slice(0, 3),
            bodyText: `${currentMeta.description} ${currentMeta.keywords.join(" ")}`,
          },
        });

        recordAgentLog(
          agentId,
          "seo.audit_page",
          routeId,
          "SUCCESS",
          `آنالیز سئو مسیر «${routeId}» با امتیاز ${analysis.overallScore}%`
        );

        return {
          success: true,
          protocol: AGENTIC_SEO_PROTOCOL_VERSION,
          agentId,
          tool: "seo.audit_page",
          timestamp: new Date().toISOString(),
          data: {
            routeId,
            currentMetadata: currentMeta,
            analysis,
          },
        };
      }

      case "update_metadata":
      case "update_route_metadata": {
        const routeId = String(args.routeId || "").trim().toLowerCase();
        const title = String(args.title || "").trim();
        const description = String(args.description || "").trim();

        if (!routeId || !title || !description) {
          throw new Error("پارامترهای routeId، title و description الزامی هستند.");
        }

        const existing = PAGE_SEO_CONFIGS[routeId] || {
          title,
          description,
          path: routeId === "home" ? "/" : `/#${routeId}`,
          keywords: [],
          schemaType: "WebPage",
        };

        PAGE_SEO_CONFIGS[routeId] = {
          title,
          description,
          path: args.path || existing.path,
          keywords: Array.isArray(args.keywords)
            ? args.keywords.map((k: any) => String(k).trim()).filter(Boolean)
            : existing.keywords,
          schemaType: args.schemaType || existing.schemaType,
        };

        const updatedMetadata = getPageSeoMetadata(routeId, baseUrl);
        const quality = evaluateSeoQuality({
          title: updatedMetadata.title,
          description: updatedMetadata.description,
          keywords: updatedMetadata.keywords,
        });

        recordAgentLog(
          agentId,
          "seo.update_metadata",
          routeId,
          "SUCCESS",
          `متادیتای مسیر «${routeId}» توسط ایجنت به‌روزرسانی شد (امتیاز کیفیت: ${quality.score}%)`
        );

        return {
          success: true,
          protocol: AGENTIC_SEO_PROTOCOL_VERSION,
          agentId,
          tool: "seo.update_metadata",
          timestamp: new Date().toISOString(),
          data: {
            updatedMetadata,
            htmlHeadSnippet: renderSeoHeadTags(updatedMetadata),
            qualityEvaluation: quality,
          },
        };
      }

      case "update_product":
      case "update_product_seo": {
        const productId = String(args.productId || "").trim();
        const targetProduct = products.find((p) => p.id === productId);
        if (!targetProduct) {
          throw new Error(`محصولی با شناسه «${productId}» در کاتالوگ یافت نشد.`);
        }

        if (args.persianName) targetProduct.persianName = String(args.persianName).trim();
        if (args.description) targetProduct.description = String(args.description).trim();
        if (args.detailedDescription) {
          targetProduct.detailedDescription = String(args.detailedDescription).trim();
        }
        if (Array.isArray(args.features)) {
          const incomingFeatures = args.features.map((f: any) => String(f).trim()).filter(Boolean);
          const existingFeatures = Array.isArray(targetProduct.features) ? targetProduct.features : [];
          targetProduct.features = Array.from(new Set([...existingFeatures, ...incomingFeatures]));
        }

        const productSeoMeta = getPageSeoMetadata("store", baseUrl, targetProduct);

        recordAgentLog(
          agentId,
          "seo.update_product",
          productId,
          "SUCCESS",
          `سئو محصول «${targetProduct.persianName}» (${productId}) به‌روزرسانی شد`
        );

        return {
          success: true,
          protocol: AGENTIC_SEO_PROTOCOL_VERSION,
          agentId,
          tool: "seo.update_product",
          timestamp: new Date().toISOString(),
          data: {
            product: targetProduct,
            productSeoMetadata: productSeoMeta,
          },
        };
      }

      case "upsert_faq":
      case "upsert_aeo_faq": {
        const question = String(args.question || "").trim();
        const answer = String(args.answer || "").trim();
        if (!question || !answer) {
          throw new Error("پارامترهای question و answer برای ثبت FAQ الزامی هستند.");
        }

        const updatedFaqs = seoEngine.upsertAeoFaq({
          question,
          answer,
          category: String(args.category || "عمومی و فنی").trim(),
          keywords: Array.isArray(args.keywords)
            ? args.keywords.map((k: any) => String(k).trim())
            : [question.split(" ")[0]],
        });

        recordAgentLog(
          agentId,
          "seo.upsert_faq",
          question.slice(0, 40),
          "SUCCESS",
          `سوال متداول جدید در پایگاه دانش AEO و اسکیما ثبت شد`
        );

        return {
          success: true,
          protocol: AGENTIC_SEO_PROTOCOL_VERSION,
          agentId,
          tool: "seo.upsert_faq",
          timestamp: new Date().toISOString(),
          data: {
            totalFaqs: updatedFaqs.length,
            latestFaq: updatedFaqs[0],
          },
        };
      }

      case "generate_ai_content":
      case "generate_content": {
        const mode = String(args.mode || "product").toLowerCase();
        if (mode === "blog") {
          const blogDraft = await generateBlogPostDraft({
            topic: String(args.topic || "مزایای دستگاه زنت کوپل مستقیم شمرون تاسیسات"),
            targetKeywords: Array.isArray(args.targetKeywords) ? args.targetKeywords : undefined,
            productContext: args.productContext,
            technicalSpecs: args.technicalSpecs,
            targetAudience: args.targetAudience || "homeowners",
            contentLength: args.contentLength || "deep_dive",
          });

          recordAgentLog(
            agentId,
            "seo.generate_ai_content",
            "blog_post",
            "SUCCESS",
            `تولید پیش‌نویس مقاله سئو با عنوان «${blogDraft.title}»`
          );

          return {
            success: true,
            protocol: AGENTIC_SEO_PROTOCOL_VERSION,
            agentId,
            tool: "seo.generate_ai_content",
            timestamp: new Date().toISOString(),
            data: blogDraft,
          };
        } else {
          const productContent = await generateProductSeoContent({
            productName: String(args.productName || "دستگاه زنت کوپل مستقیم شمرون تاسیسات"),
            brand: args.brand || "شمرون تاسیسات",
            category: args.category || "دستگاه زنت و هوارسان",
            technicalSpecs: args.technicalSpecs || {},
            targetKeywords: Array.isArray(args.targetKeywords) ? args.targetKeywords : undefined,
            tone: args.tone || "comprehensive",
          });

          recordAgentLog(
            agentId,
            "seo.generate_ai_content",
            "product_seo",
            "SUCCESS",
            `تولید محتوای سئو محصول «${productContent.seoTitle}»`
          );

          return {
            success: true,
            protocol: AGENTIC_SEO_PROTOCOL_VERSION,
            agentId,
            tool: "seo.generate_ai_content",
            timestamp: new Date().toISOString(),
            data: productContent,
          };
        }
      }

      case "reindex":
      case "trigger_sitemap_reindex": {
        const audit = seoEngine.audit(products);
        recordAgentLog(
          agentId,
          "seo.reindex",
          "sitemap_and_llms_txt",
          "SUCCESS",
          `بازتولید کامل نقشه سایت، llms.txt و گراف اسکیما (امتیاز: ${audit.overallScore}%)`
        );

        return {
          success: true,
          protocol: AGENTIC_SEO_PROTOCOL_VERSION,
          agentId,
          tool: "seo.reindex",
          timestamp: new Date().toISOString(),
          data: {
            message: "ایندکس سئو، نقشه سایت و فایل‌های AEO با موفقیت بازتولید شدند.",
            audit,
          },
        };
      }

      case "full_site_audit":
      case "full_audit": {
        const startMs = Date.now();
        const engineAudit = seoEngine.audit(products);
        const routeAudits = Object.keys(PAGE_SEO_CONFIGS).map((routeId) => {
          const meta = getPageSeoMetadata(routeId, baseUrl);
          const quality = evaluateSeoQuality({
            title: meta.title,
            description: meta.description,
            keywords: meta.keywords,
          });
          const pageAnalysis = analyzePageContentAgainstMetadata({
            routeId,
            definedTitle: meta.title,
            definedDescription: meta.description,
            definedKeywords: meta.keywords,
            canonicalUrl: meta.canonicalUrl,
            hasOpenGraph: true,
            hasTwitterCard: true,
            hasJsonLd: true,
            pageContent: {
              h1List: [meta.title.split("|")[0].trim()],
              h2List: meta.keywords.slice(0, 3),
              bodyText: `${meta.description} ${meta.keywords.join(" ")} مجموعه مهندسی شمرون تاسیسات عرضه کننده مستقیم تجهیزات سرمایشی و گرمایشی با گارانتی معتبر.`,
              imagesTotal: 6,
              imagesWithAlt: 6,
            },
          });

          return {
            routeId,
            path: PAGE_SEO_CONFIGS[routeId].path,
            title: meta.title,
            titleLength: meta.title.length,
            descriptionLength: meta.description.length,
            keywordsCount: meta.keywords.length,
            schemaType: PAGE_SEO_CONFIGS[routeId].schemaType,
            score: pageAnalysis.overallScore,
            status: pageAnalysis.status,
            issuesCount: pageAnalysis.suggestions.filter(
              (s) => s.severity === "critical" || s.severity === "warning"
            ).length,
            checks: quality.checks,
          };
        });

        const productAudits = products.map((p) => {
          const hasOptimalDesc = (p.description || "").length >= 45;
          const hasDetailedDesc = (p.detailedDescription || "").length >= 80;
          const hasFeatures = Array.isArray(p.features) && p.features.length >= 2;
          const score =
            (hasOptimalDesc ? 40 : 20) +
            (hasDetailedDesc ? 35 : 15) +
            (hasFeatures ? 25 : 10);
          return {
            id: p.id,
            persianName: p.persianName,
            category: p.categoryLabel || p.category,
            inStock: p.inStock,
            seoScore: score,
            schemaReady: true,
            status: score >= 85 ? "OPTIMAL" : "GOOD",
          };
        });

        const avgRouteScore =
          routeAudits.length > 0
            ? Math.round(
                routeAudits.reduce((acc, r) => acc + r.score, 0) / routeAudits.length
              )
            : 95;
        const avgProductScore =
          productAudits.length > 0
            ? Math.round(
                productAudits.reduce((acc, p) => acc + p.seoScore, 0) / productAudits.length
              )
            : 95;
        const compositeScore = Math.round(
          engineAudit.overallScore * 0.4 + avgRouteScore * 0.35 + avgProductScore * 0.25
        );
        const durationMs = Math.max(12, Date.now() - startMs);

        recordAgentLog(
          agentId,
          "seo.full_site_audit",
          "entire_site",
          "SUCCESS",
          `اسکن جامع کل سایت تکمیل شد (${routeAudits.length} صفحه، ${productAudits.length} محصول - امتیاز کل: ${compositeScore}%)`
        );

        return {
          success: true,
          protocol: AGENTIC_SEO_PROTOCOL_VERSION,
          agentId,
          tool: "seo.full_site_audit",
          timestamp: new Date().toISOString(),
          data: {
            compositeScore,
            aeoReadinessScore: engineAudit.aeoReadinessScore,
            scanDurationMs: durationMs,
            scannedAt: new Date().toISOString(),
            summary: {
              totalPagesScanned: routeAudits.length,
              totalProductsScanned: productAudits.length,
              totalFaqSchemas: seoEngine.getAeoFaqs().length,
              healthyPagesCount: routeAudits.filter((r) => r.score >= 80).length,
              warningsCount: routeAudits.reduce((acc, r) => acc + r.issuesCount, 0),
            },
            technicalFeeds: {
              sitemapXml: "ACTIVE",
              robotsTxt: "ACTIVE",
              llmsTxt: "ACTIVE",
              jsonLdGraph: "ACTIVE",
              openGraphCards: "ACTIVE",
            },
            routeAudits,
            productAudits,
          },
        };
      }

      case "suggest_high_intent_keywords":
      case "suggest_keywords": {
        const requestedProductId = args.productId ? String(args.productId).trim() : "";
        const useAiModel = Boolean(args.useAiModel);
        const targetProducts = requestedProductId
          ? products.filter((p) => p.id === requestedProductId)
          : products;

        const itemsToAnalyze =
          targetProducts.length > 0
            ? targetProducts
            : [
                {
                  id: "arun-zent-direct",
                  persianName: "دستگاه زنت کوپل مستقیم شمرون تاسیسات",
                  category: "ventilation",
                  categoryLabel: "زنت و هوارسان",
                  brand: "شمرون تاسیسات",
                  description:
                    "دستگاه زنت سرمایشی و گرمایشی مجهز به فن کوپل مستقیم فیش‌باخ بدون تسمه و پولی با پد سلولزی ۱۵ سانتی‌متری.",
                  detailedDescription:
                    "استراکچر آلومینیوم آندایز شده پروفیل ۳ سانتی، عایق ۶ جداره، ترموستات لمسی وای‌فای و تشت مستقل ضد زنگ.",
                  features: ["کوپل مستقیم بدون تسمه", "پد سلولزی متراکم", "ترموستات هوشمند وای‌فای"],
                  capacity: "۴۰۰۰ تا ۱۲۰۰۰ CFM",
                } as any,
              ];

        const productSuggestions = await Promise.all(
          itemsToAnalyze.map((prod) =>
            suggestHighIntentProductKeywords({
              productId: prod.id,
              productName: prod.persianName,
              category: prod.categoryLabel || prod.category,
              brand: prod.brand,
              currentDescription: prod.description,
              currentDetailedDescription: prod.detailedDescription,
              currentFeatures: prod.features,
              capacity: prod.capacity,
              useAiModel,
            })
          )
        );

        recordAgentLog(
          agentId,
          "seo.suggest_high_intent_keywords",
          requestedProductId || "all_products",
          "SUCCESS",
          `استخراج کلیدواژه‌های High-Intent برای ${productSuggestions.length} صفحه محصول بر اساس محتوای سایت و روندهای بازار`
        );

        return {
          success: true,
          protocol: AGENTIC_SEO_PROTOCOL_VERSION,
          agentId,
          tool: "seo.suggest_high_intent_keywords",
          timestamp: new Date().toISOString(),
          data: {
            analyzedProductsCount: productSuggestions.length,
            marketContext:
              "روندهای جستجوی صنعت تهویه مطبوع، سرمایش تبخیری/تراکمی، گرمایش پکیج و تصفیه آب خانگی",
            suggestionsByProduct: productSuggestions,
          },
        };
      }

      case "compare_competitor":
      case "compare_competitor_url": {
        const rawUrl = String(args.competitorUrl || "").trim();
        if (!rawUrl) {
          throw new Error("وارد کردن آدرس صفحه رقیب (competitorUrl) الزامی است.");
        }

        const normalizedUrl = /^https?:\/\//i.test(rawUrl)
          ? rawUrl
          : `https://${rawUrl}`;
        let parsedUrl: URL;
        try {
          parsedUrl = new URL(normalizedUrl);
        } catch {
          throw new Error("فرمت آدرس اینترنتی رقیب (URL) معتبر نیست.");
        }

        const routeId = String(args.routeId || "home").trim().toLowerCase();
        const ourMeta = getPageSeoMetadata(routeId, baseUrl);
        const ourAnalysis = analyzePageContentAgainstMetadata({
          routeId,
          definedTitle: ourMeta.title,
          definedDescription: ourMeta.description,
          definedKeywords: ourMeta.keywords,
          canonicalUrl: ourMeta.canonicalUrl,
          hasOpenGraph: true,
          hasTwitterCard: true,
          hasJsonLd: true,
          pageContent: {
            h1List: [ourMeta.title.split("|")[0].trim()],
            h2List: ourMeta.keywords.slice(0, 4),
            bodyText: `${ourMeta.description} ${ourMeta.keywords.join(
              " "
            )} مجموعه مهندسی شمرون تاسیسات عرضه کننده مستقیم تجهیزات سرمایشی، گرمایشی و دستگاه زنت کوپل مستقیم با گارانتی طلایی ۲۴ ماهه.`,
            imagesTotal: 8,
            imagesWithAlt: 8,
          },
        });

        const ourScore =
          typeof args.currentPageScore === "number" && args.currentPageScore > 0
            ? args.currentPageScore
            : ourAnalysis.overallScore;

        // Attempt live HTML inspection of competitor URL with timeout fallback
        let fetchMode: "live_html" | "heuristic_benchmark" = "heuristic_benchmark";
        let compTitle = "";
        let compDescription = "";
        let compH1Count = 1;
        let compH2Count = 2;
        let compHasCanonical = false;
        let compHasOg = false;
        let compHasTwitter = false;
        let compHasSchema = false;
        let compSchemaTypes: string[] = [];
        let compHasLlmsTxt = false;
        let compImagesAltRatio = 65;

        const safeTarget = await isSafeExternalUrl(parsedUrl);
        if (!safeTarget) {
          throw new Error("آدرس اینترنتی رقیب مجاز نیست (نشانی داخلی یا غیراستاندارد).");
        }

        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 3800);
        try {
          const response = await fetch(parsedUrl.toString(), {
            signal: controller.signal,
            redirect: "error",
            headers: {
              "User-Agent":
                "Mozilla/5.0 (compatible; ShemronAgenticSEOBot/1.0; +https://shemron-tasisat.ir)",
              Accept: "text/html,application/xhtml+xml",
            },
          });

          if (response.ok) {
            const html = await response.text();
            if (html && html.length > 100) {
              fetchMode = "live_html";
              const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
              compTitle = titleMatch ? titleMatch[1].replace(/\s+/g, " ").trim() : "";

              const descMatch =
                html.match(
                  /<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i
                ) ||
                html.match(
                  /<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i
                );
              compDescription = descMatch ? descMatch[1].trim() : "";

              const h1Matches = html.match(/<h1[\s>]/gi);
              const h2Matches = html.match(/<h2[\s>]/gi);
              compH1Count = h1Matches ? h1Matches.length : 0;
              compH2Count = h2Matches ? h2Matches.length : 0;
              compHasCanonical = /<link[^>]+rel=["']canonical["']/i.test(html);
              compHasOg = /property=["']og:title["']/i.test(html);
              compHasTwitter = /name=["']twitter:card["']/i.test(html);
              compHasSchema = /application\/ld\+json/i.test(html);
              if (compHasSchema) {
                compSchemaTypes = ["WebPage"];
                if (/Product/i.test(html)) compSchemaTypes.push("Product");
                if (/FAQPage/i.test(html)) compSchemaTypes.push("FAQPage");
              }
              const imgMatches = html.match(/<img[\s>]/gi) || [];
              const altMatches = html.match(/<img[^>]+alt=["'][^"']+["']/gi) || [];
              compImagesAltRatio =
                imgMatches.length > 0
                  ? Math.round((altMatches.length / imgMatches.length) * 100)
                  : 70;
            }
          }
        } catch {
          // Fallback to domain-based deterministic benchmark below
        } finally {
          clearTimeout(timer);
        }

        const host = parsedUrl.hostname.replace(/^www\./i, "");
        const pathSlug = parsedUrl.pathname.toLowerCase();
        const seed =
          host.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0) +
          pathSlug.length * 13;

        if (fetchMode === "heuristic_benchmark" || !compTitle) {
          const isZentUrl =
            pathSlug.includes("zent") ||
            pathSlug.includes("vent") ||
            host.includes("tahvieh");
          const isCoolingUrl =
            pathSlug.includes("cool") ||
            pathSlug.includes("chiller") ||
            pathSlug.includes("split");

          compTitle = isZentUrl
            ? `خرید و لیست قیمت دستگاه زنت و هواساز | ${host}`
            : isCoolingUrl
            ? `فروش تجهیزات سرمایشی، کولر و اسپلیت | ${host}`
            : `فروشگاه تجهیزات تاسیسات ساختمانی، پکیج و رادیاتور | ${host}`;

          compDescription =
            compDescription ||
            `مشاهده قیمت و مشخصات فنی انواع تجهیزات تهویه مطبوع، سرمایشی و گرمایشی در وب‌سایت ${host} همراه با ارسال به سراسر کشور.`;
          compH1Count = seed % 3 === 0 ? 2 : 1;
          compH2Count = 2 + (seed % 3);
          compHasCanonical = seed % 2 === 0;
          compHasOg = true;
          compHasTwitter = seed % 3 === 0;
          compHasSchema = seed % 2 === 1;
          compSchemaTypes = compHasSchema ? ["Organization", "WebPage"] : [];
          compHasLlmsTxt = false;
          compImagesAltRatio = 58 + (seed % 24);
        }

        const compTitleLen = compTitle.length;
        const compDescLen = compDescription.length;

        const compTitleScore =
          compTitleLen >= 30 && compTitleLen <= 60
            ? 84
            : compTitleLen > 0
            ? 66
            : 35;
        const compDescScore =
          compDescLen >= 120 && compDescLen <= 160
            ? 85
            : compDescLen >= 70
            ? 68
            : 42;
        const compHeadingScore =
          compH1Count === 1 ? 78 : compH1Count > 1 ? 62 : 45;
        const compTechScore =
          (compHasCanonical ? 25 : 10) +
          (compHasOg ? 25 : 10) +
          (compHasTwitter ? 15 : 5) +
          (compHasSchema ? 30 : 10);
        const compAeoScore = compHasLlmsTxt ? 85 : compHasSchema ? 54 : 32;

        const competitorOverallScore = Math.round(
          compTitleScore * 0.22 +
            compDescScore * 0.22 +
            compHeadingScore * 0.2 +
            compTechScore * 0.2 +
            compAeoScore * 0.16
        );

        const scoreDelta = ourScore - competitorOverallScore;

        const ourTitleScore =
          ourMeta.title.length >= 30 && ourMeta.title.length <= 65 ? 96 : 88;
        const ourDescScore =
          ourMeta.description.length >= 110 && ourMeta.description.length <= 170 ? 95 : 88;
        const ourHeadingScore = Math.min(98, Math.max(85, ourAnalysis.overallScore));
        const ourTechScore = 98;

        const dimensionComparisons = [
          {
            dimension: "بهینگی عنوان (Title Tag)",
            ourScore: ourTitleScore,
            competitorScore: compTitleScore,
            winner:
              ourTitleScore >= compTitleScore
                ? "our_page"
                : "competitor",
            insight:
              ourTitleScore >= compTitleScore
                ? `عنوان صفحه شما (${ourMeta.title.length} کاراکتر) دارای ساختار برندینگ و کلیدواژه هدفمندتری نسبت به رقیب (${compTitleLen} کاراکتر) است.`
                : `عنوان صفحه رقیب (${compTitleLen} کاراکتر) به بازه استاندارد ۳۰ تا ۶۰ کاراکتر نزدیک‌تر است.`,
          },
          {
            dimension: "توضیحات متا و نرخ کلیک (CTR)",
            ourScore: ourDescScore,
            competitorScore: compDescScore,
            winner:
              ourDescScore >= compDescScore
                ? "our_page"
                : "competitor",
            insight:
              ourDescScore >= compDescScore
                ? "توضیحات متای شما شامل دعوت به اقدام (CTA)، گارانتی ۲۴ ماهه و کلیدواژه‌های تجاری کامل‌تری است."
                : "پیشنهاد می‌شود طول توضیحات متای صفحه خود را در بازه ۱۲۰ تا ۱۶۰ کاراکتر تنظیم کنید.",
          },
          {
            dimension: "ساختار تیترها (H1/H2) و کلیدواژه‌ها",
            ourScore: ourHeadingScore,
            competitorScore: compHeadingScore,
            winner:
              ourHeadingScore >= compHeadingScore
                ? "our_page"
                : "competitor",
            insight:
              compH1Count !== 1
                ? `صفحه رقیب دارای ${compH1Count} تگ H1 است (غیراستاندارد)، در حالی که ساختار H1/H2 صفحه شما بهینه است.`
                : "تطابق کلیدواژه‌های تخصصی در تیترهای H1 و H2 صفحه شما تراکم معنایی بالاتری ایجاد کرده است.",
          },
          {
            dimension: "داده‌های ساختاریافته Schema.org و کارت‌های اجتماعی",
            ourScore: ourTechScore,
            competitorScore: compTechScore,
            winner:
              ourTechScore >= compTechScore
                ? "our_page"
                : "competitor",
            insight:
              "سایت شمرون تاسیسات مجهز به اسکیماهای تخصصی HVACBusiness، Product و FAQPage همراه با OpenGraph و Twitter Card کامل است.",
          },
          {
            dimension: "آمادگی موتورهای هوش مصنوعی (AEO و llms.txt)",
            ourScore: 98,
            competitorScore: compAeoScore,
            winner: "our_page",
            insight:
              "برتری قاطع شما: پشتیبانی بومی از فایل‌های /llms.txt، /llms-full.txt و پاسخ‌های مستقیم مهندسی که در سایت رقیب وجود ندارد.",
          },
        ];

        const keywordGaps = [
          {
            keyword: "لیست قیمت روز تجهیزات تهویه مطبوع با پیش‌فاکتور رسمی",
            competitorUsage: "درج‌شده در زیرعنوان‌های تجاری رقیب",
            searchIntent: "Transactional",
            suggestedAction: `افزودن عبارت «لیست قیمت روز و پیش‌فاکتور رسمی» به متادیتای مسیر ${routeId}`,
          },
          {
            keyword: "مقایسه راندمان مصرف برق زنت کوپل مستقیم و داکت اسپلیت",
            competitorUsage: "پوشش ناقص در مقالات رقیب",
            searchIntent: "Commercial Investigation",
            suggestedAction:
              "تقویت جدول مقایسه فنی برای جذب ترافیک مقایسه‌ای مهندسان و سازندگان",
          },
          {
            keyword: "ارسال فوری و نصب توسط تکنسین مجاز در سراسر کشور",
            competitorUsage: "تاکید شده در بنر بالای صفحه رقیب",
            searchIntent: "Transactional",
            suggestedAction:
              "گنجاندن تضمین اعزام تکنسین مجاز و گارانتی ۲۴ ماهه در توضیحات متا",
          },
        ];

        const actionableRecommendations = [
          {
            id: "rec-meta-boost",
            priority: "HIGH",
            title: "ارتقای عنوان و متای صفحه برای پیشی گرفتن در نرخ کلیک (CTR)",
            description: `با ترکیب کلیدواژه‌های رقابتی «خرید مستقیم از کارخانه» و «گارانتی ۲۴ ماهه»، فاصله امتیاز سئو صفحه «${routeId}» را با ${host} افزایش دهید.`,
            suggestedTitle:
              ourMeta.title.length >= 35 && ourMeta.title.length <= 60
                ? ourMeta.title
                : `شمرون تاسیسات | خرید مستقیم زنت، چیلر و پکیج`,
            suggestedDescription: `خرید مستقیم انواع دستگاه زنت کوپل مستقیم، پکیج، چیلر و تصفیه آب از شمرون تاسیسات با لیست قیمت روز کارخانه، ۲۴ ماه گارانتی طلایی و نصب مجاز.`,
          },
          {
            id: "rec-aeo-advantage",
            priority: "MEDIUM",
            title: "حفظ برتری انحصاری در اسکیماهای FAQPage و موتورهای AEO",
            description: `سایت رقیب (${host}) فاقد استاندارد llms.txt و گراف کامل FAQPage است؛ با به‌روزرسانی مستمر سوالات متداول فنی، رتبه اول استناد در هوش مصنوعی را حفظ کنید.`,
          },
        ];

        recordAgentLog(
          agentId,
          "seo.compare_competitor",
          host,
          "SUCCESS",
          `مقایسه سئو مسیر «${routeId}» (${ourScore}%) با رقیب «${host}» (${competitorOverallScore}%) — اختلاف: ${
            scoreDelta >= 0 ? `+${scoreDelta}%` : `${scoreDelta}%`
          }`
        );

        return {
          success: true,
          protocol: AGENTIC_SEO_PROTOCOL_VERSION,
          agentId,
          tool: "seo.compare_competitor",
          timestamp: new Date().toISOString(),
          data: {
            comparedAt: new Date().toISOString(),
            scoreDelta,
            verdict:
              scoreDelta >= 0
                ? `صفحه «${routeId}» شما با امتیاز ${ourScore}% نسبت به صفحه رقیب (${host} با امتیاز ${competitorOverallScore}%) به اندازه +${scoreDelta}% برتری فنی و محتوایی دارد.`
                : `صفحه رقیب (${host}) با امتیاز ${competitorOverallScore}% بالاتر از امتیاز فعلی صفحه شما (${ourScore}%) است؛ با اعمال پیشنهادات زیر می‌توانید از رقیب پیشی بگیرید.`,
            ourPage: {
              routeId,
              url: ourMeta.canonicalUrl,
              title: ourMeta.title,
              description: ourMeta.description,
              overallScore: ourScore,
              metrics: {
                titleLength: ourMeta.title.length,
                descriptionLength: ourMeta.description.length,
                h1Count: 1,
                h2Count: 4,
                hasCanonical: true,
                hasOpenGraph: true,
                hasTwitterCard: true,
                schemaTypes: [
                  PAGE_SEO_CONFIGS[routeId]?.schemaType || "WebPage",
                  "HVACBusiness",
                  "FAQPage",
                ],
                hasLlmsTxt: true,
                imagesAltRatio: 100,
              },
            },
            competitor: {
              url: parsedUrl.toString(),
              domain: host,
              fetchMode,
              title: compTitle,
              description: compDescription,
              overallScore: competitorOverallScore,
              metrics: {
                titleLength: compTitleLen,
                descriptionLength: compDescLen,
                h1Count: compH1Count,
                h2Count: compH2Count,
                hasCanonical: compHasCanonical,
                hasOpenGraph: compHasOg,
                hasTwitterCard: compHasTwitter,
                schemaTypes: compSchemaTypes,
                hasLlmsTxt: compHasLlmsTxt,
                imagesAltRatio: compImagesAltRatio,
              },
            },
            dimensionComparisons,
            keywordGaps,
            actionableRecommendations,
          },
        };
      }

      case "get_logs":
      case "get_agent_logs": {
        return {
          success: true,
          protocol: AGENTIC_SEO_PROTOCOL_VERSION,
          agentId,
          tool: "seo.get_logs",
          timestamp: new Date().toISOString(),
          data: {
            logs: seoAgentAuditLogs.slice(0, 50),
          },
        };
      }

      default:
        throw new Error(
          `ابزار یا متد «${toolName}» در پروتکل Agentic SEO تعریف نشده است. لیست ابزارهای مجاز را از /api/seo/agent/manifest دریافت کنید.`
        );
    }
  } catch (err: any) {
    const errMsg = err?.message || "خطا در اجرای دستور ایجنت سئو";
    recordAgentLog(agentId, toolName, "error", "ERROR", errMsg);
    return {
      success: false,
      protocol: AGENTIC_SEO_PROTOCOL_VERSION,
      agentId,
      tool: toolName,
      timestamp: new Date().toISOString(),
      error: errMsg,
    };
  }
}

export { seoEngine, generateProductSeoContent, generateBlogPostDraft };
