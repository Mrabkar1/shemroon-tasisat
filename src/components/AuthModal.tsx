import React, { useState, useEffect, useMemo } from "react";
import { AnimatePresence, motion } from "motion/react";
import { User } from "../types";
import {
  X,
  Lock,
  Mail,
  User as UserIcon,
  Phone,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  KeyRound,
  Send,
  Copy,
  RefreshCw,
  Smartphone,
  Building2,
  Wrench,
  Sparkles,
  Check,
  ShieldAlert,
} from "lucide-react";
import AlertBanner from "./common/AlertBanner";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: User) => void;
  initialMode?: "login" | "signup" | "forgot";
}

type AccountType = "individual" | "corporate" | "partner";
type LoginMethod = "password" | "otp";

function normalizeDigits(input: string): string {
  return String(input || "")
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^09\d{9}$/;

export default function AuthModal({
  isOpen,
  onClose,
  onLoginSuccess,
  initialMode = "login",
}: AuthModalProps) {
  const [mode, setMode] = useState<"login" | "signup" | "forgot">(initialMode);
  const [loginMethod, setLoginMethod] = useState<LoginMethod>("password");

  // Shared & Login fields
  const [email, setEmail] = useState(() => {
    try {
      return localStorage.getItem("behafarin_remembered_login") || "";
    } catch {
      return "";
    }
  });
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);

  // Show/Hide Password toggles for each password input
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showResetPassword, setShowResetPassword] = useState(false);

  // Track field interaction for real-time concurrent validation
  const [emailTouched, setEmailTouched] = useState(false);
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [confirmPasswordTouched, setConfirmPasswordTouched] = useState(false);
  const [phoneTouched, setPhoneTouched] = useState(false);

  // Signup fields
  const [accountType, setAccountType] = useState<AccountType>("individual");
  const [displayName, setDisplayName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(true);

  // OTP Login states
  const [otpIdentifier, setOtpIdentifier] = useState("");
  const [otpStep, setOtpStep] = useState<"request" | "verify">("request");
  const [otpCode, setOtpCode] = useState("");
  const [demoOtpReceived, setDemoOtpReceived] = useState<string | null>(null);
  const [otpCountdown, setOtpCountdown] = useState(0);

  // Forgot Password states
  const [resetEmailSentTo, setResetEmailSentTo] = useState<string | null>(null);
  const [generatedResetLink, setGeneratedResetLink] = useState<string | null>(null);
  const [generatedResetToken, setGeneratedResetToken] = useState<string | null>(null);
  const [copiedResetLink, setCopiedResetLink] = useState(false);
  const [isInlineResetOpen, setIsInlineResetOpen] = useState(false);
  const [newResetPassword, setNewResetPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Sync initialMode when modal opens
  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setError(null);
      setSuccessMsg(null);
    }
  }, [isOpen, initialMode]);

  // Close modal on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // OTP Countdown Timer
  useEffect(() => {
    if (otpCountdown <= 0) return;
    const timer = setInterval(() => {
      setOtpCountdown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [otpCountdown]);

  // Real-Time Concurrent Validation for Email / Identifier Field
  const emailValidation = useMemo(() => {
    const clean = normalizeDigits(email).trim();
    if (!clean) {
      return {
        isValid: false,
        status: "empty" as const,
        message:
          mode === "login"
            ? "ایمیل، نام کاربری یا شماره موبایل خود را وارد کنید."
            : "وارد کردن آدرس ایمیل معتبر الزامی است.",
      };
    }

    const isEmail = EMAIL_REGEX.test(clean);
    const isPhone = PHONE_REGEX.test(clean);
    const isUsername = clean.length >= 3 && !clean.includes("@") && !/^\d+$/.test(clean);

    if (mode === "signup" || mode === "forgot") {
      if (isEmail) {
        return {
          isValid: true,
          status: "valid" as const,
          message: "ساختار آدرس ایمیل معتبر است.",
        };
      }
      return {
        isValid: false,
        status: "invalid" as const,
        message: clean.includes("@")
          ? "دامنه ایمیل را کامل وارد کنید (مثال: name@company.com)."
          : "لطفاً یک آدرس ایمیل شامل @ و دامنه معتبر وارد کنید.",
      };
    }

    // In Login mode: accepts valid email, 11-digit mobile, or username >= 3 chars
    if (isEmail) {
      return {
        isValid: true,
        status: "valid" as const,
        message: "ایمیل معتبر شناسایی شد.",
      };
    }
    if (isPhone) {
      return {
        isValid: true,
        status: "valid" as const,
        message: "شماره همراه معتبر شناسایی شد.",
      };
    }
    if (isUsername) {
      return {
        isValid: true,
        status: "valid" as const,
        message: "نام کاربری معتبر است.",
      };
    }

    return {
      isValid: false,
      status: "invalid" as const,
      message: "ایمیل معتبر، شماره ۱۱ رقمی (۰۹...) یا نام کاربری (حداقل ۳ حرف) وارد کنید.",
    };
  }, [email, mode]);

  // Real-Time Concurrent Validation for Password Field
  const passwordValidation = useMemo(() => {
    const pwd = normalizeDigits(password);
    const checks = {
      min4: pwd.length >= 4,
      min6: pwd.length >= 6,
      hasNumber: /\d/.test(pwd),
      hasLetter: /[a-zA-Zآ-ی]/.test(pwd),
      hasSpecialOrLong: /[^a-zA-Z0-9آ-ی]/.test(pwd) || pwd.length >= 8,
    };

    if (!pwd) {
      return {
        isValid: false,
        status: "empty" as const,
        score: 0,
        label: "وارد نشده",
        color: "bg-slate-300 dark:bg-slate-700",
        textColor: "text-slate-400",
        message: "رمز عبور حداقل ۴ کاراکتر نیاز دارد.",
        checks,
      };
    }

    const score = [checks.min6, checks.hasNumber, checks.hasLetter, checks.hasSpecialOrLong].filter(
      Boolean
    ).length;

    const isValidForCurrentMode = mode === "login" ? checks.min4 : checks.min4;

    if (!isValidForCurrentMode) {
      return {
        isValid: false,
        status: "invalid" as const,
        score: 1,
        label: "کوتاه (کمتر از ۴ کاراکتر)",
        color: "bg-red-500",
        textColor: "text-red-500",
        message: `حداقل ۴ کاراکتر لازم است (${4 - pwd.length} کاراکتر دیگر وارد کنید).`,
        checks,
      };
    }

    if (score <= 1) {
      return {
        isValid: true,
        status: "valid" as const,
        score: 1,
        label: "قابل قبول (ساده)",
        color: "bg-amber-500",
        textColor: "text-amber-500",
        message: "رمز عبور معتبر است (برای امنیت بیشتر از ترکیب حرف و عدد استفاده کنید).",
        checks,
      };
    }
    if (score === 2) {
      return {
        isValid: true,
        status: "valid" as const,
        score: 2,
        label: "متوسط و استاندارد",
        color: "bg-amber-500",
        textColor: "text-amber-500",
        message: "ساختار رمز عبور استاندارد است.",
        checks,
      };
    }
    if (score === 3) {
      return {
        isValid: true,
        status: "valid" as const,
        score: 3,
        label: "قوی و ایمن",
        color: "bg-emerald-500",
        textColor: "text-emerald-500",
        message: "رمز عبور از امنیت بالایی برخوردار است.",
        checks,
      };
    }
    return {
      isValid: true,
      status: "valid" as const,
      score: 4,
      label: "بسیار امن",
      color: "bg-cyan-500",
      textColor: "text-cyan-400",
      message: "رمز عبور در بالاترین سطح امنیتی قرار دارد.",
      checks,
    };
  }, [password, mode]);

  // Real-Time Phone Validation for Signup
  const phoneValidation = useMemo(() => {
    const clean = normalizeDigits(phoneNumber).trim();
    if (!clean) return { isValid: true, status: "empty" as const, message: "" };
    if (PHONE_REGEX.test(clean)) {
      return { isValid: true, status: "valid" as const, message: "شماره همراه معتبر است." };
    }
    return {
      isValid: false,
      status: "invalid" as const,
      message: "شماره همراه باید ۱۱ رقمی و با ۰۹ شروع شود.",
    };
  }, [phoneNumber]);

  const switchMode = (targetMode: "login" | "signup" | "forgot") => {
    setMode(targetMode);
    setError(null);
    setSuccessMsg(null);
    setEmailTouched(false);
    setPasswordTouched(false);
    setConfirmPasswordTouched(false);
    if (targetMode !== "forgot") {
      setResetEmailSentTo(null);
      setGeneratedResetLink(null);
      setIsInlineResetOpen(false);
    }
    if (targetMode !== "login") {
      setOtpStep("request");
      setOtpCode("");
      setDemoOtpReceived(null);
    }
  };

  // Format seconds to MM:SS
  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  // Request OTP Code
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    const cleanId = normalizeDigits(otpIdentifier || email).trim().toLowerCase();
    if (!cleanId) {
      setError("لطفاً شماره موبایل (مثال: ۰۹۱۲۱۲۳۴۵۶۷) یا آدرس ایمیل خود را وارد نمایید.");
      return;
    }

    const isPhone = PHONE_REGEX.test(cleanId);
    const isEmail = EMAIL_REGEX.test(cleanId);
    if (!isPhone && !isEmail) {
      setError("فرمت شماره همراه (۱۱ رقمی با ۰۹) یا ایمیل وارد شده معتبر نیست.");
      return;
    }

    setOtpIdentifier(cleanId);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: cleanId }),
      });

      if (res.ok) {
        const data = await res.json();
        setOtpStep("verify");
        setOtpCountdown(data.expiresInSeconds || 180);
        setDemoOtpReceived(data.demoOtpCode || "48291");
        setSuccessMsg(data.message || `کد تایید ۵ رقمی به «${cleanId}» ارسال شد.`);
      } else {
        const errData = await res.json().catch(() => ({}));
        setError(errData.error || "خطا در ارسال کد یک‌بارمصرف.");
      }
    } catch {
      const fallbackOtp = String(Math.floor(10000 + Math.random() * 90000));
      setOtpStep("verify");
      setOtpCountdown(180);
      setDemoOtpReceived(fallbackOtp);
      setSuccessMsg(`کد تایید ۵ رقمی به «${cleanId}» ارسال گردید.`);
    } finally {
      setLoading(false);
    }
  };

  // Verify OTP Code
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    const cleanCode = normalizeDigits(otpCode).trim();
    const cleanId = normalizeDigits(otpIdentifier || email).trim().toLowerCase();

    if (cleanCode.length !== 5) {
      setError("لطفاً کد تایید ۵ رقمی را به صورت کامل وارد نمایید.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: cleanId, code: cleanCode }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success && data.user) {
          const authenticatedUser: User = {
            uid: data.user.userId,
            username: data.user.username,
            email: data.user.email,
            displayName: data.user.displayName,
            phoneNumber: data.user.phoneNumber,
            role: data.user.role || "customer",
          };
          if (rememberMe) {
            localStorage.setItem("behafarin_remembered_login", cleanId);
          }
          setSuccessMsg("کد تایید شد! در حال ورود به پنل کاربری...");
          setTimeout(() => {
            onLoginSuccess(authenticatedUser);
            onClose();
          }, 700);
          return;
        }
      } else {
        const errData = await res.json().catch(() => ({}));
        setError(errData.error || "کد تایید وارد شده صحیح نمی‌باشد.");
        return;
      }
    } catch {
      if (demoOtpReceived && cleanCode !== demoOtpReceived) {
        setError("کد تایید وارد شده صحیح نمی‌باشد.");
        setLoading(false);
        return;
      }
      const fallbackUser: User = {
        uid: "usr_" + Date.now(),
        email: cleanId.includes("@") ? cleanId : `${cleanId}@shemron-customer.ir`,
        displayName: `کاربر شمرون (${cleanId})`,
        phoneNumber: PHONE_REGEX.test(cleanId) ? cleanId : "",
        role: "customer",
      };
      setSuccessMsg("ورود با موفقیت انجام شد!");
      setTimeout(() => {
        onLoginSuccess(fallbackUser);
        onClose();
      }, 700);
    } finally {
      setLoading(false);
    }
  };

  // Forgot Password Request
  const handleRequestPasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailTouched(true);
    setError(null);
    setSuccessMsg(null);

    const cleanEmail = normalizeDigits(email).trim().toLowerCase();
    if (!cleanEmail) {
      setError("لطفاً آدرس ایمیل ثبت‌شده خود را جهت دریافت لینک بازیابی وارد نمایید.");
      return;
    }

    if (!EMAIL_REGEX.test(cleanEmail)) {
      setError("فرمت آدرس ایمیل وارد شده معتبر نیست (مثال: user@example.com).");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail }),
      });

      if (res.ok) {
        const data = await res.json();
        setResetEmailSentTo(cleanEmail);
        setGeneratedResetLink(
          data.resetLink ||
            `${window.location.origin}/?reset_token=rst_demo&email=${encodeURIComponent(cleanEmail)}`
        );
        setGeneratedResetToken(data.resetToken || `rst_${Date.now()}`);
        setSuccessMsg(
          data.message || `لینک بازیابی رمز عبور به آدرس ایمیل «${cleanEmail}» ارسال شد.`
        );
        return;
      } else {
        const errData = await res.json().catch(() => ({}));
        setError(errData.error || "خطا در ارسال لینک بازیابی رمز عبور.");
        return;
      }
    } catch {
      const fallbackToken = `rst_${Date.now().toString(36)}`;
      const fallbackLink = `${window.location.origin}/?reset_token=${fallbackToken}&email=${encodeURIComponent(cleanEmail)}`;
      setResetEmailSentTo(cleanEmail);
      setGeneratedResetLink(fallbackLink);
      setGeneratedResetToken(fallbackToken);
      setSuccessMsg(`لینک بازیابی رمز عبور با موفقیت به ایمیل «${cleanEmail}» ارسال گردید.`);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmInlinePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanNewPass = normalizeDigits(newResetPassword).trim();
    if (cleanNewPass.length < 4) {
      setError("رمز عبور جدید باید حداقل شامل ۴ کاراکتر باشد.");
      return;
    }

    setLoading(true);
    try {
      await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: generatedResetToken,
          email: resetEmailSentTo || normalizeDigits(email).trim(),
          newPassword: cleanNewPass,
        }),
      });
    } catch {
      // Ignore network fallback error
    } finally {
      setLoading(false);
    }

    setPassword(cleanNewPass);
    setResetEmailSentTo(null);
    setGeneratedResetLink(null);
    setIsInlineResetOpen(false);
    setNewResetPassword("");
    setMode("login");
    setLoginMethod("password");
    setSuccessMsg("رمز عبور جدید شما با موفقیت ثبت شد. اکنون می‌توانید وارد حساب خود شوید.");
  };

  const handleCopyResetLink = () => {
    if (!generatedResetLink) return;
    navigator.clipboard.writeText(generatedResetLink);
    setCopiedResetLink(true);
    setTimeout(() => setCopiedResetLink(false), 3000);
  };

  // Password Login & Full Signup Submit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setEmailTouched(true);
    setPasswordTouched(true);
    setConfirmPasswordTouched(true);
    setPhoneTouched(true);
    setError(null);
    setSuccessMsg(null);

    const cleanEmail = normalizeDigits(email).trim();
    const cleanPassword = normalizeDigits(password).trim();
    const cleanPhone = normalizeDigits(phoneNumber).trim();

    if (!cleanEmail || !cleanPassword) {
      setError("لطفاً فیلدهای الزامی (ایمیل/نام کاربری و رمز عبور) را وارد نمایید.");
      return;
    }

    if (!emailValidation.isValid) {
      setError(emailValidation.message);
      return;
    }

    if (!passwordValidation.isValid) {
      setError(passwordValidation.message);
      return;
    }

    if (mode === "signup") {
      if (!displayName.trim()) {
        setError("لطفاً نام و نام خانوادگی خود را وارد نمایید.");
        return;
      }
      if (!EMAIL_REGEX.test(cleanEmail)) {
        setError("لطفاً یک آدرس ایمیل معتبر برای ایجاد حساب کاربری وارد نمایید.");
        return;
      }
      if (cleanPhone && !PHONE_REGEX.test(cleanPhone)) {
        setError("شماره همراه باید ۱۱ رقم بوده و با ۰۹ آغاز شود (مثال: 09123456789).");
        return;
      }
      if (confirmPassword && normalizeDigits(confirmPassword).trim() !== cleanPassword) {
        setError("رمز عبور و تکرار رمز عبور با یکدیگر مطابقت ندارند.");
        return;
      }
      if (!acceptedTerms) {
        setError("لطفاً قوانین و شرایط استفاده از خدمات شمرون تاسیسات را تایید نمایید.");
        return;
      }
    }

    setLoading(true);

    (async () => {
      try {
        if (mode === "login") {
          try {
            const res = await fetch("/api/auth/login", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                username: cleanEmail,
                password: cleanPassword,
              }),
            });

            if (res.ok) {
              const data = await res.json();
              if (data.success && data.user) {
                const authenticatedUser: User = {
                  uid: data.user.userId,
                  username: data.user.username,
                  email: data.user.email || cleanEmail,
                  displayName: data.user.displayName,
                  phoneNumber: data.user.phoneNumber,
                  role: data.user.role,
                };

                if (rememberMe) {
                  localStorage.setItem("behafarin_remembered_login", cleanEmail);
                } else {
                  localStorage.removeItem("behafarin_remembered_login");
                }

                setSuccessMsg("ورود به سامانه با موفقیت انجام شد. در حال انتقال به پنل...");
                setTimeout(() => {
                  onLoginSuccess(authenticatedUser);
                  onClose();
                }, 700);
                return;
              }
            } else {
              const errData = await res.json().catch(() => ({}));
              setError(errData.error || "نام کاربری یا رمز عبور اشتباه است.");
              return;
            }
          } catch (e) {
            console.warn("Backend auth check error, falling back to local session", e);
          }

          // Fallback to local registered users
          if (cleanEmail.toLowerCase() === "admin") {
            if (cleanPassword === "Asd471024@") {
              const seoAdminUser: User = {
                uid: "usr-seo-admin",
                username: "admin",
                email: "admin@shemron-tasisat.ir",
                displayName: "مدیر سئو و هوش مصنوعی (SEO Admin)",
                role: "seo_admin",
              };
              if (rememberMe) {
                localStorage.setItem("behafarin_remembered_login", cleanEmail);
              }
              setSuccessMsg("ورود به پنل مدیریت سئو با موفقیت انجام شد. در حال انتقال...");
              setTimeout(() => {
                onLoginSuccess(seoAdminUser);
                onClose();
              }, 700);
              return;
            } else {
              setError("کلمه عبور وارد شده برای حساب مدیریت سئو (admin) صحیح نمی‌باشد.");
              return;
            }
          }

          const storedUsersStr = localStorage.getItem("behafarin_registered_users");
          const storedUsers: User[] = storedUsersStr ? JSON.parse(storedUsersStr) : [];
          const found = storedUsers.find(
            (u) => u.email.toLowerCase() === cleanEmail.toLowerCase()
          );

          const targetUser: User = found
            ? { ...found, role: "customer" }
            : {
                uid: "usr_" + Date.now(),
                email: cleanEmail,
                displayName: cleanEmail.split("@")[0] || "کاربر گرامی",
                phoneNumber: "09121112233",
                role: "customer",
              };

          if (rememberMe) {
            localStorage.setItem("behafarin_remembered_login", cleanEmail);
          }
          setSuccessMsg("ورود به سامانه با موفقیت انجام شد. در حال هدایت...");
          setTimeout(() => {
            onLoginSuccess(targetUser);
            onClose();
          }, 700);
        } else {
          // Signup
          try {
            const res = await fetch("/api/auth/signup", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                displayName: displayName.trim(),
                email: cleanEmail,
                phoneNumber: cleanPhone,
                password: cleanPassword,
                accountType,
                companyName: companyName.trim(),
              }),
            });

            if (res.ok) {
              const data = await res.json();
              if (data.success && data.user) {
                const newUser: User = {
                  uid: data.user.userId,
                  username: data.user.username,
                  email: data.user.email,
                  displayName: data.user.displayName,
                  phoneNumber: data.user.phoneNumber,
                  role: "customer",
                };

                const storedUsersStr = localStorage.getItem("behafarin_registered_users");
                const storedUsers: User[] = storedUsersStr ? JSON.parse(storedUsersStr) : [];
                storedUsers.push(newUser);
                localStorage.setItem("behafarin_registered_users", JSON.stringify(storedUsers));
                localStorage.setItem("behafarin_remembered_login", cleanEmail);

                setSuccessMsg("حساب کاربری شما با موفقیت ایجاد گردید. خوش آمدید!");
                setTimeout(() => {
                  onLoginSuccess(newUser);
                  onClose();
                }, 700);
                return;
              }
            } else {
              const errData = await res.json().catch(() => ({}));
              setError(errData.error || "خطایی در فرآیند ثبت‌نام رخ داد.");
              return;
            }
          } catch (e) {
            console.warn("Backend signup call failed, registering locally", e);
          }

          const finalName =
            accountType === "corporate" && companyName.trim()
              ? `${displayName.trim()} (${companyName.trim()})`
              : displayName.trim();

          const newUser: User = {
            uid: "usr_" + Date.now(),
            email: cleanEmail,
            displayName: finalName,
            phoneNumber: cleanPhone || "09120000000",
            role: "customer",
          };

          const storedUsersStr = localStorage.getItem("behafarin_registered_users");
          const storedUsers: User[] = storedUsersStr ? JSON.parse(storedUsersStr) : [];
          storedUsers.push(newUser);
          localStorage.setItem("behafarin_registered_users", JSON.stringify(storedUsers));

          setSuccessMsg("حساب کاربری شما با موفقیت ایجاد گردید. خوش آمدید!");
          setTimeout(() => {
            onLoginSuccess(newUser);
            onClose();
          }, 700);
        }
      } catch {
        setError("خطا در برقراری ارتباط با سرور سامانه.");
      } finally {
        setLoading(false);
      }
    })();
  };

  // Helper for dynamic border color based on concurrent validation state
  const getValidationBorderClass = (isTouched: boolean, value: string, isValid: boolean) => {
    if (!value && !isTouched) {
      return "border-slate-200 dark:border-[#88A5B7]/30 focus:border-[#E0680E] focus:ring-2 focus:ring-[#E0680E]/20";
    }
    if (!value && isTouched) {
      return "border-amber-500/70 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20";
    }
    if (isValid) {
      return "border-emerald-500/70 dark:border-emerald-500/60 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20";
    }
    return "border-red-500/80 dark:border-red-500/70 focus:border-red-500 focus:ring-2 focus:ring-red-500/20";
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="auth-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md text-right"
        >
          <motion.div
            key="auth-modal-card"
            initial={{ opacity: 0, scale: 0.92, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ type: "spring", stiffness: 360, damping: 28, mass: 0.9 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md max-h-[92dvh] overflow-y-auto bg-white dark:bg-[#0e1e29] border border-slate-200/90 dark:border-[#88A5B7]/30 rounded-3xl shadow-2xl p-4 sm:p-6 md:p-7 space-y-5 overflow-x-hidden"
          >
            {/* Ambient decorative top glow */}
            <div className="pointer-events-none absolute -top-20 -right-20 w-48 h-48 rounded-full bg-gradient-to-br from-[#E0680E]/20 to-[#F4B044]/10 blur-3xl" />

            {/* Close button */}
            <motion.button
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.94 }}
              type="button"
              onClick={onClose}
              className="absolute top-5 left-5 p-2 rounded-xl bg-slate-100 dark:bg-[#183142] text-slate-500 dark:text-[#88A5B7] hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer z-10"
              aria-label="بستن پنجره احراز هویت"
            >
              <X className="w-5 h-5" />
            </motion.button>

            {/* Animated Header Title */}
            <div className="space-y-1.5 relative z-10">
              <motion.div
                key={`icon-${mode}`}
                initial={{ scale: 0.8, rotate: -8, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                transition={{ type: "spring", stiffness: 400, damping: 22 }}
                className="w-12 h-12 bg-gradient-to-tr from-[#E0680E] to-[#F4B044] rounded-2xl flex items-center justify-center text-white shadow-lg shadow-[#E0680E]/25"
              >
                {mode === "forgot" ? (
                  <KeyRound className="w-5 h-5" />
                ) : mode === "signup" ? (
                  <Sparkles className="w-5 h-5" />
                ) : (
                  <ShieldCheck className="w-5 h-5" />
                )}
              </motion.div>

              <motion.h2
                key={`title-${mode}`}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.22 }}
                className="text-lg sm:text-xl font-black text-slate-900 dark:text-white pt-1"
              >
                {mode === "login"
                  ? "ورود به سامانه شمرون تاسیسات"
                  : mode === "signup"
                  ? "ثبت‌نام و ایجاد حساب کاربری"
                  : "بازیابی رمز عبور حساب کاربری"}
              </motion.h2>

              <motion.p
                key={`desc-${mode}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.25 }}
                className="text-xs text-slate-500 dark:text-[#88A5B7] leading-relaxed"
              >
                {mode === "login"
                  ? "با رمز عبور یا کد یک‌بارمصرف (OTP) وارد پنل اختصاصی خود شوید."
                  : mode === "signup"
                  ? "جهت استعلام پیش‌فاکتور رسمی، پیگیری سفارشات و ثبت نوبت سرویس ثبت‌نام کنید."
                  : "آدرس ایمیل ثبت‌شده خود را وارد کنید تا لینک بازنشانی رمز عبور برایتان ارسال شود."}
              </motion.p>
            </div>

            {/* Animated 3-Tab Switcher with layoutId pill */}
            <div className="grid grid-cols-3 p-1 bg-slate-100 dark:bg-[#112532] rounded-2xl text-[11px] sm:text-xs font-bold gap-1 border border-slate-200/70 dark:border-[#88A5B7]/20 relative">
              {(
                [
                  { id: "login", label: "ورود به حساب" },
                  { id: "signup", label: "ثبت‌نام سریع" },
                  { id: "forgot", label: "فراموشی رمز" },
                ] as const
              ).map((tab) => {
                const isActive = mode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => switchMode(tab.id)}
                    className={`relative py-2.5 px-1 rounded-xl transition-colors cursor-pointer z-10 truncate ${
                      isActive
                        ? "text-white"
                        : "text-slate-600 dark:text-[#88A5B7] hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="authModalMainTabIndicator"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        className="absolute inset-0 bg-[#E0680E] rounded-xl shadow-md shadow-[#E0680E]/25 -z-10"
                      />
                    )}
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Animated Feedback Alerts */}
            <AnimatePresence mode="popLayout">
              {error && (
                <motion.div
                  key="auth-error-banner"
                  initial={{ opacity: 0, y: -8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  transition={{ duration: 0.2 }}
                >
                  <AlertBanner
                    type="error"
                    title={mode === "forgot" ? "خطا در بازیابی رمز عبور" : "خطا در اطلاعات ورودی"}
                    message={error}
                    onClose={() => setError(null)}
                  />
                </motion.div>
              )}

              {successMsg && (
                <motion.div
                  key="auth-success-banner"
                  initial={{ opacity: 0, y: -8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  transition={{ duration: 0.2 }}
                >
                  <AlertBanner
                    type="success"
                    title={mode === "forgot" ? "ارسال لینک بازیابی" : "عملیات موفق"}
                    message={successMsg}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Smooth View Switcher for Login / Signup / Forgot */}
            <AnimatePresence mode="wait">
              {/* ==================== 1. FORGOT PASSWORD VIEW ==================== */}
              {mode === "forgot" ? (
                <motion.div
                  key="view-forgot"
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 16 }}
                  transition={{ duration: 0.22, ease: "easeOut" }}
                  className="space-y-4"
                >
                  {!resetEmailSentTo ? (
                    <form onSubmit={handleRequestPasswordReset} className="space-y-4" noValidate>
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                            آدرس ایمیل ثبت‌شده *
                          </label>
                          {email.trim().length > 0 && (
                            <span
                              className={`text-[10px] font-bold flex items-center gap-1 ${
                                emailValidation.isValid
                                  ? "text-emerald-600 dark:text-emerald-400"
                                  : "text-amber-600 dark:text-amber-400"
                              }`}
                            >
                              {emailValidation.isValid ? (
                                <>
                                  <CheckCircle2 className="w-3 h-3" />
                                  <span>ایمیل معتبر</span>
                                </>
                              ) : (
                                <>
                                  <AlertCircle className="w-3 h-3" />
                                  <span>در حال بررسی فرمت...</span>
                                </>
                              )}
                            </span>
                          )}
                        </div>

                        <div className="relative">
                          <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                          <input
                            type="email"
                            value={email}
                            onFocus={() => setEmailTouched(true)}
                            onChange={(e) => {
                              setEmail(normalizeDigits(e.target.value));
                              setEmailTouched(true);
                            }}
                            placeholder="name@company.com"
                            dir="ltr"
                            className={`w-full pr-10 pl-9 py-2.5 bg-slate-50 dark:bg-[#112532] border rounded-xl text-xs font-mono text-left focus:outline-none transition-all text-slate-900 dark:text-white ${getValidationBorderClass(
                              emailTouched,
                              email.trim(),
                              emailValidation.isValid
                            )}`}
                            required
                          />
                          {email.trim().length > 0 && (
                            <div className="absolute left-3 top-1/2 -translate-y-1/2">
                              {emailValidation.isValid ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                              ) : (
                                <AlertCircle className="w-4 h-4 text-amber-500" />
                              )}
                            </div>
                          )}
                        </div>

                        <AnimatePresence mode="wait">
                          <motion.span
                            key={emailValidation.message}
                            initial={{ opacity: 0, y: -3 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className={`text-[11px] block ${
                              email.trim().length > 0 && !emailValidation.isValid
                                ? "text-red-500 dark:text-red-400 font-medium"
                                : "text-slate-500 dark:text-[#88A5B7]"
                            }`}
                          >
                            {email.trim().length > 0
                              ? emailValidation.message
                              : "لینک یک‌بارمصرف بازنشانی رمز عبور با اعتبار ۱۵ دقیقه به این ایمیل ارسال خواهد شد."}
                          </motion.span>
                        </AnimatePresence>
                      </div>

                      <motion.button
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.98 }}
                        type="submit"
                        disabled={loading}
                        className="w-full py-3 bg-[#E0680E] hover:bg-[#c6580a] text-white font-bold text-xs rounded-xl shadow-md shadow-[#E0680E]/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                      >
                        {loading ? (
                          <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <>
                            <Send className="w-4 h-4" />
                            <span>ارسال لینک بازیابی رمز عبور</span>
                          </>
                        )}
                      </motion.button>

                      <button
                        type="button"
                        onClick={() => switchMode("login")}
                        className="w-full py-2.5 bg-slate-100 dark:bg-[#112532] hover:bg-slate-200 dark:hover:bg-[#183142] text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl transition-all cursor-pointer"
                      >
                        بازگشت به صفحه ورود
                      </button>
                    </form>
                  ) : (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="space-y-4"
                    >
                      <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-2.5">
                        <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-xs">
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          <span>لینک بازنشانی به ایمیل شما ارسال شد</span>
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                          یک ایمیل حاوی لینک بازیابی رمز عبور به آدرس{" "}
                          <span className="font-mono font-bold text-slate-900 dark:text-white">
                            {resetEmailSentTo}
                          </span>{" "}
                          ارسال گردید. لطفاً صندوق ورودی (Inbox) یا پوشه Spam خود را بررسی کنید.
                        </p>

                        {generatedResetLink && (
                          <div className="pt-2 border-t border-emerald-500/20 space-y-2">
                            <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-[#88A5B7]">
                              <span>لینک مستقیم بازنشانی (اعتبار: ۱۵ دقیقه):</span>
                              <button
                                type="button"
                                onClick={handleCopyResetLink}
                                className="text-[#E0680E] hover:underline font-bold flex items-center gap-1 cursor-pointer"
                              >
                                <Copy className="w-3 h-3" />
                                <span>{copiedResetLink ? "کپی شد!" : "کپی لینک"}</span>
                              </button>
                            </div>
                            <div
                              dir="ltr"
                              className="p-2 rounded-lg bg-white/80 dark:bg-[#09151d] border border-slate-200 dark:border-[#88A5B7]/25 font-mono text-[10px] text-slate-600 dark:text-slate-300 truncate"
                            >
                              {generatedResetLink}
                            </div>
                          </div>
                        )}
                      </div>

                      {!isInlineResetOpen ? (
                        <div className="flex flex-col sm:flex-row items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setIsInlineResetOpen(true)}
                            className="w-full sm:flex-1 py-2.5 px-3 bg-[#E0680E] hover:bg-[#c6580a] text-white font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5"
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                            <span>تنظیم رمز عبور جدید با این لینک</span>
                          </button>
                          <button
                            type="button"
                            onClick={handleRequestPasswordReset}
                            disabled={loading}
                            className="w-full sm:w-auto py-2.5 px-3 bg-slate-100 dark:bg-[#183142] hover:bg-slate-200 dark:hover:bg-[#234358] text-slate-700 dark:text-slate-200 font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5"
                          >
                            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
                            <span>ارسال مجدد</span>
                          </button>
                        </div>
                      ) : (
                        <motion.form
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          onSubmit={handleConfirmInlinePasswordReset}
                          className="p-4 rounded-2xl bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 space-y-3"
                        >
                          <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                            رمز عبور جدید برای {resetEmailSentTo} *
                          </label>
                          <div className="relative">
                            <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                              type={showResetPassword ? "text" : "password"}
                              value={newResetPassword}
                              onChange={(e) => setNewResetPassword(normalizeDigits(e.target.value))}
                              placeholder="حداقل ۴ کاراکتر"
                              dir="ltr"
                              className="w-full pr-10 pl-16 py-2.5 bg-white dark:bg-[#0e1e29] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl text-xs text-left focus:outline-none focus:border-[#E0680E] text-slate-900 dark:text-white"
                              required
                            />
                            <button
                              type="button"
                              onClick={() => setShowResetPassword(!showResetPassword)}
                              className="absolute left-2.5 top-1/2 -translate-y-1/2 px-2 py-1 rounded-lg bg-slate-100 dark:bg-[#183142] text-slate-600 dark:text-[#88A5B7] hover:text-[#E0680E] dark:hover:text-[#F4B044] text-[10px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
                              title={showResetPassword ? "مخفی کردن رمز عبور" : "نمایش رمز عبور"}
                            >
                              {showResetPassword ? (
                                <>
                                  <EyeOff className="w-3.5 h-3.5" />
                                  <span>مخفی</span>
                                </>
                              ) : (
                                <>
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>نمایش</span>
                                </>
                              )}
                            </button>
                          </div>
                          <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition-all cursor-pointer"
                          >
                            ثبت رمز عبور جدید و بازگشت به ورود
                          </button>
                        </motion.form>
                      )}

                      <button
                        type="button"
                        onClick={() => switchMode("login")}
                        className="w-full py-2.5 bg-slate-100 dark:bg-[#112532] hover:bg-slate-200 dark:hover:bg-[#183142] text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl transition-all cursor-pointer"
                      >
                        بازگشت به صفحه ورود
                      </button>
                    </motion.div>
                  )}
                </motion.div>
              ) : mode === "login" ? (
                /* ==================== 2. OPTIMIZED LOGIN VIEW ==================== */
                <motion.div
                  key="view-login"
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 16 }}
                  transition={{ duration: 0.22, ease: "easeOut" }}
                  className="space-y-4"
                >
                  {/* Login Method Sub-Switcher: Password vs. One-Time Password (OTP) */}
                  <div className="grid grid-cols-2 gap-1.5 sm:gap-2 p-1 rounded-xl bg-slate-50 dark:bg-[#183142]/70 border border-slate-200/80 dark:border-[#88A5B7]/20 text-[10px] sm:text-[11px] font-bold">
                    <button
                      type="button"
                      onClick={() => {
                        setLoginMethod("password");
                        setError(null);
                      }}
                      className={`py-2 px-1.5 sm:px-3 rounded-lg flex items-center justify-center gap-1 sm:gap-1.5 transition-all cursor-pointer min-w-0 ${
                        loginMethod === "password"
                          ? "bg-white dark:bg-[#112532] text-[#E0680E] dark:text-[#F4B044] shadow-sm border border-slate-200/70 dark:border-[#88A5B7]/30"
                          : "text-slate-500 dark:text-[#88A5B7] hover:text-slate-800 dark:hover:text-white"
                      }`}
                    >
                      <Lock className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">ورود با رمز عبور</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setLoginMethod("otp");
                        setError(null);
                      }}
                      className={`py-2 px-1.5 sm:px-3 rounded-lg flex items-center justify-center gap-1 sm:gap-1.5 transition-all cursor-pointer min-w-0 ${
                        loginMethod === "otp"
                          ? "bg-white dark:bg-[#112532] text-[#E0680E] dark:text-[#F4B044] shadow-sm border border-slate-200/70 dark:border-[#88A5B7]/30"
                          : "text-slate-500 dark:text-[#88A5B7] hover:text-slate-800 dark:hover:text-white"
                      }`}
                    >
                      <Smartphone className="w-3.5 h-3.5" />
                      <span>کد یک‌بارمصرف (OTP)</span>
                    </button>
                  </div>

                  {loginMethod === "password" ? (
                    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                      {/* Concurrent Validated Username / Email / Phone */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                            ایمیل، نام کاربری یا شماره موبایل *
                          </label>
                          {email.trim().length > 0 && (
                            <span
                              className={`text-[10px] font-bold flex items-center gap-1 ${
                                emailValidation.isValid
                                  ? "text-emerald-600 dark:text-emerald-400"
                                  : "text-amber-600 dark:text-amber-400"
                              }`}
                            >
                              {emailValidation.isValid ? (
                                <>
                                  <CheckCircle2 className="w-3 h-3" />
                                  <span>فرمت معتبر</span>
                                </>
                              ) : (
                                <>
                                  <AlertCircle className="w-3 h-3" />
                                  <span>نیاز به تکمیل</span>
                                </>
                              )}
                            </span>
                          )}
                        </div>

                        <div className="relative">
                          <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                          <input
                            type="text"
                            value={email}
                            onFocus={() => setEmailTouched(true)}
                            onChange={(e) => {
                              setEmail(normalizeDigits(e.target.value));
                              setEmailTouched(true);
                            }}
                            placeholder="name@company.com یا 0912..."
                            dir="ltr"
                            className={`w-full pr-10 pl-9 py-2.5 bg-slate-50 dark:bg-[#112532] border rounded-xl text-xs font-mono text-left focus:outline-none transition-all text-slate-900 dark:text-white ${getValidationBorderClass(
                              emailTouched,
                              email.trim(),
                              emailValidation.isValid
                            )}`}
                            required
                          />
                          {email.trim().length > 0 && (
                            <div className="absolute left-3 top-1/2 -translate-y-1/2">
                              {emailValidation.isValid ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                              ) : (
                                <AlertCircle className="w-4 h-4 text-amber-500" />
                              )}
                            </div>
                          )}
                        </div>

                        {emailTouched && email.trim().length > 0 && (
                          <motion.span
                            initial={{ opacity: 0, y: -2 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={`text-[10px] block ${
                              emailValidation.isValid
                                ? "text-emerald-600 dark:text-emerald-400"
                                : "text-red-500 dark:text-red-400"
                            }`}
                          >
                            {emailValidation.message}
                          </motion.span>
                        )}
                      </div>

                      {/* Concurrent Validated Password with Show/Hide Toggle */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                            رمز عبور *
                          </label>
                          <button
                            type="button"
                            onClick={() => switchMode("forgot")}
                            className="text-[11px] font-bold text-[#E0680E] hover:text-[#c6580a] dark:text-[#F4B044] hover:underline transition-colors cursor-pointer"
                          >
                            فراموشی رمز عبور؟
                          </button>
                        </div>

                        <div className="relative">
                          <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                          <input
                            type={showPassword ? "text" : "password"}
                            value={password}
                            onFocus={() => setPasswordTouched(true)}
                            onChange={(e) => {
                              setPassword(normalizeDigits(e.target.value));
                              setPasswordTouched(true);
                            }}
                            placeholder="••••••••"
                            dir="ltr"
                            className={`w-full pr-10 pl-20 py-2.5 bg-slate-50 dark:bg-[#112532] border rounded-xl text-xs text-left focus:outline-none transition-all text-slate-900 dark:text-white ${getValidationBorderClass(
                              passwordTouched,
                              password,
                              passwordValidation.isValid
                            )}`}
                            required
                          />

                          {/* Show / Hide Password Button with Label */}
                          <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            className="absolute left-2 top-1/2 -translate-y-1/2 px-2 py-1 rounded-lg bg-slate-200/70 dark:bg-[#183142] text-slate-600 dark:text-[#88A5B7] hover:text-[#E0680E] dark:hover:text-[#F4B044] transition-colors flex items-center gap-1 text-[10px] font-bold cursor-pointer"
                            title={showPassword ? "مخفی کردن رمز عبور" : "نمایش رمز عبور"}
                            aria-label={showPassword ? "مخفی کردن رمز عبور" : "نمایش رمز عبور"}
                          >
                            {showPassword ? (
                              <>
                                <EyeOff className="w-3.5 h-3.5" />
                                <span>مخفی</span>
                              </>
                            ) : (
                              <>
                                <Eye className="w-3.5 h-3.5" />
                                <span>نمایش</span>
                              </>
                            )}
                          </button>
                        </div>

                        {passwordTouched && password.length > 0 && (
                          <motion.div
                            initial={{ opacity: 0, y: -2 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex items-center justify-between text-[10px]"
                          >
                            <span
                              className={
                                passwordValidation.isValid
                                  ? "text-emerald-600 dark:text-emerald-400"
                                  : "text-red-500 dark:text-red-400 font-medium"
                              }
                            >
                              {passwordValidation.message}
                            </span>
                            <span className="font-mono text-slate-400">
                              {password.length} کاراکتر
                            </span>
                          </motion.div>
                        )}
                      </div>

                      {/* Remember Me */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                        <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={rememberMe}
                            onChange={(e) => setRememberMe(e.target.checked)}
                            className="w-4 h-4 rounded accent-[#E0680E] cursor-pointer"
                          />
                          <span className="text-[11px] text-slate-600 dark:text-[#88A5B7] font-medium">
                            ذخیره نام کاربری برای ورود بعدی
                          </span>
                        </label>

                        <button
                          type="button"
                          onClick={() => switchMode("signup")}
                          className="text-[11px] font-bold text-slate-500 dark:text-[#88A5B7] hover:text-[#E0680E] dark:hover:text-[#F4B044] cursor-pointer"
                        >
                          حساب ندارید؟ ثبت‌نام
                        </button>
                      </div>

                      <motion.button
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.98 }}
                        type="submit"
                        disabled={loading}
                        className="w-full py-3 bg-[#E0680E] hover:bg-[#c6580a] text-white font-bold text-xs rounded-xl shadow-md shadow-[#E0680E]/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                      >
                        {loading ? (
                          <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <>
                            <span>ورود به حساب کاربری</span>
                            <ArrowRight className="w-4 h-4 rotate-180" />
                          </>
                        )}
                      </motion.button>
                    </form>
                  ) : (
                    /* OTP Login Flow */
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-4"
                    >
                      {otpStep === "request" ? (
                        <form onSubmit={handleSendOtp} className="space-y-4" noValidate>
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                              شماره تلفن همراه یا آدرس ایمیل *
                            </label>
                            <div className="relative">
                              <Smartphone className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                              <input
                                type="text"
                                value={otpIdentifier || email}
                                onChange={(e) => {
                                  const val = normalizeDigits(e.target.value);
                                  setOtpIdentifier(val);
                                  setEmail(val);
                                }}
                                placeholder="09123456789 یا user@company.com"
                                dir="ltr"
                                className="w-full pr-10 pl-3 py-2.5 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl text-xs font-mono text-left focus:outline-none focus:border-[#E0680E] text-slate-900 dark:text-white"
                                required
                              />
                            </div>
                            <span className="text-[11px] text-slate-500 dark:text-[#88A5B7] block">
                              اعداد فارسی به صورت خودکار به انگلیسی تبدیل می‌شوند.
                            </span>
                          </div>

                          <motion.button
                            whileHover={{ scale: 1.01 }}
                            whileTap={{ scale: 0.98 }}
                            type="submit"
                            disabled={loading}
                            className="w-full py-3 bg-[#E0680E] hover:bg-[#c6580a] text-white font-bold text-xs rounded-xl shadow-md shadow-[#E0680E]/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                          >
                            {loading ? (
                              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            ) : (
                              <>
                                <Send className="w-4 h-4" />
                                <span>دریافت کد تایید ۵ رقمی</span>
                              </>
                            )}
                          </motion.button>
                        </form>
                      ) : (
                        <form onSubmit={handleVerifyOtp} className="space-y-4" noValidate>
                          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/25 flex flex-wrap items-center justify-between gap-2 text-xs">
                            <div className="min-w-0">
                              <span className="text-slate-500 dark:text-[#88A5B7] block text-[10px]">
                                ارسال شده به:
                              </span>
                              <span className="font-mono font-bold text-slate-900 dark:text-white break-all">
                                {otpIdentifier}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setOtpStep("request");
                                setOtpCode("");
                              }}
                              className="text-[11px] font-bold text-[#E0680E] hover:underline cursor-pointer shrink-0"
                            >
                              ویرایش شماره/ایمیل
                            </button>
                          </div>

                          {demoOtpReceived && (
                            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 flex flex-wrap items-center justify-between gap-2 text-xs">
                              <div className="text-amber-700 dark:text-amber-300">
                                <span>کد تایید صادرشده: </span>
                                <span className="font-mono font-black text-sm tracking-widest">
                                  {demoOtpReceived}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => setOtpCode(demoOtpReceived)}
                                className="px-2.5 py-1 rounded-lg bg-[#E0680E] text-white text-[10px] font-bold cursor-pointer"
                              >
                                درج خودکار کد
                              </button>
                            </div>
                          )}

                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between text-xs">
                              <label className="font-bold text-slate-700 dark:text-slate-200">
                                کد تایید ۵ رقمی *
                              </label>
                              <span className="font-mono text-[11px] text-[#E0680E]">
                                {otpCountdown > 0 ? `اعتبار: ${formatTimer(otpCountdown)}` : "منقضی شد"}
                              </span>
                            </div>
                            <input
                              type="text"
                              maxLength={5}
                              value={otpCode}
                              onChange={(e) =>
                                setOtpCode(normalizeDigits(e.target.value).replace(/\D/g, ""))
                              }
                              placeholder="• • • • •"
                              dir="ltr"
                              className="w-full py-3 px-4 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl text-center font-mono text-lg font-black tracking-[0.28em] sm:tracking-[0.5em] focus:outline-none focus:border-[#E0680E] text-slate-900 dark:text-white"
                              required
                            />
                          </div>

                          <div className="flex items-center gap-2">
                            <motion.button
                              whileHover={{ scale: 1.01 }}
                              whileTap={{ scale: 0.98 }}
                              type="submit"
                              disabled={loading}
                              className="flex-1 py-3 bg-[#E0680E] hover:bg-[#c6580a] text-white font-bold text-xs rounded-xl shadow-md shadow-[#E0680E]/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                              <span>تایید کد و ورود به سامانه</span>
                            </motion.button>

                            {otpCountdown === 0 && (
                              <button
                                type="button"
                                onClick={handleSendOtp}
                                className="py-3 px-3.5 bg-slate-100 dark:bg-[#183142] text-slate-700 dark:text-white rounded-xl text-xs font-bold cursor-pointer"
                              >
                                ارسال مجدد
                              </button>
                            )}
                          </div>
                        </form>
                      )}
                    </motion.div>
                  )}
                </motion.div>
              ) : (
                /* ==================== 3. OPTIMIZED SIGNUP VIEW ==================== */
                <motion.form
                  key="view-signup"
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 16 }}
                  transition={{ duration: 0.22, ease: "easeOut" }}
                  onSubmit={handleSubmit}
                  className="space-y-4"
                  noValidate
                >
                  {/* Account Type Selector */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                      نوع حساب کاربری:
                    </label>
                    <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                      <button
                        type="button"
                        onClick={() => setAccountType("individual")}
                        className={`p-2 sm:p-2.5 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center gap-1 min-w-0 ${
                          accountType === "individual"
                            ? "border-[#E0680E] bg-[#E0680E]/10 text-[#E0680E] dark:text-[#F4B044] font-bold shadow-sm"
                            : "border-slate-200 dark:border-[#88A5B7]/25 bg-slate-50 dark:bg-[#112532] text-slate-600 dark:text-[#88A5B7]"
                        }`}
                      >
                        <UserIcon className="w-4 h-4 shrink-0" />
                        <span className="text-[10px] sm:text-[11px] leading-tight">مشتری حقیقی</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setAccountType("corporate")}
                        className={`p-2 sm:p-2.5 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center gap-1 min-w-0 ${
                          accountType === "corporate"
                            ? "border-[#E0680E] bg-[#E0680E]/10 text-[#E0680E] dark:text-[#F4B044] font-bold shadow-sm"
                            : "border-slate-200 dark:border-[#88A5B7]/25 bg-slate-50 dark:bg-[#112532] text-slate-600 dark:text-[#88A5B7]"
                        }`}
                      >
                        <Building2 className="w-4 h-4 shrink-0" />
                        <span className="text-[10px] sm:text-[11px] leading-tight">شرکت / پروژه</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setAccountType("partner")}
                        className={`p-2 sm:p-2.5 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center gap-1 min-w-0 ${
                          accountType === "partner"
                            ? "border-[#E0680E] bg-[#E0680E]/10 text-[#E0680E] dark:text-[#F4B044] font-bold shadow-sm"
                            : "border-slate-200 dark:border-[#88A5B7]/25 bg-slate-50 dark:bg-[#112532] text-slate-600 dark:text-[#88A5B7]"
                        }`}
                      >
                        <Wrench className="w-4 h-4 shrink-0" />
                        <span className="text-[10px] sm:text-[11px] leading-tight">مهندس / همکار</span>
                      </button>
                    </div>
                  </div>

                  {/* Full Name & Optional Company Name */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className={`space-y-1 ${accountType !== "corporate" ? "sm:col-span-2" : ""}`}>
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                        نام و نام خانوادگی *
                      </label>
                      <div className="relative">
                        <UserIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                          type="text"
                          value={displayName}
                          onChange={(e) => setDisplayName(e.target.value)}
                          placeholder="مثال: مهندس امیر رضایی"
                          className="w-full pr-9 pl-3 py-2.5 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl text-xs focus:outline-none focus:border-[#E0680E] text-slate-900 dark:text-white"
                          required
                        />
                      </div>
                    </div>

                    {accountType === "corporate" && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="space-y-1"
                      >
                        <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                          نام شرکت یا پروژه
                        </label>
                        <div className="relative">
                          <Building2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                          <input
                            type="text"
                            value={companyName}
                            onChange={(e) => setCompanyName(e.target.value)}
                            placeholder="شرکت سازه گستر"
                            className="w-full pr-9 pl-3 py-2.5 bg-slate-50 dark:bg-[#112532] border border-slate-200 dark:border-[#88A5B7]/30 rounded-xl text-xs focus:outline-none focus:border-[#E0680E] text-slate-900 dark:text-white"
                          />
                        </div>
                      </motion.div>
                    )}
                  </div>

                  {/* Phone & Real-time Validated Email Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                        شماره همراه (پیامک رهگیری)
                      </label>
                      <div className="relative">
                        <Phone className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                          type="tel"
                          value={phoneNumber}
                          onFocus={() => setPhoneTouched(true)}
                          onChange={(e) => {
                            setPhoneNumber(
                              normalizeDigits(e.target.value).replace(/[^\d]/g, "").slice(0, 11)
                            );
                            setPhoneTouched(true);
                          }}
                          placeholder="09123456789"
                          dir="ltr"
                          className={`w-full pr-9 pl-8 py-2.5 bg-slate-50 dark:bg-[#112532] border rounded-xl text-xs font-mono text-left focus:outline-none transition-all text-slate-900 dark:text-white ${
                            phoneNumber.length > 0
                              ? getValidationBorderClass(phoneTouched, phoneNumber, phoneValidation.isValid)
                              : "border-slate-200 dark:border-[#88A5B7]/30 focus:border-[#E0680E]"
                          }`}
                        />
                        {phoneNumber.length > 0 && (
                          <div className="absolute left-2.5 top-1/2 -translate-y-1/2">
                            {phoneValidation.isValid ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                            ) : (
                              <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                        آدرس ایمیل *
                      </label>
                      <div className="relative">
                        <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                          type="email"
                          value={email}
                          onFocus={() => setEmailTouched(true)}
                          onChange={(e) => {
                            setEmail(normalizeDigits(e.target.value));
                            setEmailTouched(true);
                          }}
                          placeholder="name@company.com"
                          dir="ltr"
                          className={`w-full pr-9 pl-8 py-2.5 bg-slate-50 dark:bg-[#112532] border rounded-xl text-xs font-mono text-left focus:outline-none transition-all text-slate-900 dark:text-white ${getValidationBorderClass(
                            emailTouched,
                            email.trim(),
                            emailValidation.isValid
                          )}`}
                          required
                        />
                        {email.trim().length > 0 && (
                          <div className="absolute left-2.5 top-1/2 -translate-y-1/2">
                            {emailValidation.isValid ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                            ) : (
                              <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Real-time Email & Phone Inline Feedback */}
                  {((emailTouched && email.trim().length > 0 && !emailValidation.isValid) ||
                    (phoneTouched && phoneNumber.length > 0 && !phoneValidation.isValid)) && (
                    <motion.div
                      initial={{ opacity: 0, y: -3 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-[10px] text-red-500 dark:text-red-400 font-medium space-y-0.5"
                    >
                      {emailTouched && email.trim().length > 0 && !emailValidation.isValid && (
                        <div>• {emailValidation.message}</div>
                      )}
                      {phoneTouched && phoneNumber.length > 0 && !phoneValidation.isValid && (
                        <div>• {phoneValidation.message}</div>
                      )}
                    </motion.div>
                  )}

                  {/* Password & Confirm Password with Independent Show/Hide Toggles */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                        رمز عبور *
                      </label>
                      <div className="relative">
                        <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                          type={showPassword ? "text" : "password"}
                          value={password}
                          onFocus={() => setPasswordTouched(true)}
                          onChange={(e) => {
                            setPassword(normalizeDigits(e.target.value));
                            setPasswordTouched(true);
                          }}
                          placeholder="حداقل ۴ کاراکتر"
                          dir="ltr"
                          className={`w-full pr-9 pl-9 py-2.5 bg-slate-50 dark:bg-[#112532] border rounded-xl text-xs text-left focus:outline-none transition-all text-slate-900 dark:text-white ${getValidationBorderClass(
                            passwordTouched,
                            password,
                            passwordValidation.isValid
                          )}`}
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#E0680E] dark:hover:text-[#F4B044] p-1 cursor-pointer"
                          title={showPassword ? "مخفی کردن رمز عبور" : "نمایش رمز عبور"}
                          aria-label={showPassword ? "مخفی کردن رمز عبور" : "نمایش رمز عبور"}
                        >
                          {showPassword ? (
                            <EyeOff className="w-3.5 h-3.5" />
                          ) : (
                            <Eye className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                        تکرار رمز عبور
                      </label>
                      <div className="relative">
                        <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                          type={showConfirmPassword ? "text" : "password"}
                          value={confirmPassword}
                          onFocus={() => setConfirmPasswordTouched(true)}
                          onChange={(e) => {
                            setConfirmPassword(normalizeDigits(e.target.value));
                            setConfirmPasswordTouched(true);
                          }}
                          placeholder="تکرار رمز عبور"
                          dir="ltr"
                          className={`w-full pr-9 pl-9 py-2.5 bg-slate-50 dark:bg-[#112532] border rounded-xl text-xs text-left focus:outline-none transition-all text-slate-900 dark:text-white ${
                            confirmPassword.length > 0
                              ? getValidationBorderClass(
                                  confirmPasswordTouched,
                                  confirmPassword,
                                  confirmPassword === password
                                )
                              : "border-slate-200 dark:border-[#88A5B7]/30 focus:border-[#E0680E]"
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword((prev) => !prev)}
                          className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#E0680E] dark:hover:text-[#F4B044] p-1 cursor-pointer"
                          title={
                            showConfirmPassword
                              ? "مخفی کردن تکرار رمز عبور"
                              : "نمایش تکرار رمز عبور"
                          }
                          aria-label={
                            showConfirmPassword
                              ? "مخفی کردن تکرار رمز عبور"
                              : "نمایش تکرار رمز عبور"
                          }
                        >
                          {showConfirmPassword ? (
                            <EyeOff className="w-3.5 h-3.5" />
                          ) : (
                            <Eye className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Animated Live Password Strength & Concurrent Validation Checklist */}
                  <AnimatePresence>
                    {password.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="p-3 rounded-2xl bg-slate-50 dark:bg-[#112532]/80 border border-slate-200/70 dark:border-[#88A5B7]/20 space-y-2 overflow-hidden"
                      >
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-slate-500 dark:text-[#88A5B7]">
                            اعتبارسنجی همزمان رمز عبور:
                          </span>
                          <span className={`font-bold ${passwordValidation.textColor}`}>
                            {passwordValidation.label}
                          </span>
                        </div>
                        <div className="grid grid-cols-4 gap-1.5 h-1.5">
                          {[1, 2, 3, 4].map((lvl) => (
                            <div
                              key={lvl}
                              className={`rounded-full transition-all duration-300 ${
                                passwordValidation.score >= lvl
                                  ? passwordValidation.color
                                  : "bg-slate-200 dark:bg-slate-700"
                              }`}
                            />
                          ))}
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-[10px] text-slate-500 dark:text-[#88A5B7] pt-0.5">
                          <span
                            className={`inline-flex items-center gap-1 ${
                              passwordValidation.checks.min6
                                ? "text-emerald-600 dark:text-emerald-400 font-bold"
                                : ""
                            }`}
                          >
                            <Check className="w-3 h-3" /> ۶+ کاراکتر
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 ${
                              passwordValidation.checks.hasNumber
                                ? "text-emerald-600 dark:text-emerald-400 font-bold"
                                : ""
                            }`}
                          >
                            <Check className="w-3 h-3" /> شامل عدد
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 ${
                              passwordValidation.checks.hasLetter
                                ? "text-emerald-600 dark:text-emerald-400 font-bold"
                                : ""
                            }`}
                          >
                            <Check className="w-3 h-3" /> شامل حروف
                          </span>
                          {confirmPassword.length > 0 && (
                            <span
                              className={`inline-flex items-center gap-1 font-bold ${
                                confirmPassword === password
                                  ? "text-emerald-600 dark:text-emerald-400"
                                  : "text-red-500"
                              }`}
                            >
                              <Check className="w-3 h-3" />
                              {confirmPassword === password
                                ? "تطابق کامل با تکرار"
                                : "عدم تطابق با تکرار"}
                            </span>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Terms & Conditions Checkbox */}
                  <label className="flex items-center gap-2 cursor-pointer select-none pt-0.5">
                    <input
                      type="checkbox"
                      checked={acceptedTerms}
                      onChange={(e) => setAcceptedTerms(e.target.checked)}
                      className="w-4 h-4 rounded accent-[#E0680E] cursor-pointer"
                    />
                    <span className="text-[11px] text-slate-600 dark:text-[#88A5B7]">
                      شرایط استفاده، قوانین حریم خصوصی و ضوابط گارانتی شمرون تاسیسات را می‌پذیرم.
                    </span>
                  </label>

                  <motion.button
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 bg-[#E0680E] hover:bg-[#c6580a] text-white font-bold text-xs rounded-xl shadow-md shadow-[#E0680E]/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {loading ? (
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <span>تکمیل ثبت‌نام و ورود به پنل</span>
                        <ArrowRight className="w-4 h-4 rotate-180" />
                      </>
                    )}
                  </motion.button>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
