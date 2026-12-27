import React, { useState } from "react";
import { motion } from "motion/react";
import {
  FileText,
  Settings,
  Truck,
  CheckCircle2,
  Clock,
  Wrench,
  Activity
} from "lucide-react";

interface OrderTimelineProps {
  status: "pending_review" | "in_production" | "shipped" | "delivered";
  createdAt: string;
  orderId: string;
}

interface TimelineStep {
  key: "pending_review" | "in_production" | "shipped" | "delivered";
  label: string;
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

  const statusWeight: Record<string, number> = {
    pending_review: 0,
    in_production: 1,
    shipped: 2,
    delivered: 3
  };

  const currentWeight = statusWeight[status] ?? 0;

  const getProgressWidth = () => {
    if (status === "pending_review") return 12.5;
    if (status === "in_production") return 37.5;
    if (status === "shipped") return 62.5;
    return 100;
  };

  const [selectedStepIdx, setSelectedStepIdx] = useState<number>(currentWeight);
  const selectedStep = steps[selectedStepIdx];

  return (
    <div className="bg-slate-50 dark:bg-[#112532] rounded-xl p-4 sm:p-6 border border-slate-200/80 dark:border-slate-800 min-w-0">
      <div className="flex flex-wrap justify-between items-center gap-2 mb-6">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-emerald-500" />
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
            سیر تکامل و وضعیت تولید سفارش
          </h3>
        </div>
        <div className="text-left">
          <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
            پیشرفت فیزیکی · ثبت در {createdAt}
          </span>
          <span className="text-xs font-black font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
            {steps[currentWeight]?.progressPercent}%
          </span>
        </div>
      </div>

      {/* Progress Line and Step Buttons */}
      <div className="relative my-8 px-2 sm:px-8">
        <div className="absolute top-1/2 left-2 sm:left-8 right-2 sm:right-8 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full -translate-y-1/2" />

        <motion.div
          className="absolute top-1/2 right-2 sm:right-8 h-1.5 bg-emerald-500 rounded-full -translate-y-1/2 origin-right"
          initial={{ width: "0%" }}
          animate={{ width: `${getProgressWidth()}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />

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
                  className={`relative w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center border-2 transition-colors cursor-pointer ${
                    isCompleted
                      ? "bg-emerald-500 border-white dark:border-[#112532] text-white"
                      : isCurrent
                      ? "bg-white dark:bg-[#0E1E29] border-emerald-500 text-emerald-600 dark:text-emerald-400 ring-4 ring-emerald-500/15"
                      : "bg-white dark:bg-[#0E1E29] border-slate-300 dark:border-slate-700 text-slate-400 dark:text-slate-500"
                  }`}
                >
                  <StepIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span className="absolute -top-2.5 -right-1 bg-slate-900 dark:bg-slate-800 text-white text-[9px] font-mono px-1.5 rounded tabular-nums">
                    {idx + 1}
                  </span>
                </button>

                {selectedStepIdx === idx && (
                  <div className="w-0 h-0 border-l-[6px] border-r-[6px] border-b-[7px] border-l-transparent border-r-transparent border-b-white dark:border-b-[#0E1E29] mt-2" />
                )}

                <span
                  className={`text-[10px] sm:text-xs font-bold mt-2 text-center hidden sm:block max-w-[110px] leading-tight ${
                    isCurrent
                      ? "text-emerald-600 dark:text-emerald-400"
                      : idx === selectedStepIdx
                      ? "text-[#C6580A] dark:text-[#F4B044] font-extrabold"
                      : isCompleted
                      ? "text-slate-800 dark:text-slate-200"
                      : "text-slate-500 dark:text-slate-500"
                  }`}
                >
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
        <p className="sm:hidden text-center text-[11px] font-bold text-[#C6580A] dark:text-[#F4B044] mt-3">
          مرحله {selectedStepIdx + 1}: {selectedStep.label}
        </p>
      </div>

      {/* Selected Step Detail Panel */}
      <div className="bg-white dark:bg-[#0E1E29] border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 sm:p-5 mt-5">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-200/70 dark:border-slate-800 pb-3 mb-4">
          <div>
            <span
              className={`text-[11px] font-bold block ${
                selectedStepIdx < currentWeight
                  ? "text-emerald-600 dark:text-emerald-400"
                  : selectedStepIdx === currentWeight
                  ? "text-[#C6580A] dark:text-[#F4B044]"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            >
              {selectedStepIdx < currentWeight && "تکمیل شده"}
              {selectedStepIdx === currentWeight && "مرحله فعال کنونی"}
              {selectedStepIdx > currentWeight && "در نوبت اقدام"}
            </span>
            <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white mt-0.5">
              جزییات فنی: {selectedStep.label}
            </h4>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-[#112532] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>زمان تقریبی:</span>
            <span className="font-bold text-slate-900 dark:text-white font-mono">
              {selectedStep.estimatedDays}
            </span>
          </div>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
          {selectedStep.description}
        </p>

        <div className="bg-slate-50 dark:bg-[#112532] border border-slate-200/70 dark:border-slate-800 p-3.5 rounded-xl">
          <span className="text-[11px] text-slate-600 dark:text-slate-400 font-bold block mb-2.5">
            لیست اقدامات مهندسی و کیفی
          </span>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {selectedStep.subTasks.map((task, i) => {
              const taskRequiredStatusWeight = statusWeight[task.completedAtStatus];
              const taskInProgressStatusWeight = task.inProgressAtStatus
                ? statusWeight[task.inProgressAtStatus]
                : -1;

              const isTaskCompleted = currentWeight >= taskRequiredStatusWeight;
              const isTaskInProgress = !isTaskCompleted && currentWeight === taskInProgressStatusWeight;

              return (
                <div
                  key={i}
                  className={`flex items-start gap-2.5 p-2.5 rounded-lg border text-xs ${
                    isTaskCompleted
                      ? "bg-emerald-500/5 border-emerald-500/25 text-slate-800 dark:text-slate-200"
                      : isTaskInProgress
                      ? "bg-amber-500/5 border-amber-500/30 text-slate-900 dark:text-white"
                      : "bg-white dark:bg-[#0E1E29] border-slate-200/70 dark:border-slate-800 text-slate-500 dark:text-slate-500"
                  }`}
                >
                  <div className="shrink-0 mt-0.5">
                    {isTaskCompleted ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    ) : isTaskInProgress ? (
                      <Wrench className="w-4 h-4 text-amber-500" />
                    ) : (
                      <div className="w-4 h-4 rounded-full border border-slate-300 dark:border-slate-700" />
                    )}
                  </div>
                  <div className="space-y-0.5">
                    <span className="font-medium block">{task.label}</span>
                    <span className="text-[10px] block opacity-80">
                      {isTaskCompleted && "انجام شده · تایید ناظر فنی"}
                      {isTaskInProgress && "در دست اقدام کارشناسان"}
                      {!isTaskCompleted && !isTaskInProgress && "برنامه‌ریزی پس از پایان فازهای قبلی"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap justify-between items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 pt-3.5 border-t border-slate-200/70 dark:border-slate-800 mt-4">
          <span className="font-mono">کد پیگیری پیش‌فاکتور: {orderId}</span>
          <span>برای مشاهده جزییات هر مرحله روی شماره مرحله کلیک کنید.</span>
        </div>
      </div>
    </div>
  );
}
