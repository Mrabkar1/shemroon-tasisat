import { Order, Product } from "../types";

interface InventoryRecord {
  currentStock: number;
  minThreshold: number;
  maxCapacity: number;
  warehouseZone: string;
  lastUpdated: string;
}

const DEFAULT_PRESET_STOCKS: Record<
  string,
  { current: number; min: number; max: number; zone: string }
> = {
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

function escapeCsvCell(val: string | number | boolean | null | undefined): string {
  const raw = String(val ?? "");
  const neutralized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  const escaped = neutralized.replace(/"/g, '""');
  return `"${escaped}"`;
}

function triggerCsvDownload(csvRows: string[][], filenamePrefix: string): void {
  // Include UTF-8 BOM (\uFEFF) so Microsoft Excel opens Persian characters properly
  const csvString =
    "\uFEFF" + csvRows.map((row) => row.map((cell) => escapeCsvCell(cell)).join(",")).join("\r\n");

  const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  const dateSlug = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.setAttribute("download", `${filenamePrefix}-${dateSlug}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}

function getSavedInventoryMap(): Record<string, InventoryRecord> {
  try {
    const saved = localStorage.getItem("behafarin_admin_inventory_v1");
    if (saved) return JSON.parse(saved);
  } catch {
    // Ignore
  }
  return {};
}

export function buildInventoryRows(products: Product[]): string[][] {
  const savedMap = getSavedInventoryMap();
  const rows: string[][] = [
    [
      "کد محصول",
      "نام محصول",
      "دسته‌بندی",
      "برند",
      "ظرفیت / مشخصه",
      "قیمت واحد (تومان)",
      "موجودی فعلی (دستگاه)",
      "حداقل موجودی مجاز",
      "حداکثر ظرفیت انبارش",
      "وضعیت موجودی",
      "موقعیت انبار",
      "ارزش ریالی موجودی (تومان)",
    ],
  ];

  products.forEach((p, idx) => {
    const preset = DEFAULT_PRESET_STOCKS[p.id];
    const rec = savedMap[p.id] || {
      currentStock: preset ? preset.current : idx % 3 === 0 ? 3 : 10,
      minThreshold: preset ? preset.min : 5,
      maxCapacity: preset ? preset.max : 30,
      warehouseZone: preset ? preset.zone : "انبار مرکزی شهرک صنعتی بهاریه",
      lastUpdated: "امروز",
    };

    const statusLabel =
      rec.currentStock <= 2
        ? "بحرانی (نیاز به شارژ فوری)"
        : rec.currentStock < rec.minThreshold
        ? "هشدار کمبود موجودی"
        : "موجودی کافی (نرمال)";

    const unitPrice = p.price > 100000000 ? 0 : p.price;
    const totalValue = unitPrice * rec.currentStock;

    rows.push([
      p.id,
      p.persianName,
      p.categoryLabel || p.category,
      p.brand,
      p.capacity,
      unitPrice > 0 ? unitPrice.toString() : "استعلامی پروژه",
      rec.currentStock.toString(),
      rec.minThreshold.toString(),
      rec.maxCapacity.toString(),
      statusLabel,
      rec.warehouseZone,
      totalValue > 0 ? totalValue.toString() : "استعلامی",
    ]);
  });

  return rows;
}

export function buildSalesRows(orders: Order[]): string[][] {
  const rows: string[][] = [
    [
      "کد سفارش / فاکتور",
      "نام خریدار",
      "کد ملی",
      "شماره تماس",
      "آدرس پروژه",
      "تعداد اقلام",
      "شرح اقلام سفارش",
      "مبلغ کل فاکتور (تومان)",
      "وضعیت سفارش",
      "تاریخ ثبت",
    ],
  ];

  orders.forEach((ord) => {
    const statusLabel =
      ord.status === "pending_review"
        ? "در انتظار بررسی مالی"
        : ord.status === "in_production"
        ? "در خط تولید / ساخت"
        : ord.status === "shipped"
        ? "ارسال‌شده به پروژه"
        : "تحویل شده";

    const itemsSummary = (ord.items || [])
      .map((item) => `${item.persianName} (${item.quantity} عدد)`)
      .join(" | ");

    const totalQty = (ord.items || []).reduce((acc, i) => acc + (i.quantity || 1), 0);

    rows.push([
      ord.id,
      ord.buyerName,
      ord.nationalId || "-",
      ord.phone,
      ord.address || "-",
      totalQty.toString(),
      itemsSummary,
      (ord.totalAmount || 0).toString(),
      statusLabel,
      ord.createdAt,
    ]);
  });

  return rows;
}

export function buildSeasonalAndMonthlySummaryRows(): string[][] {
  return [
    ["بخش گزارش تحلیلی فروش فصلی و ماهانه"],
    ["فصل", "ماه‌های فصل", "درآمد سال جاری (میلیون تومان)", "درآمد سال قبل (میلیون تومان)", "سود خالص فصل (میلیون تومان)", "درصد رشد فصلی (%)", "پرفروش‌ترین گروه کالایی"],
    ["فصل بهار", "فروردین، اردیبهشت، خرداد", "2940", "2310", "840", "+27.3%", "دستگاه زنت کوپل مستقیم و تصفیه آب RO"],
    ["فصل تابستان", "تیر، مرداد، شهریور", "4480", "3520", "1320", "+27.2%", "مینی‌چیلر، زنت افقی و پد سلولزی"],
    ["فصل پاییز", "مهر، آبان، آذر", "3550", "2890", "995", "+22.8%", "پکیج چگالشی، زنت چهارفصل و ترموستات وای‌فای"],
    ["فصل زمستان", "دی، بهمن، اسفند", "4260", "3490", "1210", "+22.1%", "دیگ و پکیج گرمایشی، کویل آبگرم و تصفیه آب"],
  ];
}

export function downloadInventoryReportCsv(products: Product[]): void {
  const rows = buildInventoryRows(products);
  triggerCsvDownload(rows, "shemron-inventory-report");
}

export function downloadSalesReportCsv(orders: Order[]): void {
  const salesRows = buildSalesRows(orders);
  const seasonalRows = buildSeasonalAndMonthlySummaryRows();
  const combined = [...salesRows, [], ...seasonalRows];
  triggerCsvDownload(combined, "shemron-sales-report");
}

export function downloadSalesAndInventoryCsv(orders: Order[], products: Product[]): void {
  const headerSection = [
    ["گزارش جامع فروش، سفارشات و موجودی لحظه‌ای انبار - مجموعه شمرون تاسیسات"],
    ["تاریخ صدور گزارش:", new Date().toLocaleDateString("fa-IR"), "تعداد کل سفارشات:", String(orders.length), "تعداد اقلام کاتالوگ:", String(products.length)],
    [],
    ["=== بخش اول: گزارش موجودی لحظه‌ای کالاها و هشدارهای انبار ==="],
  ];

  const inventoryRows = buildInventoryRows(products);
  const salesHeader = [
    [],
    ["=== بخش دوم: گزارش تفصیلی فروش و پیش‌فاکتورهای مشتریان ==="],
  ];
  const salesRows = buildSalesRows(orders);
  const seasonalHeader = [
    [],
    ["=== بخش سوم: خلاصه عملکرد فروش فصلی و دسته‌بندی‌های پرفروش ==="],
  ];
  const seasonalRows = buildSeasonalAndMonthlySummaryRows();

  const allRows = [
    ...headerSection,
    ...inventoryRows,
    ...salesHeader,
    ...salesRows,
    ...seasonalHeader,
    ...seasonalRows,
  ];

  triggerCsvDownload(allRows, "shemron-sales-and-inventory-full");
}
