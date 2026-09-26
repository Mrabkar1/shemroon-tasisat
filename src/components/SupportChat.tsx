import React, { useState, useEffect, useRef } from "react";
import { MessageCircle, X, Send, User, Phone, ShieldCheck, Clock, Headphones, Sparkles, Check } from "lucide-react";

interface Message {
  id: string;
  sender: "user" | "tech" | "admin";
  senderName?: string;
  text: string;
  time: string;
}

export default function SupportChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [conversationId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem("behafarin_support_session_id");
      if (saved) return saved;
      const fresh = "conv-live-" + Math.random().toString(36).substring(2, 8);
      localStorage.setItem("behafarin_support_session_id", fresh);
      return fresh;
    } catch {
      return "conv-live-session";
    }
  });
  const [resolutionStatus, setResolutionStatus] = useState<string>("open");
  const [topicTags, setTopicTags] = useState<string[]>([]);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome-1",
      sender: "tech",
      senderName: "مهندس مهران کریمی",
      text: "سلام! من مهران کریمی، کارشناس ارشد فنی شمرون تاسیسات هستم. چطور می‌توانم در انتخاب، محاسبات ظرفیت یا عیب‌یابی سیستم‌های تهویه مطبوع و تاسیسات به شما کمک کنم؟",
      time: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false }),
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showCallbackForm, setShowCallbackForm] = useState(false);
  const [callbackName, setCallbackName] = useState("");
  const [callbackPhone, setCallbackPhone] = useState("");
  const [callbackSubmitted, setCallbackSubmitted] = useState(false);
  const [unreadCount, setUnreadCount] = useState(1);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Sync conversation messages & admin responses from backend
  const syncConversationFromServer = async () => {
    try {
      const res = await fetch(`/api/support-chat/conversations/${conversationId}`);
      if (!res.ok) return;
      const data = await res.json();
      if (data.success && data.conversation && Array.isArray(data.conversation.messages)) {
        const serverMsgs: Message[] = data.conversation.messages.map((m: any) => ({
          id: m.id,
          sender: m.sender,
          senderName: m.senderName,
          text: m.text,
          time: m.time,
        }));
        setMessages((prev) => {
          const welcome = prev[0]?.id === "welcome-1" ? [prev[0]] : [];
          const combined = [...welcome, ...serverMsgs];
          if (combined.length > prev.length && !isOpen) {
            setUnreadCount((c) => c + 1);
          }
          return combined;
        });
        if (data.conversation.resolutionStatus) {
          setResolutionStatus(data.conversation.resolutionStatus);
        }
        if (Array.isArray(data.conversation.topicTags)) {
          setTopicTags(data.conversation.topicTags);
        }
      }
    } catch {
      // Ignore network polling errors
    }
  };

  useEffect(() => {
    syncConversationFromServer();
    const interval = setInterval(syncConversationFromServer, 5000);
    const handleSyncEvent = () => syncConversationFromServer();
    window.addEventListener("behafarin-support-chat-updated", handleSyncEvent);
    return () => {
      clearInterval(interval);
      window.removeEventListener("behafarin-support-chat-updated", handleSyncEvent);
    };
  }, [conversationId, isOpen]);

  // Scroll to bottom whenever messages or typing status changes
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isTyping]);

  // Handle unread badges
  useEffect(() => {
    if (isOpen) {
      setUnreadCount(0);
    }
  }, [isOpen]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim()) return;

    const cleanText = text.trim();
    const currentTime = new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false });
    const userMsg: Message = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: cleanText,
      time: currentTime,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setIsTyping(true);

    let replyText = "پیام شما دریافت و در «مرکز پشتیبانی مشتریان (Customer Support Center)» پنل ادمین ثبت شد. کارشناسان ما در حال بررسی پیام شما هستند.";
    const lowerText = cleanText.toLowerCase();
    if (lowerText.includes("چیلر") || lowerText.includes("chiller")) {
      replyText = "برای پروژه‌های چیلر (اعم از مینی چیلر آپارتمانی یا چیلرهای سانتریفیوژ سنگین)، محاسبات بر اساس بار برودتی ساختمان، تعداد واحدها و شرایط اقلیمی انجام می‌شود. آیا نقشه‌های معماری یا ابعاد دقیق ساختمان را آماده دارید تا براتون محاسبه رایگان ظرفیت انجام بدم؟";
    } else if (lowerText.includes("خراب") || lowerText.includes("سرویس") || lowerText.includes("تعمیر") || lowerText.includes("ارور") || lowerText.includes("نصب")) {
      replyText = "برای ثبت درخواست سرویسکار یا نصاب در محل، لطفاً شهر و نوع دقیق دستگاه خود را بفرمایید تا تکنسین کشیک شعبه مربوطه را فوراً اعزام کنیم.";
    } else if (lowerText.includes("گارانتی") || lowerText.includes("ضمانت")) {
      replyText = "کلیه تجهیزات شمرون تاسیسات و آرون تهویه دارای ۲۴ ماه گارانتی طلایی تعویض قطعات و ۱۰ سال خدمات پس از فروش هستند. کد دستگاه یا شماره فاکتور خود را ارسال فرمایید.";
    } else if (lowerText.includes("قیمت") || lowerText.includes("خرید") || lowerText.includes("چقدر")) {
      replyText = "لیست قیمت کاتالوگی اکثر دستگاه‌ها در بخش 'فروشگاه آنلاین' سایت قرار دارد. برای دستگاه‌های صنعتی بزرگتر پیش‌فاکتور دقیق صادر می‌شود.";
    } else if (lowerText.includes("سلام") || lowerText.includes("درود")) {
      replyText = "درود بر شما! خوشحالم که با واحد پشتیبانی مهندسی شمرون تاسیسات ارتباط برقرار کردید. آماده پاسخگویی به هرگونه سوال فنی، گارانتی، نصب یا مشاوره خرید هستم.";
    }

    // Persist to backend CustomerSupportCenter
    try {
      const res = await fetch("/api/support-chat/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId,
          customerName: callbackName || "مشتری آنلاین (چت سایت)",
          customerPhone: callbackPhone || "",
          text: cleanText,
          source: "support_chat",
          autoReplyText: replyText,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.conversation?.topicTags) setTopicTags(data.conversation.topicTags);
        if (data.conversation?.resolutionStatus) setResolutionStatus(data.conversation.resolutionStatus);
        window.dispatchEvent(new CustomEvent("behafarin-support-chat-updated"));
      }
    } catch {
      // Fallback to local state if offline
    }

    setTimeout(() => {
      const techMsg: Message = {
        id: `tech-${Date.now()}`,
        sender: "tech",
        senderName: "پاسخگوی هوشمند شمرون تاسیسات",
        text: replyText,
        time: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false }),
      };

      setMessages((prev) => {
        if (prev.some((m) => m.text === replyText)) return prev;
        return [...prev, techMsg];
      });
      setIsTyping(false);

      if (!isOpen) {
        setUnreadCount((c) => c + 1);
      }
    }, 900);
  };

  const handleQuickQuestion = (question: string) => {
    handleSendMessage(question);
  };

  const handleCallbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!callbackName || !callbackPhone) return;

    setIsTyping(true);
    const confirmationText = `جناب ${callbackName} گرامی، درخواست تماس فوری شما با شماره ${callbackPhone} با موفقیت در سیستم نوبت‌دهی پشتیبان فنی شمرون تاسیسات ثبت شد. کارشناسان ما حداکثر ظرف مدت 15 دقیقه آینده با شما تماس خواهند گرفت.`;

    try {
      await fetch("/api/support-chat/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId,
          customerName: callbackName,
          customerPhone: callbackPhone,
          text: `درخواست تماس تلفنی فوری کارشناس فنی — نام: ${callbackName} | تلفن: ${callbackPhone}`,
          source: "callback_request",
          priority: "urgent",
          autoReplyText: confirmationText,
        }),
      });
      window.dispatchEvent(new CustomEvent("behafarin-support-chat-updated"));
    } catch {
      // Ignore network error
    }

    setTimeout(() => {
      setCallbackSubmitted(true);
      setIsTyping(false);

      const currentTime = new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false });
      const confirmationMsg: Message = {
        id: `tech-callback-${Date.now()}`,
        sender: "tech",
        text: confirmationText,
        time: currentTime,
      };
      setMessages((prev) => [...prev, confirmationMsg]);
    }, 800);
  };

  return (
    <>
      {/* 1. Floating Action Button (FAB) */}
      <div className="fixed bottom-6 left-6 z-50 no-print">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className={`relative group p-4 bg-slate-900 text-white rounded-full shadow-2xl hover:bg-slate-800 transition-all duration-300 transform hover:scale-110 flex items-center justify-center cursor-pointer border border-slate-800 ${
            isOpen ? "rotate-90 bg-red-600 hover:bg-red-500" : ""
          }`}
          aria-label="پشتیبانی آنلاین"
          id="support-chat-fab"
        >
          {isOpen ? (
            <X className="w-6 h-6 text-white" />
          ) : (
            <>
              <MessageCircle className="w-6 h-6 text-white" />
              {/* Unread badge indicator */}
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center animate-bounce border-2 border-white">
                  {unreadCount}
                </span>
              )}
            </>
          )}

          {/* Tooltip on hover */}
          {!isOpen && (
            <span className="absolute right-14 bg-slate-900 text-white text-[10px] font-bold px-3 py-1.5 rounded-xl whitespace-nowrap shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none border border-slate-800 flex items-center gap-1.5">
              <Sparkles className="w-3 h-3 text-[#F4B044] animate-pulse" />
              پشتیبانی و مشاوره آنلاین شمرون تاسیسات
            </span>
          )}
        </button>
      </div>

      {/* 2. Chat Modal Interface */}
      {isOpen && (
        <div
          id="support-chat-modal"
          className="fixed bottom-24 left-6 z-50 w-[350px] sm:w-[400px] h-[520px] bg-white dark:bg-[#0e1e29] rounded-3xl border border-slate-100 dark:border-[#88A5B7]/20 shadow-2xl flex flex-col overflow-hidden animate-fade-in no-print text-right direction-rtl"
        >
          {/* Header */}
          <div className="bg-[#112532] p-4 border-b border-slate-800 flex justify-between items-center text-white">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-slate-800 border-2 border-[#F4B044] flex items-center justify-center text-[#F4B044] font-bold text-sm">
                  MK
                </div>
                {/* Active Green Dot */}
                <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-[#112532] animate-pulse"></span>
              </div>
              <div>
                <h3 className="text-xs font-black text-slate-100 flex items-center gap-1.5">
                  مهندس مهران کریمی
                  <ShieldCheck className="w-3.5 h-3.5 text-[#F4B044]" />
                </h3>
                <p className="text-[9px] text-[#88A5B7]">پشتیبان فنی ارشد شمرون تاسیسات</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Stats banner */}
          <div className="bg-[#0e1e29] px-4 py-2 border-b border-slate-800 flex flex-wrap justify-between items-center gap-1 text-[9px] text-[#88A5B7]">
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3 text-[#F4B044]" />
              پاسخگویی آنلاین: کمتر از 2 دقیقه
            </span>
            <div className="flex items-center gap-1.5">
              {topicTags.length > 0 && (
                <span className="px-1.5 py-0.5 rounded bg-[#E0680E]/20 text-[#F4B044] font-bold">
                  {topicTags[0]}
                </span>
              )}
              <span
                className={`px-2 py-0.5 rounded-full font-bold ${
                  resolutionStatus === "resolved"
                    ? "bg-emerald-500/20 text-emerald-400"
                    : resolutionStatus === "in_progress"
                    ? "bg-blue-500/20 text-blue-400"
                    : "bg-amber-500/20 text-amber-400"
                }`}
              >
                {resolutionStatus === "resolved"
                  ? "حل‌شده"
                  : resolutionStatus === "in_progress"
                  ? "در حال بررسی پشتیبان"
                  : "متصل به مرکز پشتیبانی"}
              </span>
            </div>
          </div>

          {/* Conversation Area */}
          <div className="flex-1 overflow-y-auto p-4 bg-slate-50 dark:bg-[#112532] space-y-4">
            {messages.map((msg) => {
              const isUser = msg.sender === "user";
              const isAdmin = msg.sender === "admin";
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? "justify-end" : "justify-start"} items-start gap-2.5 animate-fade-in`}
                >
                  {!isUser && (
                    <div
                      className={`w-7 h-7 rounded-full text-[9px] font-bold flex items-center justify-center border shrink-0 ${
                        isAdmin
                          ? "bg-[#E0680E] text-white border-[#F4B044]"
                          : "bg-[#112532] text-[#F4B044] border-slate-700"
                      }`}
                    >
                      {isAdmin ? "AD" : "MK"}
                    </div>
                  )}
                  <div className="max-w-[80%] flex flex-col">
                    {isAdmin && (
                      <span className="text-[9px] font-extrabold text-[#E0680E] dark:text-[#F4B044] mb-0.5">
                        {msg.senderName || "پشتیبان ارشد سایت"}
                      </span>
                    )}
                    <div
                      className={`px-3.5 py-2.5 rounded-2xl text-[11px] leading-relaxed shadow-sm ${
                        isUser
                          ? "bg-[#112532] text-white rounded-tl-none border border-[#88A5B7]/30"
                          : isAdmin
                          ? "bg-gradient-to-br from-[#E0680E]/15 to-[#F4B044]/10 dark:from-[#E0680E]/25 dark:to-[#183142] text-slate-900 dark:text-white border border-[#E0680E]/40 rounded-tr-none font-medium"
                          : "bg-white dark:bg-[#0e1e29] text-slate-900 dark:text-white border border-slate-200/50 dark:border-[#88A5B7]/20 rounded-tr-none"
                      }`}
                    >
                      {msg.text}
                    </div>
                    <span className="text-[8px] text-slate-400 dark:text-[#88A5B7] mt-1 self-end font-mono">
                      {msg.time}
                    </span>
                  </div>
                </div>
              );
            })}

            {/* Simulated typing status */}
            {isTyping && (
              <div className="flex justify-start items-center gap-2.5">
                <div className="w-7 h-7 rounded-full bg-[#112532] text-[9px] text-[#F4B044] font-bold flex items-center justify-center border border-slate-700 shrink-0">
                  MK
                </div>
                <div className="bg-white dark:bg-[#0e1e29] border border-slate-200/50 dark:border-[#88A5B7]/20 rounded-2xl rounded-tr-none px-4 py-3 flex items-center gap-1 shadow-sm">
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></span>
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></span>
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Questions list */}
          <div className="px-4 py-2 bg-white dark:bg-[#0e1e29] border-t border-slate-100 dark:border-[#88A5B7]/20 flex gap-1.5 overflow-x-auto no-scrollbar scroll-smooth">
            {!showCallbackForm && (
              <>
                <button
                  type="button"
                  onClick={() => handleQuickQuestion("من به داکت اسپلیت نیاز دارم، راهنمایی می‌کنید؟")}
                  className="bg-slate-50 dark:bg-[#112532] hover:bg-slate-100 dark:hover:bg-[#183142] text-slate-700 dark:text-slate-200 px-2.5 py-1.5 rounded-xl text-[10px] font-bold border border-slate-200/50 dark:border-[#88A5B7]/20 whitespace-nowrap transition-all cursor-pointer"
                >
                  ⚡ مشاوره داکت اسپلیت
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickQuestion("قیمت مینی چیلر و چیلرهای جذبی حدودا چقدر است؟")}
                  className="bg-slate-50 dark:bg-[#112532] hover:bg-slate-100 dark:hover:bg-[#183142] text-slate-700 dark:text-slate-200 px-2.5 py-1.5 rounded-xl text-[10px] font-bold border border-slate-200/50 dark:border-[#88A5B7]/20 whitespace-nowrap transition-all cursor-pointer"
                >
                  ⚡ استعلام قیمت چیلر
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickQuestion("درخواست تکنسین برای رفع خرابی چیلر دارم.")}
                  className="bg-slate-50 dark:bg-[#112532] hover:bg-slate-100 dark:hover:bg-[#183142] text-slate-700 dark:text-slate-200 px-2.5 py-1.5 rounded-xl text-[10px] font-bold border border-slate-200/50 dark:border-[#88A5B7]/20 whitespace-nowrap transition-all cursor-pointer"
                >
                  ⚡ اعزام تعمیرکار فوری
                </button>
              </>
            )}
          </div>

          {/* Technician Phone Call Back Request Form */}
          <div className="px-4 border-t border-slate-100 dark:border-[#88A5B7]/20 bg-slate-50/50 dark:bg-[#112532]/50 py-2.5">
            {!showCallbackForm ? (
              <button
                type="button"
                onClick={() => setShowCallbackForm(true)}
                className="w-full py-2 bg-[#E0680E]/10 hover:bg-[#E0680E]/20 text-[#E0680E] border border-[#E0680E]/30 rounded-xl text-[10px] font-extrabold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                📞 درخواست تماس تلفنی فوری کارشناس فنی
              </button>
            ) : (
              <div className="bg-white dark:bg-[#0e1e29] p-3 rounded-2xl border border-slate-200/60 dark:border-[#88A5B7]/30 shadow-sm space-y-2.5 animate-fade-in">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black text-slate-900 dark:text-white">درخواست تماس فوری تکنسین</span>
                  <button
                    type="button"
                    onClick={() => setShowCallbackForm(false)}
                    className="text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                {!callbackSubmitted ? (
                  <form onSubmit={handleCallbackSubmit} className="space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <div className="relative">
                        <User className="absolute right-2.5 top-2.5 w-3.5 h-3.5 text-slate-400" />
                        <input
                          type="text"
                          required
                          value={callbackName}
                          onChange={(e) => setCallbackName(e.target.value)}
                          onInvalid={(e) => {
                            const el = e.target as HTMLInputElement;
                            if (el.validity.valueMissing) {
                              el.setCustomValidity("لطفاً نام و نام خانوادگی خود را وارد نمایید.");
                            } else {
                              el.setCustomValidity("لطفاً این فیلد را تکمیل نمایید.");
                            }
                          }}
                          onInput={(e) => (e.target as HTMLInputElement).setCustomValidity("")}
                          placeholder="نام شما"
                          className="w-full pr-8 pl-2 py-1.5 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-lg text-[10px] focus:outline-none focus:border-[#E0680E] font-medium text-slate-900 dark:text-white"
                        />
                      </div>
                      <div className="relative">
                        <Phone className="absolute right-2.5 top-2.5 w-3.5 h-3.5 text-slate-400" />
                        <input
                          type="tel"
                          required
                          value={callbackPhone}
                          onChange={(e) => setCallbackPhone(e.target.value)}
                          onInvalid={(e) => {
                            const el = e.target as HTMLInputElement;
                            if (el.validity.valueMissing) {
                              el.setCustomValidity("لطفاً شماره تماس خود را وارد نمایید.");
                            } else {
                              el.setCustomValidity("لطفاً این فیلد را تکمیل نمایید.");
                            }
                          }}
                          onInput={(e) => (e.target as HTMLInputElement).setCustomValidity("")}
                          placeholder="شماره تماس"
                          className="w-full pr-8 pl-2 py-1.5 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-lg text-[10px] focus:outline-none focus:border-[#E0680E] font-mono font-medium text-slate-900 dark:text-white"
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="w-full py-1.5 bg-[#E0680E] hover:bg-[#c6580a] text-white rounded-lg text-[10px] font-bold transition-all cursor-pointer"
                    >
                      تایید و ثبت شماره تماس
                    </button>
                  </form>
                ) : (
                  <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 p-2 rounded-lg border border-emerald-100 dark:border-emerald-900/30 text-[10px] font-bold">
                    <Check className="w-3.5 h-3.5 shrink-0" />
                    <span>شماره شما ثبت شد. تا دقایقی دیگر تماس می‌گیریم.</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* User Input controls */}
          <div className="p-3 bg-white dark:bg-[#0e1e29] border-t border-slate-100 dark:border-[#88A5B7]/20 flex items-center gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleSendMessage(inputText);
                }
              }}
              placeholder="پیام خود را بنویسید..."
              className="flex-1 px-3 py-2 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl text-xs focus:outline-none focus:border-[#E0680E] text-slate-900 dark:text-white"
            />
            <button
              type="button"
              onClick={() => handleSendMessage(inputText)}
              className="p-2 bg-[#E0680E] hover:bg-[#c6580a] text-white rounded-xl transition-all cursor-pointer flex items-center justify-center shrink-0"
              aria-label="ارسال پیام"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>

        </div>
      )}
    </>
  );
}
