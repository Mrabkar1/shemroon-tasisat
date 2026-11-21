import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  Package,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Plus,
  Minus,
  RefreshCw,
  Boxes,
  BellRing,
  BellOff,
  SlidersHorizontal,
  Download,
  X,
} from "lucide-react";
import { Product } from "../types";
import { downloadInventoryReportCsv } from "../utils/csvExport";

export interface InventoryToastAlert {
  id: string;
  productId: string;
  productName: string;
  currentStock: number;
  threshold: number;
  severity: "critical" | "warning";
  timestamp: string;
}

interface AdminInventoryCardsProps {
  products: Product[];
  onNavigateToProducts?: () => void;
  onLowStockToast?: (message: string, severity: "critical" | "warning") => void;
}

interface StockRecord {
  currentStock: number;
  minThreshold: number;
  maxCapacity: number;
  warehouseZone: string;
  lastUpdated: string;
}

// Deterministic initial stock generator based on product id so specific items trigger realistic low-stock alerts
function getDefaultStockForProduct(product: Product, index: number): StockRecord {
  const presetStocks: Record<string, { current: number; min: number; max: number; zone: string }> = {
    "prod-zent-1": { current: 3, min: 6, max: 25, zone: "سالن A - خط تولید زنت" },
    "prod-zent-2": { current: 2, min: 5, max: 20, zone: "سالن A - خط تولید زنت" },
    "prod-zent-3": { current: 11, min: 5, max: 25, zone: "انبار مرکزی بهاریه" },
    "prod-zent-4": { current: 18, min: 8, max: 40, zone: "انبار قطعات و پد سلولزی" },
    "prod-1": { current: 1, min: 4, max: 15, zone: "سالن B - چیلر و تراکمی" },
    "prod-2": { current: 9, min: 4, max: 20, zone: "سالن B - مینی‌چیلر" },
    "prod-3": { current: 14, min: 6, max: 30, zone: "انبار مرکزی بهاریه" },
    "prod-4": { current: 4, min: 8, max: 35, zone: "انبار تجهیزات گرمایشی" },
    "prod-water-1": { current: 3, min: 10, max: 50, zone: "انبار تصفیه آب و ممبران" },
    "prod-water-2": { current: 22, min: 10, max: 60, zone: "انبار تصفیه آب و ممبران" },
    "prod-water-3": { current: 2, min: 6, max: 30, zone: "انبار تصفیه آب و ممبران" },
    "prod-water-4": { current: 15, min: 6, max: 35, zone: "انبار تصفیه آب و ممبران" },
  };

  const found = presetStocks[product.id];
  if (found) {
    return {
      currentStock: found.current,
      minThreshold: found.min,
      maxCapacity: found.max,
      warehouseZone: found.zone,
      lastUpdated: "لحظاتی پیش",
    };
  }

  // Fallback for newly added products
  const fallbackStock = index % 3 === 0 ? 3 : index % 2 === 0 ? 12 : 7;
  return {
    currentStock: fallbackStock,
    minThreshold: 5,
    maxCapacity: 30,
    warehouseZone: "انبار مرکزی شهرک صنعتی بهاریه",
    lastUpdated: "امروز",
  };
}

export default function AdminInventoryCards({
  products,
  onNavigateToProducts,
  onLowStockToast,
}: AdminInventoryCardsProps) {
  const [filterMode, setFilterMode] = useState<"all" | "low" | "critical" | "healthy">("all");

  // Configurable global threshold & auto-notification toggle
  const [globalThreshold, setGlobalThreshold] = useState<number>(() => {
    const saved = localStorage.getItem("behafarin_inventory_global_threshold");
    return saved ? Math.max(1, Number(saved)) : 5;
  });
  const [useGlobalThreshold, setUseGlobalThreshold] = useState<boolean>(() => {
    const saved = localStorage.getItem("behafarin_inventory_use_global_threshold");
    return saved !== "false";
  });
  const [autoNotifyEnabled, setAutoNotifyEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem("behafarin_inventory_auto_notify");
    return saved !== "false";
  });

  // Active Toast Alerts Stack
  const [toastAlerts, setToastAlerts] = useState<InventoryToastAlert[]>([]);
  const previousStockSnapshotRef = useRef<Record<string, { stock: number; threshold: number }>>({});
  const initialScanDoneRef = useRef<boolean>(false);

  const [stockMap, setStockMap] = useState<Record<string, StockRecord>>(() => {
    try {
      const saved = localStorage.getItem("behafarin_admin_inventory_v1");
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // Ignore parse errors
    }
    return {};
  });

  useEffect(() => {
    localStorage.setItem("behafarin_inventory_global_threshold", String(globalThreshold));
  }, [globalThreshold]);

  useEffect(() => {
    localStorage.setItem("behafarin_inventory_use_global_threshold", String(useGlobalThreshold));
  }, [useGlobalThreshold]);

  useEffect(() => {
    localStorage.setItem("behafarin_inventory_auto_notify", String(autoNotifyEnabled));
  }, [autoNotifyEnabled]);

  const pushInventoryToast = (
    product: Product,
    currentStock: number,
    threshold: number
  ) => {
    if (!autoNotifyEnabled) return;
    const severity: "critical" | "warning" = currentStock <= 2 ? "critical" : "warning";
    const newToast: InventoryToastAlert = {
      id: `inv-toast-${product.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      productId: product.id,
      productName: product.persianName,
      currentStock,
      threshold,
      severity,
      timestamp: new Date().toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
    };

    setToastAlerts((prev) => [newToast, ...prev.filter((t) => t.productId !== product.id)].slice(0, 4));

    if (onLowStockToast) {
      onLowStockToast(
        `هشدار کمبود موجودی: «${product.persianName}» به ${currentStock} عدد رسید (حداقل مجاز: ${threshold} عدد)`,
        severity
      );
    }
  };

  const dismissToast = (id: string) => {
    setToastAlerts((prev) => prev.filter((t) => t.id !== id));
  };

  // Auto-dismiss toasts after 7 seconds
  useEffect(() => {
    if (toastAlerts.length === 0) return;
    const timer = setTimeout(() => {
      setToastAlerts((prev) => prev.slice(0, -1));
    }, 7000);
    return () => clearTimeout(timer);
  }, [toastAlerts]);

  // Ensure every product in catalog has a stock record
  useEffect(() => {
    setStockMap((prev) => {
      const updated = { ...prev };
      let changed = false;
      products.forEach((p, idx) => {
        if (!updated[p.id]) {
          updated[p.id] = getDefaultStockForProduct(p, idx);
          changed = true;
        }
      });
      if (changed) {
        try {
          localStorage.setItem("behafarin_admin_inventory_v1", JSON.stringify(updated));
        } catch {
          // Ignore storage error
        }
      }
      return updated;
    });
  }, [products]);

  const updateProductStock = (productId: string, delta: number) => {
    setStockMap((prev) => {
      const existing = prev[productId] || {
        currentStock: 5,
        minThreshold: 5,
        maxCapacity: 30,
        warehouseZone: "انبار مرکزی بهاریه",
        lastUpdated: "هم‌اکنون",
      };
      const nextStock = Math.max(0, Math.min(existing.maxCapacity, existing.currentStock + delta));
      const updated = {
        ...prev,
        [productId]: {
          ...existing,
          currentStock: nextStock,
          lastUpdated: "هم‌اکنون",
        },
      };
      try {
        localStorage.setItem("behafarin_admin_inventory_v1", JSON.stringify(updated));
      } catch {
        // Ignore storage error
      }
      return updated;
    });
  };

  const updateProductThreshold = (productId: string, newMinThreshold: number) => {
    const clamped = Math.max(1, Math.min(50, newMinThreshold));
    setStockMap((prev) => {
      const existing = prev[productId];
      if (!existing) return prev;
      const updated = {
        ...prev,
        [productId]: {
          ...existing,
          minThreshold: clamped,
          lastUpdated: "هم‌اکنون",
        },
      };
      try {
        localStorage.setItem("behafarin_admin_inventory_v1", JSON.stringify(updated));
      } catch {
        // Ignore
      }
      return updated;
    });
  };

  const applyGlobalThresholdToAll = (newGlobal: number) => {
    const clamped = Math.max(1, Math.min(50, newGlobal));
    setGlobalThreshold(clamped);
    setStockMap((prev) => {
      const updated: Record<string, StockRecord> = {};
      Object.keys(prev).forEach((k) => {
        updated[k] = {
          ...prev[k],
          minThreshold: clamped,
        };
      });
      try {
        localStorage.setItem("behafarin_admin_inventory_v1", JSON.stringify(updated));
      } catch {
        // Ignore
      }
      return updated;
    });
  };

  const enrichedItems = useMemo(() => {
    return products.map((product, idx) => {
      const rawRecord = stockMap[product.id] || getDefaultStockForProduct(product, idx);
      const effectiveThreshold = useGlobalThreshold ? globalThreshold : rawRecord.minThreshold;
      const record = { ...rawRecord, minThreshold: effectiveThreshold };
      const isCritical = record.currentStock <= 2;
      const isLow = record.currentStock < effectiveThreshold;
      const status: "critical" | "low" | "healthy" = isCritical
        ? "critical"
        : isLow
        ? "low"
        : "healthy";

      const fillPercent = Math.min(
        100,
        Math.round((record.currentStock / Math.max(1, record.maxCapacity)) * 100)
      );

      return {
        product,
        record,
        status,
        fillPercent,
      };
    });
  }, [products, stockMap, globalThreshold, useGlobalThreshold]);

  // Automated Low-Stock Watcher: triggers toast alert whenever a product falls below threshold
  useEffect(() => {
    if (!autoNotifyEnabled || enrichedItems.length === 0) return;

    if (!initialScanDoneRef.current) {
      initialScanDoneRef.current = true;
      const snapshot: Record<string, { stock: number; threshold: number }> = {};
      const lowItemsOnLoad = enrichedItems.filter(
        (item) => item.record.currentStock < item.record.minThreshold
      );
      enrichedItems.forEach((item) => {
        snapshot[item.product.id] = {
          stock: item.record.currentStock,
          threshold: item.record.minThreshold,
        };
      });
      previousStockSnapshotRef.current = snapshot;

      // Trigger automated toast for the most critical low-stock item on initial dashboard entry
      if (lowItemsOnLoad.length > 0) {
        const mostCritical = [...lowItemsOnLoad].sort(
          (a, b) => a.record.currentStock - b.record.currentStock
        )[0];
        pushInventoryToast(
          mostCritical.product,
          mostCritical.record.currentStock,
          mostCritical.record.minThreshold
        );
      }
      return;
    }

    const nextSnapshot: Record<string, { stock: number; threshold: number }> = {};
    enrichedItems.forEach(({ product, record }) => {
      const prev = previousStockSnapshotRef.current[product.id];
      nextSnapshot[product.id] = {
        stock: record.currentStock,
        threshold: record.minThreshold,
      };

      const isNowBelow = record.currentStock < record.minThreshold;
      const wasBelow = prev ? prev.stock < prev.threshold : false;
      const stockDecreased = prev ? record.currentStock < prev.stock : false;
      const thresholdIncreased = prev ? record.minThreshold > prev.threshold : false;

      if (isNowBelow && (!wasBelow || stockDecreased || thresholdIncreased)) {
        pushInventoryToast(product, record.currentStock, record.minThreshold);
      }
    });

    previousStockSnapshotRef.current = nextSnapshot;
  }, [enrichedItems, autoNotifyEnabled]);

  const lowAndCriticalItems = useMemo(
    () => enrichedItems.filter((item) => item.status === "critical" || item.status === "low"),
    [enrichedItems]
  );

  const filteredItems = useMemo(() => {
    if (filterMode === "low") {
      return enrichedItems.filter((i) => i.status === "low" || i.status === "critical");
    }
    if (filterMode === "critical") {
      return enrichedItems.filter((i) => i.status === "critical");
    }
    if (filterMode === "healthy") {
      return enrichedItems.filter((i) => i.status === "healthy");
    }
    return enrichedItems;
  }, [enrichedItems, filterMode]);

  const stats = useMemo(() => {
    const totalUnits = enrichedItems.reduce((acc, item) => acc + item.record.currentStock, 0);
    const healthyCount = enrichedItems.filter((item) => item.status === "healthy").length;
    const lowCount = enrichedItems.filter((item) => item.status === "low").length;
    const criticalCount = enrichedItems.filter((item) => item.status === "critical").length;
    return { totalUnits, healthyCount, lowCount, criticalCount };
  }, [enrichedItems]);

  return (
    <div className="bg-white dark:bg-[#112532] p-4 sm:p-7 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-sm space-y-6 relative min-w-0">
      {/* Floating Automated Low-Stock Toast Notification Stack */}
      {toastAlerts.length > 0 && (
        <div className="fixed bottom-24 md:bottom-6 left-3 right-3 sm:right-auto sm:left-6 z-50 flex flex-col gap-2.5 max-w-[calc(100vw-1.5rem)] sm:max-w-sm w-auto pointer-events-none">
          {toastAlerts.map((alert) => (
            <div
              key={alert.id}
              className={`pointer-events-auto p-4 rounded-2xl shadow-2xl border backdrop-blur-md flex items-start justify-between gap-3 animate-fade-in ${
                alert.severity === "critical"
                  ? "bg-[#1a0f14]/95 border-red-500/50 text-white"
                  : "bg-[#112532]/95 border-amber-500/50 text-white"
              }`}
            >
              <div className="flex items-start gap-3 min-w-0">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                    alert.severity === "critical"
                      ? "bg-red-500 text-white"
                      : "bg-amber-500 text-[#112532]"
                  }`}
                >
                  <BellRing className="w-5 h-5 animate-bounce" />
                </div>
                <div className="space-y-1 min-w-0 text-right">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[10px] font-black px-2 py-0.5 rounded-md ${
                        alert.severity === "critical"
                          ? "bg-red-500/25 text-red-300"
                          : "bg-amber-500/25 text-amber-300"
                      }`}
                    >
                      {alert.severity === "critical" ? "هشدار بحرانی موجودی" : "هشدار کمبود موجودی"}
                    </span>
                    <span className="text-[9px] font-mono text-slate-400">{alert.timestamp}</span>
                  </div>
                  <p className="text-xs font-extrabold text-white leading-snug">
                    {alert.productName}
                  </p>
                  <p className="text-[11px] text-slate-300">
                    موجودی به{" "}
                    <strong className="font-mono text-[#F4B044]">{alert.currentStock} عدد</strong>{" "}
                    کاهش یافت (حد مجاز تعیین‌شده:{" "}
                    <strong className="font-mono">{alert.threshold} عدد</strong>)
                  </p>
                  <div className="pt-1.5 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        updateProductStock(alert.productId, 5);
                        dismissToast(alert.id);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-[#E0680E] hover:bg-[#c6580a] text-white text-[10px] font-bold transition-colors cursor-pointer"
                    >
                      +۵ شارژ فوری انبار
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => dismissToast(alert.id)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
                title="بستن اعلان"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-[#E0680E]/15 text-[#E0680E] flex items-center justify-center shrink-0">
            <Boxes className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                پایش موجودی لحظه‌ای انبار و هشدارهای کمبود کالا
              </h3>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>زنده (Real-Time)</span>
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-[#88A5B7] font-light mt-0.5">
              کنترل موجودی فیزیکی انبار مرکزی شهرک صنعتی بهاریه، حد آستانه سفارش‌گذاری و شارژ سریع موجودی
            </p>
          </div>
        </div>

        {/* Filter Pills & CSV Export Button */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => downloadInventoryReportCsv(products)}
            className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
            title="دانلود فایل CSV موجودی لحظه‌ای کالاها و هشدارهای انبار"
          >
            <Download className="w-3.5 h-3.5" />
            <span>دانلود گزارش موجودی (CSV)</span>
          </button>

          <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 dark:bg-[#183142] p-1 rounded-xl border border-slate-200 dark:border-[#88A5B7]/20">
          <button
            type="button"
            onClick={() => setFilterMode("all")}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
              filterMode === "all"
                ? "bg-[#112532] dark:bg-[#E0680E] text-white shadow-sm"
                : "text-slate-600 dark:text-[#88A5B7] hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            همه کالاها ({enrichedItems.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterMode("low")}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1 cursor-pointer ${
              filterMode === "low"
                ? "bg-amber-500 text-[#112532] shadow-sm"
                : "text-slate-600 dark:text-[#88A5B7] hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <AlertTriangle className="w-3 h-3" />
            <span>کمبود موجودی ({stats.lowCount + stats.criticalCount})</span>
          </button>
          <button
            type="button"
            onClick={() => setFilterMode("critical")}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
              filterMode === "critical"
                ? "bg-red-600 text-white shadow-sm"
                : "text-slate-600 dark:text-[#88A5B7] hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            بحرانی ({stats.criticalCount})
          </button>
          <button
            type="button"
            onClick={() => setFilterMode("healthy")}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
              filterMode === "healthy"
                ? "bg-emerald-600 text-white shadow-sm"
                : "text-slate-600 dark:text-[#88A5B7] hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            نرمال ({stats.healthyCount})
          </button>
          </div>
        </div>
      </div>

      {/* Configurable Automated Notification & Threshold Bar */}
      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/25 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-[#E0680E]" />
            <span className="text-xs font-extrabold text-slate-900 dark:text-white">
              تنظیمات سیستم هشدار خودکار (Toast Notification):
            </span>
          </div>

          <button
            type="button"
            onClick={() => setAutoNotifyEnabled(!autoNotifyEnabled)}
            className={`px-3 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5 transition-all cursor-pointer border ${
              autoNotifyEnabled
                ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                : "bg-slate-200 dark:bg-slate-800 text-slate-500 border-slate-300 dark:border-slate-700"
            }`}
          >
            {autoNotifyEnabled ? (
              <>
                <BellRing className="w-3.5 h-3.5 animate-pulse" />
                <span>اعلان خودکار Toast: فعال</span>
              </>
            ) : (
              <>
                <BellOff className="w-3.5 h-3.5" />
                <span>اعلان خودکار: غیرفعال</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setUseGlobalThreshold(!useGlobalThreshold)}
            className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer border ${
              useGlobalThreshold
                ? "bg-[#E0680E]/15 text-[#E0680E] border-[#E0680E]/30"
                : "bg-white dark:bg-[#112532] text-slate-600 dark:text-[#88A5B7] border-slate-200 dark:border-[#88A5B7]/25"
            }`}
          >
            {useGlobalThreshold ? "حالت آستانه یکپارچه همه کالاها" : "حالت آستانه اختصاصی هر کالا"}
          </button>
        </div>

        {/* Threshold Number Control & Test Button */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-white dark:bg-[#112532] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-[#88A5B7]/30">
            <span className="text-[11px] font-bold text-slate-600 dark:text-[#88A5B7]">
              حد آستانه هشدار کمبود:
            </span>
            <button
              type="button"
              onClick={() => applyGlobalThresholdToAll(globalThreshold - 1)}
              className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-[#183142] hover:bg-[#E0680E] hover:text-white text-slate-700 dark:text-white flex items-center justify-center font-bold cursor-pointer"
              title="کاهش حد آستانه"
            >
              <Minus className="w-3 h-3" />
            </button>
            <input
              type="number"
              min={1}
              max={50}
              value={globalThreshold}
              onChange={(e) => applyGlobalThresholdToAll(Number(e.target.value) || 5)}
              className="w-12 text-center font-mono font-black text-xs bg-transparent text-slate-900 dark:text-white focus:outline-none"
            />
            <button
              type="button"
              onClick={() => applyGlobalThresholdToAll(globalThreshold + 1)}
              className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-[#183142] hover:bg-[#E0680E] hover:text-white text-slate-700 dark:text-white flex items-center justify-center font-bold cursor-pointer"
              title="افزایش حد آستانه"
            >
              <Plus className="w-3 h-3" />
            </button>
            <span className="text-[10px] text-slate-400">دستگاه</span>
          </div>

          <button
            type="button"
            onClick={() => {
              if (lowAndCriticalItems.length > 0) {
                lowAndCriticalItems.slice(0, 3).forEach((item) => {
                  pushInventoryToast(
                    item.product,
                    item.record.currentStock,
                    item.record.minThreshold
                  );
                });
              }
            }}
            className="px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#112532] text-[11px] font-extrabold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
          >
            <BellRing className="w-3.5 h-3.5" />
            <span>بررسی و ارسال اعلان کالاهای زیر حد مجاز</span>
          </button>
        </div>
      </div>

      {/* 4 Top Summary Display Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#183142] border border-slate-200/80 dark:border-[#88A5B7]/20 flex items-center justify-between gap-3 min-w-0">
          <div className="space-y-1 min-w-0">
            <span className="text-[11px] text-slate-500 dark:text-[#88A5B7] block">موجودی کل انبار</span>
            <span className="text-xl font-black text-slate-900 dark:text-white font-mono">
              {stats.totalUnits.toLocaleString("fa-IR")} دستگاه
            </span>
            <span className="text-[10px] text-slate-400 dark:text-[#88A5B7]/80 block">
              در {enrichedItems.length} ردیف کالایی فعال
            </span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-blue-500/15 text-blue-500 flex items-center justify-center shrink-0">
            <Package className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-emerald-500/5 dark:bg-emerald-950/20 border border-emerald-500/25 flex items-center justify-between gap-3 min-w-0">
          <div className="space-y-1 min-w-0">
            <span className="text-[11px] text-emerald-700 dark:text-emerald-300 font-semibold block">
              کالاهای با موجودی نرمال
            </span>
            <span className="text-xl font-black text-emerald-600 dark:text-emerald-400 font-mono">
              {stats.healthyCount.toLocaleString("fa-IR")} قلم کالا
            </span>
            <span className="text-[10px] text-emerald-600/80 dark:text-emerald-400/70 block">
              بالاتر از نقطه سفارش مجدد
            </span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-amber-500/5 dark:bg-amber-950/20 border border-amber-500/30 flex items-center justify-between gap-3 min-w-0">
          <div className="space-y-1 min-w-0">
            <span className="text-[11px] text-amber-700 dark:text-amber-300 font-semibold block">
              هشدار کمبود موجودی
            </span>
            <span className="text-xl font-black text-amber-600 dark:text-amber-400 font-mono">
              {stats.lowCount.toLocaleString("fa-IR")} قلم کالا
            </span>
            <span className="text-[10px] text-amber-600/80 dark:text-amber-400/70 block">
              کمتر از حداقل موجودی مجاز
            </span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-red-500/5 dark:bg-red-950/25 border border-red-500/30 flex items-center justify-between gap-3 min-w-0">
          <div className="space-y-1 min-w-0">
            <span className="text-[11px] text-red-700 dark:text-red-300 font-semibold block">
              وضعیت بحرانی (نیاز به شارژ فوری)
            </span>
            <span className="text-xl font-black text-red-600 dark:text-red-400 font-mono">
              {stats.criticalCount.toLocaleString("fa-IR")} قلم کالا
            </span>
            <span className="text-[10px] text-red-600/80 dark:text-red-400/70 block">
              موجودی ۲ عدد یا کمتر در انبار
            </span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-red-500/15 text-red-500 flex items-center justify-center shrink-0">
            <BellRing className="w-5 h-5 animate-bounce" />
          </div>
        </div>
      </div>

      {/* Low-Stock Alert Cards Banner */}
      {lowAndCriticalItems.length > 0 && (
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-l from-amber-500/10 via-red-500/10 to-transparent border border-amber-500/30 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-extrabold text-xs sm:text-sm">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>
                هشدارهای فعال انبار ({lowAndCriticalItems.length.toLocaleString("fa-IR")} کالا زیر حد آستانه مجاز)
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                lowAndCriticalItems.forEach((item) => {
                  const needed = Math.max(5, item.record.minThreshold - item.record.currentStock + 2);
                  updateProductStock(item.product.id, needed);
                });
              }}
              className="px-3 py-1.5 rounded-xl bg-[#E0680E] hover:bg-[#c6580a] text-white text-[11px] font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>شارژ خودکار همه اقلام کسری</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {lowAndCriticalItems.map(({ product, record, status }) => (
              <div
                key={`alert-${product.id}`}
                className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 ${
                  status === "critical"
                    ? "bg-red-500/10 border-red-500/35"
                    : "bg-amber-500/10 border-amber-500/30"
                }`}
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[9px] font-extrabold ${
                        status === "critical"
                          ? "bg-red-600 text-white"
                          : "bg-amber-500 text-[#112532]"
                      }`}
                    >
                      {status === "critical" ? "بحرانی" : "کمبود موجودی"}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500 dark:text-[#88A5B7] truncate">
                      {record.warehouseZone}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {product.persianName}
                  </p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 font-mono">
                    موجودی فعلی:{" "}
                    <strong className={status === "critical" ? "text-red-500" : "text-amber-500"}>
                      {record.currentStock} عدد
                    </strong>{" "}
                    (حداقل مجاز: {record.minThreshold} عدد)
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => updateProductStock(product.id, 5)}
                  className="px-3 py-2 rounded-xl bg-[#112532] dark:bg-[#E0680E] hover:opacity-90 text-white text-[11px] font-bold shrink-0 flex items-center gap-1 cursor-pointer shadow-sm"
                  title="افزودن ۵ دستگاه به موجودی انبار"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>شارژ (+۵)</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Real-Time Product Inventory Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredItems.map(({ product, record, status, fillPercent }) => (
          <div
            key={product.id}
            className={`p-4 rounded-2xl border transition-all flex flex-col justify-between gap-4 min-w-0 ${
              status === "critical"
                ? "bg-red-500/5 dark:bg-[#183142] border-red-500/40"
                : status === "low"
                ? "bg-amber-500/5 dark:bg-[#183142] border-amber-500/40"
                : "bg-slate-50 dark:bg-[#183142] border-slate-200/80 dark:border-[#88A5B7]/25"
            }`}
          >
            {/* Card Top */}
            <div className="space-y-2.5 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-lg bg-[#E0680E]/15 text-[#E0680E]">
                  {product.categoryLabel || product.category}
                </span>

                {status === "critical" && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-red-500/20 text-red-600 dark:text-red-400 border border-red-500/30">
                    <XCircle className="w-3 h-3" />
                    <span>موجودی بحرانی</span>
                  </span>
                )}
                {status === "low" && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                    <AlertTriangle className="w-3 h-3" />
                    <span>هشدار کمبود</span>
                  </span>
                )}
                {status === "healthy" && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>موجودی کافی</span>
                  </span>
                )}
              </div>

              <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white leading-snug line-clamp-2">
                {product.persianName}
              </h4>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-500 dark:text-[#88A5B7]">
                <span className="truncate min-w-0">موقعیت: {record.warehouseZone}</span>
                <span className="font-mono shrink-0">{product.capacity}</span>
              </div>
            </div>

            {/* Stock Gauge & Controls */}
            <div className="space-y-3 pt-2 border-t border-slate-200/60 dark:border-[#88A5B7]/15">
              <div className="flex items-baseline justify-between">
                <div className="space-y-0.5">
                  <span className="text-[10px] text-slate-400 dark:text-[#88A5B7] block">
                    موجودی لحظه‌ای انبار:
                  </span>
                  <div className="flex items-baseline gap-1.5">
                    <span
                      className={`text-lg font-black font-mono ${
                        status === "critical"
                          ? "text-red-600 dark:text-red-400"
                          : status === "low"
                          ? "text-amber-600 dark:text-amber-400"
                          : "text-emerald-600 dark:text-emerald-400"
                      }`}
                    >
                      {record.currentStock}
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-[#88A5B7]">
                      از {record.maxCapacity} دستگاه (حداقل مجاز: {record.minThreshold})
                    </span>
                  </div>
                </div>

                <span className="text-[10px] font-mono font-bold text-slate-500 dark:text-[#88A5B7]">
                  {fillPercent}%
                </span>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-[#0e1e29] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    status === "critical"
                      ? "bg-red-500"
                      : status === "low"
                      ? "bg-amber-500"
                      : "bg-emerald-500"
                  }`}
                  style={{ width: `${fillPercent}%` }}
                />
              </div>

              {/* Quick Stock Adjustment Buttons & Per-Product Threshold */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => updateProductStock(product.id, -1)}
                    disabled={record.currentStock <= 0}
                    className="w-7 h-7 rounded-lg bg-slate-200/80 dark:bg-[#112532] hover:bg-red-500/20 hover:text-red-500 text-slate-700 dark:text-slate-200 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40"
                    title="کاهش ۱ عدد از موجودی"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => updateProductStock(product.id, 1)}
                    className="w-7 h-7 rounded-lg bg-slate-200/80 dark:bg-[#112532] hover:bg-emerald-500/20 hover:text-emerald-500 text-slate-700 dark:text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
                    title="افزایش ۱ عدد به موجودی"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => updateProductStock(product.id, 5)}
                    className="px-2.5 py-1 rounded-lg bg-[#E0680E]/15 hover:bg-[#E0680E] text-[#E0680E] hover:text-white text-[10px] font-bold transition-colors cursor-pointer"
                  >
                    +۵ شارژ انبار
                  </button>
                </div>

                <div className="flex items-center gap-1 text-[10px] text-slate-500 dark:text-[#88A5B7]">
                  <span>آستانه هشدار:</span>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={record.minThreshold}
                    onChange={(e) => {
                      setUseGlobalThreshold(false);
                      updateProductThreshold(product.id, Number(e.target.value) || 5);
                    }}
                    className="w-11 px-1.5 py-0.5 rounded-md bg-white dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 text-center font-mono font-bold text-[10px] text-slate-900 dark:text-white"
                    title="تغییر حد آستانه هشدار این محصول"
                  />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
