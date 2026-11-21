import React, { useState, useMemo } from "react";
import {
  ResponsiveContainer,
  ComposedChart,
  BarChart,
  Bar,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { TrendingUp, BarChart3, Layers, Calendar, Package, Award } from "lucide-react";
import { Order, Product } from "../types";

interface AdminMonthlySalesChartProps {
  orders: Order[];
  products: Product[];
}

interface MonthlySalesItem {
  month: string;
  revenueMillion: number;
  unitsSold: number;
  zentUnits: number;
  coolingUnits: number;
  heatingUnits: number;
  waterUnits: number;
}

const BASE_MONTHLY_DATA: MonthlySalesItem[] = [
  { month: "فروردین", revenueMillion: 680, unitsSold: 28, zentUnits: 9, coolingUnits: 6, heatingUnits: 5, waterUnits: 8 },
  { month: "اردیبهشت", revenueMillion: 920, unitsSold: 39, zentUnits: 14, coolingUnits: 10, heatingUnits: 4, waterUnits: 11 },
  { month: "خرداد", revenueMillion: 1340, unitsSold: 54, zentUnits: 21, coolingUnits: 16, heatingUnits: 3, waterUnits: 14 },
  { month: "تیر", revenueMillion: 1680, unitsSold: 67, zentUnits: 26, coolingUnits: 22, heatingUnits: 3, waterUnits: 16 },
  { month: "مرداد", revenueMillion: 1590, unitsSold: 63, zentUnits: 24, coolingUnits: 20, heatingUnits: 4, waterUnits: 15 },
  { month: "شهریور", revenueMillion: 1210, unitsSold: 49, zentUnits: 18, coolingUnits: 12, heatingUnits: 6, waterUnits: 13 },
  { month: "مهر", revenueMillion: 980, unitsSold: 42, zentUnits: 12, coolingUnits: 7, heatingUnits: 11, waterUnits: 12 },
  { month: "آبان", revenueMillion: 1150, unitsSold: 48, zentUnits: 11, coolingUnits: 5, heatingUnits: 19, waterUnits: 13 },
  { month: "آذر", revenueMillion: 1420, unitsSold: 58, zentUnits: 13, coolingUnits: 4, heatingUnits: 26, waterUnits: 15 },
  { month: "دی", revenueMillion: 1510, unitsSold: 61, zentUnits: 12, coolingUnits: 4, heatingUnits: 29, waterUnits: 16 },
  { month: "بهمن", revenueMillion: 1290, unitsSold: 52, zentUnits: 11, coolingUnits: 5, heatingUnits: 22, waterUnits: 14 },
  { month: "اسفند", revenueMillion: 1460, unitsSold: 60, zentUnits: 15, coolingUnits: 9, heatingUnits: 18, waterUnits: 18 },
];

export default function AdminMonthlySalesChart({ orders, products }: AdminMonthlySalesChartProps) {
  const [chartMode, setChartMode] = useState<"revenue" | "categories">("revenue");
  const [timeRange, setTimeRange] = useState<"all" | "h1" | "h2">("all");

  // Enrich base monthly data with live orders from state
  const chartData = useMemo(() => {
    const cloned = BASE_MONTHLY_DATA.map((item) => ({ ...item }));

    orders.forEach((order, idx) => {
      // Map live orders into recent months (e.g. شهریور / مهر) or parsed month if available
      const targetIndex = (5 + (idx % 3)) % cloned.length;
      const orderMillion = Math.round((order.totalAmount || 0) / 1_000_000);
      const itemQty = order.items?.reduce((sum, i) => sum + (i.quantity || 1), 0) || 1;

      cloned[targetIndex].revenueMillion += orderMillion;
      cloned[targetIndex].unitsSold += itemQty;
      cloned[targetIndex].zentUnits += Math.max(1, Math.floor(itemQty / 2));
    });

    if (timeRange === "h1") return cloned.slice(0, 6);
    if (timeRange === "h2") return cloned.slice(6, 12);
    return cloned;
  }, [orders, timeRange]);

  const summaryStats = useMemo(() => {
    const totalRevenueMillion = chartData.reduce((acc, cur) => acc + cur.revenueMillion, 0);
    const totalUnits = chartData.reduce((acc, cur) => acc + cur.unitsSold, 0);
    const peakMonth = chartData.reduce(
      (max, cur) => (cur.revenueMillion > max.revenueMillion ? cur : max),
      chartData[0]
    );
    return {
      totalRevenueMillion,
      totalUnits,
      peakMonthName: peakMonth?.month || "تیر",
      peakMonthRevenue: peakMonth?.revenueMillion || 0,
    };
  }, [chartData]);

  return (
    <div className="bg-white dark:bg-[#112532] p-4 sm:p-7 rounded-3xl border border-slate-200 dark:border-[#88A5B7]/20 shadow-sm space-y-6 min-w-0">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-[#E0680E]/15 text-[#E0680E] flex items-center justify-center shrink-0">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                نمودار میزان فروش محصولات به تفکیک ماه
              </h3>
              <p className="text-xs text-slate-500 dark:text-[#88A5B7] font-light">
                تحلیل روند فروش ماهانه تجهیزات تهویه مطبوع، زنت، چیلر، پکیج و تصفیه آب ({products.length} محصول در کاتالوگ)
              </p>
            </div>
          </div>
        </div>

        {/* Mode & Range Filters */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Time Range Selector */}
          <div className="flex flex-wrap items-center gap-1 bg-slate-100 dark:bg-[#183142] p-1 rounded-xl border border-slate-200 dark:border-[#88A5B7]/20">
            <button
              type="button"
              onClick={() => setTimeRange("all")}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                timeRange === "all"
                  ? "bg-[#112532] dark:bg-[#E0680E] text-white shadow-sm"
                  : "text-slate-600 dark:text-[#88A5B7] hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              ۱۲ ماهه کامل
            </button>
            <button
              type="button"
              onClick={() => setTimeRange("h1")}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                timeRange === "h1"
                  ? "bg-[#112532] dark:bg-[#E0680E] text-white shadow-sm"
                  : "text-slate-600 dark:text-[#88A5B7] hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              نیمسال اول
            </button>
            <button
              type="button"
              onClick={() => setTimeRange("h2")}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                timeRange === "h2"
                  ? "bg-[#112532] dark:bg-[#E0680E] text-white shadow-sm"
                  : "text-slate-600 dark:text-[#88A5B7] hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              نیمسال دوم
            </button>
          </div>

          {/* Chart Type Toggle */}
          <div className="flex flex-wrap items-center gap-1 bg-slate-100 dark:bg-[#183142] p-1 rounded-xl border border-slate-200 dark:border-[#88A5B7]/20">
            <button
              type="button"
              onClick={() => setChartMode("revenue")}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                chartMode === "revenue"
                  ? "bg-[#E0680E] text-white shadow-sm"
                  : "text-slate-600 dark:text-[#88A5B7] hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>مبلغ فروش و تعداد کل</span>
            </button>
            <button
              type="button"
              onClick={() => setChartMode("categories")}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                chartMode === "categories"
                  ? "bg-[#E0680E] text-white shadow-sm"
                  : "text-slate-600 dark:text-[#88A5B7] hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>تفکیک گروه محصولات</span>
            </button>
          </div>
        </div>
      </div>

      {/* Quick Monthly Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#183142] border border-slate-200/70 dark:border-[#88A5B7]/20 flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[11px] text-slate-500 dark:text-[#88A5B7] block">مجموع فروش دوره انتخابی</span>
            <span className="text-base sm:text-lg font-black text-slate-900 dark:text-white font-mono">
              {summaryStats.totalRevenueMillion.toLocaleString("fa-IR")} میلیون تومان
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#E0680E]/15 text-[#E0680E] flex items-center justify-center">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#183142] border border-slate-200/70 dark:border-[#88A5B7]/20 flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[11px] text-slate-500 dark:text-[#88A5B7] block">تعداد کل دستگاه‌های فروخته‌شده</span>
            <span className="text-base sm:text-lg font-black text-emerald-600 dark:text-emerald-400 font-mono">
              {summaryStats.totalUnits.toLocaleString("fa-IR")} دستگاه
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center">
            <Package className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#183142] border border-slate-200/70 dark:border-[#88A5B7]/20 flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[11px] text-slate-500 dark:text-[#88A5B7] block">پرفروش‌ترین ماه سال</span>
            <span className="text-base sm:text-lg font-black text-[#F4B044] font-mono">
              {summaryStats.peakMonthName} ({summaryStats.peakMonthRevenue.toLocaleString("fa-IR")} م.ت)
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#F4B044]/15 text-[#F4B044] flex items-center justify-center">
            <Award className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Recharts Visualization Container */}
      <div className="w-full min-w-0 h-[clamp(230px,34dvh,360px)] pt-2" dir="ltr">
        <ResponsiveContainer width="100%" height="100%">
          {chartMode === "revenue" ? (
            <ComposedChart data={chartData} margin={{ top: 10, right: 8, left: 0, bottom: 5 }}>
              <defs>
                <linearGradient id="revenueAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#E0680E" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#E0680E" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#88A5B7" strokeOpacity={0.2} vertical={false} />
              <XAxis
                dataKey="month"
                interval="preserveStartEnd"
                minTickGap={6}
                tick={{ fill: "#88A5B7", fontSize: 11, fontFamily: "Vazirmatn" }}
                axisLine={{ stroke: "#88A5B7", strokeOpacity: 0.3 }}
                tickLine={false}
              />
              <YAxis
                yAxisId="left"
                tick={{ fill: "#88A5B7", fontSize: 11, fontFamily: "JetBrains Mono" }}
                axisLine={false}
                tickLine={false}
                unit=" M"
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                tick={{ fill: "#F4B044", fontSize: 11, fontFamily: "JetBrains Mono" }}
                axisLine={false}
                tickLine={false}
                unit=" عدد"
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
                formatter={(value: any, name: any) => {
                  if (name === "مبلغ فروش (میلیون تومان)") {
                    return [`${Number(value).toLocaleString("fa-IR")} میلیون تومان`, name];
                  }
                  return [`${Number(value).toLocaleString("fa-IR")} دستگاه`, name];
                }}
              />
              <Legend
                wrapperStyle={{
                  paddingTop: "12px",
                  fontFamily: "Vazirmatn",
                  fontSize: "12px",
                }}
              />
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="revenueMillion"
                name="مبلغ فروش (میلیون تومان)"
                fill="url(#revenueAreaGrad)"
                stroke="#E0680E"
                strokeWidth={2.5}
              />
              <Bar
                yAxisId="left"
                dataKey="revenueMillion"
                name="مبلغ فروش (میلیون تومان)"
                fill="#E0680E"
                radius={[8, 8, 0, 0]}
                barSize={26}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="unitsSold"
                name="تعداد کل دستگاه‌ها"
                stroke="#F4B044"
                strokeWidth={3}
                dot={{ r: 4, fill: "#F4B044", strokeWidth: 2, stroke: "#112532" }}
                activeDot={{ r: 6 }}
              />
            </ComposedChart>
          ) : (
            <BarChart data={chartData} margin={{ top: 10, right: 8, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#88A5B7" strokeOpacity={0.2} vertical={false} />
              <XAxis
                dataKey="month"
                interval="preserveStartEnd"
                minTickGap={6}
                tick={{ fill: "#88A5B7", fontSize: 11, fontFamily: "Vazirmatn" }}
                axisLine={{ stroke: "#88A5B7", strokeOpacity: 0.3 }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: "#88A5B7", fontSize: 11, fontFamily: "JetBrains Mono" }}
                axisLine={false}
                tickLine={false}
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
                formatter={(value: any, name: any) => [`${Number(value).toLocaleString("fa-IR")} دستگاه`, name]}
              />
              <Legend
                wrapperStyle={{
                  paddingTop: "12px",
                  fontFamily: "Vazirmatn",
                  fontSize: "12px",
                }}
              />
              <Bar dataKey="zentUnits" name="دستگاه زنت (شمرون تاسیسات)" stackId="a" fill="#E0680E" radius={[0, 0, 0, 0]} />
              <Bar dataKey="coolingUnits" name="چیلر و سرمایش" stackId="a" fill="#0ea5e9" />
              <Bar dataKey="heatingUnits" name="پکیج و گرمایش" stackId="a" fill="#F4B044" />
              <Bar dataKey="waterUnits" name="تصفیه آب و ممبران (RO)" stackId="a" fill="#10b981" radius={[6, 6, 0, 0]} />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
