import React, { useState } from "react";
import {
  LayoutDashboard,
  FileText,
  Package,
  Users,
  Image as ImageIcon,
  Headphones,
  Bell,
  Globe,
  SearchCode,
  Network,
  ArrowLeftRight,
  Sparkles,
  PlugZap,
  KeyRound,
  Webhook,
  Server,
  ScrollText,
  ShieldCheck,
  HardDriveDownload,
  Activity,
  Settings,
  ChevronDown,
  Menu,
  X,
  RefreshCw,
  Sun,
  Moon,
  Palette,
  Monitor,
  ExternalLink,
  PanelRightClose,
  PanelRightOpen,
  GitBranch,
} from "lucide-react";
import { User } from "../../types";
import { StatusBadge } from "./AdminUi";

export type AdminSectionId =
  | "overview"
  | "pages"
  | "catalog"
  | "users"
  | "media"
  | "support"
  | "notifications"
  | "seo_settings"
  | "seo_analyzer"
  | "seo_technical"
  | "seo_redirects"
  | "seo_ai_content"
  | "int_services"
  | "int_apis"
  | "int_webhooks"
  | "int_infra"
  | "github_cicd"
  | "sys_logs"
  | "sys_security"
  | "sys_backups"
  | "sys_health"
  | "settings";

export type AdminDashboardTheme = "dark" | "light" | "midnight" | "global";

interface NavItemDef {
  id: AdminSectionId;
  label: string;
  icon: React.ReactNode;
  badge?: number;
}

interface NavGroupDef {
  id: string;
  title: string;
  seoAllowed?: boolean;
  items: NavItemDef[];
}

export function getAdminNavigationGroups(unreadNotifications: number): NavGroupDef[] {
  return [
    {
      id: "overview_group",
      title: "نمای کلی",
      seoAllowed: true,
      items: [
        { id: "overview", label: "داشبورد و آمار کلی", icon: <LayoutDashboard className="w-4 h-4" /> },
      ],
    },
    {
      id: "site_group",
      title: "مدیریت سایت",
      seoAllowed: false,
      items: [
        { id: "pages", label: "صفحات و محتوا", icon: <FileText className="w-4 h-4" /> },
        { id: "catalog", label: "فروشگاه، سفارشات و خدمات", icon: <Package className="w-4 h-4" /> },
        { id: "users", label: "کاربران و دسترسی‌ها", icon: <Users className="w-4 h-4" /> },
        { id: "media", label: "فایل‌ها و رسانه‌ها", icon: <ImageIcon className="w-4 h-4" /> },
        { id: "support", label: "پشتیبانی و پایگاه دانش", icon: <Headphones className="w-4 h-4" /> },
        {
          id: "notifications",
          label: "اعلان‌های سیستم",
          icon: <Bell className="w-4 h-4" />,
          badge: unreadNotifications > 0 ? unreadNotifications : undefined,
        },
      ],
    },
    {
      id: "seo_group",
      title: "SEO Center",
      seoAllowed: true,
      items: [
        { id: "seo_settings", label: "تنظیمات سئو و متا", icon: <Globe className="w-4 h-4" /> },
        { id: "seo_analyzer", label: "تحلیل صفحات و Alt", icon: <SearchCode className="w-4 h-4" /> },
        { id: "seo_technical", label: "Sitemap، Robots و Schema", icon: <Network className="w-4 h-4" /> },
        { id: "seo_redirects", label: "ریدایرکت‌های ۳۰۱ / ۳۰۲", icon: <ArrowLeftRight className="w-4 h-4" /> },
        { id: "seo_ai_content", label: "تولید محتوای AI و AEO", icon: <Sparkles className="w-4 h-4" /> },
      ],
    },
    {
      id: "integrations_group",
      title: "Integrations",
      seoAllowed: false,
      items: [
        { id: "github_cicd", label: "GitHub Integration", icon: <GitBranch className="w-4 h-4" /> },
        { id: "int_services", label: "سرویس‌ها و درگاه‌ها", icon: <PlugZap className="w-4 h-4" /> },
        { id: "int_apis", label: "API Connections", icon: <KeyRound className="w-4 h-4" /> },
        { id: "int_webhooks", label: "Webhooks و MCP", icon: <Webhook className="w-4 h-4" /> },
        { id: "int_infra", label: "Infrastructure", icon: <Server className="w-4 h-4" /> },
      ],
    },
    {
      id: "system_group",
      title: "System",
      seoAllowed: false,
      items: [
        { id: "sys_logs", label: "Logs و ترافیک", icon: <ScrollText className="w-4 h-4" /> },
        { id: "sys_security", label: "Security و نشست‌ها", icon: <ShieldCheck className="w-4 h-4" /> },
        { id: "sys_backups", label: "Backups و گزارش‌ها", icon: <HardDriveDownload className="w-4 h-4" /> },
        { id: "sys_health", label: "System Health", icon: <Activity className="w-4 h-4" /> },
      ],
    },
    {
      id: "settings_group",
      title: "Settings",
      seoAllowed: false,
      items: [
        { id: "settings", label: "تنظیمات عمومی سایت", icon: <Settings className="w-4 h-4" /> },
      ],
    },
  ];
}

export default function AdminSidebarLayout({
  user,
  activeSection,
  onSelectSection,
  unreadNotifications,
  adminTheme,
  onChangeTheme,
  onRefresh,
  refreshing,
  onNavigateSite,
  children,
}: {
  user: User;
  activeSection: AdminSectionId;
  onSelectSection: (section: AdminSectionId) => void;
  unreadNotifications: number;
  adminTheme: AdminDashboardTheme;
  onChangeTheme: (t: AdminDashboardTheme) => void;
  onRefresh: () => void;
  refreshing?: boolean;
  onNavigateSite?: () => void;
  children: React.ReactNode;
}) {
  const isSeoAdminOnly = user.role === "seo_admin";
  const allGroups = getAdminNavigationGroups(unreadNotifications);
  const visibleGroups = isSeoAdminOnly ? allGroups.filter((g) => g.seoAllowed) : allGroups;

  const [collapsedSidebar, setCollapsedSidebar] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openGroupIds, setOpenGroupIds] = useState<Record<string, boolean>>({
    overview_group: true,
    site_group: true,
    seo_group: true,
    integrations_group: true,
    system_group: true,
    settings_group: true,
  });

  const activeContext = (() => {
    for (const g of visibleGroups) {
      const found = g.items.find((i) => i.id === activeSection);
      if (found) return { groupTitle: g.title, itemLabel: found.label };
    }
    return { groupTitle: "پنل مدیریت", itemLabel: "داشبورد" };
  })();

  const themeWrapperClass =
    adminTheme === "light"
      ? "admin-theme-light bg-slate-50 text-slate-900"
      : adminTheme === "midnight"
      ? "dark admin-theme-midnight bg-[#050b11] text-slate-100"
      : adminTheme === "dark"
      ? "dark admin-theme-dark bg-[#09151d] text-slate-100"
      : "bg-slate-50 dark:bg-[#09151d] text-slate-900 dark:text-slate-100";

  const toggleGroup = (id: string) => {
    setOpenGroupIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSelect = (id: AdminSectionId) => {
    onSelectSection(id);
    setMobileMenuOpen(false);
  };

  const renderSidebarNav = (isDrawer: boolean) => (
    <div className="flex flex-col h-full">
      <div className="px-4 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
        {(!collapsedSidebar || isDrawer) && (
          <div className="min-w-0">
            <div className="text-xs font-black text-slate-900 dark:text-white truncate">
              مرکز کنترل شمرون تاسیسات
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
              {isSeoAdminOnly ? "کارگروه تخصصی سئو و AEO" : "مدیریت یکپارچه پلتفرم"}
            </div>
          </div>
        )}
        {isDrawer ? (
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 cursor-pointer"
            aria-label="بستن منو"
          >
            <X className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCollapsedSidebar((v) => !v)}
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            title={collapsedSidebar ? "باز کردن منوی کناری" : "جمع کردن منوی کناری"}
          >
            {collapsedSidebar ? <PanelRightOpen className="w-4 h-4" /> : <PanelRightClose className="w-4 h-4" />}
          </button>
        )}
      </div>

      <nav aria-label="ناوبری پنل مدیریت" className="flex-1 overflow-y-auto p-2.5 space-y-3">
        {visibleGroups.map((group) => {
          const isOpen = openGroupIds[group.id] !== false;
          return (
            <div key={group.id} className="space-y-1">
              {(!collapsedSidebar || isDrawer) && (
                <button
                  type="button"
                  onClick={() => toggleGroup(group.id)}
                  className="w-full px-2.5 py-1 flex items-center justify-between text-[11px] font-extrabold text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 cursor-pointer"
                >
                  <span>{group.title}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${isOpen ? "" : "rotate-90"}`}
                  />
                </button>
              )}

              {(isOpen || (collapsedSidebar && !isDrawer)) && (
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const active = activeSection === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelect(item.id)}
                        title={collapsedSidebar && !isDrawer ? item.label : undefined}
                        className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                          active
                            ? "bg-[#E0680E] text-white"
                            : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5"
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <span className="shrink-0">{item.icon}</span>
                          {(!collapsedSidebar || isDrawer) && (
                            <span className="truncate">{item.label}</span>
                          )}
                        </span>
                        {(!collapsedSidebar || isDrawer) && item.badge !== undefined && (
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-black tabular-nums ${
                              active
                                ? "bg-white/20 text-white"
                                : "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
        {(!collapsedSidebar || isDrawer) && (
          <div className="flex items-center justify-between gap-2">
            <span className="truncate font-bold text-slate-700 dark:text-slate-200">
              {user.displayName}
            </span>
            <StatusBadge tone={isSeoAdminOnly ? "info" : "success"}>
              {isSeoAdminOnly ? "SEO Admin" : "Super Admin"}
            </StatusBadge>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div dir="rtl" className={`min-h-[calc(100vh-120px)] transition-colors ${themeWrapperClass}`}>
      <div className="max-w-[1600px] mx-auto flex items-stretch">
        {/* Desktop Collapsible Sidebar */}
        <aside
          className={`hidden lg:block shrink-0 border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1923] transition-all duration-200 ${
            collapsedSidebar ? "w-[68px]" : "w-64"
          }`}
        >
          <div className="sticky top-16 h-[calc(100vh-4rem)]">{renderSidebarNav(false)}</div>
        </aside>

        {/* Mobile Slide-Over Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-black/50"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="relative z-10 w-72 max-w-[85vw] h-full bg-white dark:bg-[#0b1923] border-l border-slate-200 dark:border-slate-800">
              {renderSidebarNav(true)}
            </div>
          </div>
        )}

        {/* Main Workspace */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* Unified Integrated Breadcrumb & Action Header */}
          <header className="sticky top-0 lg:top-16 z-20 bg-white/95 dark:bg-[#0b1923]/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
                aria-label="باز کردن منوی پنل"
              >
                <Menu className="w-4 h-4" />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                  <span>{activeContext.groupTitle}</span>
                  <span>/</span>
                  <span className="font-bold text-[#E0680E] truncate">{activeContext.itemLabel}</span>
                </div>
                <h1 className="text-sm sm:text-base font-black text-slate-900 dark:text-white truncate">
                  {activeContext.itemLabel}
                </h1>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {!isSeoAdminOnly && (
                <button
                  type="button"
                  onClick={() => onSelectSection("notifications")}
                  className="relative px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0d1d29] text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-[#E0680E]/50 flex items-center gap-1.5 cursor-pointer"
                  title="اعلان‌های سیستم"
                >
                  <Bell className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">اعلان‌ها</span>
                  {unreadNotifications > 0 && (
                    <span className="px-1.5 py-0.2 rounded bg-rose-500 text-white text-[10px] font-black tabular-nums">
                      {unreadNotifications}
                    </span>
                  )}
                </button>
              )}

              {/* Theme Switcher */}
              <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09151d] p-0.5">
                {(
                  [
                    { id: "light", icon: <Sun className="w-3.5 h-3.5" />, title: "پوسته روشن" },
                    { id: "dark", icon: <Moon className="w-3.5 h-3.5" />, title: "پوسته تیره صنعتی" },
                    { id: "midnight", icon: <Palette className="w-3.5 h-3.5" />, title: "پوسته کنتراست بالا" },
                    { id: "global", icon: <Monitor className="w-3.5 h-3.5" />, title: "هماهنگ با سایت" },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onChangeTheme(t.id)}
                    title={t.title}
                    className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                      adminTheme === t.id
                        ? "bg-[#E0680E] text-white"
                        : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    {t.icon}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={onRefresh}
                disabled={refreshing}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0d1d29] text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-[#E0680E]/50 flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin text-[#E0680E]" : ""}`} />
                <span className="hidden sm:inline">بروزرسانی</span>
              </button>

              {onNavigateSite && (
                <button
                  type="button"
                  onClick={onNavigateSite}
                  className="px-3 py-1.5 rounded-lg bg-[#112532] hover:bg-[#183142] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer border border-slate-700"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">نمایش سایت</span>
                </button>
              )}
            </div>
          </header>

          {/* Content Container */}
          <main className="flex-1 p-4 sm:p-6 space-y-6">{children}</main>
        </div>
      </div>
    </div>
  );
}
