import React, { useState } from "react";
import { User } from "../types";
import { X, Lock, Mail, User as UserIcon, Phone, ShieldCheck, ArrowRight, CheckCircle2, AlertCircle } from "lucide-react";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: User) => void;
  initialMode?: "login" | "signup";
}

export default function AuthModal({ isOpen, onClose, onLoginSuccess, initialMode = "login" }: AuthModalProps) {
  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [role, setRole] = useState<"engineer" | "client" | "supervisor">("engineer");
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!email || !password) {
      setError("لطفا تمامی فیلدهای اجباری را تکمیل فرمایید.");
      return;
    }

    if (password.length < 6) {
      setError("کلمه عبور باید حداقل شامل  کاراکتر باشد.");
      return;
    }

    setLoading(true);

    setTimeout(() => {
      setLoading(false);

      if (mode === "login") {
        // Retrieve users from localStorage if available
        const storedUsersStr = localStorage.getItem("behafarin_registered_users");
        const storedUsers: User[] = storedUsersStr ? JSON.parse(storedUsersStr) : [];
        
        const found = storedUsers.find((u) => u.email.toLowerCase() === email.toLowerCase());
        
        if (found) {
          setSuccessMsg("ورود با موفقیت انجام شد.");
          setTimeout(() => {
            onLoginSuccess(found);
            onClose();
          }, 800);
        } else {
          // Demo fallback user
          const demoUser: User = {
            uid: "usr_" + Date.now(),
            email: email,
            displayName: email.split("@")[0] || "کاربر مهندس",
            phoneNumber: "09121112233",
            role: "engineer",
          };
          setSuccessMsg("ورود با موفقیت انجام شد.");
          setTimeout(() => {
            onLoginSuccess(demoUser);
            onClose();
          }, 800);
        }
      } else {
        // Signup
        if (!displayName) {
          setError("لطفا نام و نام خانوادگی خود را وارد کنید.");
          return;
        }

        const newUser: User = {
          uid: "usr_" + Date.now(),
          email: email,
          displayName: displayName,
          phoneNumber: phoneNumber || "09120000000",
          role: role,
        };

        const storedUsersStr = localStorage.getItem("behafarin_registered_users");
        const storedUsers: User[] = storedUsersStr ? JSON.parse(storedUsersStr) : [];
        storedUsers.push(newUser);
        localStorage.setItem("behafarin_registered_users", JSON.stringify(storedUsers));

        setSuccessMsg("حساب کاربری شما با موفقیت ایجاد شد.");
        setTimeout(() => {
          onLoginSuccess(newUser);
          onClose();
        }, 800);
      }
    }, 700);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in text-right">
      <div className="relative w-full max-w-md bg-white dark:bg-[#0e1e29] border border-slate-200 dark:border-[#88A5B7]/30 rounded-3xl shadow-2xl overflow-hidden p-6 sm:p-8 space-y-6">
        
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 left-5 p-2 rounded-xl bg-slate-100 dark:bg-[#183142] text-slate-500 dark:text-[#88A5B7] hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Title */}
        <div className="space-y-2">
          <div className="w-12 h-12 bg-gradient-to-tr from-[#E0680E] to-[#F4B044] rounded-2xl flex items-center justify-center text-white shadow-md shadow-[#E0680E]/20">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            {mode === "login" ? "ورود به سامانه شمرون تاسیسات" : "ثبت‌نام کارشناس و کارفرما"}
          </h2>
          <p className="text-xs text-slate-500 dark:text-[#88A5B7]">
            جهت دسترسی به هوش ناظر، محاسبات اختصاصی و استعلام‌های پروژه‌ای وارد شوید.
          </p>
        </div>

        {/* Tab switcher */}
        <div className="grid grid-cols-2 p-1 bg-slate-100 dark:bg-[#112532] rounded-xl text-xs font-bold">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError(null);
            }}
            className={`py-2 rounded-lg transition-all cursor-pointer ${
              mode === "login"
                ? "bg-[#E0680E] text-white shadow-sm"
                : "text-slate-600 dark:text-[#88A5B7] hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            ورود کاربران
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("signup");
              setError(null);
            }}
            className={`py-2 rounded-lg transition-all cursor-pointer ${
              mode === "signup"
                ? "bg-[#E0680E] text-white shadow-sm"
                : "text-slate-600 dark:text-[#88A5B7] hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            ایجاد حساب جدید
          </button>
        </div>

        {/* Feedback Alerts */}
        {error && (
          <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 rounded-xl text-xs text-red-600 dark:text-red-400 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 rounded-xl text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {mode === "signup" && (
            <>
              {/* Display Name */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">نام و نام خانوادگی *</label>
                <div className="relative">
                  <UserIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="مهندس علی رضایی"
                    className="w-full pr-10 pl-3 py-2.5 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl text-xs focus:outline-none focus:border-[#E0680E] text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Phone Number */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">شماره همراه</label>
                <div className="relative">
                  <Phone className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="09123456789"
                    className="w-full pr-10 pl-3 py-2.5 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl text-xs font-mono focus:outline-none focus:border-[#E0680E] text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {/* User Role */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">نقش سازمانی</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as any)}
                  className="w-full px-3 py-2.5 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl text-xs focus:outline-none focus:border-[#E0680E] text-slate-900 dark:text-white"
                >
                  <option value="engineer">مهندس مشاور / پیمانکار تاسیسات</option>
                  <option value="supervisor">ناظر فنی / ناظر نظام مهندسی</option>
                  <option value="client">کارفرما / خریدار شخصی</option>
                </select>
              </div>
            </>
          )}

          {/* Email */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">آدرس ایمیل *</label>
            <div className="relative">
              <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full pr-10 pl-3 py-2.5 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl text-xs font-mono focus:outline-none focus:border-[#E0680E] text-slate-900 dark:text-white"
                required
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">رمز عبور *</label>
            <div className="relative">
              <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pr-10 pl-3 py-2.5 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl text-xs focus:outline-none focus:border-[#E0680E] text-slate-900 dark:text-white"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[#E0680E] hover:bg-[#c6580a] text-white font-bold text-xs rounded-xl shadow-md shadow-[#E0680E]/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-4"
          >
            {loading ? (
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            ) : (
              <>
                <span>{mode === "login" ? "ورود به حساب کاربری" : "ثبت‌نام و ایجاد حساب"}</span>
                <ArrowRight className="w-4 h-4 rotate-180" />
              </>
            )}
          </button>
        </form>

      </div>
    </div>
  );
}
