import React, { useState, useEffect, useCallback } from "react";
import {
  Bot,
  Cpu,
  Terminal,
  Sparkles,
  Play,
  Copy,
  Check,
  RefreshCw,
  ShieldCheck,
  Zap,
  Layers,
  Code2,
  Send,
  CheckCircle2,
  AlertTriangle,
  Link2,
  Settings,
  Activity,
  Wrench,
  BookOpen,
  Globe,
  KeyRound,
  Braces,
  ArrowUpRight,
} from "lucide-react";

interface McpToolDefinition {
  name: string;
  title: string;
  category: "catalog" | "seo" | "support" | "site_control" | "orders" | "rag";
  description: string;
  inputSchema: Record<string, any>;
  sampleArgs: Record<string, any>;
}

interface McpExecutionLogItem {
  id: string;
  timestamp: string;
  source: string;
  protocol: "MCP_JSON_RPC" | "GEN_AI_AGENT" | "DIRECT_TOOL";
  toolName: string;
  args: Record<string, any>;
  status: "SUCCESS" | "ERROR";
  durationMs: number;
  summary: string;
}

interface GenAiProviderConnector {
  id: string;
  name: string;
  provider: "google_gemini" | "anthropic_claude" | "openai_compat" | "n8n_webhook";
  modelId: string;
  status: "connected" | "standby";
  supportsMcpTools: boolean;
  supportsFunctionCalling: boolean;
  autonomousMode: boolean;
  endpointUrl: string;
  description: string;
  lastUsedAt: string;
}

interface McpAndGenAiHubProps {
  onSiteDataMutated?: () => void;
}

const PRESET_AI_COMMANDS = [
  {
    id: "cmd-seo-tier1",
    badge: "سئو و AEO هوشمند",
    title: "اسکن کامل سئو و تزریق کلیدواژه‌های پرجاذبه (Tier 1)",
    command:
      "وضعیت سئو و AEO کل سایت را ممیزی کن و کلیدواژه‌های پرجاذبه خرید مستقیم زنت کوپل مستقیم شمرون تاسیسات را روی متادیتای محصولات اعمال کن.",
  },
  {
    id: "cmd-support-reply",
    badge: "ایجنت پشتیبانی مشتریان",
    title: "پاسخ خودکار به آخرین پیام مشتری در چت و ثبت تگ گارانتی",
    command:
      "به آخرین گفتگوی باز مشتری در چت آنلاین پاسخ رسمی گارانتی ۲۴ ماهه و هماهنگی نصب بده و تگ Warranty و Installation را ثبت کن.",
  },
  {
    id: "cmd-price-stock",
    badge: "مدیریت کاتالوگ و قیمت",
    title: "افزایش ۵٪ قیمت دستگاه‌های زنت و فعال‌سازی موجودی انبار",
    command:
      "قیمت محصولات دسته دستگاه زنت را ۵ درصد افزایش بده و موجودی تمام کالاهای کاتالوگ فروشگاه را فعال کن.",
  },
  {
    id: "cmd-add-product",
    badge: "افزودن کالا با AI",
    title: "افزودن محصول جدید «زنت استخری ضد رطوبت ۹۰۰۰ CFM»",
    command:
      "یک محصول جدید به نام دستگاه زنت استخری ضد رطوبت ۹۰۰۰ CFM شمرون تاسیسات به کاتالوگ فروشگاه اضافه کن.",
  },
  {
    id: "cmd-banner-campaign",
    badge: "کنترل زنده سایت",
    title: "بروزرسانی بنر اطلاع‌رسانی بالای سایت برای جشنواره فروش",
    command:
      "بنر اطلاع‌رسانی بالای سایت را فعال کن و متن آن را به «جشنواره فروش ویژه دستگاه‌های زنت کوپل مستقیم شمرون تاسیسات با ارسال رایگان و ۲۴ ماه گارانتی طلایی» تغییر بده.",
  },
];

const CATEGORY_BADGE_MAP: Record<string, { label: string; color: string }> = {
  catalog: { label: "کاتالوگ و محصولات", color: "bg-amber-500/15 text-amber-400 border-amber-500/30" },
  seo: { label: "سئو، AEO و محتوا", color: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" },
  support: { label: "چت و پشتیبانی مشتریان", color: "bg-cyan-500/15 text-cyan-400 border-cyan-500/30" },
  site_control: { label: "کنترل زنده سایت", color: "bg-purple-500/15 text-purple-400 border-purple-500/30" },
  orders: { label: "سفارشات و اعزام تکنسین", color: "bg-blue-500/15 text-blue-400 border-blue-500/30" },
  rag: { label: "پایگاه دانش فنی", color: "bg-rose-500/15 text-rose-400 border-rose-500/30" },
};

export default function McpAndGenAiHub({ onSiteDataMutated }: McpAndGenAiHubProps) {
  const [activeTab, setActiveTab] = useState<"ai_command" | "mcp_server" | "connectors">("ai_command");

  // Hub status from backend
  const [mcpServerInfo, setMcpServerInfo] = useState<any>(null);
  const [providers, setProviders] = useState<GenAiProviderConnector[]>([]);
  const [tools, setTools] = useState<McpToolDefinition[]>([]);
  const [executionLogs, setExecutionLogs] = useState<McpExecutionLogItem[]>([]);
  const [isLoadingHub, setIsLoadingHub] = useState(false);

  // Generative AI Command Execution state
  const [selectedProviderId, setSelectedProviderId] = useState<string>("gemini-native-agent");
  const [commandInput, setCommandInput] = useState<string>(PRESET_AI_COMMANDS[0].command);
  const [isExecutingCommand, setIsExecutingCommand] = useState(false);
  const [lastCommandResult, setLastCommandResult] = useState<{
    command: string;
    aiResponse: string;
    executionEngine: string;
    providerName: string;
    executedTools: { toolName: string; args: Record<string, any>; summary: string; data: any }[];
  } | null>(null);

  // MCP Interactive Tool Sandbox state
  const [selectedMcpToolName, setSelectedMcpToolName] = useState<string>("site_list_products");
  const [mcpToolArgsJson, setMcpToolArgsJson] = useState<string>(
    JSON.stringify({ category: "all", inStockOnly: false, searchQuery: "زنت" }, null, 2)
  );
  const [isCallingMcpTool, setIsCallingMcpTool] = useState(false);
  const [mcpRpcResult, setMcpRpcResult] = useState<any>(null);
  const [mcpConfigFormat, setMcpConfigFormat] = useState<"claude_cursor" | "openai_langchain" | "curl_rpc">("claude_cursor");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const fetchHubStatus = useCallback(async () => {
    setIsLoadingHub(true);
    try {
      const { authFetch } = await import("../utils/authClient");
      const res = await authFetch("/api/ai-hub/status");
      if (res.ok) {
        const data = await res.json();
        setMcpServerInfo(data.mcpServer);
        setProviders(data.providers || []);
        setTools(data.tools || []);
        setExecutionLogs(data.executionLogs || []);
      } else {
        showToast("خطا در دریافت وضعیت سرور MCP و اتصال‌های هوش مصنوعی. لطفاً نشست مدیریتی را بررسی کنید.");
      }
    } catch (err) {
      console.error("Failed to fetch AI & MCP Hub status:", err);
      showToast("خطا در برقراری ارتباط با سرور MCP.");
    } finally {
      setIsLoadingHub(false);
    }
  }, []);

  useEffect(() => {
    fetchHubStatus();
  }, [fetchHubStatus]);

  const handleSelectMcpTool = (tool: McpToolDefinition) => {
    setSelectedMcpToolName(tool.name);
    setMcpToolArgsJson(JSON.stringify(tool.sampleArgs || {}, null, 2));
    setMcpRpcResult(null);
  };

  // Execute Natural Language Generative AI Command
  const handleExecuteAiCommand = async (e?: React.FormEvent, customCmd?: string) => {
    if (e) e.preventDefault();
    const cmdToRun = (customCmd ?? commandInput).trim();
    if (!cmdToRun) return;

    if (customCmd) setCommandInput(customCmd);
    setIsExecutingCommand(true);

    try {
      const { authFetch } = await import("../utils/authClient");
      const res = await authFetch("/api/ai-hub/execute-command", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          command: cmdToRun,
          providerId: selectedProviderId,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setLastCommandResult({
          command: data.command,
          aiResponse: data.aiResponse,
          executionEngine: data.executionEngine,
          providerName: data.provider?.name || "Gemini 3 Flash Agent",
          executedTools: data.executedTools || [],
        });
        if (data.executionLogs) {
          setExecutionLogs(data.executionLogs);
        }
        showToast(`دستور هوش مصنوعی اجرا شد و ${data.executedTools?.length || 1} ابزار MCP روی سایت فراخوانی گردید.`);
        if (onSiteDataMutated) onSiteDataMutated();
        window.dispatchEvent(new CustomEvent("behafarin-site-settings-updated"));
      } else {
        showToast(data?.error || "اجرای دستور هوش مصنوعی با خطا مواجه شد.");
      }
    } catch (err) {
      console.error("Error executing AI command:", err);
      showToast("خطا در ارتباط با سرور هنگام اجرای دستور هوش مصنوعی.");
    } finally {
      setIsExecutingCommand(false);
    }
  };

  // Direct JSON-RPC 2.0 MCP Tool Call (`POST /api/mcp` with `method: "tools/call"`)
  const handleInvokeMcpJsonRpc = async () => {
    setIsCallingMcpTool(true);
    let parsedArgs: Record<string, any> = {};
    try {
      parsedArgs = JSON.parse(mcpToolArgsJson || "{}");
    } catch {
      showToast("فرمت JSON آرگومان‌های ورودی معتبر نیست.");
      setIsCallingMcpTool(false);
      return;
    }

    try {
      const rpcRequest = {
        jsonrpc: "2.0",
        id: Date.now(),
        method: "tools/call",
        params: {
          name: selectedMcpToolName,
          arguments: parsedArgs,
        },
      };

      const { authFetch } = await import("../utils/authClient");
      const res = await authFetch("/api/mcp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Agent-Name": "Admin Panel MCP Sandbox Inspector",
        },
        body: JSON.stringify(rpcRequest),
      });

      const rpcResponse = await res.json();
      setMcpRpcResult({
        request: rpcRequest,
        response: rpcResponse,
      });

      if (!res.ok || rpcResponse?.error) {
        showToast(
          rpcResponse?.error?.message ||
            `اجرای ابزار MCP «${selectedMcpToolName}» با خطا مواجه شد.`
        );
        return;
      }

      fetchHubStatus();
      if (onSiteDataMutated) onSiteDataMutated();
      window.dispatchEvent(new CustomEvent("behafarin-site-settings-updated"));
      showToast(`ابزار MCP «${selectedMcpToolName}» با پروتکل JSON-RPC 2.0 با موفقیت اجرا شد.`);
    } catch (err) {
      console.error("MCP RPC Error:", err);
      showToast("خطا در برقراری ارتباط با درگاه JSON-RPC 2.0 سرور MCP.");
    } finally {
      setIsCallingMcpTool(false);
    }
  };

  // Toggle Provider Autonomous Mode or Status
  const handleToggleProviderAutonomous = async (provider: GenAiProviderConnector) => {
    try {
      const { authFetch } = await import("../utils/authClient");
      const res = await authFetch("/api/ai-hub/providers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          providerId: provider.id,
          autonomousMode: !provider.autonomousMode,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setProviders(data.providers || []);
        showToast(`حالت اجرای خودکار ابزارها برای «${provider.name}» بروزرسانی شد.`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCopyText = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  const originUrl = typeof window !== "undefined" ? window.location.origin : "https://shemron-tasisat.ir";
  const mcpToken = "<MCP_SERVER_TOKEN>";

  const getClientConfigSnippet = () => {
    if (mcpConfigFormat === "claude_cursor") {
      return JSON.stringify(
        {
          mcpServers: {
            "shemron-arun-hvac-site": {
              url: `${originUrl}/api/mcp`,
              transport: "http-jsonrpc",
              headers: {
                Authorization: `Bearer ${mcpToken}`,
                "X-Agent-Name": "Claude-Cursor-MCP-Agent",
              },
            },
          },
        },
        null,
        2
      );
    }
    if (mcpConfigFormat === "openai_langchain") {
      return `// اتصال سایت شمرون تاسیسات به عنوان ابزار MCP به ایجنت‌های هوش مصنوعی (LangChain / OpenAI Agents SDK)
import { Client } from "@modelcontextprotocol/sdk/client/index.js";

const mcpEndpoint = "${originUrl}/api/mcp";
const response = await fetch(mcpEndpoint, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": "Bearer ${mcpToken}"
  },
  body: JSON.stringify({
    jsonrpc: "2.0",
    id: 1,
    method: "tools/call",
    params: {
      name: "${selectedMcpToolName}",
      arguments: ${mcpToolArgsJson.replace(/\n/g, "\n      ")}
    }
  })
});
const result = await response.json();`;
    }
    return `curl -X POST "${originUrl}/api/mcp" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer ${mcpToken}" \\
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "tools/call",
    "params": {
      "name": "${selectedMcpToolName}",
      "arguments": ${mcpToolArgsJson.replace(/\s+/g, " ")}
    }
  }'`;
  };

  const activeMcpToolObj = tools.find((t) => t.name === selectedMcpToolName) || tools[0];

  return (
    <div className="bg-[#0d1d28] text-white rounded-3xl border-2 border-emerald-500/35 shadow-2xl overflow-hidden text-right dir-rtl min-w-0">
      {/* Top Banner Header */}
      <div className="bg-gradient-to-l from-[#112532] via-[#152e3f] to-[#0f2330] p-4 sm:p-7 border-b border-[#88A5B7]/20 relative overflow-hidden">
        <div className="absolute -top-16 -left-16 w-72 max-w-[60vw] h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 right-1/3 w-64 max-w-[60vw] h-64 bg-[#E0680E]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-wrap items-center justify-between gap-4 relative z-10 min-w-0">
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                <Cpu className="w-3.5 h-3.5" />
                <span>درگاه هوش مصنوعی مولد و سرور پروتکل MCP (Model Context Protocol v2024-11-05)</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-[#E0680E]/20 text-[#F4B044] border border-[#E0680E]/40 font-mono">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span>MCP Server: ONLINE ({tools.length || 9} Tools Ready)</span>
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              مرکز فرماندهی هوش مصنوعی مولد (Generative AI) و اتصال سایت به عنوان ابزار MCP به ایجنت‌ها
            </h2>
            <p className="text-xs text-[#88A5B7] max-w-3xl leading-relaxed">
              از طریق این درگاه می‌توانید دستورات مدیریت سایت، سئو، قیمت‌گذاری و پاسخگویی به مشتریان را به صورت زبان طبیعی به **هوش‌های مصنوعی مولد (Gemini, Claude, GPT-4o)** بدهید و یا کل سایت را از طریق استاندارد **Model Context Protocol (`POST /api/mcp`)** به عنوان یک **ابزار (Tool Server)** به سیستم‌های AI و ایجنت‌های خارجی متصل کنید.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="/api/mcp/manifest"
              target="_blank"
              rel="noreferrer"
              className="px-3.5 py-2.5 rounded-xl bg-[#183142] hover:bg-[#224257] text-emerald-300 border border-emerald-500/30 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
              title="مشاهده مانیفست استاندارد MCP JSON"
            >
              <Globe className="w-4 h-4" />
              <span>مانیفست MCP (/.well-known/mcp.json)</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>

            <button
              type="button"
              onClick={fetchHubStatus}
              className="p-2.5 rounded-xl bg-[#183142] hover:bg-[#224257] text-[#F4B044] border border-[#88A5B7]/30 transition-all cursor-pointer"
              title="بروزرسانی وضعیت سرور MCP و کانکتورهای AI"
            >
              <RefreshCw className={`w-4 h-4 ${isLoadingHub ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>

        {/* Sub-Navigation Pills */}
        <div className="flex flex-wrap items-center gap-2 mt-6 pt-4 border-t border-[#88A5B7]/15 relative z-10">
          <button
            type="button"
            onClick={() => setActiveTab("ai_command")}
            className={`px-4 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === "ai_command"
                ? "bg-gradient-to-r from-[#E0680E] to-[#F4B044] text-white shadow-lg shadow-[#E0680E]/25"
                : "bg-[#183142]/80 text-slate-300 hover:bg-[#224257] border border-[#88A5B7]/20"
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>۱. کنسول دستورات هوش مصنوعی مولد (اجرای خودکار دستورات روی سایت)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("mcp_server")}
            className={`px-4 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === "mcp_server"
                ? "bg-emerald-600 text-white shadow-lg shadow-emerald-600/25"
                : "bg-[#183142]/80 text-emerald-300 hover:bg-[#224257] border border-emerald-500/30"
            }`}
          >
            <Terminal className="w-4 h-4" />
            <span>۲. اتصال سایت به عنوان ابزار MCP به ایجنت‌ها (MCP Server & Tool Sandbox)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("connectors")}
            className={`px-4 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === "connectors"
                ? "bg-cyan-600 text-white shadow-lg shadow-cyan-600/25"
                : "bg-[#183142]/80 text-cyan-300 hover:bg-[#224257] border border-cyan-500/30"
            }`}
          >
            <Link2 className="w-4 h-4" />
            <span>۳. کانکتورهای هوش مولد و لاگ فراخوانی ابزارها ({executionLogs.length})</span>
          </button>
        </div>
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="mx-6 mt-4 p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            <span>{toastMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="text-[10px] text-emerald-200 hover:text-white cursor-pointer"
          >
            بستن
          </button>
        </div>
      )}

      {/* =====================================================================
          TAB 1: GENERATIVE AI NATURAL LANGUAGE COMMAND CONSOLE
      ===================================================================== */}
      {activeTab === "ai_command" && (
        <div className="p-4 sm:p-7 space-y-6 min-w-0">
          {/* AI Engine Selection Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {providers.map((prov) => {
              const isSelected = selectedProviderId === prov.id;
              return (
                <button
                  key={prov.id}
                  type="button"
                  onClick={() => setSelectedProviderId(prov.id)}
                  className={`p-3.5 rounded-2xl border text-right transition-all cursor-pointer flex flex-col justify-between gap-2 min-w-0 ${
                    isSelected
                      ? "bg-[#183142] border-[#E0680E] shadow-lg shadow-[#E0680E]/15"
                      : "bg-[#112532]/70 border-[#88A5B7]/20 hover:border-[#88A5B7]/45"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 min-w-0 w-full">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-white min-w-0">
                      <Bot className={`w-4 h-4 shrink-0 ${isSelected ? "text-[#F4B044]" : "text-emerald-400"}`} />
                      <span className="truncate">{prov.name.split("(")[0]}</span>
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shrink-0">
                      متصل
                    </span>
                  </div>
                  <div className="text-[10px] text-[#88A5B7] font-mono truncate">{prov.modelId}</div>
                </button>
              );
            })}
          </div>

          {/* Command Input Form */}
          <form onSubmit={(e) => handleExecuteAiCommand(e)} className="bg-[#112532] p-4 sm:p-5 rounded-2xl border border-[#88A5B7]/25 space-y-4 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-extrabold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#F4B044] shrink-0" />
                <span>دستور خود را به زبان طبیعی وارد کنید (هوش مصنوعی مولد ابزارهای MCP سایت را راسا فراخوانی و اجرا می‌کند):</span>
              </label>
              <span className="text-[10px] text-emerald-400 font-mono">
                Function Calling + 9 Live Site MCP Tools Active
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 min-w-0">
              <textarea
                rows={2}
                value={commandInput}
                onChange={(e) => setCommandInput(e.target.value)}
                placeholder="مثال: قیمت تمام محصولات زنت را ۵ درصد افزایش بده، یا به آخرین چت مشتری پاسخ گارانتی بده، یا وضعیت سئو سایت را اسکن و بهینه کن..."
                className="flex-1 bg-[#0b1822] text-white text-xs sm:text-sm p-3.5 rounded-xl border border-[#88A5B7]/30 focus:border-[#E0680E] focus:outline-none leading-relaxed"
              />
              <button
                type="submit"
                disabled={isExecutingCommand}
                className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#E0680E] to-[#F4B044] hover:from-[#c95b0b] hover:to-[#e09d32] text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#E0680E]/25 cursor-pointer shrink-0 disabled:opacity-50"
              >
                {isExecutingCommand ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>در حال اجرای ابزارهای MCP...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>اجرای دستور با هوش مولد</span>
                  </>
                )}
              </button>
            </div>

            {/* 1-Click Preset Commands */}
            <div className="space-y-2 pt-1">
              <span className="text-[11px] text-[#88A5B7] font-bold block">
                دستورات آماده تک‌کلیکی برای تست اجرای مستقیم ایجنت روی سایت:
              </span>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {PRESET_AI_COMMANDS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleExecuteAiCommand(undefined, preset.command)}
                    className="p-3 rounded-xl bg-[#183142]/75 hover:bg-[#1f3d52] border border-[#88A5B7]/20 hover:border-[#F4B044]/50 text-right transition-all cursor-pointer group flex flex-col justify-between gap-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-[#E0680E]/20 text-[#F4B044] text-[9px] font-extrabold">
                        {preset.badge}
                      </span>
                      <Play className="w-3.5 h-3.5 text-[#88A5B7] group-hover:text-[#F4B044] transition-colors" />
                    </div>
                    <div className="text-xs font-bold text-white group-hover:text-[#F4B044] transition-colors">
                      {preset.title}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </form>

          {/* AI Execution Output & Invoked MCP Tools */}
          {lastCommandResult && (
            <div className="bg-[#112532] rounded-2xl border-2 border-emerald-500/40 p-4 sm:p-5 space-y-4 animate-fade-in min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#88A5B7]/20 pb-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                    <Bot className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs sm:text-sm font-black text-white">
                      گزارش اجرای دستور توسط «{lastCommandResult.providerName}»
                    </h4>
                    <p className="text-[10px] text-[#88A5B7] break-words">
                      دستور اجرا شده: «{lastCommandResult.command}»
                    </p>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-extrabold border border-emerald-500/30 font-mono">
                  {lastCommandResult.executedTools.length} MCP Tool(s) Executed
                </span>
              </div>

              {/* Natural Language Narrative */}
              <div className="p-4 rounded-xl bg-[#0b1822] border border-[#88A5B7]/20 text-xs sm:text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                {lastCommandResult.aiResponse}
              </div>

              {/* Invoked MCP Tools Breakdown */}
              <div className="space-y-2.5 min-w-0">
                <h5 className="text-xs font-extrabold text-[#F4B044] flex items-center gap-1.5">
                  <Wrench className="w-3.5 h-3.5 shrink-0" />
                  <span>ابزارهای MCP فراخوانی‌شده روی هسته سایت (Executed Tool Calls):</span>
                </h5>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {lastCommandResult.executedTools.map((t, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl bg-[#183142]/80 border border-emerald-500/30 space-y-2 min-w-0"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-emerald-300 bg-black/30 px-2.5 py-0.5 rounded-lg break-all">
                          {t.toolName}()
                        </span>
                        <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>اجرای موفق</span>
                        </span>
                      </div>
                      <p className="text-xs text-white font-semibold leading-relaxed">{t.summary}</p>
                      <div className="text-[10px] font-mono text-[#88A5B7] bg-[#0b1822] p-2 rounded-lg max-w-full overflow-x-auto dir-ltr text-left">
                        Args: {JSON.stringify(t.args)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          TAB 2: MODEL CONTEXT PROTOCOL (MCP) SERVER & EXTERNAL AGENT GATEWAY
      ===================================================================== */}
      {activeTab === "mcp_server" && (
        <div className="p-4 sm:p-7 space-y-6 min-w-0">
          {/* Connection Credentials Bar */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 min-w-0">
            <div className="bg-[#112532] p-4 rounded-2xl border border-[#88A5B7]/25 space-y-1.5 min-w-0">
              <span className="text-[10px] text-[#88A5B7] font-bold flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>آدرس سرور MCP (JSON-RPC 2.0 Endpoint):</span>
              </span>
              <div className="flex items-center justify-between gap-2 bg-[#0b1822] px-3 py-2 rounded-xl border border-[#88A5B7]/20 min-w-0">
                <code className="text-xs font-mono text-emerald-300 truncate dir-ltr">
                  {originUrl}/api/mcp
                </code>
                <button
                  type="button"
                  onClick={() => handleCopyText(`${originUrl}/api/mcp`, "mcp-url")}
                  className="text-xs text-[#F4B044] hover:text-white cursor-pointer shrink-0 flex items-center gap-1"
                >
                  {copiedKey === "mcp-url" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <div className="bg-[#112532] p-4 rounded-2xl border border-[#88A5B7]/25 space-y-1.5 min-w-0">
              <span className="text-[10px] text-[#88A5B7] font-bold flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-[#F4B044] shrink-0" />
                <span>توکن احراز هویت ایجنت‌ها (MCP Bearer Token):</span>
              </span>
              <div className="flex items-center justify-between gap-2 bg-[#0b1822] px-3 py-2 rounded-xl border border-[#88A5B7]/20 min-w-0">
                <code className="text-xs font-mono text-[#F4B044] truncate dir-ltr">
                  {mcpToken}
                </code>
                <button
                  type="button"
                  onClick={() => handleCopyText(mcpToken, "mcp-token")}
                  className="text-xs text-[#F4B044] hover:text-white cursor-pointer shrink-0 flex items-center gap-1"
                >
                  {copiedKey === "mcp-token" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <div className="bg-[#112532] p-4 rounded-2xl border border-[#88A5B7]/25 space-y-1.5 min-w-0">
              <span className="text-[10px] text-[#88A5B7] font-bold flex items-center gap-1.5">
                <Braces className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span>آدرس دیسکاوری خودکار (MCP Discovery Manifest):</span>
              </span>
              <div className="flex items-center justify-between gap-2 bg-[#0b1822] px-3 py-2 rounded-xl border border-[#88A5B7]/20 min-w-0">
                <code className="text-xs font-mono text-cyan-300 truncate dir-ltr">
                  {originUrl}/.well-known/mcp.json
                </code>
                <button
                  type="button"
                  onClick={() => handleCopyText(`${originUrl}/.well-known/mcp.json`, "mcp-wellknown")}
                  className="text-xs text-[#F4B044] hover:text-white cursor-pointer shrink-0 flex items-center gap-1"
                >
                  {copiedKey === "mcp-wellknown" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </div>

          {/* Interactive MCP Tool Explorer & Live Tester */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-w-0">
            {/* Left Column: List of 9 Exposed MCP Site Tools */}
            <div className="lg:col-span-5 bg-[#112532] p-4 rounded-2xl border border-[#88A5B7]/25 space-y-3 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#88A5B7]/20 pb-2.5">
                <h3 className="text-xs font-extrabold text-white flex items-center gap-2">
                  <Wrench className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>ابزارهای قابل فراخوانی سایت در پروتکل MCP ({tools.length})</span>
                </h3>
                <span className="text-[10px] font-mono text-emerald-400">method: tools/list</span>
              </div>

              <div className="space-y-2 max-h-[min(430px,55dvh)] overflow-y-auto pr-1">
                {tools.map((tool) => {
                  const isSelected = tool.name === selectedMcpToolName;
                  const catBadge = CATEGORY_BADGE_MAP[tool.category] || CATEGORY_BADGE_MAP.catalog;
                  return (
                    <button
                      key={tool.name}
                      type="button"
                      onClick={() => handleSelectMcpTool(tool)}
                      className={`w-full p-3 rounded-xl border text-right transition-all cursor-pointer space-y-1.5 min-w-0 ${
                        isSelected
                          ? "bg-[#183142] border-emerald-500 shadow-md"
                          : "bg-[#0b1822]/70 border-[#88A5B7]/15 hover:border-[#88A5B7]/40"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-emerald-300 break-all">{tool.name}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${catBadge.color}`}>
                          {catBadge.label}
                        </span>
                      </div>
                      <div className="text-xs font-bold text-white">{tool.title}</div>
                      <div className="text-[10px] text-[#88A5B7] line-clamp-2">{tool.description}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Live JSON-RPC 2.0 Tool Sandbox & Config Generator */}
            <div className="lg:col-span-7 space-y-5 min-w-0">
              {/* Tool Invocation Box */}
              <div className="bg-[#112532] p-4 sm:p-5 rounded-2xl border border-[#88A5B7]/25 space-y-4 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#88A5B7]/20 pb-3">
                  <div>
                    <span className="text-[10px] font-mono text-emerald-400 block">
                      JSON-RPC 2.0 Method: &quot;tools/call&quot;
                    </span>
                    <h4 className="text-sm font-black text-white">
                      تست زنده فراخوانی ابزار: <span className="font-mono text-[#F4B044]">{selectedMcpToolName}</span>
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={handleInvokeMcpJsonRpc}
                    disabled={isCallingMcpTool}
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold flex items-center gap-2 shadow-lg shadow-emerald-600/20 cursor-pointer disabled:opacity-50"
                  >
                    {isCallingMcpTool ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>در حال ارسال JSON-RPC...</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4" />
                        <span>تست و اجرای مستقیم ابزار MCP</span>
                      </>
                    )}
                  </button>
                </div>

                {activeMcpToolObj && (
                  <div className="text-xs text-[#88A5B7] bg-[#0b1822] p-3 rounded-xl border border-[#88A5B7]/15">
                    <strong className="text-white">عملکرد ابزار: </strong>
                    {activeMcpToolObj.title} — {activeMcpToolObj.description}
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-300 block">
                    پارامترهای ورودی ابزار (`params.arguments` در قالب JSON):
                  </label>
                  <textarea
                    rows={5}
                    value={mcpToolArgsJson}
                    onChange={(e) => setMcpToolArgsJson(e.target.value)}
                    className="w-full bg-[#071118] text-emerald-300 font-mono text-xs p-3.5 rounded-xl border border-[#88A5B7]/30 focus:border-emerald-500 focus:outline-none dir-ltr text-left"
                  />
                </div>

                {mcpRpcResult && (
                  <div className="space-y-2 pt-2 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-extrabold text-emerald-400">
                        پاسخ دریافتی از سرور MCP (`POST /api/mcp`):
                      </span>
                      <span className="text-[10px] font-mono text-[#88A5B7]">HTTP 200 OK • JSON-RPC 2.0</span>
                    </div>
                    <pre className="bg-[#071118] text-cyan-300 font-mono text-[11px] p-3.5 rounded-xl border border-emerald-500/30 max-h-[min(14rem,42dvh)] max-w-full overflow-auto dir-ltr text-left">
                      {JSON.stringify(mcpRpcResult.response, null, 2)}
                    </pre>
                  </div>
                )}
              </div>

              {/* Client Integration Code Snippet Box */}
              <div className="bg-[#112532] p-4 sm:p-5 rounded-2xl border border-[#88A5B7]/25 space-y-3 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-white flex items-center gap-2">
                    <Code2 className="w-4 h-4 text-[#F4B044] shrink-0" />
                    <span>کد اتصال مستقیم سایت به عنوان ابزار در کلاینت‌های AI و ایجنت‌ها:</span>
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setMcpConfigFormat("claude_cursor")}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer ${
                        mcpConfigFormat === "claude_cursor"
                          ? "bg-[#E0680E] text-white"
                          : "bg-[#183142] text-slate-300"
                      }`}
                    >
                      Claude / Cursor (mcp.json)
                    </button>
                    <button
                      type="button"
                      onClick={() => setMcpConfigFormat("openai_langchain")}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer ${
                        mcpConfigFormat === "openai_langchain"
                          ? "bg-[#E0680E] text-white"
                          : "bg-[#183142] text-slate-300"
                      }`}
                    >
                      AI Agent SDK / JS
                    </button>
                    <button
                      type="button"
                      onClick={() => setMcpConfigFormat("curl_rpc")}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer ${
                        mcpConfigFormat === "curl_rpc"
                          ? "bg-[#E0680E] text-white"
                          : "bg-[#183142] text-slate-300"
                      }`}
                    >
                      cURL JSON-RPC
                    </button>
                  </div>
                </div>

                <div className="relative min-w-0">
                  <pre className="bg-[#071118] text-slate-200 font-mono text-[11px] p-4 pt-11 sm:pt-4 rounded-xl border border-[#88A5B7]/25 max-w-full overflow-x-auto dir-ltr text-left">
                    {getClientConfigSnippet()}
                  </pre>
                  <button
                    type="button"
                    onClick={() => handleCopyText(getClientConfigSnippet(), "snippet")}
                    className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-[#183142] hover:bg-[#234358] text-[#F4B044] text-[10px] font-bold flex items-center gap-1 border border-[#88A5B7]/30 cursor-pointer"
                  >
                    {copiedKey === "snippet" ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span>کپی شد</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>کپی کانفیگ</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 3: AI PROVIDERS & LIVE MCP EXECUTION LOGS
      ===================================================================== */}
      {activeTab === "connectors" && (
        <div className="p-4 sm:p-7 space-y-6 min-w-0">
          {/* Connected Generative AI Systems */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {providers.map((prov) => (
              <div
                key={prov.id}
                className="bg-[#112532] p-4 sm:p-5 rounded-2xl border border-[#88A5B7]/25 flex flex-col justify-between gap-4 min-w-0"
              >
                <div className="space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-sm font-black text-white flex items-center gap-2 min-w-0">
                      <Bot className="w-4 h-4 text-[#F4B044] shrink-0" />
                      <span>{prov.name}</span>
                    </h4>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      متصل و آماده
                    </span>
                  </div>
                  <p className="text-xs text-[#88A5B7] leading-relaxed">{prov.description}</p>
                  <div className="text-[11px] font-mono text-cyan-300 bg-[#0b1822] px-3 py-1.5 rounded-lg dir-ltr text-left truncate">
                    Endpoint: {prov.endpointUrl}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#88A5B7]/15">
                  <span className="text-[10px] text-[#88A5B7]">آخرین فعالیت: {prov.lastUsedAt}</span>
                  <button
                    type="button"
                    onClick={() => handleToggleProviderAutonomous(prov)}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
                      prov.autonomousMode
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                        : "bg-slate-700/50 text-slate-300 border border-slate-600"
                    }`}
                  >
                    {prov.autonomousMode ? "اجرای خودکار ابزارهای MCP: فعال" : "اجرای خودکار ابزارهای MCP: غیرفعال"}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Live MCP & AI Tool Execution Audit Log */}
          <div className="bg-[#112532] p-4 sm:p-5 rounded-2xl border border-[#88A5B7]/25 space-y-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#88A5B7]/20 pb-3">
              <h3 className="text-xs sm:text-sm font-black text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>لاگ زنده فراخوانی ابزارهای MCP و دستورات هوش مصنوعی مولد</span>
              </h3>
              <span className="text-[11px] font-mono text-[#88A5B7]">
                {executionLogs.length} رویداد ثبت شده
              </span>
            </div>

            <div className="space-y-2 max-h-[min(20rem,45dvh)] overflow-y-auto">
              {executionLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-3 rounded-xl bg-[#0b1822] border border-[#88A5B7]/15 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 font-mono text-[10px] font-bold">
                        {log.toolName}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-[#E0680E]/20 text-[#F4B044] text-[10px] font-bold">
                        {log.source}
                      </span>
                      <span className="text-[10px] font-mono text-[#88A5B7]">{log.protocol}</span>
                    </div>
                    <p className="text-xs text-slate-200">{log.summary}</p>
                  </div>
                  <div className="text-left font-mono text-[10px] text-[#88A5B7]">
                    <div>{log.timestamp}</div>
                    <div className="text-emerald-400">{log.durationMs}ms • {log.status}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
