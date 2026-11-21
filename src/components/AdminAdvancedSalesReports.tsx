import React, { useState, useMemo } from "react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import {
  PieChart as PieChartIcon,
  TrendingUp,
  Award,
  CalendarRange,
  DollarSign,
  ArrowUpRight,
  Layers,
  Sparkles,
  Download,
  FileSpreadsheet,
} from "lucide-react";
import { Order, Product } from "../types";
import { downloadSalesReportCsv, downloadSalesAndInventoryCsv } from "../utils/csvExport";

interface AdminAdvancedSalesReportsProps {
  orders: Order[];
  products: Product[];
}

interface CategoryShareItem {
  id: string;
  name: string;
  revenueMillion: number;
  unitsSold: number;
  color: string;
  sharePercent: number;
}

interface SeasonalComparisonItem {
  season: string;
  monthsLabel: string;
  currentYearMillion: number;
  previousYearMillion: number;
  netProfitMillion: number;
  growthPercent: number;
  topCategory: string;
  ordersCount: number;
}

const BASE_CATEGORY_SHARES: Omit<CategoryShareItem, "sharePercent">[] = [
  {
    id: "zent",
    name: "دستگاه‌های زنت (شمرون تاسیسات)",
    revenueMillion: 5480,
    unitsSold: 186,
    color: "#E0680E",
  },
  {
    id: "cooling",
    name: "سرمایش و چیلر تراکمی",
    revenueMillion: 3820,
    unitsSold: 112,
    color: "#0ea5e9",
  },
  {
    id: "heating",
    name: "گرمایش و پکیج چگالشی",
    revenueMillion: 2690,
    unitsSold: 148,
    color: "#F4B044",
  },
  {
    id: "water",
    name: "تصفیه آب و ممبران (RO)",
    revenueMillion: 1740,
    unitsSold: 167,
    color: "#10b981",
  },
  {
    id: "ventilation",
    name: "تهویه، هواساز و فن‌کویل",
    revenueMillion: 960,
    unitsSold: 64,
    color: "#6366f1",
  },
  {
    id: "automation",
    name: "ترموستات و هوشمندسازی",
    revenueMillion: 540,
    unitsSold: 95,
    color: "#a855f7",
  },
];

const BASE_SEASONAL_DATA: SeasonalComparisonItem[] = [
  {
    season: "فصل بهار",
    monthsLabel: "فروردین، اردیبهشت، خرداد",
    currentYearMillion: 2940,
    previousYearMillion: 2310,
    netProfitMillion: 840,
    growthPercent: 27.3,
    topCategory: "دستگاه زنت کوپل مستقیم و تصفیه آب RO",
    ordersCount: 121,
  },
  {
    season: "فصل تابستان",
    monthsLabel: "تیر، مرداد، شهریور",
    currentYearMillion: 4480,
    previousYearMillion: 3520,
    netProfitMillion: 1320,
    growthPercent: 27.2,
    topCategory: "مینی‌چیلر، زنت افقی و پد سلولزی",
    ordersCount: 179,
  },
  {
    season: "فصل پاییز",
    monthsLabel: "مهر، آبان، آذر",
    currentYearMillion: 3550,
    previousYearMillion: 2890,
    netProfitMillion: 995,
    growthPercent: 22.8,
    topCategory: "پکیج چگالشی، زنت چهارفصل و ترموستات وای‌فای",
    ordersCount: 148,
  },
  {
    season: "فصل زمستان",
    monthsLabel: "دی، بهمن، اسفند",
    currentYearMillion: 4260,
    previousYearMillion: 3490,
    netProfitMillion: 1210,
    growthPercent: 22.1,
    topCategory: "دیگ و پکیج گرمایشی، کویل آبگرم و تصفیه آب",
    ordersCount: 173,
  },
];

export default function AdminAdvancedSalesReports({
  orders,
  products,
}: AdminAdvancedSalesReportsProps) {
  const [pieMetric, setPieMetric] = useState<"revenue" | "units">("revenue");
  const [selectedSeasonIndex, setSelectedSeasonIndex] = useState<number | null>(null);

  // Enrich category shares with live orders
  const categoryData: CategoryShareItem[] = useMemo(() => {
    const list = BASE_CATEGORY_SHARES.map((c) => ({ ...c }));

    orders.forEach((ord) => {
      const orderMillion = Math.max(1, Math.round((ord.totalAmount || 0) / 1_000_000));
      const qty = ord.items?.reduce((acc, i) => acc + (i.quantity || 1), 0) || 1;
      list[0].revenueMillion += Math.round(orderMillion * 0.5);
      list[0].unitsSold += Math.max(1, Math.floor(qty / 2));
      list[3].revenueMillion += Math.round(orderMillion * 0.5);
      list[3].unitsSold += Math.max(1, Math.ceil(qty / 2));
    });

    const totalMetric = list.reduce(
      (sum, item) => sum + (pieMetric === "revenue" ? item.revenueMillion : item.unitsSold),
      0
    );

    return list.map((item) => {
      const val = pieMetric === "revenue" ? item.revenueMillion : item.unitsSold;
      return {
        ...item,
        sharePercent: Math.round((val / Math.max(1, totalMetric)) * 1000) / 10,
      };
    });
  }, [orders, pieMetric]);

  // Enrich seasonal comparison with live orders
  const seasonalData: SeasonalComparisonItem[] = useMemo(() => {
    const cloned = BASE_SEASONAL_DATA.map((s) => ({ ...s }));
    const extraOrdersMillion = orders.reduce(
      (sum, o) => sum + Math.round((o.totalAmount || 0) / 1_000_000),
      0
    );
    if (extraOrdersMillion > 0 && cloned[1]) {
      cloned[1].currentYearMillion += extraOrdersMillion;
      cloned[1].netProfitMillion += Math.round(extraOrdersMillion * 0.28);
      cloned[1].ordersCount += orders.length;
    }
    return cloned;
  }, [orders]);

  const totals = useMemo(() => {
    const totalCurrentYear = seasonalData.reduce((acc, s) => acc + s.currentYearMillion, 0);
    const totalPrevYear = seasonalData.reduce((acc, s) => acc + s.previousYearMillion, 0);
    const totalProfit = seasonalData.reduce((acc, s) => acc + s.netProfitMillion, 0);
    const overallGrowth =
      Math.round(((totalCurrentYear - totalPrevYear) / Math.max(1, totalPrevYear)) * 1000) / 10;
    const bestSeason = seasonalData.reduce(
      (max, cur) => (cur.currentYearMillion > max.currentYearMillion ? cur : max),
      seasonalData[0]
    );
    const topCat = categoryData[0];

    return {
      totalCurrentYear,
      totalPrevYear,
      totalProfit,
      overallGrowth,
      bestSeason,
      topCat,
    };
  }, [seasonalData, categoryData]);

  return (
    <div className="bg-white dark:bg-[#112532] p-4 sm:p-7 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-sm space-y-8 min-w-0">
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#E0680E] to-[#F4B044] text-white flex items-center justify-center shadow-lg shadow-[#E0680E]/25 shrink-0">
            <PieChartIcon className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-xl font-black text-slate-900 dark:text-white">
                گزارشات فروش پیشرفته و تحلیل درآمدهای فصلی
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#E0680E]/15 text-[#E0680E]">
                BI Analytics
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-[#88A5B7] font-light mt-0.5">
              سهم بازار دسته‌بندی محصولات پرفروش (نمودار دایره‌ای) و مقایسه تطبیقی درآمد و سود چهار فصل سال
            </p>
          </div>
        </div>

        {/* Metric Switcher & CSV Export Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => downloadSalesReportCsv(orders)}
            className="px-3.5 py-2 rounded-xl bg-[#112532] dark:bg-[#183142] hover:bg-[#1e3d52] text-white border border-[#88A5B7]/30 text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
            title="دانلود گزارش فروش و آمار فصلی در قالب CSV"
          >
            <Download className="w-3.5 h-3.5 text-[#F4B044]" />
            <span>دانلود گزارش فروش (CSV)</span>
          </button>

          <button
            type="button"
            onClick={() => downloadSalesAndInventoryCsv(orders, products)}
            className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
            title="دانلود فایل CSV جامع فروش و موجودی کالاهای انبار"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>دانلود جامع فروش و موجودی (CSV)</span>
          </button>

          <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 dark:bg-[#183142] p-1 rounded-xl border border-slate-200 dark:border-[#88A5B7]/20">
          <button
            type="button"
            onClick={() => setPieMetric("revenue")}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              pieMetric === "revenue"
                ? "bg-[#E0680E] text-white shadow-sm"
                : "text-slate-600 dark:text-[#88A5B7] hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <DollarSign className="w-3.5 h-3.5" />
            <span>سهم بر اساس مبلغ درآمد</span>
          </button>
          <button
            type="button"
            onClick={() => setPieMetric("units")}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              pieMetric === "units"
                ? "bg-[#E0680E] text-white shadow-sm"
                : "text-slate-600 dark:text-[#88A5B7] hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>سهم بر اساس تعداد فروش</span>
          </button>
          </div>
        </div>
      </div>

      {/* Top 4 Executive KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#183142] border border-slate-200/80 dark:border-[#88A5B7]/20 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-slate-500 dark:text-[#88A5B7]">پرفروش‌ترین دسته‌بندی</span>
            <Award className="w-4 h-4 text-[#E0680E]" />
          </div>
          <p className="text-sm font-black text-slate-900 dark:text-white truncate">
            {totals.topCat?.name}
          </p>
          <span className="text-[11px] font-mono font-bold text-[#E0680E] block">
            {totals.topCat?.sharePercent}% از کل فروش مجموعه
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#183142] border border-slate-200/80 dark:border-[#88A5B7]/20 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-slate-500 dark:text-[#88A5B7]">پردرآمدترین فصل سال</span>
            <CalendarRange className="w-4 h-4 text-[#0ea5e9]" />
          </div>
          <p className="text-sm font-black text-slate-900 dark:text-white">
            {totals.bestSeason?.season} ({totals.bestSeason?.currentYearMillion.toLocaleString("fa-IR")} م.ت)
          </p>
          <span className="text-[11px] font-mono font-bold text-emerald-500 block">
            +{totals.bestSeason?.growthPercent}% رشد نسبت به سال قبل
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#183142] border border-slate-200/80 dark:border-[#88A5B7]/20 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-slate-500 dark:text-[#88A5B7]">درآمد تجمعی ۴ فصل</span>
            <TrendingUp className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-sm font-black text-slate-900 dark:text-white font-mono">
            {totals.totalCurrentYear.toLocaleString("fa-IR")} میلیون تومان
          </p>
          <span className="text-[11px] font-mono font-bold text-emerald-500 flex items-center gap-0.5">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>+{totals.overallGrowth}% بالاتر از دوره مشابه ({totals.totalPrevYear.toLocaleString("fa-IR")} م.ت)</span>
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#183142] border border-slate-200/80 dark:border-[#88A5B7]/20 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-slate-500 dark:text-[#88A5B7]">سود خالص تجمعی چهار فصل</span>
            <Sparkles className="w-4 h-4 text-[#F4B044]" />
          </div>
          <p className="text-sm font-black text-[#F4B044] font-mono">
            {totals.totalProfit.toLocaleString("fa-IR")} میلیون تومان
          </p>
          <span className="text-[11px] text-slate-400 dark:text-[#88A5B7] block">
            حاشیه سود میانگین: ۲۸.۶٪
          </span>
        </div>
      </div>

      {/* Main Two-Column Charts Grid: 1) PieChart Categories + 2) Seasonal Revenue Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch min-w-0">
        {/* Left/Right Col 1: Pie Chart of Top-Selling Product Categories (5 cols) */}
        <div className="lg:col-span-5 min-w-0 p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/25 flex flex-col justify-between space-y-4">
          <div className="space-y-1">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <PieChartIcon className="w-4 h-4 text-[#E0680E] shrink-0" />
              <span>نمودار دایره‌ای دسته‌بندی محصولات پرفروش</span>
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-[#88A5B7]">
              تفکیک سهم فروش هر گروه از تجهیزات ({pieMetric === "revenue" ? "بر اساس میلیون تومان" : "بر اساس تعداد دستگاه"})
            </p>
          </div>

          {/* Recharts PieChart */}
          <div className="w-full min-w-0 h-[clamp(220px,30dvh,280px)]" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey={pieMetric === "revenue" ? "revenueMillion" : "unitsSold"}
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius="52%"
                  outerRadius="82%"
                  paddingAngle={3}
                  stroke="none"
                >
                  {categoryData.map((entry) => (
                    <Cell key={entry.id} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0e1e29",
                    borderColor: "rgba(136, 165, 183, 0.3)",
                    borderRadius: "14px",
                    color: "#fff",
                    direction: "rtl",
                    textAlign: "right",
                    fontFamily: "Vazirmatn",
                    fontSize: "12px",
                  }}
                  formatter={(value: any, name: any) => {
                    if (pieMetric === "revenue") {
                      return [`${Number(value).toLocaleString("fa-IR")} میلیون تومان`, name];
                    }
                    return [`${Number(value).toLocaleString("fa-IR")} دستگاه`, name];
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Category Breakdown Legend & Share List */}
          <div className="space-y-2 pt-2 border-t border-slate-200/70 dark:border-[#88A5B7]/15">
            {categoryData.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between text-xs py-1.5 px-2.5 rounded-xl bg-white/70 dark:bg-[#112532]/70 border border-slate-200/50 dark:border-[#88A5B7]/15"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{ backgroundColor: cat.color }}
                  />
                  <span className="font-bold text-slate-800 dark:text-slate-200 truncate text-[11px]">
                    {cat.name}
                  </span>
                </div>

                <div className="flex items-center gap-2.5 shrink-0 font-mono text-[11px]">
                  <span className="text-slate-500 dark:text-[#88A5B7]">
                    {pieMetric === "revenue"
                      ? `${cat.revenueMillion.toLocaleString("fa-IR")} م.ت`
                      : `${cat.unitsSold.toLocaleString("fa-IR")} عدد`}
                  </span>
                  <span
                    className="px-2 py-0.5 rounded-md font-black text-[10px]"
                    style={{
                      backgroundColor: `${cat.color}20`,
                      color: cat.color,
                    }}
                  >
                    {cat.sharePercent}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Col 2: Seasonal Revenue Comparison Chart (7 cols) */}
        <div className="lg:col-span-7 min-w-0 p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-[#183142] border border-slate-200 dark:border-[#88A5B7]/25 flex flex-col justify-between space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="space-y-1">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <CalendarRange className="w-4 h-4 text-[#F4B044] shrink-0" />
                <span>نمودار مقایسه درآمدهای فصلی (بهار، تابستان، پاییز، زمستان)</span>
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-[#88A5B7]">
                مقایسه درآمد سال جاری با سال گذشته و روند سود خالص هر فصل (به میلیون تومان)
              </p>
            </div>
          </div>

          {/* Recharts Seasonal ComposedChart */}
          <div className="w-full min-w-0 h-[clamp(230px,32dvh,340px)] pt-2" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={seasonalData}
                margin={{ top: 10, right: 10, left: 0, bottom: 5 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#88A5B7"
                  strokeOpacity={0.2}
                  vertical={false}
                />
                <XAxis
                  dataKey="season"
                  tick={{ fill: "#88A5B7", fontSize: 12, fontFamily: "Vazirmatn" }}
                  axisLine={{ stroke: "#88A5B7", strokeOpacity: 0.3 }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "#88A5B7", fontSize: 11, fontFamily: "JetBrains Mono" }}
                  axisLine={false}
                  tickLine={false}
                  unit=" M"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0e1e29",
                    borderColor: "rgba(136, 165, 183, 0.3)",
                    borderRadius: "16px",
                    color: "#fff",
                    direction: "rtl",
                    textAlign: "right",
                    fontFamily: "Vazirmatn",
                    fontSize: "12px",
                  }}
                  formatter={(value: any, name: any) => [
                    `${Number(value).toLocaleString("fa-IR")} میلیون تومان`,
                    name,
                  ]}
                />
                <Legend
                  wrapperStyle={{
                    paddingTop: "12px",
                    fontFamily: "Vazirmatn",
                    fontSize: "12px",
                  }}
                />
                <Bar
                  dataKey="previousYearMillion"
                  name="درآمد سال گذشته"
                  fill="#64748b"
                  radius={[6, 6, 0, 0]}
                  barSize={26}
                />
                <Bar
                  dataKey="currentYearMillion"
                  name="درآمد سال جاری"
                  fill="#E0680E"
                  radius={[6, 6, 0, 0]}
                  barSize={26}
                />
                <Line
                  type="monotone"
                  dataKey="netProfitMillion"
                  name="سود خالص فصل"
                  stroke="#10b981"
                  strokeWidth={3}
                  dot={{ r: 5, fill: "#10b981", strokeWidth: 2, stroke: "#112532" }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          {/* 4 Seasonal Cards Breakdown */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200/70 dark:border-[#88A5B7]/15">
            {seasonalData.map((s, idx) => (
              <div
                key={s.season}
                onClick={() => setSelectedSeasonIndex(selectedSeasonIndex === idx ? null : idx)}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                  selectedSeasonIndex === idx
                    ? "bg-[#E0680E]/10 border-[#E0680E]"
                    : "bg-white/80 dark:bg-[#112532]/80 border-slate-200/60 dark:border-[#88A5B7]/20 hover:border-[#E0680E]/40"
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div>
                    <span className="font-extrabold text-xs text-slate-900 dark:text-white block">
                      {s.season}
                    </span>
                    <span className="text-[10px] text-slate-400 dark:text-[#88A5B7]">
                      {s.monthsLabel}
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-black bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                    +{s.growthPercent}% رشد
                  </span>
                </div>

                <div className="flex items-center justify-between text-[11px] font-mono pt-1.5 border-t border-slate-100 dark:border-[#88A5B7]/10">
                  <span className="text-slate-500 dark:text-[#88A5B7]">
                    درآمد:{" "}
                    <strong className="text-slate-900 dark:text-white">
                      {s.currentYearMillion.toLocaleString("fa-IR")} م.ت
                    </strong>
                  </span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                    سود: {s.netProfitMillion.toLocaleString("fa-IR")} م.ت
                  </span>
                </div>

                <p className="text-[10px] text-slate-500 dark:text-[#88A5B7] mt-1.5 truncate">
                  پرفروش‌ترین: <span className="text-[#E0680E] font-semibold">{s.topCategory}</span>
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
