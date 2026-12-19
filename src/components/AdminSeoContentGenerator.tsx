import React, { useState, useEffect } from "react";
import { authFetch } from "../utils/authClient";
import {
  Sparkles,
  FileText,
  Copy,
  Check,
  RefreshCw,
  Search,
  BookOpen,
  Code,
  Tag,
  Sliders,
  HelpCircle,
  ExternalLink,
  Cpu,
  Layers,
  Wrench,
  Download,
  AlertCircle
} from "lucide-react";

interface TechnicalSpecs {
  capacity: string;
  motorType: string;
  structure: string;
  bodyInsulation: string;
  coolingSystem: string;
  heatingSystem: string;
  thermostat: string;
  waterBasin: string;
  powerConsumption: string;
  dimensionsWeight: string;
  customNotes: string;
}

interface ProductPreset {
  id: string;
  name: string;
  brand: string;
  category: string;
  technicalSpecs: Partial<TechnicalSpecs>;
  targetKeywords: string[];
}

interface ProductSeoData {
  seoTitle: string;
  metaDescription: string;
  h1: string;
  shortSummary: string;
  fullDescriptionMarkdown: string;
  keyFeaturesList: string[];
  faqList: { question: string; answer: string }[];
  targetKeywords: string[];
  recommendedSlug: string;
  schemaProductJson: Record<string, any>;
  generationSource: "gemini" | "fallback";
  modelUsed: string;
  generatedAt: string;
}

interface BlogPostData {
  title: string;
  metaDescription: string;
  slug: string;
  readingTimeMinutes: number;
  targetKeywords: string[];
  aeoSummaryBox: string;
  blogMarkdown: string;
  faqList: { question: string; answer: string }[];
  schemaArticleJson: Record<string, any>;
  generationSource: "gemini" | "fallback";
  modelUsed: string;
  generatedAt: string;
}

export default function AdminSeoContentGenerator() {
  const [activeTab, setActiveTab] = useState<"product" | "blog">("product");

  // Presets from Backend
  const [presets, setPresets] = useState<ProductPreset[]>([]);
  const [selectedPresetId, setSelectedPresetId] = useState<string>("");

  // Product Form State
  const [productName, setProductName] = useState("دستگاه زنت افقی کوپل مستقیم شمرون تاسیسات");
  const [brand, setBrand] = useState("شمرون تاسیسات");
  const [category, setCategory] = useState("دستگاه زنت و هوارسان");
  const [tone, setTone] = useState<"technical" | "commercial" | "luxury" | "comprehensive">("comprehensive");
  const [specs, setSpecs] = useState<TechnicalSpecs>({
    capacity: "۴۰۰۰ الی ۱۲۰۰۰ CFM (متناسب با متراژ ۱۰۰ تا ۳۵۰ متر)",
    motorType: "کوپل مستقیم فیش‌باخ بدون پولی، تسمه و یاتاقان - ضدآب IP54",
    structure: "آلومینیوم آندایز شده با پروفیل ۳ سانتی و کرنر پلی‌آمید نشکن",
    bodyInsulation: "ورق گالوانیزه کوره ای با عایق‌بندی کامل ۶ جداره از داخل",
    coolingSystem: "پد سلولزی متراکم فنلاندی ضخامت ۱۰ و ۱۵ سانتی‌متر ضد رسوب",
    heatingSystem: "کویل مسی ۲ یا ۳ ردیفه پربازده ۵/۸ اینچ سازگار با پکیج و موتورخانه",
    thermostat: "ترموستات هوشمند لمسی ۵ سرعته وای‌فای با پمپ تخلیه خودکار",
    waterBasin: "تشت مجزا و مستقل از بدنه با دو لایه عایق اپوکسی ضد زنگ",
    powerConsumption: "تک‌فاز ۲۲۰ ولت و ۳ فاز کم‌مصرف",
    dimensionsWeight: "سفارشی طبق ابعاد دریچه دهانه کانال و شاسی",
    customNotes: "حذف ۱۰۰٪ لرزش، صدای بسیار پایین، ۲۴ ماه گارانتی طلایی شمرون تاسیسات",
  });
  const [productKeywordsInput, setProductKeywordsInput] = useState("خرید دستگاه زنت، زنت کوپل مستقیم، قیمت زنت شمرون تاسیسات، زنت افقی آپارتمانی");

  // Blog Form State
  const [blogTopic, setBlogTopic] = useState("راهنمای جامع خرید دستگاه زنت: بررسی فنی مزایای کوپل مستقیم نسبت به مدل‌های تسمه‌ای");
  const [blogAudience, setBlogAudience] = useState<"engineers_builders" | "homeowners" | "facility_managers">("homeowners");
  const [blogLength, setBlogLength] = useState<"standard" | "deep_dive">("deep_dive");
  const [blogKeywordsInput, setBlogKeywordsInput] = useState("راهنمای خرید زنت، زنت کوپل مستقیم شمرون تاسیسات، محاسبه CFM زنت، زنت استراکچر ۳ سانت");

  // Loading and Results State
  const [isGeneratingProduct, setIsGeneratingProduct] = useState(false);
  const [productResult, setProductResult] = useState<ProductSeoData | null>(null);

  const [isGeneratingBlog, setIsGeneratingBlog] = useState(false);
  const [blogResult, setBlogResult] = useState<BlogPostData | null>(null);

  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [previewTab, setPreviewTab] = useState<"markdown" | "serp" | "faq" | "schema">("markdown");

  const toastTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMessage(null), 3500);
  };

  const copyToClipboard = async (text: string, key: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      showToast(`${label} در کلیپ‌بورد کپی شد.`);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      showToast("کپی خودکار انجام نشد. لطفاً متن را به صورت دستی کپی کنید.");
    }
  };

  // Fetch presets on load
  useEffect(() => {
    const fetchPresets = async () => {
      try {
        const res = await fetch("/api/seo/product-presets");
        if (res.ok) {
          const data = await res.json();
          if (data.presets && Array.isArray(data.presets)) {
            setPresets(data.presets);
            if (data.presets.length > 0) {
              setSelectedPresetId(data.presets[0].id);
            }
          }
        }
      } catch (err) {
        console.error("Failed to load presets:", err);
      }
    };
    fetchPresets();
  }, []);

  // Handle Preset Change
  const handleSelectPreset = (presetId: string) => {
    setSelectedPresetId(presetId);
    const found = presets.find((p) => p.id === presetId);
    if (!found) return;

    setProductName(found.name);
    setBrand(found.brand);
    setCategory(found.category);
    if (found.technicalSpecs) {
      setSpecs((prev) => ({
        ...prev,
        ...found.technicalSpecs,
      }));
    }
    if (found.targetKeywords) {
      setProductKeywordsInput(found.targetKeywords.join("، "));
    }
    showToast(`مشخصات فنی «${found.name}» بارگذاری شد.`);
  };

  // Generate Product Content (Backend Call)
  const handleGenerateProductSeo = async () => {
    if (!productName.trim()) {
      showToast("لطفاً نام محصول را وارد کنید.");
      return;
    }

    setIsGeneratingProduct(true);
    setProductResult(null);

    const keywords = productKeywordsInput
      .split(/[,،]+/)
      .map((k) => k.trim())
      .filter(Boolean);

    try {
      const response = await authFetch("/api/seo/generate-product-content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productName,
          brand,
          category,
          technicalSpecs: specs,
          targetKeywords: keywords,
          tone,
        }),
      });

      const data = await response.json();
      if (response.ok && data.success && data.data) {
        setProductResult(data.data);
        showToast("محتوای سئو محصول توسط جمینای در بک‌اند با موفقیت تولید گردید.");
      } else {
        showToast(data.error || "خطا در تولید محتوا توسط سرور");
      }
    } catch (err) {
      console.error("Error generating product SEO:", err);
      showToast("خطا در ارتباط با سرور بک‌اند.");
    } finally {
      setIsGeneratingProduct(false);
    }
  };

  // Generate Blog Post Draft (Backend Call)
  const handleGenerateBlogPost = async () => {
    if (!blogTopic.trim()) {
      showToast("لطفاً موضوع مقاله را وارد کنید.");
      return;
    }

    setIsGeneratingBlog(true);
    setBlogResult(null);

    const keywords = blogKeywordsInput
      .split(/[,،]+/)
      .map((k) => k.trim())
      .filter(Boolean);

    try {
      const response = await authFetch("/api/seo/generate-blog-post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: blogTopic,
          targetKeywords: keywords,
          productContext: `${productName} (${brand})`,
          technicalSpecs: specs,
          targetAudience: blogAudience,
          contentLength: blogLength,
        }),
      });

      const data = await response.json();
      if (response.ok && data.success && data.data) {
        setBlogResult(data.data);
        showToast("پیش‌نویس جامع مقاله وبلاگ توسط جمینای در سرور تولید گردید.");
      } else {
        showToast(data.error || "خطا در تولید مقاله توسط سرور");
      }
    } catch (err) {
      console.error("Error generating blog post:", err);
      showToast("خطا در برقراری ارتباط با سرور.");
    } finally {
      setIsGeneratingBlog(false);
    }
  };

  const handleDownloadMarkdown = (content: string, filename: string) => {
    const blob = new Blob([content], { type: "text/markdown;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`فایل ${filename} ذخیره شد.`);
  };

  return (
    <div id="gemini-seo-generator-root" className="space-y-6 min-w-0">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-24 md:bottom-6 left-3 right-3 sm:right-auto sm:left-6 z-50 max-w-[calc(100vw-1.5rem)] sm:max-w-sm bg-slate-900 text-white px-4 py-3 rounded-xl shadow-2xl border border-slate-700 text-sm flex items-center gap-2 animate-fade-in">
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white rounded-2xl p-4 sm:p-6 shadow-xl border border-blue-900/50 min-w-0">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 min-w-0">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="bg-blue-600/30 text-blue-300 text-xs px-2.5 py-1 rounded-full border border-blue-500/40 flex items-center gap-1.5 font-medium">
                <Cpu className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                پردازش انحصاری در بک‌اند (Server-Side Gemini 3.8 Flash)
              </span>
              <span className="bg-emerald-950/60 text-emerald-300 text-xs px-2 py-0.5 rounded-full border border-emerald-500/30">
                SEO & AEO Ready
              </span>
            </div>
            <h2 className="text-xl md:text-2xl font-black tracking-tight text-white flex items-center gap-2.5">
              <Sparkles className="w-6 h-6 text-amber-400 fill-amber-400 shrink-0" />
              <span>تولیدکننده هوشمند سئو و مقالات وبلاگ شمرون تاسیسات</span>
            </h2>
            <p className="text-slate-300 text-sm mt-1.5 max-w-3xl leading-relaxed">
              تولید خودکار توضیحات فنی سئو، اسکیما مارک‌آپ (JSON-LD)، مزیت‌های رقابتی کوپل مستقیم، و مقالات عمیق مهندسی بر پایه مشخصات واقعی دستگاه‌های زنت و تجهیزات تهویه مطبوع.
            </p>
          </div>

          {/* Workflow Tabs */}
          <div className="flex flex-wrap sm:flex-nowrap bg-slate-800/80 p-1.5 rounded-xl border border-slate-700 self-stretch md:self-auto w-full md:w-auto shrink-0">
            <button
              id="tab-product-seo-btn"
              onClick={() => setActiveTab("product")}
              className={`flex-1 md:flex-none px-3 sm:px-4 py-2 rounded-lg text-xs md:text-sm font-semibold transition-all flex items-center justify-center gap-2 ${
                activeTab === "product"
                  ? "bg-blue-600 text-white shadow-md shadow-blue-900/40"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <FileText className="w-4 h-4 shrink-0" />
              <span>تولید توضیحات سئو محصول</span>
            </button>
            <button
              id="tab-blog-seo-btn"
              onClick={() => setActiveTab("blog")}
              className={`flex-1 md:flex-none px-3 sm:px-4 py-2 rounded-lg text-xs md:text-sm font-semibold transition-all flex items-center justify-center gap-2 ${
                activeTab === "blog"
                  ? "bg-blue-600 text-white shadow-md shadow-blue-900/40"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>پیش‌نویس مقاله وبلاگ (AEO)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Preset Quick Bar */}
      <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-slate-700 font-medium">
          <Layers className="w-4 h-4 text-blue-600" />
          <span>انتخاب پیش‌تنظیم کاتالوگ (بارگذاری سریع مشخصات مهندسی):</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {presets.map((preset) => (
            <button
              key={preset.id}
              onClick={() => handleSelectPreset(preset.id)}
              className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${
                selectedPresetId === preset.id
                  ? "bg-blue-50 text-blue-700 border-blue-300 font-bold"
                  : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
              }`}
            >
              {preset.name}
            </button>
          ))}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 1. PRODUCT SEO GENERATOR VIEW */}
      {/* ========================================================================= */}
      {activeTab === "product" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-w-0">
          {/* Left Form (Inputs) */}
          <div className="lg:col-span-5 space-y-4 min-w-0">
            <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                  <Wrench className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>مشخصات فنی و پارامترهای ورودی محصول</span>
                </h3>
                <span className="text-xs text-slate-600">بک‌اند به جمینای منتقل می‌کند</span>
              </div>

              {/* Product Basic Info */}
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">نام دقیق محصول:</label>
                  <input
                    id="input-product-name"
                    type="text"
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-slate-800 text-xs"
                    placeholder="مثال: دستگاه زنت افقی کوپل مستقیم شمرون تاسیسات"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">برند سازنده:</label>
                    <input
                      type="text"
                      value={brand}
                      onChange={(e) => setBrand(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-blue-500 text-slate-800 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">دسته‌بندی:</label>
                    <input
                      type="text"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-blue-500 text-slate-800 text-xs"
                    />
                  </div>
                </div>

                {/* Technical Specifications Sub-Inputs */}
                <div className="pt-2 border-t border-slate-100 space-y-2.5">
                  <span className="text-xs font-bold text-blue-900 block">مشخصات مهندسی دقیق (مبنای استناد AI):</span>

                  <div>
                    <label className="block text-slate-600 mb-0.5">ظرفیت هوادهی / توان:</label>
                    <input
                      type="text"
                      value={specs.capacity}
                      onChange={(e) => setSpecs({ ...specs, capacity: e.target.value })}
                      className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 text-xs"
                      placeholder="۴۰۰۰ تا ۱۲۰۰۰ CFM"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-600 mb-0.5">نوع فن و الکتروموتور:</label>
                    <input
                      type="text"
                      value={specs.motorType}
                      onChange={(e) => setSpecs({ ...specs, motorType: e.target.value })}
                      className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 text-xs"
                      placeholder="کوپل مستقیم فیش‌باخ بدون پولی، تسمه و یاتاقان"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-600 mb-0.5">استراکچر و فریم:</label>
                    <input
                      type="text"
                      value={specs.structure}
                      onChange={(e) => setSpecs({ ...specs, structure: e.target.value })}
                      className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 text-xs"
                      placeholder="پروفیل آلومینیوم ۳ سانتی با کرنر پلی‌آمید"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-600 mb-0.5">عایق‌بندی بدنه:</label>
                    <input
                      type="text"
                      value={specs.bodyInsulation}
                      onChange={(e) => setSpecs({ ...specs, bodyInsulation: e.target.value })}
                      className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 text-xs"
                      placeholder="عایق‌بندی کامل ۶ جداره دستگاه از داخل"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-600 mb-0.5">سیستم سرمایشی تبخیری:</label>
                    <input
                      type="text"
                      value={specs.coolingSystem}
                      onChange={(e) => setSpecs({ ...specs, coolingSystem: e.target.value })}
                      className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 text-xs"
                      placeholder="پد سلولزی متراکم ضخامت ۱۰ و ۱۵ سانتی‌متر"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-600 mb-0.5">سیستم کنترل و ترموستات:</label>
                    <input
                      type="text"
                      value={specs.thermostat}
                      onChange={(e) => setSpecs({ ...specs, thermostat: e.target.value })}
                      className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 text-xs"
                      placeholder="ترموستات لمسی دیجیتال ۵ سرعته وای‌فای با پمپ تخلیه"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-600 mb-0.5">تشت آبریز:</label>
                    <input
                      type="text"
                      value={specs.waterBasin}
                      onChange={(e) => setSpecs({ ...specs, waterBasin: e.target.value })}
                      className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 text-xs"
                      placeholder="تشت مستقل از بدنه با عایق اپوکسی ضد پوسیدگی"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-600 mb-0.5">نکات اختصاصی و شرایط گارانتی:</label>
                    <textarea
                      rows={2}
                      value={specs.customNotes}
                      onChange={(e) => setSpecs({ ...specs, customNotes: e.target.value })}
                      className="w-full px-2.5 py-1.5 rounded-md border border-slate-200 text-xs"
                      placeholder="گارانتی ۲۴ ماهه، امکان ساخت سفارشی طبق نقشه"
                    />
                  </div>
                </div>

                {/* Keywords & Tone */}
                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1 flex items-center gap-1">
                      <Tag className="w-3.5 h-3.5 text-blue-600" />
                      کلمات کلیدی هدف سئو (جدا شده با کاما):
                    </label>
                    <input
                      type="text"
                      value={productKeywordsInput}
                      onChange={(e) => setProductKeywordsInput(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1 flex items-center gap-1">
                      <Sliders className="w-3.5 h-3.5 text-blue-600" />
                      لحن تولید محتوا:
                    </label>
                    <select
                      value={tone}
                      onChange={(e: any) => setTone(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white text-slate-700"
                    >
                      <option value="comprehensive">جامع، مهندسی و متقاعدکننده (توصیه‌شده برای رتبه ۱ گوگل)</option>
                      <option value="technical">کاملاً فنی و تخصصی ویژه مهندسان و ناظران</option>
                      <option value="commercial">فروشگاهی، متمرکز بر ارزش خرید و استعلام قیمت</option>
                      <option value="luxury">پریمیوم و متمرکز بر پروژه‌های لوکس و بی‌صدا</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <button
                id="btn-generate-product-seo"
                onClick={handleGenerateProductSeo}
                disabled={isGeneratingProduct}
                className="w-full mt-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-3 px-4 rounded-xl shadow-lg shadow-blue-500/25 transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isGeneratingProduct ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-white" />
                    <span>در حال پردازش درخواست در بک‌اند (جمینای ۳.۸ فلش)...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-amber-300 fill-amber-300" />
                    <span>تولید محتوای سئو محصول در بک‌اند</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right Output View */}
          <div className="lg:col-span-7 space-y-4 min-w-0">
            {productResult ? (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden min-w-0">
                {/* Result Header & Actions */}
                <div className="bg-slate-50 border-b border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <span className="bg-emerald-100 text-emerald-800 text-xs px-2.5 py-1 rounded-full font-bold flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" />
                      تولید شد با موفقیت
                    </span>
                    <span className="text-xs text-slate-700 font-medium">
                      موتور: <strong className="text-slate-800">{productResult.modelUsed}</strong>
                    </span>
                    <span className="text-xs text-slate-600">
                      منبع: {productResult.generationSource === "gemini" ? "API جمینای سرور" : "الگوی تاب‌آور مهندسی"}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() =>
                        copyToClipboard(
                          productResult.fullDescriptionMarkdown,
                          "copy-markdown",
                          "متن کامل مارک‌داون"
                        )
                      }
                      className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    >
                      {copiedKey === "copy-markdown" ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-slate-500" />
                      )}
                      کپی مارک‌داون
                    </button>
                    <button
                      onClick={() =>
                        handleDownloadMarkdown(
                          productResult.fullDescriptionMarkdown,
                          `${productResult.recommendedSlug || "seo-product"}.md`
                        )
                      }
                      className="px-3 py-1.5 bg-blue-50 border border-blue-200 text-blue-700 hover:bg-blue-100 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      دانلود .md
                    </button>
                  </div>
                </div>

                {/* Sub-Tabs for Result */}
                <div className="border-b border-slate-200 px-4 pt-3 flex gap-4 text-xs font-medium text-slate-600 overflow-x-auto whitespace-nowrap scrollbar-none">
                  <button
                    onClick={() => setPreviewTab("markdown")}
                    className={`pb-2.5 shrink-0 transition-all ${
                      previewTab === "markdown"
                        ? "border-b-2 border-blue-600 text-blue-600 font-bold"
                        : "hover:text-slate-900"
                    }`}
                  >
                    متن کامل و بررسی مهندسی
                  </button>
                  <button
                    onClick={() => setPreviewTab("serp")}
                    className={`pb-2.5 shrink-0 transition-all ${
                      previewTab === "serp"
                        ? "border-b-2 border-blue-600 text-blue-600 font-bold"
                        : "hover:text-slate-900"
                    }`}
                  >
                    پیش‌نمایش نتایج سرچ گوگل (SERP)
                  </button>
                  <button
                    onClick={() => setPreviewTab("faq")}
                    className={`pb-2.5 shrink-0 transition-all ${
                      previewTab === "faq"
                        ? "border-b-2 border-blue-600 text-blue-600 font-bold"
                        : "hover:text-slate-900"
                    }`}
                  >
                    پرسش و پاسخ پرتکرار سئو ({productResult.faqList?.length || 0})
                  </button>
                  <button
                    onClick={() => setPreviewTab("schema")}
                    className={`pb-2.5 shrink-0 transition-all ${
                      previewTab === "schema"
                        ? "border-b-2 border-blue-600 text-blue-600 font-bold"
                        : "hover:text-slate-900"
                    }`}
                  >
                    کد Schema.org JSON-LD
                  </button>
                </div>

                {/* Tab 1: Markdown Body */}
                {previewTab === "markdown" && (
                  <div className="p-5 space-y-4">
                    {/* Short Summary Callout */}
                    <div className="bg-blue-50/70 border-r-4 border-blue-600 p-3.5 rounded-lg text-xs text-blue-950 leading-relaxed">
                      <strong className="block text-blue-900 font-bold mb-1">
                        خلاصه برجسته صفحه (Snippet & AI Box):
                      </strong>
                      {productResult.shortSummary}
                    </div>

                    {/* Key Features Pill Group */}
                    <div>
                      <span className="text-xs font-bold text-slate-700 block mb-2">
                        ویژگی‌های متمایز کننده کلیدی:
                      </span>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {productResult.keyFeaturesList?.map((feat, idx) => (
                          <div
                            key={idx}
                            className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 flex items-start gap-1.5"
                          >
                            <span className="text-blue-600 font-bold">•</span>
                            <span>{feat}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Full Markdown Text Area */}
                    <div className="pt-3 border-t border-slate-100 min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <span className="text-xs font-bold text-slate-800">
                          محتوای جامع صفحه محصول (Markdown):
                        </span>
                        <span className="text-xs text-slate-700">
                          شامل معرفی، جداول مقایسه، استراکچر و گارانتی
                        </span>
                      </div>
                      <div className="bg-slate-900 text-slate-100 p-4 rounded-xl text-xs font-mono leading-relaxed max-h-[min(500px,62dvh)] max-w-full overflow-auto whitespace-pre-wrap break-words selection:bg-blue-600">
                        {productResult.fullDescriptionMarkdown}
                      </div>
                    </div>

                    {/* Target Keywords */}
                    <div className="pt-2 border-t border-slate-100">
                      <span className="text-xs font-bold text-slate-700 block mb-1.5">
                        کلمات کلیدی تولید شده برای رتبه ۱ گوگل:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {productResult.targetKeywords?.map((kw, i) => (
                          <span
                            key={i}
                            className="bg-slate-100 text-slate-700 text-xs px-2.5 py-1 rounded-md border border-slate-200"
                          >
                            #{kw}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Tab 2: SERP Google Preview */}
                {previewTab === "serp" && (
                  <div className="p-5 space-y-4">
                    <span className="text-xs font-bold text-slate-700 block">
                      پیش‌نمایش ارگانیک در نتایج موتور جستجوی گوگل:
                    </span>
                    <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm max-w-xl text-right" dir="rtl">
                      <div className="text-xs text-slate-600 mb-1 flex items-center gap-1">
                        <span className="text-emerald-700 font-semibold">https://aruntahvie.com</span>
                        <span className="text-slate-600">›</span>
                        <span className="text-slate-600">{productResult.recommendedSlug}</span>
                      </div>
                      <h4 className="text-blue-800 hover:underline font-medium text-base mb-1 cursor-pointer leading-tight">
                        {productResult.seoTitle}
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                        {productResult.metaDescription}
                      </p>
                    </div>

                    <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 text-xs space-y-2">
                      <div>
                        <strong className="text-slate-700">تگ H1 صفحه: </strong>
                        <span className="text-slate-800">{productResult.h1}</span>
                      </div>
                      <div>
                        <strong className="text-slate-700">طول عنوان متاتگ: </strong>
                        <span className="text-emerald-700 font-bold">{productResult.seoTitle.length} کاراکتر (استاندارد ۵۰-۶۵)</span>
                      </div>
                      <div>
                        <strong className="text-slate-700">طول توضیحات متا: </strong>
                        <span className="text-emerald-700 font-bold">{productResult.metaDescription.length} کاراکتر (استاندارد ۱۴۰-۱۶۰)</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Tab 3: FAQ */}
                {previewTab === "faq" && (
                  <div className="p-5 space-y-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-slate-700">
                        سوالات متداول بهینه‌شده برای فیچرد اسنیپت (Featured Snippets):
                      </span>
                    </div>
                    {productResult.faqList?.map((faq, idx) => (
                      <div key={idx} className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-1.5">
                        <h5 className="text-xs font-bold text-blue-900 flex items-center gap-1.5">
                          <HelpCircle className="w-4 h-4 text-blue-600 shrink-0" />
                          {faq.question}
                        </h5>
                        <p className="text-xs text-slate-700 leading-relaxed pr-5">
                          {faq.answer}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Tab 4: Schema JSON-LD */}
                {previewTab === "schema" && (
                  <div className="p-4 sm:p-5 space-y-3 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-800">
                        کد اسکیما ساختاریافته Schema.org (Product):
                      </span>
                      <button
                        onClick={() =>
                          copyToClipboard(
                            JSON.stringify(productResult.schemaProductJson, null, 2),
                            "copy-schema",
                            "کد JSON-LD"
                          )
                        }
                        className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1"
                      >
                        {copiedKey === "copy-schema" ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                        کپی JSON-LD
                      </button>
                    </div>
                    <pre className="bg-slate-900 text-emerald-400 p-4 rounded-xl text-xs font-mono max-h-[min(400px,58dvh)] max-w-full overflow-auto whitespace-pre-wrap break-words">
                      {JSON.stringify(productResult.schemaProductJson, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white rounded-2xl border-2 border-dashed border-slate-200 p-12 text-center space-y-3">
                <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto">
                  <FileText className="w-7 h-7" />
                </div>
                <h4 className="font-bold text-slate-800 text-base">
                  هنوز محتوایی تولید نشده است
                </h4>
                <p className="text-slate-600 text-xs max-w-md mx-auto leading-relaxed">
                  مشخصات فنی دستگاه را در فرم سمت راست وارد کنید یا از پیش‌تنظیم‌های بالای صفحه یک نمونه را انتخاب کرده و روی دکمه «تولید محتوای سئو محصول در بک‌اند» کلیک کنید.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. BLOG POST DRAFT GENERATOR VIEW */}
      {/* ========================================================================= */}
      {activeTab === "blog" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-w-0">
          {/* Left Form */}
          <div className="lg:col-span-5 space-y-4 min-w-0">
            <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>تنظیمات پیش‌نویس مقاله وبلاگ و AEO</span>
                </h3>
                <span className="text-xs text-slate-600">پوشش موتورهای هوش مصنوعی</span>
              </div>

              {/* Blog Topic Suggestions */}
              <div>
                <label className="block text-slate-700 font-semibold mb-1 text-xs">
                  موضوعات پیشنهادی پرجستجو:
                </label>
                <div className="space-y-1 text-xs">
                  {[
                    "راهنمای جامع خرید دستگاه زنت: بررسی فنی مزایای کوپل مستقیم نسبت به مدل‌های تسمه‌ای",
                    "محاسبه سرانگشتی و مهندسی ظرفیت هوادهی (CFM) زنت برای واحدهای مسکونی",
                    "چرا پد سلولزی ۱۵ سانتی‌متری راندمان خنک‌کنندگی زنت را تا ۳۰ درصد افزایش می‌دهد؟",
                    "بررسی تخصصی استراکچر ۳ سانتی آلومینیومی و عایق ۶ جداره در کاهش صدای زنت",
                  ].map((sugg, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setBlogTopic(sugg)}
                      className="w-full text-right p-2 rounded-lg bg-slate-50 hover:bg-blue-50 hover:text-blue-700 text-slate-700 border border-slate-200 text-xs transition-colors"
                    >
                      {sugg}
                    </button>
                  ))}
                </div>
              </div>

              {/* Topic Input */}
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">
                    موضوع دقیق مقاله:
                  </label>
                  <textarea
                    rows={2}
                    value={blogTopic}
                    onChange={(e) => setBlogTopic(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-blue-500 text-slate-800 text-xs"
                    placeholder="موضوع مقاله را تایپ کنید..."
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">
                      مخاطب هدف مقاله:
                    </label>
                    <select
                      value={blogAudience}
                      onChange={(e: any) => setBlogAudience(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white text-slate-700"
                    >
                      <option value="homeowners">خریداران خانگی و مالکان</option>
                      <option value="engineers_builders">مهندسان مشاور و سازندگان</option>
                      <option value="facility_managers">مدیران نگهداری مجتمع‌ها</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">
                      حجم و عمق محتوا:
                    </label>
                    <select
                      value={blogLength}
                      onChange={(e: any) => setBlogLength(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white text-slate-700"
                    >
                      <option value="deep_dive">جامع و عمیق (تحلیل مهندسی + جدول)</option>
                      <option value="standard">استاندارد (خلاصه و کاربردی)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1 flex items-center gap-1">
                    <Tag className="w-3.5 h-3.5 text-blue-600" />
                    کلمات کلیدی هدف مقاله (جدا شده با کاما):
                  </label>
                  <input
                    type="text"
                    value={blogKeywordsInput}
                    onChange={(e) => setBlogKeywordsInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs"
                  />
                </div>
              </div>

              {/* Action Button */}
              <button
                id="btn-generate-blog-post"
                onClick={handleGenerateBlogPost}
                disabled={isGeneratingBlog}
                className="w-full mt-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-3 px-4 rounded-xl shadow-lg shadow-blue-500/25 transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isGeneratingBlog ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-white" />
                    <span>در حال تولید مقاله تخصصی با جمینای در بک‌اند...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-amber-300 fill-amber-300" />
                    <span>تولید پیش‌نویس مقاله وبلاگ (بک‌اند)</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right Blog Output View */}
          <div className="lg:col-span-7 space-y-4 min-w-0">
            {blogResult ? (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden min-w-0">
                {/* Header */}
                <div className="bg-slate-50 border-b border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <span className="bg-blue-100 text-blue-800 text-xs px-2.5 py-1 rounded-full font-bold flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5" />
                      پیش‌نویس وبلاگ آماده است
                    </span>
                    <span className="text-xs text-slate-700">
                      زمان مطالعه: <strong>{blogResult.readingTimeMinutes} دقیقه</strong>
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() =>
                        copyToClipboard(
                          blogResult.blogMarkdown,
                          "copy-blog-md",
                          "متن کامل مقاله وبلاگ"
                        )
                      }
                      className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    >
                      {copiedKey === "copy-blog-md" ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-slate-500" />
                      )}
                      کپی مقاله
                    </button>
                    <button
                      onClick={() =>
                        handleDownloadMarkdown(
                          blogResult.blogMarkdown,
                          `${blogResult.slug || "blog-post"}.md`
                        )
                      }
                      className="px-3 py-1.5 bg-blue-50 border border-blue-200 text-blue-700 hover:bg-blue-100 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      دانلود .md
                    </button>
                  </div>
                </div>

                <div className="p-5 space-y-4">
                  {/* Title and Meta Info */}
                  <div className="border-b border-slate-100 pb-3">
                    <h3 className="text-lg font-black text-slate-900 mb-1 leading-snug">
                      {blogResult.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed mb-2">
                      {blogResult.metaDescription}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-700">
                      <span className="bg-slate-100 px-2.5 py-1 rounded-md font-mono">
                        slug: /blog/{blogResult.slug}
                      </span>
                      <span className="text-slate-600">|</span>
                      <span>تولید شده توسط: {blogResult.modelUsed}</span>
                    </div>
                  </div>

                  {/* AEO Quote Box */}
                  <div className="bg-amber-50/70 border-r-4 border-amber-500 p-4 rounded-xl space-y-1">
                    <span className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                      باکس ویژه پاسخ هوش مصنوعی (AEO Summary Box برای Perplexity و ChatGPT):
                    </span>
                    <p className="text-xs text-amber-950 leading-relaxed">
                      {blogResult.aeoSummaryBox}
                    </p>
                  </div>

                  {/* Blog Markdown Content */}
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-slate-800 block mb-2">
                      متن کامل پیش‌نویس مقاله (مارک‌داون مهندسی):
                    </span>
                    <div className="bg-slate-900 text-slate-100 p-4 rounded-xl text-xs font-mono leading-relaxed max-h-[min(500px,62dvh)] max-w-full overflow-auto whitespace-pre-wrap break-words selection:bg-blue-600">
                      {blogResult.blogMarkdown}
                    </div>
                  </div>

                  {/* FAQs */}
                  {blogResult.faqList && blogResult.faqList.length > 0 && (
                    <div className="pt-2 border-t border-slate-100 space-y-2">
                      <span className="text-xs font-bold text-slate-800 block">
                        سوالات پرتکرار همراه مقاله (FAQ Schema):
                      </span>
                      {blogResult.faqList.map((item, idx) => (
                        <div key={idx} className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs">
                          <strong className="text-blue-900 block mb-1">
                            {idx + 1}. {item.question}
                          </strong>
                          <span className="text-slate-700">{item.answer}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Schema Article JSON */}
                  <div className="pt-2 border-t border-slate-100 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <span className="text-xs font-bold text-slate-800">
                        کد اسکیما ساختاریافته وبلاگ (Schema.org BlogPosting):
                      </span>
                      <button
                        onClick={() =>
                          copyToClipboard(
                            JSON.stringify(blogResult.schemaArticleJson, null, 2),
                            "copy-article-schema",
                            "کد اسکیما وبلاگ"
                          )
                        }
                        className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md text-xs font-semibold flex items-center gap-1"
                      >
                        <Copy className="w-3 h-3" />
                        کپی JSON-LD
                      </button>
                    </div>
                    <pre className="bg-slate-900 text-emerald-400 p-3 rounded-xl text-xs font-mono max-h-[min(200px,36dvh)] max-w-full overflow-auto whitespace-pre-wrap break-words">
                      {JSON.stringify(blogResult.schemaArticleJson, null, 2)}
                    </pre>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border-2 border-dashed border-slate-200 p-12 text-center space-y-3">
                <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto">
                  <BookOpen className="w-7 h-7" />
                </div>
                <h4 className="font-bold text-slate-800 text-base">
                  پیش‌نویس مقاله‌ای آماده نیست
                </h4>
                <p className="text-slate-600 text-xs max-w-md mx-auto leading-relaxed">
                  موضوع مقاله مورد نظرتان را از بخش پیشنهادات انتخاب کنید یا موضوع دلخواه بنویسید و روی دکمه «تولید پیش‌نویس مقاله وبلاگ (بک‌اند)» کلیک کنید.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
