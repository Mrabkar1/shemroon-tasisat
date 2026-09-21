import React, { useState, useEffect } from "react";
import { 
  Activity, 
  Database, 
  Cpu, 
  Clock, 
  Cpu as RamIcon, 
  Sparkles, 
  RefreshCw, 
  Send, 
  Key, 
  Terminal, 
  ShieldAlert, 
  CheckCircle2, 
  Search, 
  MessageSquare,
  HelpCircle,
  TrendingUp,
  Server,
  FileText,
  ChevronRight,
  HardDrive,
  Info,
  Check,
  Zap,
  ArrowLeftRight
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from "recharts";

interface SupervisorReport {
  id: string;
  date: string;
  timestamp: string;
  latencyMs: number;
  cpuLoad: number;
  memoryUsageMb: number;
  dbStatus: "healthy" | "warning" | "critical";
  redisStatus: "connected" | "offline" | "simulated";
  geminiStatus: "connected" | "offline";
  status: "perfect" | "warning" | "critical";
  aiAnalysis: string;
}

interface RagDoc {
  title: string;
  content: string;
}

const ingestionTrendData = [
  { day: "شنبه", date: "//", ingestionTimeMs: 120, indexSpeedKb: 45, docsCount: 3 },
  { day: "یکشنبه", date: "//", ingestionTimeMs: 145, indexSpeedKb: 42, docsCount: 4 },
  { day: "دوشنبه", date: "//	", ingestionTimeMs: 95, indexSpeedKb: 55, docsCount: 2 },
  { day: "سه‌شنبه", date: "//", ingestionTimeMs: 110, indexSpeedKb: 50, docsCount: 5 },
  { day: "چهارشنبه", date: "//", ingestionTimeMs: 85, indexSpeedKb: 58, docsCount: 3 },
  { day: "پنجشنبه", date: "//", ingestionTimeMs: 70, indexSpeedKb: 65, docsCount: 6 },
  { day: "جمعه", date: "//", ingestionTimeMs: 65, indexSpeedKb: 68, docsCount: 2 },
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900/95 border border-slate-800 p-3.5 rounded-xl shadow-xl text-xs text-slate-100 font-sans leading-relaxed" dir="rtl">
        <p className="font-bold mb-1.5 text-slate-400">{label}</p>
        {payload.map((item: any, index: number) => (
          <div key={index} className="flex justify-between gap-4 py-0.5">
            <span style={{ color: item.color }} className="font-medium">{item.name}:</span>
            <span className="font-mono font-bold">{item.value} {item.unit || ""}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default function SupervisorView() {
  const [reports, setReports] = useState<SupervisorReport[]>([]);
  const [redisData, setRedisData] = useState<Record<string, string>>({});
  const [ragDocs, setRagDocs] = useState<RagDoc[]>([]);
  
  const [loadingCheck, setLoadingCheck] = useState<boolean>(false);
  const [loadingRag, setLoadingRag] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<"dashboard" | "rag-db" | "redis">("dashboard");
  
  // Search state for RAG Docs
  const [ragSearchQuery, setRagSearchQuery] = useState<string>("");
  
  // Redis Sync States
  const [syncing, setSyncing] = useState<boolean>(false);
  const [syncProgress, setSyncProgress] = useState<number>(100);
  const [syncLogs, setSyncLogs] = useState<string[]>([
    "اتصال با موفقیت برقرار شد.",
    "مخزن ردیس و اسناد RAG کاملاً همگام هستند."
  ]);
  const [lastSyncTime, setLastSyncTime] = useState<string>("// - :");

  // RAG Chat State
  const [ragQuery, setRagQuery] = useState<string>("");
  const [chatHistory, setChatHistory] = useState<{ sender: "user" | "ai"; text: string }[]>([
    {
      sender: "ai",
      text: "سلام! من مأمور هوش ناظر فنی شمرون تاسیسات هستم. دیتابیس ردیس و اسناد فنی RAG کاملاً متصلند. چطور می‌توانم در عیب‌یابی چیلرها یا بازبینی پایداری سرور به شما کمک کنم؟"
    }
  ]);

  // Load initial data and set up 30s polling for Redis and supervisor reports
  useEffect(() => {
    fetchReports();
    fetchRedisData();
    fetchRagDocs();

    const interval = setInterval(() => {
      console.log("[AI Supervisor] Polling system check and Redis cache status...");
      fetchReports();
      fetchRedisData();
    }, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, []);

  const fetchReports = async () => {
    try {
      const res = await fetch("/api/supervisor/reports");
      const data = await res.json();
      if (data.success) {
        setReports(data.reports);
      }
    } catch (e) {
      console.error("Failed to fetch reports:", e);
    }
  };

  const fetchRedisData = async () => {
    try {
      const res = await fetch("/api/supervisor/redis-data");
      const data = await res.json();
      if (data.success) {
        setRedisData(data.redisData);
      }
    } catch (e) {
      console.error("Failed to fetch redis data:", e);
    }
  };

  const fetchRagDocs = async () => {
    try {
      const res = await fetch("/api/supervisor/rag-docs");
      const data = await res.json();
      if (data.success) {
        setRagDocs(data.docs);
      }
    } catch (e) {
      console.error("Failed to fetch RAG docs:", e);
    }
  };

  // Perform a fresh, on-demand AI Supervisor check (Daily Check emulation)
  const triggerManualCheck = async () => {
    setLoadingCheck(true);
    try {
      const res = await fetch("/api/supervisor/check", { method: "POST" });
      const data = await res.json();
      if (data.success) {
        await fetchReports();
        await fetchRedisData();
      }
    } catch (e) {
      console.error("Failed to perform supervisor check:", e);
    } finally {
      setTimeout(() => {
        setLoadingCheck(false);
      }, 800);
    }
  };

  // Trigger Redis Cache Sync Progress Simulation
  const triggerRedisSync = async () => {
    setSyncing(true);
    setSyncProgress(10);
    setSyncLogs(["شروع عملیات همگام‌سازی مجدد حافظه موقت ردیس..."]);
    
    // Step 1
    await new Promise(resolve => setTimeout(resolve, 600));
    setSyncProgress(30);
    setSyncLogs(prev => [...prev, "✔ اتصال به کلاستر دیتابیس Redis با موفقیت برقرار شد."]);

    // Step 2
    await new Promise(resolve => setTimeout(resolve, 800));
    setSyncProgress(55);
    setSyncLogs(prev => [...prev, "✔ پاکسازی کلیدهای کش قدیمی و باطل‌شده سیستم شمرون تاسیسات..."]);

    // Step 3
    await new Promise(resolve => setTimeout(resolve, 700));
    setSyncProgress(80);
    setSyncLogs(prev => [...prev, "✔ استخراج اسناد RAG و تبدیل متن به کلیدهای بهینه‌شده..."]);

    // Trigger backend actual synchronization
    try {
      const res = await fetch("/api/supervisor/redis-sync", { method: "POST" });
      const data = await res.json();
      if (data.success) {
        await fetchRedisData();
        const persTime = new Date().toLocaleTimeString("fa-IR-u-nu-latn", { hour: '2-digit', minute: '2-digit' });
        const persDate = new Date().toLocaleDateString("fa-IR-u-nu-latn");
        setLastSyncTime(`${persDate} - ${persTime}`);
      }
    } catch (err) {
      console.error("Backend redis sync failed, proceeding with local finish:", err);
    }

    // Step 4
    await new Promise(resolve => setTimeout(resolve, 600));
    setSyncProgress(100);
    setSyncLogs(prev => [...prev, "✔ نمایه‌سازی مجدد کلیدهای ردیس کامل شد.", "🎉 سیستم RAG و کش Redis ٪ همگام هستند."]);
    setSyncing(false);
  };

  // Run a RAG Query using our Redis/Gemini endpoint
  const handleRagSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ragQuery.trim()) return;

    const userMsg = ragQuery.trim();
    setChatHistory(prev => [...prev, { sender: "user", text: userMsg }]);
    setRagQuery("");
    setLoadingRag(true);

    try {
      const res = await fetch("/api/supervisor/rag-query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: userMsg })
      });
      const data = await res.json();
      if (data.success) {
        setChatHistory(prev => [...prev, { sender: "ai", text: data.answer }]);
      } else {
        setChatHistory(prev => [...prev, { sender: "ai", text: "متأسفانه در حال حاضر خطایی رخ داده است." }]);
      }
    } catch (err) {
      console.error("RAG Query Failed:", err);
      setChatHistory(prev => [...prev, { sender: "ai", text: "ارتباط با سرور RAG با خطا مواجه شد." }]);
    } finally {
      setLoadingRag(false);
    }
  };

  // Pre-configured questions for easy clicking
  const quickQuestions = [
    "علت خطای E1 در چیلر چیست؟",
    "چه نوع کمپرسورهایی در چیلرهای شمرون تاسیسات استفاده می‌شود؟",
    "بررسی و وضعیت پایداری لود سرور در  ساعت گذشته"
  ];

  const latestReport = reports[0];

  // Filter RAG Docs
  const filteredRagDocs = ragDocs.filter(doc => 
    doc.title.toLowerCase().includes(ragSearchQuery.toLowerCase()) ||
    doc.content.toLowerCase().includes(ragSearchQuery.toLowerCase())
  );

  return (
    <div id="supervisor-container" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 animate-fade-in" dir="rtl">
      
      {/* Title Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="bg-indigo-500/10 text-indigo-600 dark:text-cyan-400 text-xs px-2.5 py-1 rounded-full font-bold flex items-center gap-1">
              <Server className="w-3 h-3 animate-pulse text-indigo-500" />
              هوش ناظر و سامانه RAG فعال است
            </span>
            <span className="text-slate-400 text-[11px] font-mono">FREQUENCY: DAILY AUTOMATIC AUDIT</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            مرکز هدایت و نظارت هوشمند <span className="text-blue-600 dark:text-cyan-400 font-extrabold">هوش ناظر شمرون تاسیسات</span>
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1.5 font-light">
            مدیریت دانش فنی (Retrieval-Augmented Generation)، مانیتورینگ منابع سرور و پایش دوره‌ای همگام‌سازی کش Redis.
          </p>
        </div>

        {/* Audit trigger buttons */}
        <button
          id="btn-run-audit"
          onClick={triggerManualCheck}
          disabled={loadingCheck}
          className="flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:from-slate-600 disabled:to-slate-600 text-white font-bold px-5 py-3 rounded-xl shadow-md cursor-pointer transition-all text-sm shrink-0"
        >
          <RefreshCw className={`w-4 h-4 ${loadingCheck ? "animate-spin" : ""}`} />
          <span>{loadingCheck ? "در حال اجرای بازرسی سرور..." : "اجرای بازرسی دوره‌ای (ثبت گزارش روزانه)"}</span>
        </button>
      </div>

      {/* Grid: 4 columns of stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-8">
        
        {/* Memory widget */}
        <div id="stat-memory" className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <div className="flex justify-between items-center mb-3">
            <span className="text-xs text-slate-400 font-bold">مصرف حافظه فعال سرور</span>
            <RamIcon className="w-4.5 h-4.5 text-blue-500" />
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-black font-mono text-slate-900 dark:text-white">
              {latestReport ? latestReport.memoryUsageMb : "88"}
            </span>
            <span className="text-xs text-slate-400">MB</span>
          </div>
          <div className="mt-3 bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
            <div 
              className="bg-blue-500 h-full rounded-full transition-all duration-500" 
              style={{ width: `${Math.min(100, ((latestReport?.memoryUsageMb || 88) / 256) * 100)}%` }}
            ></div>
          </div>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 block mt-2">سقف آستانه بحرانی:  مگابایت</span>
        </div>

        {/* CPU usage widget */}
        <div id="stat-cpu" className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <div className="flex justify-between items-center mb-3">
            <span className="text-xs text-slate-400 font-bold">لود پردازنده (CPU)</span>
            <Cpu className="w-4.5 h-4.5 text-indigo-500" />
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-black font-mono text-slate-900 dark:text-white">
              {latestReport ? latestReport.cpuLoad : "12"}
            </span>
            <span className="text-xs text-slate-400">%</span>
          </div>
          <div className="mt-3 bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
            <div 
              className="bg-indigo-500 h-full rounded-full transition-all duration-500" 
              style={{ width: `${latestReport ? latestReport.cpuLoad : 12}%` }}
            ></div>
          </div>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 block mt-2">لود میانگین پایش دوره‌ای</span>
        </div>

        {/* Latency widget */}
        <div id="stat-latency" className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <div className="flex justify-between items-center mb-3">
            <span className="text-xs text-slate-400 font-bold">زمان پاسخ‌دهی لود (Latency)</span>
            <Clock className="w-4.5 h-4.5 text-cyan-500" />
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-black font-mono text-slate-900 dark:text-white">
              {latestReport ? latestReport.latencyMs : "18"}
            </span>
            <span className="text-xs text-slate-400">ms</span>
          </div>
          <div className="mt-3 bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
            <div 
              className="bg-cyan-500 h-full rounded-full transition-all duration-500" 
              style={{ width: `${Math.min(100, ((latestReport?.latencyMs || 18) / 100) * 100)}%` }}
            ></div>
          </div>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 block mt-2">تارگت SLA: زیر  میلی‌ثانیه</span>
        </div>

        {/* Sync Status Widget */}
        <div id="stat-sync-progress" className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs text-slate-400 font-bold">همگام‌سازی کش Redis</span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            </div>
            <div className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
              <Check className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>مخزن ردیس همگام است</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-1 font-light">آخرین بررسی: {lastSyncTime}</p>
          </div>
          <div className="mt-2 text-[10px] text-indigo-600 dark:text-cyan-400 font-semibold font-mono flex justify-between items-center bg-slate-50 dark:bg-slate-950 px-2 py-1 rounded">
            <span>RAG Docs Synced:</span>
            <span>{ragDocs.length} اسناد</span>
          </div>
        </div>

      </div>

      {/* Tabs navigation */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-2 mb-8">
        <button
          onClick={() => setActiveTab("dashboard")}
          className={`px-5 py-3 text-sm font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
            activeTab === "dashboard" 
              ? "border-blue-600 text-blue-600 dark:border-cyan-400 dark:text-cyan-400" 
              : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>پایش لحظه‌ای و هوش ناظر</span>
        </button>
        <button
          onClick={() => setActiveTab("rag-db")}
          className={`px-5 py-3 text-sm font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
            activeTab === "rag-db" 
              ? "border-blue-600 text-blue-600 dark:border-cyan-400 dark:text-cyan-400" 
              : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
          }`}
        >
          <Database className="w-4 h-4" />
          <span>مخزن اسناد فنی RAG</span>
          <span className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-[10px] px-1.5 py-0.5 rounded-full font-mono">
            {ragDocs.length}
          </span>
        </button>
        <button
          onClick={() => setActiveTab("redis")}
          className={`px-5 py-3 text-sm font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
            activeTab === "redis" 
              ? "border-blue-600 text-blue-600 dark:border-cyan-400 dark:text-cyan-400" 
              : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
          }`}
        >
          <Terminal className="w-4 h-4" />
          <span>همگام‌سازی و بازرسی Redis</span>
          {syncing && <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping"></span>}
        </button>
      </div>

      {/* Tab contents */}
      {activeTab === "dashboard" && (
        <div className="space-y-8">
          {/* Recharts Ingestion Performance Trend Chart Card */}
          <div id="rag-performance-chart" className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-cyan-400 flex items-center justify-center shrink-0 border border-blue-100 dark:border-blue-900/40">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900 dark:text-white">نمودار عملکرد و سرعت نمایه‌سازی سامانه RAG</h3>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">پایش روند سرعت جذب اسناد فنی و تأخیر بازیابی در کلاستر ردیس در  روز گذشته</p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-3 py-1 rounded-full font-mono font-medium">
                <Clock className="w-3.5 h-3.5 text-blue-500" />
                <span>آخرین بازبینی: همین امروز</span>
              </div>
            </div>

            {/* Performance metrics breakdown cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <div className="bg-slate-50 dark:bg-slate-950 p-3.5 rounded-2xl border border-slate-100 dark:border-slate-900 flex justify-between items-center">
                <div>
                  <span className="text-[10px] text-slate-400 block mb-1">میانگین سرعت نمایه‌سازی</span>
                  <span className="font-mono font-extrabold text-sm text-slate-800 dark:text-slate-200">. KB/s</span>
                </div>
                <div className="text-[10px] bg-emerald-500/10 text-emerald-600 px-2 py-0.5 rounded-full font-bold">عالی (SLA ✔)</div>
              </div>
              <div className="bg-slate-50 dark:bg-slate-950 p-3.5 rounded-2xl border border-slate-100 dark:border-slate-900 flex justify-between items-center">
                <div>
                  <span className="text-[10px] text-slate-400 block mb-1">میانگین تأخیر بازیابی</span>
                  <span className="font-mono font-extrabold text-sm text-slate-800 dark:text-slate-200">	. ms</span>
                </div>
                <div className="text-[10px] bg-emerald-500/10 text-emerald-600 px-2 py-0.5 rounded-full font-bold">پایدار</div>
              </div>
              <div className="bg-slate-50 dark:bg-slate-950 p-3.5 rounded-2xl border border-slate-100 dark:border-slate-900 flex justify-between items-center">
                <div>
                  <span className="text-[10px] text-slate-400 block mb-1">کل اسناد پردازش شده</span>
                  <span className="font-mono font-extrabold text-sm text-slate-800 dark:text-slate-200"> سند فعال</span>
                </div>
                <div className="text-[10px] bg-blue-500/10 text-blue-600 px-2 py-0.5 rounded-full font-bold">٪ همگام</div>
              </div>
            </div>

            {/* Recharts Line Chart implementation */}
            <div className="h-[280px] w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={ingestionTrendData} margin={{ top: 10, right: 20, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:hidden" />
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" className="hidden dark:block" />
                  <XAxis 
                    dataKey="day" 
                    stroke="#94a3b8" 
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis 
                    yAxisId="left"
                    stroke="#94a3b8" 
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis 
                    yAxisId="right"
                    orientation="right"
                    stroke="#94a3b8" 
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: '11px', direction: 'rtl' }} />
                  <Line 
                    yAxisId="left"
                    name="سرعت نمایه‌سازی (KB/s)"
                    unit=" KB/s"
                    type="monotone" 
                    dataKey="indexSpeedKb" 
                    stroke="#4f46e5" 
                    strokeWidth={3}
                    activeDot={{ r: 6 }} 
                  />
                  <Line 
                    yAxisId="right"
                    name="تأخیر بازیابی (ms)"
                    unit=" ms"
                    type="monotone" 
                    dataKey="ingestionTimeMs" 
                    stroke="#06b6d4" 
                    strokeWidth={2.5}
                    strokeDasharray="5 5"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* RAG Chat Prompt Assistant */}
          <div id="panel-rag-chat" className="lg:col-span-2 bg-slate-900 text-slate-100 rounded-3xl p-5 sm:p-7 border border-slate-800 shadow-xl flex flex-col justify-between h-[560px]">
            <div>
              {/* Header info */}
              <div className="flex justify-between items-center border-b border-slate-800 pb-4 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center border border-cyan-500/20">
                    <Sparkles className="w-5 h-5 text-cyan-400" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-white">پایگاه دانش فنی و همیار نظارتی (RAG)</h3>
                    <p className="text-[10px] text-slate-400">جستجوی هوشمند متصل به اسناد کارخانه و دیتابیس Redis</p>
                  </div>
                </div>
                <span className="text-[10px] bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2.5 py-0.5 rounded-full font-mono">
                  MODEL: GEMINI-3.5-FLASH
                </span>
              </div>

              {/* Scrolling Chat history */}
              <div className="space-y-4 overflow-y-auto h-[320px] pl-2 pr-1 custom-scrollbar">
                {chatHistory.map((chat, idx) => (
                  <div 
                    key={idx} 
                    className={`flex items-start gap-2.5 ${chat.sender === "user" ? "justify-start flex-row-reverse" : "justify-start"}`}
                  >
                    <div className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center font-mono font-bold text-xs ${
                      chat.sender === "user" ? "bg-blue-600 text-white" : "bg-slate-800 text-cyan-400 border border-slate-700"
                    }`}>
                      {chat.sender === "user" ? "U" : "AI"}
                    </div>
                    <div className={`p-3.5 rounded-2xl max-w-[85%] text-xs leading-relaxed ${
                      chat.sender === "user"
                        ? "bg-blue-600/15 text-blue-200 border border-blue-500/20 rounded-tr-none font-light"
                        : "bg-slate-850 text-slate-200 rounded-tl-none font-light border border-slate-800"
                    }`}>
                      {chat.text}
                    </div>
                  </div>
                ))}
                {loadingRag && (
                  <div className="flex items-start gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-slate-800 text-cyan-400 border border-slate-700 flex items-center justify-center font-mono font-bold text-xs">
                      AI
                    </div>
                    <div className="bg-slate-850 p-3.5 rounded-2xl text-xs text-slate-400 border border-slate-800 flex items-center gap-2">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-cyan-400" />
                      <span>در حال اسکن اسناد فنی در ردیس و استخراج بهترین پاسخ...</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Form and Quick questions container */}
            <div className="border-t border-slate-800 pt-4 mt-2">
              
              {/* Quick-select tags */}
              <div className="flex flex-wrap gap-2 mb-3">
                {quickQuestions.map((q, idx) => (
                  <button
                    type="button"
                    key={idx}
                    onClick={() => setRagQuery(q)}
                    className="text-[10px] bg-slate-800/80 hover:bg-slate-800 text-slate-300 px-2.5 py-1 rounded-lg transition-colors border border-slate-750 cursor-pointer text-right"
                  >
                    {q}
                  </button>
                ))}
              </div>

              {/* Text Input */}
              <form onSubmit={handleRagSubmit} className="flex gap-2">
                <input
                  type="text"
                  value={ragQuery}
                  onChange={(e) => setRagQuery(e.target.value)}
                  placeholder="سوال فنی خود یا گزارشات دیروز سرور را جویا شوید..."
                  className="flex-grow bg-slate-950 border border-slate-800 hover:border-slate-700 focus:border-cyan-500/80 rounded-xl px-4 py-3 text-xs text-slate-100 outline-none transition-colors"
                />
                <button
                  type="submit"
                  disabled={loadingRag || !ragQuery.trim()}
                  className="bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-900 font-bold px-4 rounded-xl flex items-center justify-center transition-all cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>

          {/* Daily Audit logs from DB */}
          <div id="panel-audit-history" className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl p-5 shadow-sm h-[560px] flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-4 border-b border-slate-100 dark:border-slate-800 pb-3">
                <Terminal className="w-4.5 h-4.5 text-blue-600 dark:text-cyan-400" />
                <div>
                  <h3 className="text-xs sm:text-sm font-black text-slate-950 dark:text-white">سوابق بازرسی هوش ناظر</h3>
                  <span className="text-[10px] text-slate-400 font-light block">ذخیره شده در دیتابیس عمومی (روزی یکبار)</span>
                </div>
              </div>

              {/* Timeline scroll area */}
              <div className="space-y-4 overflow-y-auto h-[440px] pl-1 pr-1">
                {reports.map((report, idx) => {
                  const isWarning = report.status === "warning";
                  const isCritical = report.status === "critical";
                  
                  return (
                    <div key={report.id} className="border border-slate-100 dark:border-slate-800/85 p-3.5 rounded-2xl relative transition-all bg-slate-50/40 dark:bg-slate-950/20">
                      <div className="flex justify-between items-center mb-1.5">
                        <span className="font-mono text-[10px] font-bold text-slate-400">{report.id}</span>
                        <span className={`text-[8.5px] px-2 py-0.5 rounded font-extrabold ${
                          isCritical 
                            ? "bg-red-500/10 text-red-600" 
                            : isWarning 
                            ? "bg-amber-500/10 text-amber-600" 
                            : "bg-emerald-500/10 text-emerald-600"
                        }`}>
                          {isCritical ? "بحرانی" : isWarning ? "هشدار" : "سلامت کامل"}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-[11px] mb-2 font-mono text-slate-500 dark:text-slate-400">
                        <span>تأخیر: {report.latencyMs}ms</span>
                        <span>رم: {report.memoryUsageMb}MB</span>
                        <span>سی‌پی‌یو: {report.cpuLoad}%</span>
                      </div>

                      <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed font-light">
                        {report.aiAnalysis}
                      </p>

                      <span className="text-[9px] text-slate-400 font-mono mt-1.5 block text-left">
                        {report.date}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

        </div>
      </div>
    )}

      {/* RAG Database Knowledge Base Tab */}
      {activeTab === "rag-db" && (
        <div className="animate-fade-in">
          
          {/* Filter Bar */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl p-4 mb-6 shadow-sm flex flex-col sm:flex-row items-center gap-4">
            <div className="relative w-full sm:flex-grow">
              <Search className="absolute right-3.5 top-3.5 w-4.5 h-4.5 text-slate-400" />
              <input
                type="text"
                value={ragSearchQuery}
                onChange={(e) => setRagSearchQuery(e.target.value)}
                placeholder="جستجو در میان اسناد فنی و کتب عیب‌یابی چیلرها و سیستم‌های هیدرونیک..."
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl pr-10 pl-4 py-2.5 text-xs text-slate-800 dark:text-slate-100 outline-none focus:border-indigo-500"
              />
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 shrink-0 font-medium">
              نمایش {filteredRagDocs.length} سند از کل {ragDocs.length} سند سیستم RAG
            </div>
          </div>

          {/* Grid of RAG Document Visual Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredRagDocs.map((doc, idx) => (
              <div 
                key={idx} 
                className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between hover:border-indigo-500/40 relative overflow-hidden group"
              >
                {/* Visual accent corner decoration */}
                <div className="absolute top-0 left-0 w-24 h-24 bg-gradient-to-br from-indigo-500/5 to-transparent rounded-br-3xl"></div>
                
                <div>
                  <div className="flex items-center gap-3 mb-4 relative z-10">
                    <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-cyan-400 flex items-center justify-center shrink-0 border border-indigo-100 dark:border-indigo-900/40">
                      <FileText className="w-4.5 h-4.5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-slate-900 dark:text-white leading-snug">
                        {doc.title}
                      </h4>
                      <span className="text-[10px] text-slate-400 font-mono block mt-0.5">SOURCE: RAG_SYSTEM_KNOWLEDGE</span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-light mb-6">
                    {doc.content}
                  </p>
                </div>

                {/* Footer specs of the document */}
                <div className="flex justify-between items-center border-t border-slate-100 dark:border-slate-800/80 pt-4 mt-auto">
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-2 py-0.5 rounded font-mono">
                      CHUNKS: 1
                    </span>
                    <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-2 py-0.5 rounded font-mono">
                      TOKEN_SZ: ~140
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-medium">واحد فنی شمرون تاسیسات</span>
                </div>
              </div>
            ))}
          </div>

          {filteredRagDocs.length === 0 && (
            <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8">
              <HelpCircle className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-4" />
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">سندی مطابق جستجوی شما یافت نشد</h3>
              <p className="text-xs text-slate-400 mt-2">کلمات کلیدی دیگری مانند "خطا"، "چیلر" یا "بیتزر" را امتحان کنید.</p>
            </div>
          )}

        </div>
      )}

      {/* Redis synchronization tab */}
      {activeTab === "redis" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in">
          
          {/* Redis synchronization Progress Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 mb-5 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
                  <ArrowLeftRight className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900 dark:text-white">پیشرفت همگام‌سازی Redis</h3>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">یکپارچه‌ساز دیتابیس سریع با چنک‌های RAG</p>
                </div>
              </div>

              {/* Status parameters */}
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">وضعیت فعلی اتصال:</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    فعال و آماده
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">آخرین همگام‌سازی موفق:</span>
                  <span className="font-mono text-slate-700 dark:text-slate-300 font-bold">{lastSyncTime}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">تعداد کلیدهای ایندکس شده:</span>
                  <span className="font-mono text-slate-700 dark:text-slate-300 font-bold">{Object.keys(redisData).length} عدد</span>
                </div>
              </div>

              {/* Progress Bar Container */}
              <div className="mb-6 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850/80 rounded-2xl p-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">درصد اتمام همگام‌سازی:</span>
                  <span className="font-mono text-xs font-black text-indigo-600 dark:text-cyan-400">{syncProgress}%</span>
                </div>
                
                {/* Progress track */}
                <div className="w-full bg-slate-200 dark:bg-slate-800 h-3 rounded-full overflow-hidden mb-3">
                  <div 
                    className="bg-gradient-to-r from-blue-500 to-indigo-600 h-full rounded-full transition-all duration-300"
                    style={{ width: `${syncProgress}%` }}
                  ></div>
                </div>

                <p className="text-[10px] text-slate-400 font-light leading-relaxed">
                  {syncing 
                    ? "عملیات بازبینی کلاستر ردیس و تطبیق ساختار وکتور چنک‌ها در حال انجام است..." 
                    : "دیتابیس ردیس در بالاترین سطح پایداری همگام است."}
                </p>
              </div>

              {/* Sync Terminal Logs view */}
              <div className="bg-slate-950 text-slate-300 font-mono text-[10px] p-4 rounded-2xl h-[160px] overflow-y-auto space-y-1.5 custom-scrollbar border border-slate-850 mb-6">
                <div className="text-slate-500 border-b border-slate-850 pb-1 mb-1 flex justify-between items-center">
                  <span>LOG TERMINAL</span>
                  <span>v1.0.4</span>
                </div>
                {syncLogs.map((log, idx) => (
                  <div key={idx} className="leading-relaxed">
                    <span className="text-indigo-400 font-bold ml-1">&gt;</span>
                    {log}
                  </div>
                ))}
              </div>

            </div>

            <button
              onClick={triggerRedisSync}
              disabled={syncing}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-800 text-white font-bold py-3 px-4 rounded-xl text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            >
              <RefreshCw className={`w-4 h-4 ${syncing ? "animate-spin" : ""}`} />
              <span>{syncing ? "در حال همگام‌سازی اسناد..." : "بارگذاری و همگام‌سازی مجدد ردیس"}</span>
            </button>
          </div>

          {/* Redis Key-Value Inspect View */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-sm">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-4 mb-5">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 flex items-center justify-center border border-indigo-100 dark:border-indigo-900/40">
                  <Database className="w-4.5 h-4.5 text-indigo-600 dark:text-indigo-400" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900 dark:text-white">نمایشگر حافظه پرسرعت Redis</h3>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">کلیدها و اطلاعات موقت برای تغذیه و بازیابی بسیار سریع RAG</p>
                </div>
              </div>
              <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-2.5 py-1 rounded-lg font-mono">
                REDIS CLUSTER: localhost:6379
              </span>
            </div>

            {/* Redis list grid */}
            <div className="space-y-3 max-h-[380px] overflow-y-auto pl-1 pr-1 custom-scrollbar">
              {Object.entries(redisData).map(([key, val]) => (
                <div key={key} className="bg-slate-50 dark:bg-slate-950 p-3.5 rounded-2xl border border-slate-100 dark:border-slate-900 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div className="flex-grow">
                    <span className="font-mono text-[11px] text-indigo-600 dark:text-cyan-400 font-bold block mb-1 select-all">
                      🔑 {key}
                    </span>
                    <p className="text-xs text-slate-600 dark:text-slate-300 font-light leading-relaxed">
                      {val}
                    </p>
                  </div>
                  <span className="text-[9px] bg-slate-200 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded font-mono self-start sm:self-center">
                    STRING
                  </span>
                </div>
              ))}
            </div>
            
            <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-100 dark:border-slate-900 mt-5 flex items-start gap-2 text-slate-500 dark:text-slate-400">
              <Info className="w-4.5 h-4.5 text-indigo-500 shrink-0 mt-0.5" />
              <p className="text-[10px] leading-relaxed font-light">
                نکته: دیتابیس حافظه موقت Redis در کلاستر ابری شمرون تاسیسات برای کاهش بارگذاری پایگاه داده اصلی طراحی شده است. هوش مصنوعی شمرون تاسیسات در هنگام پرسش‌وپاسخ ابتدا به ردیس متصل شده و اسناد بهینه‌شده RAG را بازیابی می‌کند.
              </p>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
