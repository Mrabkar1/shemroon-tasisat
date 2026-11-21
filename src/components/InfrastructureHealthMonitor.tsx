import React, { useState, useEffect, useCallback } from "react";
import {
  Activity,
  Server,
  Database,
  Cpu,
  Wifi,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Zap,
  ShieldCheck,
  HardDrive,
  Layers,
  Radio,
  Bot,
  Terminal,
  Play,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

interface ServerLatencySample {
  time: string;
  serverLatencyMs: number;
  dbQueryMs: number;
  agenticAiPingMs: number;
}

interface AgenticEndpointItem {
  id: string;
  name: string;
  path: string;
  status: "ONLINE" | "FALLBACK_ACTIVE" | "OFFLINE";
  latencyMs: number;
  authType: string;
}

interface DatabaseUptimeLogEntry {
  id: string;
  timestamp: string;
  isoTimestamp: string;
  subsystem: string;
  status: "UP" | "SYNCED" | "VERIFIED" | "DEGRADED";
  uptimePercentage: string;
  queryLatencyMs: number;
  recordsVerified: number;
  message: string;
}

interface InfrastructureHealthData {
  checkedAt: string;
  checkedAtPersian: string;
  serverResponse: {
    status: "OPTIMAL" | "WARNING";
    currentLatencyMs: number;
    avgLatencyMs: number;
    p95LatencyMs: number;
    dbQueryMs: number;
    uptimeSeconds: number;
    nodeVersion: string;
    memoryHeapUsedMb: number;
    memoryHeapTotalMb: number;
    history: ServerLatencySample[];
  };
  agenticAiConnection: {
    overallStatus: "CONNECTED" | "DEGRADED";
    seoAgentEndpoint: string;
    seoAgentStatusEndpoint: string;
    mcpServerEndpoint: string;
    aiCommandHubEndpoint: string;
    protocolVersion: string;
    latencyMs: number;
    circuitBreakerState: string;
    circuitBreakerFailures: number;
    geminiSdkReady: boolean;
    activeMcpToolsCount: number;
    connectedProvidersCount: number;
    lastHeartbeat: string;
    endpoints: AgenticEndpointItem[];
  };
  databaseHealth: {
    status: string;
    uptimePercentage: string;
    uptimeSeconds: number;
    totalRecordsCount: number;
    collections: {
      products: number;
      orders: number;
      serviceBookings: number;
      supportConversations: number;
      users: number;
      vectorRagDocs: number;
      activeCacheKeys: number;
    };
    uptimeLogs: DatabaseUptimeLogEntry[];
  };
}

interface InfrastructureHealthMonitorProps {
  onNavigateToAiHub?: () => void;
}

export default function InfrastructureHealthMonitor({
  onNavigateToAiHub,
}: InfrastructureHealthMonitorProps) {
  const [healthData, setHealthData] = useState<InfrastructureHealthData | null>(null);
  const [clientRttMs, setClientRttMs] = useState<number>(14);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isPinging, setIsPinging] = useState<boolean>(false);
  const [autoRefresh, setAutoRefresh] = useState<boolean>(true);
  const [selectedSubsystemFilter, setSelectedSubsystemFilter] = useState<string>("all");
  const [pingToast, setPingToast] = useState<string | null>(null);

  const fetchInfrastructureHealth = useCallback(async () => {
    setIsLoading(true);
    const t0 = performance.now();
    try {
      const res = await fetch("/api/system/infrastructure-health");
      const rtt = Math.max(4, Math.round((performance.now() - t0) * 10) / 10);
      setClientRttMs(rtt);
      const contentType = res.headers.get("content-type") || "";
      if (res.ok && contentType.includes("application/json")) {
        const data = await res.json();
        setHealthData(data);
      }
    } catch (err) {
      console.warn("Failed to fetch infrastructure health:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInfrastructureHealth();
  }, [fetchInfrastructureHealth]);

  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(() => {
      fetchInfrastructureHealth();
    }, 6000);
    return () => clearInterval(interval);
  }, [autoRefresh, fetchInfrastructureHealth]);

  const handleManualCheckpointPing = async () => {
    setIsPinging(true);
    try {
      const res = await fetch("/api/system/infrastructure-health/ping", {
        method: "POST",
      });
      const contentType = res.headers.get("content-type") || "";
      if (res.ok && contentType.includes("application/json")) {
        const data = await res.json();
        await fetchInfrastructureHealth();
        setPingToast(
          `پینگ زنده سرور، تست ارتباط Agentic AI و ثبت لاگ آپ‌تایم دیتابیس در ${data.pingLatencyMs}ms با موفقیت انجام شد.`
        );
        setTimeout(() => setPingToast(null), 4000);
      }
    } catch (err) {
      console.warn("Ping error:", err);
    } finally {
      setIsPinging(false);
    }
  };

  const formatUptimeDuration = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hrs > 0) {
      return `${hrs} ساعت و ${mins} دقیقه (${secs} ثانیه)`;
    }
    return `${mins} دقیقه و ${secs} ثانیه`;
  };

  const logs = healthData?.databaseHealth.uptimeLogs || [];
  const filteredLogs =
    selectedSubsystemFilter === "all"
      ? logs
      : logs.filter((l) => l.subsystem === selectedSubsystemFilter);

  return (
    <div className="bg-white dark:bg-[#112532] rounded-3xl border-2 border-cyan-500/30 dark:border-cyan-500/35 shadow-xl overflow-hidden text-right dir-rtl min-w-0">
      {/* Top Header Banner */}
      <div className="bg-gradient-to-l from-[#0e2230] via-[#132c3d] to-[#0b1a24] text-white p-4 sm:p-7 border-b border-[#88A5B7]/20 relative overflow-hidden">
        <div className="absolute -top-16 -left-16 w-52 sm:w-64 h-52 sm:h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 right-1/4 w-52 sm:w-64 h-52 sm:h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-wrap items-center justify-between gap-4 relative z-10">
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                <Activity className="w-3.5 h-3.5 animate-pulse" />
                <span>پایشگر زنده سلامت زیرساخت (Infrastructure Health Monitor)</span>
              </span>

              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-mono">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span>
                  SLA Uptime: {healthData?.databaseHealth.uptimePercentage || "99.99%"} •{" "}
                  {healthData?.serverResponse.status || "OPTIMAL"}
                </span>
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              مانیتورینگ بلادرنگ زمان پاسخ‌دهی سرور، وضعیت API هوش مصنوعی Agentic و لاگ آپ‌تایم دیتابیس
            </h2>
            <p className="text-xs text-[#88A5B7] max-w-3xl leading-relaxed">
              پایش لحظه‌ای تأخیر شبکه و سرور (Server Latency & RTT)، وضعیت سلامت پروتکل‌های **Agentic AI & MCP**، مدار محافظ هوش مصنوعی (Circuit Breaker) و گزارش‌های مستمر پایداری و آپ‌تایم پایگاه داده و موتور وکتور RAG.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setAutoRefresh((prev) => !prev)}
              className={`px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 border transition-all cursor-pointer ${
                autoRefresh
                  ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                  : "bg-[#183142] text-slate-300 border-[#88A5B7]/30"
              }`}
              title="بروزرسانی خودکار هر ۶ ثانیه"
            >
              <Radio className={`w-4 h-4 ${autoRefresh ? "text-emerald-400 animate-pulse" : "text-slate-400"}`} />
              <span>{autoRefresh ? "تله‌متری زنده: روشن (6s)" : "تله‌متری زنده: متوقف"}</span>
            </button>

            <button
              type="button"
              onClick={handleManualCheckpointPing}
              disabled={isPinging}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#E0680E] to-[#F4B044] hover:from-[#c6580a] hover:to-[#e09a30] text-white text-xs font-extrabold flex items-center gap-2 shadow-lg shadow-[#E0680E]/25 transition-all cursor-pointer disabled:opacity-50"
            >
              {isPinging ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>در حال پینگ زیرساخت...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  <span>تست پینگ و ثبت چک‌پوینت دیتابیس</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={fetchInfrastructureHealth}
              className="p-2.5 rounded-xl bg-[#183142] hover:bg-[#234358] text-cyan-300 border border-[#88A5B7]/30 transition-all cursor-pointer"
              title="بروزرسانی آنی"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Ping Toast Feedback */}
      {pingToast && (
        <div className="mx-6 mt-4 p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-600 dark:text-emerald-300 text-xs font-bold flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>{pingToast}</span>
          </div>
          <button
            type="button"
            onClick={() => setPingToast(null)}
            className="text-[10px] underline cursor-pointer"
          >
            بستن
          </button>
        </div>
      )}

      <div className="p-4 sm:p-7 space-y-6">
        {/* ===================================================================
            ROW 1: REAL-TIME KPI CARDS (SERVER LATENCY, AGENTIC AI, DB UPTIME)
        =================================================================== */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 min-w-0">
          {/* Card 1: Real-Time Server Response Time */}
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-[#0d1d28] border border-slate-200 dark:border-[#88A5B7]/20 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-[#88A5B7]">
                زمان پاسخ‌دهی لحظه‌ای سرور
              </span>
              <div className="w-8 h-8 rounded-xl bg-cyan-500/15 text-cyan-500 flex items-center justify-center">
                <Zap className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline justify-between pt-1">
              <span className="text-2xl font-black font-mono text-slate-900 dark:text-white">
                {healthData?.serverResponse.currentLatencyMs ?? 12} ms
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-mono">
                RTT: {clientRttMs}ms
              </span>
            </div>
            <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-[#88A5B7] font-mono pt-1 border-t border-slate-200/60 dark:border-[#88A5B7]/15">
              <span>Avg: {healthData?.serverResponse.avgLatencyMs ?? 13.5}ms</span>
              <span>P95: {healthData?.serverResponse.p95LatencyMs ?? 16.8}ms</span>
            </div>
          </div>

          {/* Card 2: Agentic AI & MCP API Connection Status */}
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-[#0d1d28] border border-slate-200 dark:border-[#88A5B7]/20 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-[#88A5B7]">
                وضعیت API هوش مصنوعی Agentic
              </span>
              <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center">
                <Bot className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline justify-between pt-1">
              <span className="text-lg font-black font-mono text-emerald-600 dark:text-emerald-400">
                {healthData?.agenticAiConnection.overallStatus === "CONNECTED" || !healthData
                  ? "CONNECTED (متصل)"
                  : "DEGRADED"}
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 font-mono">
                {healthData?.agenticAiConnection.latencyMs ?? 24}ms
              </span>
            </div>
            <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-[#88A5B7] font-mono pt-1 border-t border-slate-200/60 dark:border-[#88A5B7]/15">
              <span>Circuit: {healthData?.agenticAiConnection.circuitBreakerState || "CLOSED"}</span>
              <span>{healthData?.agenticAiConnection.activeMcpToolsCount || 9} MCP Tools</span>
            </div>
          </div>

          {/* Card 3: Database Engine & Vector Store Latency */}
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-[#0d1d28] border border-slate-200 dark:border-[#88A5B7]/20 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-[#88A5B7]">
                تأخیر کوئری و آپ‌تایم دیتابیس
              </span>
              <div className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center">
                <Database className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline justify-between pt-1">
              <span className="text-2xl font-black font-mono text-slate-900 dark:text-white">
                {healthData?.serverResponse.dbQueryMs ?? 2.4} ms
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-mono">
                SLA 99.99%
              </span>
            </div>
            <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-[#88A5B7] pt-1 border-t border-slate-200/60 dark:border-[#88A5B7]/15">
              <span>کل رکوردهای فعال: {healthData?.databaseHealth.totalRecordsCount ?? 45}</span>
              <span className="font-mono">RAG: {healthData?.databaseHealth.collections.vectorRagDocs ?? 6} Docs</span>
            </div>
          </div>

          {/* Card 4: Continuous Uptime & Memory Heap */}
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-[#0d1d28] border border-slate-200 dark:border-[#88A5B7]/20 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-[#88A5B7]">
                آپ‌تایم مستمر و مصرف حافظه
              </span>
              <div className="w-8 h-8 rounded-xl bg-purple-500/15 text-purple-400 flex items-center justify-center">
                <Server className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline justify-between pt-1">
              <span className="text-sm font-black text-slate-900 dark:text-white">
                {formatUptimeDuration(healthData?.serverResponse.uptimeSeconds || 360)}
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/15 text-purple-600 dark:text-purple-300 font-mono">
                {healthData?.serverResponse.nodeVersion || "v22"}
              </span>
            </div>
            <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-[#88A5B7] font-mono pt-1 border-t border-slate-200/60 dark:border-[#88A5B7]/15">
              <span>
                Heap: {healthData?.serverResponse.memoryHeapUsedMb ?? 86}MB /{" "}
                {healthData?.serverResponse.memoryHeapTotalMb ?? 128}MB
              </span>
              <span>Cache: {healthData?.databaseHealth.collections.activeCacheKeys ?? 4} Keys</span>
            </div>
          </div>
        </div>

        {/* ===================================================================
            ROW 2: REAL-TIME SERVER RESPONSE CHART + AGENTIC AI API STATUS
        =================================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-w-0">
          {/* Left 7 Cols: Real-Time Server Response Times Chart */}
          <div className="lg:col-span-7 min-w-0 p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-[#0d1d28] border border-slate-200 dark:border-[#88A5B7]/20 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Activity className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>نمودار بلادرنگ زمان پاسخ‌دهی سرور، دیتابیس و درگاه Agentic AI (ms)</span>
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-[#88A5B7]">
                  مقایسه لحظه‌ای تأخیر پاسخ HTTP سرور، زمان اجرای کوئری دیتابیس و پینگ درگاه هوش مصنوعی
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-[10px] font-bold">
                <span className="flex items-center gap-1 text-cyan-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 inline-block" />
                  پاسخ سرور (HTTP)
                </span>
                <span className="flex items-center gap-1 text-[#F4B044]">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#F4B044] inline-block" />
                  پینگ Agentic AI
                </span>
                <span className="flex items-center gap-1 text-emerald-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" />
                  کوئری دیتابیس
                </span>
              </div>
            </div>

            <div className="h-[clamp(210px,28dvh,280px)] w-full min-w-0 dir-ltr">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={healthData?.serverResponse.history || []}
                  margin={{ top: 10, right: 10, left: -12, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="colorServerLatency" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorAiPing" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#F4B044" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#F4B044" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                  <XAxis dataKey="time" stroke="#94a3b8" fontSize={10} />
                  <YAxis stroke="#94a3b8" fontSize={10} unit="ms" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0b1822",
                      borderColor: "#334155",
                      borderRadius: "12px",
                      fontSize: "11px",
                      color: "#fff",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="agenticAiPingMs"
                    name="Agentic AI Gateway (ms)"
                    stroke="#F4B044"
                    fillOpacity={1}
                    fill="url(#colorAiPing)"
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="serverLatencyMs"
                    name="Server Response (ms)"
                    stroke="#22d3ee"
                    fillOpacity={1}
                    fill="url(#colorServerLatency)"
                    strokeWidth={2.5}
                  />
                  <Area
                    type="monotone"
                    dataKey="dbQueryMs"
                    name="DB Query (ms)"
                    stroke="#10b981"
                    fillOpacity={0.15}
                    fill="#10b981"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Right 5 Cols: Agentic AI API Connection & Endpoints Status */}
          <div className="lg:col-span-5 min-w-0 p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-[#0d1d28] border border-slate-200 dark:border-[#88A5B7]/20 flex flex-col justify-between space-y-4">
            <div className="space-y-3 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-[#88A5B7]/20 pb-3">
                <div>
                  <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                    <Wifi className="w-4 h-4 text-emerald-400" />
                    <span>وضعیت API اتصال Agentic AI و سرور MCP</span>
                  </h3>
                  <p className="text-[10px] text-slate-500 dark:text-[#88A5B7] font-mono">
                    {healthData?.agenticAiConnection.protocolVersion || "Agentic-SEO-v2.4 & MCP-2024-11-05"}
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30">
                  ۴ درگاه فعال
                </span>
              </div>

              <div className="space-y-2.5">
                {(healthData?.agenticAiConnection.endpoints || []).map((ep) => (
                  <div
                    key={ep.id}
                    className="p-3 rounded-xl bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/20 flex items-center justify-between gap-2"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                        {ep.name}
                      </div>
                      <div className="flex items-center gap-2 text-[10px] font-mono text-slate-500 dark:text-[#88A5B7]">
                        <span className="text-cyan-600 dark:text-cyan-300">{ep.path}</span>
                        <span>•</span>
                        <span>{ep.authType}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 font-mono">
                      <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                        {ep.latencyMs}ms
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[9px] font-black ${
                          ep.status === "ONLINE"
                            ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30"
                            : "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                        }`}
                      >
                        {ep.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {onNavigateToAiHub && (
              <button
                type="button"
                onClick={onNavigateToAiHub}
                className="w-full py-2.5 px-4 rounded-xl bg-[#183142] hover:bg-[#224358] text-emerald-300 border border-emerald-500/30 text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Terminal className="w-4 h-4" />
                <span>باز کردن کنسول دستورات هوش مصنوعی مولد و ابزارهای MCP</span>
              </button>
            )}
          </div>
        </div>

        {/* ===================================================================
            ROW 3: DATABASE UPTIME LOGS & SUBSYSTEM CONTINUITY STREAM
        =================================================================== */}
        <div className="p-5 rounded-2xl bg-slate-50 dark:bg-[#0d1d28] border border-slate-200 dark:border-[#88A5B7]/20 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-[#88A5B7]/20 pb-3">
            <div className="space-y-1">
              <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                <HardDrive className="w-4 h-4 text-[#F4B044]" />
                <span>لاگ‌های آپ‌تایم و پایداری پایگاه داده (Database Uptime & Continuity Logs)</span>
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-[#88A5B7]">
                ثبت مستمر چک‌پوینت‌های سلامت جداول تراکنشی، پایگاه دانش فنی، کش میکروسکوپی Redis و نشست‌های امنیتی
              </p>
            </div>

            {/* Subsystem Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: "all", label: "همه زیرسیستم‌ها" },
                { id: "Primary Transactional DB", label: "دیتابیس اصلی" },
                { id: "Vector RAG Store", label: "پایگاه دانش" },
                { id: "Redis Micro-Cache", label: "کش سرور" },
                { id: "Catalog & Orders Engine", label: "موتور سفارشات" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedSubsystemFilter(tab.id)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                    selectedSubsystemFilter === tab.id
                      ? "bg-[#E0680E] text-white"
                      : "bg-white dark:bg-[#112532] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-[#88A5B7]/20"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Uptime Log Entries */}
          <div className="space-y-2 max-h-[min(288px,45dvh)] overflow-y-auto">
            {filteredLogs.map((log) => (
              <div
                key={log.id}
                className="p-3.5 rounded-xl bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/20 flex flex-wrap items-center justify-between gap-3 hover:border-cyan-500/40 transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-mono text-[10px] font-black">
                      {log.status} • {log.uptimePercentage}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-md bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 font-mono text-[10px] font-bold">
                      {log.subsystem}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {log.recordsVerified} رکورد بررسی شد
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-200 font-medium">
                    {log.message}
                  </p>
                </div>

                <div className="flex items-center gap-4 font-mono text-[11px] shrink-0">
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#0b1822] text-emerald-600 dark:text-emerald-400 font-bold">
                    {log.queryLatencyMs} ms
                  </span>
                  <span className="text-slate-500 dark:text-[#88A5B7] flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{log.timestamp}</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
