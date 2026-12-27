import React, { useState, useEffect } from "react";
import {
  FileText,
  Image as ImageIcon,
  Upload,
  Trash2,
  Save,
  CheckCircle2,
  Copy,
  Check,
  Eye,
  RefreshCw,
} from "lucide-react";
import { authFetch } from "../../utils/authClient";
import { SectionHeader, StatusBadge, FeedbackBanner, DataTable } from "./AdminUi";

export interface SitePageItem {
  id: string;
  routePath: string;
  name: string;
  heroTitle: string;
  heroSubtitle: string;
  ctaText: string;
  bodyNotes: string;
  published: boolean;
  updatedAt: string;
}

export interface MediaAssetItem {
  id: string;
  fileName: string;
  url: string;
  folder: "uploads" | "src_images" | "public_assets";
  sizeBytes: number;
  altText: string;
  usedByProducts: string[];
  deletable: boolean;
  modifiedAt: string;
}

export function PagesManagementSection() {
  const [pages, setPages] = useState<SitePageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPage, setSelectedPage] = useState<SitePageItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: "success" | "error" | "info"; message: string } | null>(null);

  const loadPages = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/pages");
      const data = await res.json();
      if (res.ok && Array.isArray(data.pages)) {
        setPages(data.pages);
        if (!selectedPage && data.pages.length > 0) {
          setSelectedPage(data.pages[0]);
        }
      }
    } catch {
      setFeedback({ tone: "error", message: "خطا در دریافت فهرست صفحات از سرور." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPages();
  }, []);

  const handleSavePage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPage) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await authFetch(`/api/admin/pages/${selectedPage.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(selectedPage),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setPages(data.pages || pages);
        setSelectedPage(data.page);
        setFeedback({ tone: "success", message: `محتوای صفحه «${data.page.name}» با موفقیت ذخیره شد.` });
      } else {
        setFeedback({ tone: "error", message: data.error || "ذخیره صفحه ناموفق بود." });
      }
    } catch {
      setFeedback({ tone: "error", message: "خطای ارتباط با سرور در ذخیره صفحه." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="مدیریت صفحات و محتوای ویترین سایت"
        subtitle="ویرایش عنوان اصلی، زیرعنوان، دکمه فراخوان (CTA) و وضعیت انتشار صفحات واقعی سایت"
        actions={
          <button
            type="button"
            onClick={loadPages}
            className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer hover:border-[#E0680E]"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            بازخوانی
          </button>
        }
      />

      {feedback && (
        <FeedbackBanner tone={feedback.tone} message={feedback.message} onClose={() => setFeedback(null)} />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 space-y-2.5">
          {pages.map((p) => {
            const active = selectedPage?.id === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedPage({ ...p })}
                className={`w-full text-right p-4 rounded-xl border transition-colors cursor-pointer ${
                  active
                    ? "border-[#E0680E] bg-[#E0680E]/5 dark:bg-[#E0680E]/10"
                    : "border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1d29] hover:border-slate-300 dark:hover:border-slate-700"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                    <FileText className="w-4 h-4 text-[#E0680E]" />
                    {p.name}
                  </span>
                  <StatusBadge tone={p.published ? "success" : "warning"}>
                    {p.published ? "منتشرشده" : "پیش‌نویس"}
                  </StatusBadge>
                </div>
                <div className="flex items-center justify-between mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                  <span className="font-mono dir-ltr">{p.routePath}</span>
                  <span>بروزرسانی: {p.updatedAt}</span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-7">
          {selectedPage ? (
            <form
              onSubmit={handleSavePage}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1d29] p-5 space-y-4"
            >
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <h3 className="text-sm font-black text-slate-900 dark:text-white">
                    ویرایش صفحه: {selectedPage.name}
                  </h3>
                  <span className="text-[11px] font-mono text-slate-500 dir-ltr">
                    Route: {selectedPage.routePath}
                  </span>
                </div>
                <label className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedPage.published}
                    onChange={(e) => setSelectedPage({ ...selectedPage, published: e.target.checked })}
                    className="accent-[#E0680E] w-4 h-4"
                  />
                  فعال و منتشرشده
                </label>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  نام بخش / صفحه
                </label>
                <input
                  type="text"
                  value={selectedPage.name}
                  onChange={(e) => setSelectedPage({ ...selectedPage, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-xs text-slate-900 dark:text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  عنوان اصلی بخش (Hero Title / H1)
                </label>
                <input
                  type="text"
                  value={selectedPage.heroTitle}
                  onChange={(e) => setSelectedPage({ ...selectedPage, heroTitle: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-xs text-slate-900 dark:text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  توضیحات زیرعنوان (Hero Subtitle)
                </label>
                <textarea
                  rows={2}
                  value={selectedPage.heroSubtitle}
                  onChange={(e) => setSelectedPage({ ...selectedPage, heroSubtitle: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-xs text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    متن دکمه فراخوان (CTA)
                  </label>
                  <input
                    type="text"
                    value={selectedPage.ctaText}
                    onChange={(e) => setSelectedPage({ ...selectedPage, ctaText: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-xs text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    یادداشت فنی و محتوایی صفحه
                  </label>
                  <input
                    type="text"
                    value={selectedPage.bodyNotes}
                    onChange={(e) => setSelectedPage({ ...selectedPage, bodyNotes: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-xs text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-lg bg-[#E0680E] hover:bg-[#c85a0b] text-white text-xs font-bold flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  {saving ? "در حال ذخیره..." : "ذخیره تغییرات صفحه"}
                </button>
              </div>
            </form>
          ) : (
            <div className="p-8 text-center text-xs text-slate-500 border border-dashed border-slate-300 dark:border-slate-700 rounded-xl">
              یک صفحه را از لیست سمت راست انتخاب کنید.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function MediaLibrarySection() {
  const [media, setMedia] = useState<MediaAssetItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [folderFilter, setFolderFilter] = useState("all");
  const [altDrafts, setAltDrafts] = useState<Record<string, string>>({});
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const [uploadAlt, setUploadAlt] = useState("");
  const [feedback, setFeedback] = useState<{ tone: "success" | "error" | "info"; message: string } | null>(null);

  const loadMedia = async () => {
    setLoading(true);
    try {
      const res = await authFetch("/api/admin/media");
      const data = await res.json();
      if (res.ok && Array.isArray(data.media)) {
        setMedia(data.media);
        const drafts: Record<string, string> = {};
        for (const item of data.media) {
          drafts[item.url] = item.altText || "";
        }
        setAltDrafts(drafts);
      }
    } catch {
      setFeedback({ tone: "error", message: "خطا در دریافت لیست فایل‌ها و رسانه‌ها." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMedia();
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setFeedback({ tone: "error", message: "حجم فایل انتخاب‌شده نباید بیشتر از ۴ مگابایت باشد." });
      return;
    }
    setUploading(true);
    setFeedback(null);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const dataBase64 = typeof reader.result === "string" ? reader.result : "";
        const res = await authFetch("/api/admin/media/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fileName: file.name,
            dataBase64,
            altText: uploadAlt.trim() || file.name.replace(/\.[^.]+$/, ""),
          }),
        });
        const data = await res.json();
        if (res.ok && data.success) {
          setMedia(data.media || []);
          setUploadAlt("");
          setFeedback({ tone: "success", message: `فایل «${data.fileName}» با اعتبارسنجی باینری در مسیر ${data.url} ذخیره شد.` });
        } else {
          setFeedback({ tone: "error", message: data.error || "آپلود تصویر ناموفق بود." });
        }
      } catch {
        setFeedback({ tone: "error", message: "خطا در ارسال فایل به سرور." });
      } finally {
        setUploading(false);
        e.target.value = "";
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveAlt = async (url: string) => {
    try {
      const res = await authFetch("/api/seo/image-alt", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageUrl: url, altText: altDrafts[url] || "" }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setFeedback({ tone: "success", message: `متن جایگزین (Alt Text) تصویر ${url} ذخیره شد.` });
        loadMedia();
      } else {
        setFeedback({ tone: "error", message: data.error || "خطا در ثبت Alt تصویر." });
      }
    } catch {
      setFeedback({ tone: "error", message: "خطا در ثبت Alt تصویر." });
    }
  };

  const handleDelete = async (fileName: string) => {
    try {
      const res = await authFetch(`/api/admin/media/${encodeURIComponent(fileName)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setMedia(data.media || []);
        setFeedback({ tone: "success", message: `فایل «${fileName}» حذف شد.` });
      } else {
        setFeedback({ tone: "error", message: data.error || "حذف فایل مجاز نیست یا ناموفق بود." });
      }
    } catch {
      setFeedback({ tone: "error", message: "خطا در حذف فایل." });
    }
  };

  const filteredMedia = media.filter((m) => folderFilter === "all" || m.folder === folderFilter);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="مدیریت فایل‌ها، تصاویر محصولات و متن جایگزین (Alt)"
        subtitle="آپلود امن تصاویر با بررسی Magic Bytes (فقط PNG / JPG / WebP تا ۴ مگابایت) و مدیریت Alt سئو"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={uploadAlt}
              onChange={(e) => setUploadAlt(e.target.value)}
              placeholder="متن Alt برای تصویر جدید (اختیاری)"
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0d1d29] text-xs w-52"
            />
            <label className="px-3.5 py-1.5 rounded-lg bg-[#E0680E] hover:bg-[#c85a0b] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>{uploading ? "در حال آپلود..." : "آپلود تصویر جدید"}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileUpload}
                className="hidden"
                disabled={uploading}
              />
            </label>
          </div>
        }
      />

      {feedback && (
        <FeedbackBanner tone={feedback.tone} message={feedback.message} onClose={() => setFeedback(null)} />
      )}

      <DataTable<MediaAssetItem>
        rows={filteredMedia}
        rowKey={(r) => r.id}
        loading={loading}
        searchableText={(r) => `${r.fileName} ${r.url} ${r.altText} ${r.usedByProducts.join(" ")}`}
        searchPlaceholder="جستجو در نام فایل، مسیر یا Alt..."
        filterValue={folderFilter}
        onFilterChange={setFolderFilter}
        filterOptions={[
          { value: "all", label: "همه پوشه‌ها" },
          { value: "uploads", label: "آپلودهای مدیر (/uploads)" },
          { value: "src_images", label: "تصاویر محصولات (/src/assets)" },
          { value: "public_assets", label: "دارایی‌های عمومی (/assets)" },
        ]}
        pageSize={8}
        columns={[
          {
            key: "preview",
            header: "تصویر و نام فایل",
            render: (r) => (
              <div className="flex items-center gap-3 min-w-[200px]">
                <img
                  src={r.url}
                  alt={r.altText || r.fileName}
                  className="w-11 h-11 rounded-lg object-cover border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 shrink-0"
                />
                <div className="min-w-0">
                  <div className="font-bold text-slate-900 dark:text-white truncate max-w-[180px]" title={r.fileName}>
                    {r.fileName}
                  </div>
                  <div className="text-[11px] font-mono text-slate-500 dir-ltr truncate max-w-[200px]">
                    {r.url}
                  </div>
                </div>
              </div>
            ),
          },
          {
            key: "size",
            header: "حجم و استفاده",
            render: (r) => (
              <div className="space-y-1">
                <div className="font-mono text-[11px] font-bold text-slate-700 dark:text-slate-300 tabular-nums">
                  {Math.max(1, Math.round(r.sizeBytes / 1024))} KB
                </div>
                {r.usedByProducts.length > 0 ? (
                  <StatusBadge tone="success">{r.usedByProducts.length} محصول</StatusBadge>
                ) : (
                  <StatusBadge tone="neutral">آرشیو</StatusBadge>
                )}
              </div>
            ),
          },
          {
            key: "alt",
            header: "متن جایگزین سئو (Alt Text)",
            render: (r) => (
              <div className="flex items-center gap-1.5 min-w-[220px]">
                <input
                  type="text"
                  value={altDrafts[r.url] ?? ""}
                  onChange={(e) => setAltDrafts((prev) => ({ ...prev, [r.url]: e.target.value }))}
                  placeholder="توضیح Alt استاندارد..."
                  className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] text-[11px]"
                />
                <button
                  type="button"
                  onClick={() => handleSaveAlt(r.url)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 dark:bg-slate-700 hover:bg-[#E0680E] text-white text-[11px] font-bold cursor-pointer"
                >
                  ثبت
                </button>
              </div>
            ),
          },
          {
            key: "actions",
            header: "عملیات",
            render: (r) => (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(r.url);
                    setCopiedUrl(r.url);
                    setTimeout(() => setCopiedUrl(null), 1500);
                  }}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-[#E0680E] cursor-pointer"
                  title="کپی مسیر فایل"
                >
                  {copiedUrl === r.url ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
                {r.deletable && (
                  <button
                    type="button"
                    onClick={() => handleDelete(r.fileName)}
                    className="p-1.5 rounded-lg border border-rose-500/30 text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                    title="حذف فایل آپلودشده"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}
