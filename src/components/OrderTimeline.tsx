import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  FileText, 
  Settings, 
  Truck, 
  CheckCircle2, 
  Clock, 
  Wrench, 
  ShieldCheck, 
  AlertCircle, 
  ChevronDown, 
  ChevronUp, 
  Cpu, 
  Activity, 
  CheckSquare, 
  Square 
} from "lucide-react";

interface OrderTimelineProps {
  status: "pending_review" | "in_production" | "shipped" | "delivered";
  createdAt: string;
  orderId: string;
}

interface TimelineStep {
  key: "pending_review" | "in_production" | "shipped" | "delivered";
  label: string;
  enLabel: string;
  description: string;
  icon: React.ComponentType<any>;
  estimatedDays: string;
  progressPercent: number;
  subTasks: {
    label: string;
    completedAtStatus: "pending_review" | "in_production" | "shipped" | "delivered";
    inProgressAtStatus?: "pending_review" | "in_production" | "shipped" | "delivered";
  }[];
}

export default function OrderTimeline({ status, createdAt, orderId }: OrderTimelineProps) {
  const steps: TimelineStep[] = [
    {
      key: "pending_review",
      label: "تأیید مهندسی و مالی",
      enLabel: "Processing & Design",
      description: "بررسی نقشه‌های هیدرولیکی، تطبیق برق کارگاه پروژه و تأیید اسناد حسابداری.",
      icon: FileText,
      estimatedDays: "۱ الی ۲ روز",
      progressPercent: 15,
      subTasks: [
        { label: "ثبت پرونده سفارش در اتوماسیون مرکزی شمرون تاسیسات", completedAtStatus: "pending_review" },
        { label: "تطبیق ظرفیت برودتی نامی چیلر با بار واقعی ساختمان", completedAtStatus: "pending_review" },
        { label: "تایید اسناد مالی پیش‌پرداخت ۵۰ درصد", completedAtStatus: "pending_review" },
        { label: "صدور نقشه شاسی‌کشی و تایید توسط ناظر پروژه", completedAtStatus: "pending_review" }
      ]
    },
    {
      key: "in_production",
      label: "مونتاژ و کنترل کیفی کارخانه",
      enLabel: "Assembly & Quality Control",
      description: "جوشکاری لوله‌های مسی، قرارگیری کمپرسور، ساخت تابلو برق PLC و تست فشار ازت.",
      icon: Settings,
      estimatedDays: "۷ الی ۱۴ روز",
      progressPercent: 55,
      subTasks: [
        { label: "ساخت شاسی آهنی چیلر و رنگ کوره پودری الکترواستاتیک", completedAtStatus: "in_production" },
        { label: "کوپل کردن کمپرسورهای اسکرال/اسکرو بیتزر اصل آلمان", completedAtStatus: "in_production", inProgressAtStatus: "in_production" },
        { label: "سیم‌کشی تابلو فرمان هوشمند با کنترلر PLC دانفوس", completedAtStatus: "shipped", inProgressAtStatus: "in_production" },
        { label: "انجام تست فشار مدار هیدرولیک با گاز نیتروژن (۴۸ ساعت)", completedAtStatus: "shipped", inProgressAtStatus: "in_production" }
      ]
    },
    {
      key: "shipped",
      label: "بارگیری و ترانزیت سنگین",
      enLabel: "Shipping & Transit",
      description: "بسته‌بندی ضربه‌گیر لرزه، بارگیری با جرثقیل و صدور بیمه‌نامه رسمی راهداری.",
      icon: Truck,
      estimatedDays: "۱ الی ۳ روز",
      progressPercent: 85,
      subTasks: [
        { label: "پالت‌بندی چوبی ضدضربه (Anti-Shock Wood Crate)", completedAtStatus: "shipped" },
        { label: "صدور بارنامه دولتی و بیمه‌نامه معتبر حمل بار جاده‌ای", completedAtStatus: "shipped" },
        { label: "بارگیری چیلر با جرثقیل کارخانه روی کفی تریلی", completedAtStatus: "shipped", inProgressAtStatus: "shipped" },
        { label: "اعزام راننده ترانزیت به سمت کارگاه پروژه خریدار", completedAtStatus: "delivered", inProgressAtStatus: "shipped" }
      ]
    },
    {
      key: "delivered",
      label: "تحویل و راه‌اندازی آزمایشی",
      enLabel: "Delivered & Commissioning",
      description: "استقرار روی فونداسیون، اتصال لوله‌های آب، شارژ گاز مبرد نهایی و استارت چیلر زیر بار.",
      icon: CheckCircle2,
      estimatedDays: "۱ الی ۲ روز",
      progressPercent: 100,
      subTasks: [
        { label: "تخلیه چیلر در لوکیشن و استقرار روی لرزه‌گیرهای فونداسیون", completedAtStatus: "delivered" },
        { label: "سربندی لوله‌های رفت و برگشت آب اواپراتور/کندانسور", completedAtStatus: "delivered" },
        { label: "وکیوم کامل مدار تبرید و تزریق مبرد R134a/R410a درجه یک", completedAtStatus: "delivered" },
        { label: "استارت نهایی زیر بار سرمایشی و صدور گارانتی طلایی مکتوب", completedAtStatus: "delivered", inProgressAtStatus: "delivered" }
      ]
    }
  ];

  // Helper to determine status order
  const statusWeight: Record<string, number> = {
    "pending_review": 0,
    "in_production": 1,
    "shipped": 2,
    "delivered": 3
  };

  const currentWeight = statusWeight[status] ?? 0;
  
  // Calculate current progress line percentage
  // 0 -> 12.5%, 1 -> 37.5%, 2 -> 62.5%, 3 -> 100%
  const getProgressWidth = () => {
    if (status === "pending_review") return 12.5;
    if (status === "in_production") return 37.5;
    if (status === "shipped") return 62.5;
    return 100;
  };

  // State for showing the detailed subtasks of selected step (default: current step)
  const [selectedStepIdx, setSelectedStepIdx] = useState<number>(currentWeight);

  const selectedStep = steps[selectedStepIdx];

  return (
    <div className="bg-slate-50 dark:bg-slate-950 rounded-3xl p-4 sm:p-7 border border-slate-200/60 dark:border-slate-800/80 shadow-inner min-w-0">
      <div className="flex flex-wrap justify-between items-center gap-2 mb-6">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-emerald-500 animate-pulse" />
          <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100">سیر تکامل و خط تولید زنده</h3>
        </div>
        <div className="text-left">
          <span className="text-[10px] text-slate-400 block font-light">درصد پیشرفت فیزیکی پروژه</span>
          <span className="text-xs font-black font-mono text-emerald-600 dark:text-emerald-400">
            {steps[currentWeight]?.progressPercent}%
          </span>
        </div>
      </div>

      {/* Progress Line and Circles Container */}
      <div className="relative my-8 px-2 sm:px-8">
        
        {/* Horizontal Line Background */}
        <div className="absolute top-1/2 left-2 sm:left-8 right-2 sm:right-8 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full -translate-y-1/2"></div>
        
        {/* Horizontal Line Active Progress */}
        <motion.div 
          className="absolute top-1/2 right-2 sm:right-8 h-1.5 bg-emerald-500 dark:bg-emerald-400 rounded-full -translate-y-1/2 origin-right"
          initial={{ width: "0%" }}
          animate={{ width: `${getProgressWidth()}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
        />

        {/* The Interactive Steps */}
        <div className="relative flex justify-between items-center z-10">
          {steps.map((step, idx) => {
            const isCompleted = idx < currentWeight;
            const isCurrent = idx === currentWeight;
            const StepIcon = step.icon;

            return (
              <div key={idx} className="flex flex-col items-center">
                <button
                  type="button"
                  onClick={() => setSelectedStepIdx(idx)}
                  className={`relative w-9 h-9 sm:w-12 sm:h-12 rounded-full flex items-center justify-center border-4 transition-all cursor-pointer ${
                    isCompleted
                      ? "bg-emerald-500 border-white dark:border-slate-900 text-white shadow-emerald-200 dark:shadow-none shadow-md"
                      : isCurrent
                      ? "bg-white dark:bg-slate-900 border-emerald-500 text-emerald-500 shadow-md ring-4 ring-emerald-500/15"
                      : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-600 shadow-sm"
                  }`}
                >
                  <StepIcon className={`w-4 h-4 sm:w-5 sm:h-5 ${isCurrent ? "animate-pulse" : ""}`} />
                  
                  {/* Small step index badge */}
                  <span className="absolute -top-2.5 -right-1 bg-slate-900 dark:bg-slate-800 text-white text-[8px] font-mono px-1 rounded">
                    {idx + 1}
                  </span>

                  {/* Pulsing halo for current active step */}
                  {isCurrent && (
                    <span className="absolute inset-0 rounded-full bg-emerald-500/20 animate-ping -z-10"></span>
                  )}
                </button>

                {/* Vertical helper on click indicator */}
                {selectedStepIdx === idx && (
                  <div className="absolute top-10 sm:top-13 w-0 h-0 border-l-[6px] border-r-[6px] border-b-[8px] border-l-transparent border-r-transparent border-b-slate-100 dark:border-b-slate-900 mt-1"></div>
                )}

                {/* Step Short Label */}
                <span className={`text-[9px] sm:text-[11px] font-bold mt-2.5 text-center hidden sm:block max-w-[100px] leading-tight ${
                  isCurrent 
                    ? "text-emerald-600 dark:text-emerald-400" 
                    : idx === selectedStepIdx
                    ? "text-[#E0680E] dark:text-[#F4B044] font-extrabold"
                    : isCompleted
                    ? "text-slate-800 dark:text-slate-300"
                    : "text-slate-400 dark:text-slate-600"
                }`}>
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
        <p className="sm:hidden text-center text-[11px] font-bold text-[#E0680E] dark:text-[#F4B044] mt-3">
          مرحله {selectedStepIdx + 1}: {selectedStep.label}
        </p>
      </div>

      {/* Selected Step Detail Panel (With animated tabs transition) */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 rounded-2xl p-4 sm:p-5 mt-6 transition-all">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 dark:border-slate-800/50 pb-3 mb-4">
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-wider">
                {selectedStep.enLabel}
              </span>
              <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded-full ${
                selectedStepIdx < currentWeight
                  ? "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30"
                  : selectedStepIdx === currentWeight
                  ? "bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-900/30 animate-pulse"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
              }`}>
                {selectedStepIdx < currentWeight && "تکمیل شده"}
                {selectedStepIdx === currentWeight && "مرحله فعال کنونی"}
                {selectedStepIdx > currentWeight && "در نوبت اقدام"}
              </span>
            </div>
            <h4 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white mt-0.5">
              جزییات فنی: {selectedStep.label}
            </h4>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] sm:text-xs text-slate-500 bg-slate-50 dark:bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-100 dark:border-slate-850">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>زمان تقریبی: </span>
            <span className="font-bold text-slate-800 dark:text-slate-300 font-mono">{selectedStep.estimatedDays}</span>
          </div>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-light mb-4">
          {selectedStep.description}
        </p>

        {/* Dynamic Checklist */}
        <div className="bg-slate-50/50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-850 p-3 rounded-xl">
          <span className="text-[10px] text-slate-400 dark:text-slate-500 font-extrabold block mb-2">لیست اقدامات مهندسی و کیفی:</span>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {selectedStep.subTasks.map((task, i) => {
              // Task completion is determined dynamically based on actual status vs task requirement
              const taskRequiredStatusWeight = statusWeight[task.completedAtStatus];
              const taskInProgressStatusWeight = task.inProgressAtStatus ? statusWeight[task.inProgressAtStatus] : -1;
              
              const isTaskCompleted = currentWeight >= taskRequiredStatusWeight;
              const isTaskInProgress = !isTaskCompleted && currentWeight === taskInProgressStatusWeight;

              return (
                <div 
                  key={i} 
                  className={`flex items-start gap-2 p-2 rounded-lg border transition-all text-xs ${
                    isTaskCompleted
                      ? "bg-emerald-500/5 dark:bg-emerald-500/10 border-emerald-100 dark:border-emerald-950/40 text-slate-800 dark:text-slate-200"
                      : isTaskInProgress
                      ? "bg-amber-500/5 dark:bg-amber-500/10 border-amber-100 dark:border-amber-950/40 text-slate-800 dark:text-slate-200 animate-pulse"
                      : "bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-400 dark:text-slate-600"
                  }`}
                >
                  <div className="shrink-0 mt-0.5">
                    {isTaskCompleted ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    ) : isTaskInProgress ? (
                      <Wrench className="w-4 h-4 text-amber-500 animate-spin" style={{ animationDuration: "3s" }} />
                    ) : (
                      <div className="w-4 h-4 rounded-full border border-slate-300 dark:border-slate-700 bg-transparent"></div>
                    )}
                  </div>
                  <div className="space-y-0.5">
                    <span className={`font-medium block ${!isTaskCompleted && !isTaskInProgress ? "font-light" : ""}`}>
                      {task.label}
                    </span>
                    <span className="text-[8px] block font-light">
                      {isTaskCompleted && "انجام شده • تایید ناظر فنی"}
                      {isTaskInProgress && "در دست اقدام کارشناسان کشیک"}
                      {!isTaskCompleted && !isTaskInProgress && "برنامه‌ریزی پس از پایان فازهای قبلی"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Small Sandbox Interactive Hint */}
        <div className="flex flex-wrap justify-between items-center gap-2 text-[9px] text-slate-400 dark:text-slate-500 pt-3.5 border-t border-slate-100 dark:border-slate-800 mt-4 font-mono">
          <span>کد پیگیری پیش‌فاکتور: {orderId}</span>
          <span className="bg-[#E0680E]/10 text-[#E0680E] px-1.5 py-0.5 rounded font-sans font-bold">
            💡 نکته: برای مشاهده جزییات هر مرحله روی آیکون بالا کلیک کنید.
          </span>
        </div>
      </div>
    </div>
  );
}
