import React, { useState, useEffect } from "react";
import { authFetch } from "../utils/authClient";
import {
  MessageSquare,
  Send,
  Tag,
  CheckCircle2,
  Clock,
  AlertCircle,
  Search,
  RefreshCw,
  User,
  Phone,
  ShieldCheck,
  Plus,
  Trash2,
  X,
  Sparkles,
  Filter,
  Headphones,
  CheckCheck,
} from "lucide-react";

export interface SupportChatMessageEntry {
  id: string;
  sender: "user" | "tech" | "admin";
  senderName: string;
  text: string;
  time: string;
  isAutoReply?: boolean;
}

export interface SupportChatConversation {
  id: string;
  ticketCode: string;
  customerName: string;
  customerPhone: string;
  source: "support_chat" | "callback_request" | "direct_inquiry";
  topicTags: string[];
  resolutionStatus: "open" | "in_progress" | "pending_customer" | "resolved";
  priority: "urgent" | "high" | "normal";
  assignedTo: string;
  unreadByAdmin: number;
  createdAt: string;
  updatedAt: string;
  messages: SupportChatMessageEntry[];
}

interface SupportCenterSummary {
  totalCount: number;
  openCount: number;
  inProgressCount: number;
  pendingCustomerCount: number;
  resolvedCount: number;
  totalUnread: number;
  resolutionRatePercent: number;
}

interface CustomerSupportCenterProps {
  adminDisplayName?: string;
}

export const STANDARD_TOPIC_TAGS: {
  id: string;
  labelFa: string;
  labelEn: string;
  badgeClass: string;
}[] = [
  {
    id: "Installation",
    labelFa: "نصب و راه‌اندازی",
    labelEn: "Installation",
    badgeClass: "bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border-cyan-500/30",
  },
  {
    id: "Warranty",
    labelFa: "گارانتی و خدمات پس از فروش",
    labelEn: "Warranty",
    badgeClass: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30",
  },
  {
    id: "Technical",
    labelFa: "فنی و عیب‌یابی",
    labelEn: "Technical",
    badgeClass: "bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/30",
  },
  {
    id: "Pricing & Sales",
    labelFa: "استعلام قیمت و فروش",
    labelEn: "Pricing & Sales",
    badgeClass: "bg-purple-500/15 text-purple-600 dark:text-purple-300 border-purple-500/30",
  },
  {
    id: "Maintenance",
    labelFa: "سرویس دوره‌ای",
    labelEn: "Maintenance",
    badgeClass: "bg-blue-500/15 text-blue-600 dark:text-blue-300 border-blue-500/30",
  },
  {
    id: "Parts & Filters",
    labelFa: "قطعات و فیلترها",
    labelEn: "Parts & Filters",
    badgeClass: "bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-500/30",
  },
];

const CANNED_ADMIN_REPLIES: { title: string; tag: string; text: string }[] = [
  {
    title: "هماهنگی اعزام نصاب (Installation)",
    tag: "Installation",
    text: "با سلام و احترام، درخواست نصب و راه‌اندازی شما در واحد فنی شمرون تاسیسات ثبت گردید. تکنسین مجاز شرکت فردا صبح جهت نصب استاندارد و مهر کردن برگه گارانتی در محل پروژه حضور خواهد یافت.",
  },
  {
    title: "تایید پوشش گارانتی طلایی (Warranty)",
    tag: "Warranty",
    text: "مشتری گرامی، دستگاه شما تحت پوشش ۲۴ ماه گارانتی طلایی بی‌قید و شرط تعویض قطعات و ۱۰ سال خدمات پس از فروش شمرون تاسیسات قرار دارد. سرویس و بررسی اولیه کاملاً رایگان انجام می‌شود.",
  },
  {
    title: "راهنمایی عیب‌یابی و سرویس (Technical)",
    tag: "Technical",
    text: "پیام فنی شما توسط مهندس ناظر بررسی شد. لطفاً فشار گیج یا کد خطای روی نمایشگر ترموستات را ارسال فرمایید تا راهنمایی دقیق یا اعزام فوری کارشناس انجام گردد.",
  },
  {
    title: "ارسال پیش‌فاکتور رسمی (Pricing & Sales)",
    tag: "Pricing & Sales",
    text: "پیش‌فاکتور رسمی تجهیزات درخواستی شما با احتساب تخفیف ویژه پروژه آماده صدور است. در صورت تایید، ارسال مستقیم از انبار کارخانه شمس‌آباد انجام خواهد شد.",
  },
];

export default function CustomerSupportCenter({
  adminDisplayName = "پشتیبان ارشد سایت (Admin)",
}: CustomerSupportCenterProps) {
  const [conversations, setConversations] = useState<SupportChatConversation[]>([]);
  const [summary, setSummary] = useState<SupportCenterSummary>({
    totalCount: 0,
    openCount: 0,
    inProgressCount: 0,
    pendingCustomerCount: 0,
    resolvedCount: 0,
    totalUnread: 0,
    resolutionRatePercent: 100,
  });
  const [selectedId, setSelectedId] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [topicFilter, setTopicFilter] = useState<string>("all");

  // Reply & Tagging states
  const [replyText, setReplyText] = useState("");
  const [customTagInput, setCustomTagInput] = useState("");
  const [isSendingReply, setIsSendingReply] = useState(false);
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null);

  // New simulated/manual inquiry modal
  const [isNewInquiryOpen, setIsNewInquiryOpen] = useState(false);
  const [newInquiryForm, setNewInquiryForm] = useState({
    customerName: "",
    customerPhone: "",
    topicTag: "Installation",
    priority: "normal" as "urgent" | "high" | "normal",
    text: "",
  });

  const showToast = (msg: string) => {
    setFeedbackToast(msg);
    setTimeout(() => setFeedbackToast(null), 4000);
  };

  const fetchConversations = async (silent = false) => {
    if (!silent) setIsLoading(true);
    try {
      const res = await authFetch("/api/support-chat/conversations");
      const contentType = res.headers.get("content-type") || "";
      if (res.ok && contentType.includes("application/json")) {
        const data = await res.json();
        if (Array.isArray(data.conversations)) {
          setConversations(data.conversations);
          if (data.summary) setSummary(data.summary);
          if (!selectedId && data.conversations.length > 0) {
            setSelectedId(data.conversations[0].id);
          }
        }
      }
    } catch (err) {
      console.warn("Error fetching support chat conversations:", err);
    } finally {
      if (!silent) setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchConversations();
    const interval = setInterval(() => fetchConversations(true), 6000);
    const onChatUpdate = () => fetchConversations(true);
    window.addEventListener("behafarin-support-chat-updated", onChatUpdate);
    return () => {
      clearInterval(interval);
      window.removeEventListener("behafarin-support-chat-updated", onChatUpdate);
    };
  }, []);

  const activeConversation =
    conversations.find((c) => c.id === selectedId) || conversations[0] || null;

  // When selecting a conversation with unread messages, mark it read
  const handleSelectConversation = async (conv: SupportChatConversation) => {
    setSelectedId(conv.id);
    if (conv.unreadByAdmin > 0) {
      try {
        const res = await authFetch(`/api/admin/support-chat/${conv.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ markRead: true }),
        });
        if (res.ok) {
          const data = await res.json();
          setConversations((prev) =>
            prev.map((item) => (item.id === conv.id ? data.conversation : item))
          );
        }
      } catch {
        // Ignore
      }
    }
  };

  // Toggle a topic tag (e.g., 'Installation', 'Warranty') on the active conversation
  const handleToggleTopicTag = async (tagId: string) => {
    if (!activeConversation) return;
    const exists = activeConversation.topicTags.includes(tagId);
    const updatedTags = exists
      ? activeConversation.topicTags.filter((t) => t !== tagId)
      : [...activeConversation.topicTags, tagId];

    try {
      const res = await authFetch(`/api/admin/support-chat/${activeConversation.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topicTags: updatedTags }),
      });
      if (res.ok) {
        const data = await res.json();
        setConversations((prev) =>
          prev.map((c) => (c.id === activeConversation.id ? data.conversation : c))
        );
        window.dispatchEvent(new CustomEvent("behafarin-support-chat-updated"));
        showToast(
          `تگ موضوعی «${tagId}» برای گفتگوی ${activeConversation.ticketCode} ${
            exists ? "حذف شد" : "ثبت شد"
          }.`
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Add a custom topic tag
  const handleAddCustomTag = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConversation || !customTagInput.trim()) return;
    const cleanTag = customTagInput.trim();
    if (activeConversation.topicTags.includes(cleanTag)) {
      setCustomTagInput("");
      return;
    }
    const updatedTags = [...activeConversation.topicTags, cleanTag];
    setCustomTagInput("");
    try {
      const res = await authFetch(`/api/admin/support-chat/${activeConversation.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topicTags: updatedTags }),
      });
      if (res.ok) {
        const data = await res.json();
        setConversations((prev) =>
          prev.map((c) => (c.id === activeConversation.id ? data.conversation : c))
        );
        window.dispatchEvent(new CustomEvent("behafarin-support-chat-updated"));
        showToast(`برچسب سفارشی «${cleanTag}» به گفتگو اضافه شد.`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Update resolution status or priority
  const handleUpdateConversationMeta = async (updates: {
    resolutionStatus?: SupportChatConversation["resolutionStatus"];
    priority?: SupportChatConversation["priority"];
    assignedTo?: string;
  }) => {
    if (!activeConversation) return;
    try {
      const res = await authFetch(`/api/admin/support-chat/${activeConversation.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        const data = await res.json();
        setConversations((prev) =>
          prev.map((c) => (c.id === activeConversation.id ? data.conversation : c))
        );
        fetchConversations(true);
        window.dispatchEvent(new CustomEvent("behafarin-support-chat-updated"));
        if (updates.resolutionStatus) {
          const statusLabel =
            updates.resolutionStatus === "resolved"
              ? "حل‌شده (Resolved)"
              : updates.resolutionStatus === "in_progress"
              ? "در حال پیگیری (In Progress)"
              : updates.resolutionStatus === "pending_customer"
              ? "منتظر پاسخ مشتری (Pending)"
              : "باز (Open)";
          showToast(
            `وضعیت پیگیری گفتگوی ${activeConversation.ticketCode} به «${statusLabel}» تغییر یافت.`
          );
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Send Admin Reply to Customer SupportChat
  const handleSendAdminReply = async (
    markResolved = false,
    e?: React.FormEvent
  ) => {
    if (e) e.preventDefault();
    if (!activeConversation || !replyText.trim()) return;

    setIsSendingReply(true);
    try {
      const targetStatus = markResolved
        ? "resolved"
        : activeConversation.resolutionStatus === "open"
        ? "in_progress"
        : activeConversation.resolutionStatus;

      const res = await authFetch(`/api/admin/support-chat/${activeConversation.id}/reply`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            replyText: replyText.trim(),
            adminName: adminDisplayName,
            resolutionStatus: targetStatus,
          }),
        }
      );

      if (res.ok) {
        const data = await res.json();
        setConversations((prev) =>
          prev.map((c) => (c.id === activeConversation.id ? data.conversation : c))
        );
        setReplyText("");
        fetchConversations(true);
        window.dispatchEvent(new CustomEvent("behafarin-support-chat-updated"));
        showToast(
          markResolved
            ? `پاسخ شما به چت مشتری ارسال شد و پرونده ${activeConversation.ticketCode} به وضعیت «حل‌شده (Resolved)» تغییر یافت.`
            : `پاسخ رسمی پشتیبان به چت زنده مشتری (${activeConversation.customerName}) ارسال گردید.`
        );
      }
    } catch (err) {
      console.error("Failed to send admin reply:", err);
    } finally {
      setIsSendingReply(false);
    }
  };

  // Delete Conversation
  const handleDeleteConversation = async (id: string) => {
    try {
      const res = await authFetch(`/api/admin/support-chat/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        const remaining = conversations.filter((c) => c.id !== id);
        setConversations(remaining);
        if (selectedId === id) {
          setSelectedId(remaining[0]?.id || "");
        }
        fetchConversations(true);
        showToast("گفتگوی پشتیبانی از لیست حذف گردید.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Create new manual / simulated inquiry
  const handleCreateInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newInquiryForm.text.trim()) return;
    try {
      const res = await fetch("/api/support-chat/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName:
            newInquiryForm.customerName.trim() || "مشتری متقاضی مشاوره",
          customerPhone: newInquiryForm.customerPhone.trim() || "09120000000",
          text: newInquiryForm.text.trim(),
          topicTags: [newInquiryForm.topicTag],
          priority: newInquiryForm.priority,
          source: "support_chat",
        }),
      });
      if (res.ok) {
        const data = await res.json();
        await fetchConversations(true);
        if (data.conversation?.id) {
          setSelectedId(data.conversation.id);
        }
        setIsNewInquiryOpen(false);
        setNewInquiryForm({
          customerName: "",
          customerPhone: "",
          topicTag: "Installation",
          priority: "normal",
          text: "",
        });
        showToast(
          `پیام جدید مشتری (${data.conversation?.ticketCode}) در مرکز پشتیبانی ثبت شد.`
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Filtered conversations
  const filteredConversations = conversations.filter((conv) => {
    const matchesStatus =
      statusFilter === "all" || conv.resolutionStatus === statusFilter;
    const matchesTopic =
      topicFilter === "all" || conv.topicTags.includes(topicFilter);
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      conv.customerName.toLowerCase().includes(q) ||
      conv.customerPhone.toLowerCase().includes(q) ||
      conv.ticketCode.toLowerCase().includes(q) ||
      conv.topicTags.some((t) => t.toLowerCase().includes(q)) ||
      conv.messages.some((m) => m.text.toLowerCase().includes(q));

    return matchesStatus && matchesTopic && matchesSearch;
  });

  const getTagBadgeMeta = (tag: string) => {
    const found = STANDARD_TOPIC_TAGS.find(
      (s) => s.id.toLowerCase() === tag.toLowerCase()
    );
    if (found) return found;
    return {
      id: tag,
      labelFa: tag,
      labelEn: tag,
      badgeClass:
        "bg-slate-500/15 text-slate-600 dark:text-slate-300 border-slate-500/30",
    };
  };

  const getResolutionStatusBadge = (
    status: SupportChatConversation["resolutionStatus"]
  ) => {
    switch (status) {
      case "open":
        return {
          label: "باز / جدید (Open)",
          className:
            "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30",
        };
      case "in_progress":
        return {
          label: "در حال پیگیری (In Progress)",
          className:
            "bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30",
        };
      case "pending_customer":
        return {
          label: "منتظر مشتری (Pending)",
          className:
            "bg-purple-500/15 text-purple-600 dark:text-purple-400 border-purple-500/30",
        };
      case "resolved":
        return {
          label: "حل‌شده (Resolved)",
          className:
            "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
        };
    }
  };

  return (
    <div
      id="customer-support-center"
      className="bg-white dark:bg-[#112532] p-4 sm:p-8 rounded-3xl border-2 border-[#E0680E]/40 shadow-xl space-y-6 text-right dir-rtl min-w-0"
    >
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-[#88A5B7]/20 pb-5 min-w-0">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-[#E0680E]/15 text-[#E0680E] border border-[#E0680E]/30">
              <Headphones className="w-3.5 h-3.5" />
              <span>مرکز یکپارچه پشتیبانی مشتریان (Customer Support Center)</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-500 border border-emerald-500/30">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>متصل زنده به ویجت چت آنلاین (SupportChat)</span>
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
            مدیریت پیام‌های چت آنلاین، تگ‌گذاری موضوعی (Installation / Warranty) و ردیابی وضعیت حل مسئله
          </h2>
          <p className="text-xs text-slate-500 dark:text-[#88A5B7] leading-relaxed">
            تمامی پیام‌های ارسالی مشتریان از طریق ویجت چت آنلاین سایت در این مرکز تجمیع می‌شوند. ادمین می‌تواند به صورت زنده پاسخ دهد، موضوع گفتگو را تگ‌گذاری کند و وضعیت حل شدن درخواست را مدیریت نماید.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsNewInquiryOpen(true)}
            className="px-4 py-2.5 bg-[#E0680E] hover:bg-[#c6580a] text-white font-bold text-xs rounded-xl shadow-md shadow-[#E0680E]/25 transition-all flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>ثبت / شبیه‌سازی پیام جدید چت</span>
          </button>

          <button
            type="button"
            onClick={() => fetchConversations()}
            className="px-3.5 py-2.5 bg-slate-100 dark:bg-[#183142] hover:bg-slate-200 dark:hover:bg-[#234358] text-slate-700 dark:text-slate-200 font-bold text-xs rounded-xl border border-slate-300 dark:border-[#88A5B7]/30 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
            <span>بروزرسانی زنده</span>
          </button>
        </div>
      </div>

      {/* Toast Notification */}
      {feedbackToast && (
        <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-300 text-xs font-bold flex items-center justify-between gap-3 animate-fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{feedbackToast}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedbackToast(null)}
            className="opacity-75 hover:opacity-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* KPI Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-50 dark:bg-[#183142] p-4 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/25 flex items-center justify-between gap-3 min-w-0">
          <div className="min-w-0">
            <span className="text-[11px] font-bold text-slate-500 dark:text-[#88A5B7] block">
              کل گفتگوهای چت (SupportChat)
            </span>
            <span className="text-2xl font-black text-slate-900 dark:text-white font-mono mt-1 block">
              {conversations.length} پرونده
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#E0680E]/15 text-[#E0680E] flex items-center justify-center shrink-0">
            <MessageSquare className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-slate-50 dark:bg-[#183142] p-4 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/25 flex items-center justify-between gap-3 min-w-0">
          <div className="min-w-0">
            <span className="text-[11px] font-bold text-slate-500 dark:text-[#88A5B7] block">
              باز و منتظر پاسخ (Open)
            </span>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <span className="text-2xl font-black text-amber-500 font-mono">
                {conversations.filter((c) => c.resolutionStatus === "open").length}
              </span>
              {summary.totalUnread > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-500/20 text-red-500">
                  {summary.totalUnread} پیام جدید
                </span>
              )}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
            <AlertCircle className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-slate-50 dark:bg-[#183142] p-4 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/25 flex items-center justify-between gap-3 min-w-0">
          <div className="min-w-0">
            <span className="text-[11px] font-bold text-slate-500 dark:text-[#88A5B7] block">
              در حال پیگیری (In Progress)
            </span>
            <span className="text-2xl font-black text-blue-500 font-mono mt-1 block">
              {
                conversations.filter(
                  (c) =>
                    c.resolutionStatus === "in_progress" ||
                    c.resolutionStatus === "pending_customer"
                ).length
              }{" "}
              مورد
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-500/15 text-blue-500 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-slate-50 dark:bg-[#183142] p-4 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/25 flex items-center justify-between gap-3 min-w-0">
          <div className="min-w-0">
            <span className="text-[11px] font-bold text-slate-500 dark:text-[#88A5B7] block">
              حل‌شده و مختومه (Resolved)
            </span>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <span className="text-2xl font-black text-emerald-500 font-mono">
                {conversations.filter((c) => c.resolutionStatus === "resolved").length}
              </span>
              <span className="text-[10px] font-bold text-emerald-500 bg-emerald-500/15 px-2 py-0.5 rounded-full font-mono">
                {conversations.length > 0
                  ? Math.round(
                      (conversations.filter((c) => c.resolutionStatus === "resolved")
                        .length /
                        conversations.length) *
                        100
                    )
                  : 100}
                % نرخ حل
              </span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Search, Resolution Status Filter & Topic Tag Filter Bar */}
      <div className="bg-slate-50 dark:bg-[#183142]/70 p-4 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/20 space-y-3">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="جستجو در نام مشتری، شماره تماس، کد گفتگو (CHAT-...)، متن پیام یا تگ‌ها..."
              className="w-full bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl pr-10 pl-4 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#E0680E]"
            />
          </div>

          {/* Resolution Status Filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
            {[
              { id: "all", label: "همه وضعیت‌ها" },
              { id: "open", label: "باز (Open)" },
              { id: "in_progress", label: "در حال پیگیری (In Progress)" },
              { id: "pending_customer", label: "منتظر مشتری (Pending)" },
              { id: "resolved", label: "حل‌شده (Resolved)" },
            ].map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setStatusFilter(st.id)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap transition-all cursor-pointer ${
                  statusFilter === st.id
                    ? "bg-[#E0680E] text-white shadow-sm"
                    : "bg-white dark:bg-[#112532] text-slate-600 dark:text-[#88A5B7] hover:text-slate-900 dark:hover:text-white border border-slate-200/70 dark:border-[#88A5B7]/20"
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>

        {/* Topic Tag Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pt-1 scrollbar-none">
          <span className="text-[11px] font-bold text-slate-500 dark:text-[#88A5B7] flex items-center gap-1 shrink-0">
            <Filter className="w-3.5 h-3.5 text-[#F4B044]" />
            <span>فیلتر بر اساس تگ موضوعی:</span>
          </span>
          <button
            type="button"
            onClick={() => setTopicFilter("all")}
            className={`px-2.5 py-1 rounded-lg text-[10px] font-bold whitespace-nowrap transition-all cursor-pointer ${
              topicFilter === "all"
                ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900"
                : "bg-white dark:bg-[#112532] text-slate-600 dark:text-[#88A5B7]"
            }`}
          >
            همه موضوعات ({conversations.length})
          </button>
          {STANDARD_TOPIC_TAGS.map((tag) => {
            const count = conversations.filter((c) =>
              c.topicTags.includes(tag.id)
            ).length;
            return (
              <button
                key={tag.id}
                type="button"
                onClick={() => setTopicFilter(tag.id)}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold whitespace-nowrap border transition-all cursor-pointer flex items-center gap-1 ${
                  topicFilter === tag.id
                    ? "bg-[#E0680E] text-white border-[#E0680E] shadow-sm"
                    : `${tag.badgeClass} hover:opacity-90`
                }`}
              >
                <Tag className="w-3 h-3" />
                <span>
                  {tag.labelFa} ({tag.labelEn})
                </span>
                <span className="font-mono opacity-80">[{count}]</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split-Pane Support Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-w-0">
        {/* Right Column (5 cols): Aggregated Conversations Inbox */}
        <div className="lg:col-span-5 flex flex-col bg-slate-50 dark:bg-[#183142]/60 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/25 overflow-hidden max-h-[min(680px,68dvh)] min-w-0">
          <div className="p-3.5 bg-slate-100/80 dark:bg-[#183142] border-b border-slate-200 dark:border-[#88A5B7]/20 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#E0680E] shrink-0" />
              <span>صندوق پیام‌های دریافتی از چت ({filteredConversations.length})</span>
            </span>
            <span className="text-[10px] text-slate-500 dark:text-[#88A5B7]">
              کلیک جهت مشاهده و پاسخ
            </span>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-200/70 dark:divide-[#88A5B7]/15">
            {filteredConversations.length === 0 ? (
              <div className="p-10 text-center text-xs text-slate-400 space-y-2">
                <MessageSquare className="w-8 h-8 mx-auto opacity-40" />
                <p>هیچ گفتگویی منطبق با فیلتر انتخاب‌شده یافت نشد.</p>
              </div>
            ) : (
              filteredConversations.map((conv) => {
                const isSelected = activeConversation?.id === conv.id;
                const lastMsg = conv.messages[conv.messages.length - 1];
                const statusBadge = getResolutionStatusBadge(conv.resolutionStatus);

                return (
                  <div
                    key={conv.id}
                    onClick={() => handleSelectConversation(conv)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) =>
                      e.key === "Enter" && handleSelectConversation(conv)
                    }
                    className={`p-4 transition-all cursor-pointer text-right space-y-2.5 ${
                      isSelected
                        ? "bg-[#E0680E]/10 dark:bg-[#E0680E]/15 border-r-4 border-[#E0680E]"
                        : "hover:bg-white dark:hover:bg-[#183142]"
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[10px] font-black px-2 py-0.5 rounded bg-[#112532] text-[#F4B044]">
                          {conv.ticketCode}
                        </span>
                        {conv.unreadByAdmin > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-black animate-pulse">
                            {conv.unreadByAdmin} جدید
                          </span>
                        )}
                        {conv.priority === "urgent" && (
                          <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-500 text-[9px] font-extrabold border border-rose-500/30">
                            فوری
                          </span>
                        )}
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${statusBadge.className}`}
                      >
                        {statusBadge.label}
                      </span>
                    </div>

                    <div>
                      <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
                        {conv.customerName}
                      </h4>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[10px] text-slate-500 dark:text-[#88A5B7] mt-0.5 font-mono">
                        <span>📞 {conv.customerPhone}</span>
                        <span>•</span>
                        <span>بروزرسانی: {conv.updatedAt}</span>
                      </div>
                    </div>

                    {lastMsg && (
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-2 bg-white/70 dark:bg-[#112532]/70 p-2 rounded-xl border border-slate-200/60 dark:border-[#88A5B7]/15">
                        <strong className="text-[#E0680E]">
                          {lastMsg.sender === "user"
                            ? "مشتری: "
                            : lastMsg.sender === "admin"
                            ? "پاسخ پشتیبان: "
                            : "سیستم: "}
                        </strong>
                        {lastMsg.text}
                      </p>
                    )}

                    {/* Topic Tags on Card */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      {conv.topicTags.map((tag) => {
                        const meta = getTagBadgeMeta(tag);
                        return (
                          <span
                            key={tag}
                            className={`px-2 py-0.5 rounded-md text-[9px] font-bold border flex items-center gap-1 ${meta.badgeClass}`}
                          >
                            <Tag className="w-2.5 h-2.5" />
                            <span>
                              {meta.labelFa} ({meta.labelEn})
                            </span>
                          </span>
                        );
                      })}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Left Column (7 cols): Active Conversation Thread, Topic Tagging & Admin Responder */}
        <div className="lg:col-span-7 flex flex-col bg-slate-50 dark:bg-[#183142]/60 rounded-2xl border border-slate-200 dark:border-[#88A5B7]/25 overflow-hidden min-w-0">
          {activeConversation ? (
            <>
              {/* Conversation Header & Resolution Status Controller */}
              <div className="p-4 bg-white dark:bg-[#183142] border-b border-slate-200 dark:border-[#88A5B7]/20 space-y-3 min-w-0">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-black px-2.5 py-0.5 rounded-lg bg-[#E0680E] text-white">
                        {activeConversation.ticketCode}
                      </span>
                      <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                        {activeConversation.customerName}
                      </h3>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 dark:text-[#88A5B7]">
                      <span className="flex items-center gap-1 font-mono">
                        <Phone className="w-3.5 h-3.5 text-[#E0680E]" />
                        {activeConversation.customerPhone}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <User className="w-3.5 h-3.5 text-cyan-400" />
                        مسئول پیگیری: {activeConversation.assignedTo}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={activeConversation.priority}
                      onChange={(e) =>
                        handleUpdateConversationMeta({
                          priority: e.target.value as any,
                        })
                      }
                      className="bg-slate-100 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-2.5 py-1.5 text-[11px] font-bold text-slate-800 dark:text-slate-200 focus:outline-none"
                      title="اولویت رسیدگی"
                    >
                      <option value="urgent">اولویت: فوری (Urgent)</option>
                      <option value="high">اولویت: بالا (High)</option>
                      <option value="normal">اولویت: عادی (Normal)</option>
                    </select>

                    <button
                      type="button"
                      onClick={() =>
                        handleDeleteConversation(activeConversation.id)
                      }
                      className="p-2 bg-red-500/10 hover:bg-red-600 text-red-500 hover:text-white rounded-xl transition-colors cursor-pointer"
                      title="حذف این گفتگو"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Resolution Status Workflow Bar */}
                <div className="pt-2 border-t border-slate-200/70 dark:border-[#88A5B7]/15 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold text-slate-700 dark:text-slate-200">
                    وضعیت حل مسئله (Resolution Status):
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {[
                      { id: "open", label: "باز (Open)" },
                      { id: "in_progress", label: "در حال پیگیری (In Progress)" },
                      { id: "pending_customer", label: "منتظر مشتری (Pending)" },
                      { id: "resolved", label: "✓ حل‌شده (Resolved)" },
                    ].map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() =>
                          handleUpdateConversationMeta({
                            resolutionStatus: st.id as any,
                          })
                        }
                        className={`px-3 py-1 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
                          activeConversation.resolutionStatus === st.id
                            ? st.id === "resolved"
                              ? "bg-emerald-600 text-white shadow-sm"
                              : "bg-[#E0680E] text-white shadow-sm"
                            : "bg-slate-100 dark:bg-[#112532] text-slate-600 dark:text-[#88A5B7] hover:text-slate-900 dark:hover:text-white"
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Topic Tagging Controller (e.g. Installation, Warranty) */}
                <div className="pt-2 border-t border-slate-200/70 dark:border-[#88A5B7]/15 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5 text-[#E0680E]" />
                      <span>تگ‌گذاری موضوعی گفتگو (Topic Tags — کلیک برای افزودن/حذف):</span>
                    </span>

                    <form onSubmit={handleAddCustomTag} className="flex items-center gap-1 w-full sm:w-auto min-w-0">
                      <input
                        type="text"
                        value={customTagInput}
                        onChange={(e) => setCustomTagInput(e.target.value)}
                        placeholder="+ تگ سفارشی..."
                        className="bg-slate-100 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-lg px-2.5 py-1 text-[10px] text-slate-900 dark:text-white focus:outline-none focus:border-[#E0680E] flex-1 sm:w-28 min-w-0"
                      />
                      <button
                        type="submit"
                        className="px-2 py-1 bg-[#112532] hover:bg-[#E0680E] text-white rounded-lg text-[10px] font-bold cursor-pointer shrink-0"
                      >
                        افزودن
                      </button>
                    </form>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {STANDARD_TOPIC_TAGS.map((tag) => {
                      const isActive = activeConversation.topicTags.includes(tag.id);
                      return (
                        <button
                          key={tag.id}
                          type="button"
                          onClick={() => handleToggleTopicTag(tag.id)}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-all cursor-pointer flex items-center gap-1 ${
                            isActive
                              ? "bg-[#E0680E] text-white border-[#E0680E] shadow-sm"
                              : "bg-slate-100 dark:bg-[#112532] text-slate-600 dark:text-[#88A5B7] border-slate-200 dark:border-[#88A5B7]/25 hover:border-[#E0680E]/50"
                          }`}
                        >
                          <Tag className="w-3 h-3" />
                          <span>
                            {tag.labelFa} ({tag.labelEn})
                          </span>
                          {isActive && <span className="mr-0.5">✓</span>}
                        </button>
                      );
                    })}

                    {/* Render any custom tags added by admin */}
                    {activeConversation.topicTags
                      .filter(
                        (t) =>
                          !STANDARD_TOPIC_TAGS.some(
                            (st) => st.id.toLowerCase() === t.toLowerCase()
                          )
                      )
                      .map((customTag) => (
                        <button
                          key={customTag}
                          type="button"
                          onClick={() => handleToggleTopicTag(customTag)}
                          className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-indigo-600 text-white border border-indigo-500 flex items-center gap-1 cursor-pointer"
                          title="کلیک جهت حذف تگ"
                        >
                          <Tag className="w-3 h-3" />
                          <span>{customTag}</span>
                          <X className="w-3 h-3" />
                        </button>
                      ))}
                  </div>
                </div>
              </div>

              {/* Chat Message Thread Area */}
              <div className="flex-1 p-4 space-y-3 overflow-y-auto max-h-[min(340px,46dvh)] bg-slate-100/60 dark:bg-[#0d1c26]">
                {activeConversation.messages.map((msg) => {
                  const isCustomer = msg.sender === "user";
                  const isAdmin = msg.sender === "admin";
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${
                        isCustomer ? "items-start" : "items-end"
                      }`}
                    >
                      <div className="flex items-center gap-1.5 mb-1 px-1">
                        <span
                          className={`text-[10px] font-extrabold ${
                            isCustomer
                              ? "text-[#E0680E]"
                              : isAdmin
                              ? "text-emerald-500"
                              : "text-slate-400"
                          }`}
                        >
                          {msg.senderName}
                        </span>
                        <span className="text-[9px] font-mono text-slate-400">
                          {msg.time}
                        </span>
                      </div>
                      <div
                        className={`max-w-[85%] p-3.5 rounded-2xl text-xs leading-relaxed shadow-sm ${
                          isCustomer
                            ? "bg-white dark:bg-[#183142] text-slate-900 dark:text-white border border-slate-200 dark:border-[#88A5B7]/30 rounded-tr-none"
                            : isAdmin
                            ? "bg-emerald-600 text-white rounded-tl-none font-medium"
                            : "bg-slate-200/80 dark:bg-[#112532] text-slate-600 dark:text-[#88A5B7] border border-slate-300/60 dark:border-[#88A5B7]/20 rounded-tl-none"
                        }`}
                      >
                        {msg.text}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Canned Quick Replies + Admin Response Composer */}
              <div className="p-4 bg-white dark:bg-[#183142] border-t border-slate-200 dark:border-[#88A5B7]/20 space-y-3">
                {/* Quick Canned Replies */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                  <span className="text-[10px] font-bold text-slate-400 shrink-0 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-[#F4B044]" />
                    <span>پاسخ آماده سریع:</span>
                  </span>
                  {CANNED_ADMIN_REPLIES.map((item, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setReplyText(item.text)}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#112532] hover:bg-[#E0680E]/15 text-slate-700 dark:text-slate-300 hover:text-[#E0680E] text-[10px] font-bold border border-slate-200 dark:border-[#88A5B7]/20 whitespace-nowrap transition-colors cursor-pointer"
                    >
                      {item.title}
                    </button>
                  ))}
                </div>

                <form
                  onSubmit={(e) => handleSendAdminReply(false, e)}
                  className="space-y-2.5"
                >
                  <textarea
                    rows={2}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder={`پاسخ رسمی خود به «${activeConversation.customerName}» را بنویسید (مستقیماً در ویجت SupportChat مشتری نمایش داده می‌شود)...`}
                    className="w-full bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#E0680E]"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[10px] text-slate-400 flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                      <span>ارسال به عنوان: {adminDisplayName}</span>
                    </span>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={isSendingReply || !replyText.trim()}
                        onClick={() => handleSendAdminReply(true)}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
                      >
                        <CheckCheck className="w-4 h-4" />
                        <span>ارسال پاسخ و ثبت به عنوان «حل‌شده»</span>
                      </button>

                      <button
                        type="submit"
                        disabled={isSendingReply || !replyText.trim()}
                        className="px-5 py-2 bg-[#E0680E] hover:bg-[#c6580a] disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-md shadow-[#E0680E]/25 transition-all flex items-center gap-1.5 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>ارسال پاسخ به چت مشتری</span>
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </>
          ) : (
            <div className="p-12 text-center text-slate-400 text-xs">
              یک گفتگو را از لیست سمت راست انتخاب نمایید.
            </div>
          )}
        </div>
      </div>

      {/* Modal: Create / Simulate New Customer Inquiry */}
      {isNewInquiryOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateInquiry}
            className="bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-3xl p-4 sm:p-6 w-full max-w-md max-h-[90dvh] overflow-y-auto space-y-4 text-right dir-rtl shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                ثبت گفتگوی جدید مشتری در مرکز پشتیبانی
              </h3>
              <button
                type="button"
                onClick={() => setIsNewInquiryOpen(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 dark:text-[#88A5B7] mb-1">
                نام مشتری / پروژه:
              </label>
              <input
                type="text"
                required
                value={newInquiryForm.customerName}
                onChange={(e) =>
                  setNewInquiryForm({
                    ...newInquiryForm,
                    customerName: e.target.value,
                  })
                }
                placeholder="مثلاً: مهندس فرهاد راد (پروژه فرمانیه)"
                className="w-full bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-[#88A5B7] mb-1">
                  شماره تماس:
                </label>
                <input
                  type="text"
                  required
                  value={newInquiryForm.customerPhone}
                  onChange={(e) =>
                    setNewInquiryForm({
                      ...newInquiryForm,
                      customerPhone: e.target.value,
                    })
                  }
                  placeholder="0912..."
                  className="w-full bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-[#88A5B7] mb-1">
                  تگ موضوعی اولیه:
                </label>
                <select
                  value={newInquiryForm.topicTag}
                  onChange={(e) =>
                    setNewInquiryForm({
                      ...newInquiryForm,
                      topicTag: e.target.value,
                    })
                  }
                  className="w-full bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white"
                >
                  {STANDARD_TOPIC_TAGS.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.labelFa} ({t.labelEn})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 dark:text-[#88A5B7] mb-1">
                متن پیام یا سوال مشتری:
              </label>
              <textarea
                rows={3}
                required
                value={newInquiryForm.text}
                onChange={(e) =>
                  setNewInquiryForm({ ...newInquiryForm, text: e.target.value })
                }
                placeholder="سوال مشتری درباره نصب، گارانتی یا مشخصات فنی..."
                className="w-full bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="submit"
                className="flex-1 py-2.5 bg-[#E0680E] hover:bg-[#c6580a] text-white font-bold text-xs rounded-xl shadow-md cursor-pointer"
              >
                ثبت گفتگو در مرکز پشتیبانی
              </button>
              <button
                type="button"
                onClick={() => setIsNewInquiryOpen(false)}
                className="px-4 py-2.5 bg-slate-200 dark:bg-[#183142] text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl cursor-pointer"
              >
                انصراف
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
