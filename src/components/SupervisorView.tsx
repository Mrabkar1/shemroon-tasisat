import React, { useState, useEffect, useMemo } from "react";
import { authFetch } from "../utils/authClient";
import {
  Wrench,
  MapPin,
  Phone,
  CheckCircle2,
  Clock,
  FileText,
  Search,
  Send,
  Sparkles,
  RefreshCw,
  Award,
  Wallet,
  Package,
  Hammer,
  ClipboardCheck,
  PlusCircle,
  AlertTriangle,
  ThermometerSnowflake,
  Flame,
  Gauge,
  Check,
  ShieldCheck,
  UserCheck,
  Calendar,
  Building2,
  Percent
} from "lucide-react";
import { HVAC_PRODUCTS } from "../data";
import { MaintenanceBooking } from "../types";

interface TechDoc {
  title: string;
  content: string;
}

interface PartnerWorkOrder {
  id: string;
  title: string;
  category: "نصب و راه‌اندازی" | "تعمیر و عیب‌یابی" | "سرویس دوره‌ای موتورخانه" | "شارژ گاز و لوله‌کشی";
  district: string;
  address: string;
  customerName: string;
  customerPhone: string;
  equipmentModel: string;
  preferredDate: string;
  preferredTime: string;
  estimatedFee: number;
  commissionBonus: number;
  urgency: "فوری (اعزام امروز)" | "عادی (طبق نوبت)" | "پروژه‌ای";
  status: "available" | "accepted" | "completed";
  notes: string;
}

interface ReferredProject {
  id: string;
  customerName: string;
  customerPhone: string;
  tehranDistrict: string;
  projectType: string;
  estimatedValue: number;
  commissionRate: number;
  commissionAmount: number;
  date: string;
  status: "در حال کارشناسی" | "پیش‌فاکتور صادر شده" | "تسویه و واریز شده";
}

const INITIAL_PARTNER_WORK_ORDERS: PartnerWorkOrder[] = [
  {
    id: "JOB-1405-801",
    title: "عیب‌یابی خطای فشار بالا و سرویس کندانسور چیلر ۴۰ تن",
    category: "تعمیر و عیب‌یابی",
    district: "منطقه ۱ تهران - نیاوران",
    address: "نیاوران، خیابان باهنر، مجتمع مسکونی سروستان، موتورخانه مرکزی",
    customerName: "مهندس کسری تهرانی",
    customerPhone: "09121114580",
    equipmentModel: "چیلر تراکمی اسکرو شمرون تاسیسات مدل BAF-40T",
    preferredDate: "۱۴۰۵/۰۷/۰۸",
    preferredTime: "۰۹:۰۰ تا ۱۲:۰۰",
    estimatedFee: 4800000,
    commissionBonus: 650000,
    urgency: "فوری (اعزام امروز)",
    status: "available",
    notes: "فشار دیسچارژ روی مدار ۱ بالا می‌رود؛ نیاز به شستشوی کویل کندانسور و بررسی شیر انبساط و گیج فشار گاز R410a."
  },
  {
    id: "JOB-1405-802",
    title: "نصب و لوله‌کشی ۳ دستگاه فن‌کویل سقفی توکار و ترموستات",
    category: "نصب و راه‌اندازی",
    district: "منطقه ۲ تهران - سعادت‌آباد",
    address: "سعادت‌آباد، میدان کاج، سرو غربی، پلاک ۴۲، طبقه چهارم",
    customerName: "دکتر فرهاد مجیدیان",
    customerPhone: "09123349012",
    equipmentModel: "فن‌کویل سقفی توکار ۶۰۰ CFM شمرون تاسیسات",
    preferredDate: "۱۴۰۵/۰۷/۰۹",
    preferredTime: "۱۰:۰۰ تا ۱۶:۰۰",
    estimatedFee: 6500000,
    commissionBonus: 900000,
    urgency: "عادی (طبق نوبت)",
    status: "available",
    notes: "شیرآلات برنجی، شلنگ فلکسیبل و عایق الاستومری از انبار مرکزی تحویل همکار می‌گردد. ثبت فرم گارانتی پس از هواگیری الزامی است."
  },
  {
    id: "JOB-1405-803",
    title: "سرویس کامل مشعل، رسوب‌زدایی مبدل و تنظیم کلکتور موتورخانه",
    category: "سرویس دوره‌ای موتورخانه",
    district: "منطقه ۳ تهران - پاسداران",
    address: "پاسداران، بوستان هفتم، پلاک ۱۸، برج مسکونی پارسیان",
    customerName: "حاج‌آقا رضایی (مدیر ساختمان)",
    customerPhone: "09122057731",
    equipmentModel: "دیگ چدنی شوفاژکار + مشعل دوگانه‌سوز ایران رادیاتور",
    preferredDate: "۱۴۰۵/۰۷/۱۰",
    preferredTime: "۰۸:۳۰ تا ۱۳:۳۰",
    estimatedFee: 5200000,
    commissionBonus: 750000,
    urgency: "عادی (طبق نوبت)",
    status: "accepted",
    notes: "تنظیم نسبت هوا و گاز مشعل، تعویض فیلتر گازوئیل، بررسی پمپ‌های سیرکولاسیون گراندفوس و تست ترموستات جداری."
  },
  {
    id: "JOB-1405-804",
    title: "نشت‌یابی ازت، وکیوم و شارژ گاز کامل داکت اسپلیت اینورتر",
    category: "شارژ گاز و لوله‌کشی",
    district: "منطقه ۵ تهران - شهرک غرب",
    address: "شهرک غرب، بلوار دادمان، خیابان فخار مقدم، پلاک ۱۱",
    customerName: "خانم مهندس نادری",
    customerPhone: "09124489103",
    equipmentModel: "داکت اسپلیت اینورتر ۳۶۰۰۰ گرین (گاز R410a)",
    preferredDate: "۱۴۰۵/۰۷/۰۸",
    preferredTime: "۱۴:۰۰ تا ۱۷:۰۰",
    estimatedFee: 3900000,
    commissionBonus: 500000,
    urgency: "فوری (اعزام امروز)",
    status: "available",
    notes: "کپسول گاز R410a اصلی و گیج منیفولد دیجیتال همراه تکنسین باشد. بررسی مهره‌های فلیر یونیت بیرونی."
  },
  {
    id: "JOB-1405-805",
    title: "تعویض پروانه و بلبرینگ پمپ سیرکولاسیون خطی ۳ اینچ موتورخانه",
    category: "تعمیر و عیب‌یابی",
    district: "منطقه ۶ تهران - یوسف‌آباد",
    address: "یوسف‌آباد، خیابان سیدجمال‌الدین اسدآبادی، خیابان ۳۲، پلاک ۹",
    customerName: "آقای بهرام جاوید",
    customerPhone: "09128893410",
    equipmentModel: "پمپ خطی سیرکولاسیون پنتاکس ایتالیا",
    preferredDate: "۱۴۰۵/۰۷/۰۵",
    preferredTime: "۱۰:۰۰ تا ۱۳:۰۰",
    estimatedFee: 3200000,
    commissionBonus: 450000,
    urgency: "پروژه‌ای",
    status: "completed",
    notes: "مکانیکال سیل و بلبرینگ‌ها با قطعه اصلی تعویض شد و صورت‌جلسه تحویل به امضای مدیر ساختمان رسید."
  }
];

const INITIAL_REFERRED_PROJECTS: ReferredProject[] = [
  {
    id: "REF-991",
    customerName: "ساختمان پزشکان ونک (مهندس افشار)",
    customerPhone: "09121048821",
    tehranDistrict: "میدان ونک - خیابان ملاصدرا",
    projectType: "تامین و جایگزینی ۱ دستگاه مینی‌چیلر ۸ تن و ۱۲ عدد فن‌کویل",
    estimatedValue: 385000000,
    commissionRate: 6,
    commissionAmount: 23100000,
    date: "۱۴۰۵/۰۶/۲۴",
    status: "تسویه و واریز شده"
  },
  {
    id: "REF-994",
    customerName: "مجتمع اداری جردن (آقای شریفی)",
    customerPhone: "09123194402",
    tehranDistrict: "بلوار نلسون ماندلا (جردن)",
    projectType: "بازسازی کامل کلکتور، دیگ آبگرم و ۳ عدد پمپ سیرکولاسیون",
    estimatedValue: 145000000,
    commissionRate: 7,
    commissionAmount: 10150000,
    date: "۱۴۰۵/۰۷/۰۳",
    status: "پیش‌فاکتور صادر شده"
  }
];

const FIELD_QUICK_GUIDES = [
  {
    title: "جدول فشار استاندارد شارژ گاز مبردها در آب‌وهوای تهران",
    badge: "مبرد و شارژ گاز",
    items: [
      "گاز R410a (اینورتر و چیلر): فشار ساکشن ۱۱۵ تا ۱۳۰ PSI | فشار دیسچارژ ۳۸۰ تا ۴۳۰ PSI (حتماً به صورت مایع با ترازو شارژ شود)",
      "گاز R22 (اسپلیت و چیلر قدیمی): فشار ساکشن ۶۰ تا ۷۰ PSI | فشار دیسچارژ ۲۲۵ تا ۲۶۰ PSI",
      "گاز R134a (چیلر اسکرو): فشار ساکشن ۳۲ تا ۴۰ PSI | فشار دیسچارژ ۱۴۰ تا ۱۷۵ PSI"
    ]
  },
  {
    title: "کدهای خطای رایج برد چیلر، داکت اسپلیت و پکیج شوفاژ",
    badge: "عیب‌یابی برد و سنسور",
    items: [
      "خطای E1 / HP (High Pressure): کثیفی کندانسور، خرابی فن کندانسور، بسته بودن شیر سرویس یا شارژ بیش از حد مبرد",
      "خطای E2 / LP (Low Pressure): نشتی گاز مبرد، کیپ شدن درایر یا صافی، یخ‌زدگی اواپراتور یا خرابی پرشرسوئیچ پایین",
      "خطای E3 / Flow Switch: قطع جریان آب در اواپراتور چیلر، هواگرفتگی لوله، خرابی پمپ سیرکولاسیون یا گیرکردن تیغه فلوسوئیچ",
      "خطای E4 / Sensor Fault: قطع یا اتصال کوتاه ترمیستور NTC لوله یا محیط (مقاومت استاندارد ۱۰ کیلو اهم در دمای ۲۵ درجه)"
    ]
  },
  {
    title: "ضوابط تایید گارانتی نصب برای نصاب‌ها و استادکاران مجاز",
    badge: "الزامات گارانتی",
    items: [
      "نصب صافی (Strainer) و شیر هواگیری اتوماتیک در ورودی تمامی فن‌کویل‌ها و چیلرها الزامی است.",
      "وکیوم مدار تبرید حداقل به مدت ۳۰ دقیقه تا رسیدن به خلأ ۵۰۰ میکرون پیش از باز کردن شیر سرویس.",
      "کنترل تراز بودن شاسی دستگاه، نصب لرزه‌گیر لاستیکی و ثبت جریان (آمپر) مصرفی کمپرسور در برگ راه‌اندازی."
    ]
  }
];

export default function SupervisorView() {
  const [activeTab, setActiveTab] = useState<"agency" | "jobs" | "pricelist" | "referral" | "troubleshooting">("agency");

  // Agency / Dealership Application State
  const [agencyApplicantName, setAgencyApplicantName] = useState("");
  const [agencyWorkshopName, setAgencyWorkshopName] = useState("");
  const [agencyPhone, setAgencyPhone] = useState("");
  const [agencyDistrict, setAgencyDistrict] = useState("منطقه ۱ - شمیرانات، نیاوران و تجریش");
  const [agencyType, setAgencyType] = useState("نمایندگی نصب، راه‌اندازی و خدمات پس از فروش (ویژه تاسیساتی‌ها)");
  const [agencyExperienceYears, setAgencyExperienceYears] = useState("۵ تا ۱۰ سال سابقه کار تاسیسات");
  const [agencyAddress, setAgencyAddress] = useState("");
  const [agencyNotes, setAgencyNotes] = useState("");
  const [agencySubmittedCode, setAgencySubmittedCode] = useState<string | null>(null);
  const [agencyApplications, setAgencyApplications] = useState<
    {
      code: string;
      applicantName: string;
      workshopName: string;
      phone: string;
      district: string;
      type: string;
      experience: string;
      date: string;
      status: string;
    }[]
  >([
    {
      code: "AG-1405-412",
      applicantName: "استاد محسن رضوانی",
      workshopName: "تاسیسات و خدمات فنی رضوانی",
      phone: "09123458891",
      district: "منطقه ۲ - سعادت‌آباد و شهرک غرب",
      type: "نمایندگی نصب، راه‌اندازی و خدمات پس از فروش (ویژه تاسیساتی‌ها)",
      experience: "بیش از ۱۰ سال سابقه کار تاسیسات",
      date: "۱۴۰۵/۰۶/۱۸",
      status: "تایید شده — کد نمایندگی فعال"
    },
    {
      code: "AG-1405-429",
      applicantName: "مهندس سعید دولتشاهی",
      workshopName: "فروشگاه و پیمانکاری تهویه البرز",
      phone: "09121186420",
      district: "منطقه ۴ - تهرانپارس و هروی",
      type: "عاملیت مجاز فروش تجهیزات و تامین قطعات",
      experience: "۵ تا ۱۰ سال سابقه کار تاسیسات",
      date: "۱۴۰۵/۰۷/۰۲",
      status: "در مرحله بازدید و صدور گواهی نمایندگی"
    }
  ]);

  const handleAgencySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!agencyApplicantName.trim() || !agencyPhone.trim()) return;
    const code = `AG-1405-${Math.floor(500 + Math.random() * 499)}`;
    setAgencyApplications((prev) => [
      {
        code,
        applicantName: agencyApplicantName.trim(),
        workshopName: agencyWorkshopName.trim() || "دفتر فنی و تاسیساتی همکار",
        phone: agencyPhone.trim(),
        district: agencyDistrict,
        type: agencyType,
        experience: agencyExperienceYears,
        date: new Date().toLocaleDateString("fa-IR"),
        status: "ثبت شد — در انتظار تماس واحد اعطای نمایندگی"
      },
      ...prev
    ]);
    setAgencySubmittedCode(code);
    setAgencyApplicantName("");
    setAgencyWorkshopName("");
    setAgencyPhone("");
    setAgencyAddress("");
    setAgencyNotes("");
  };
  const [workOrders, setWorkOrders] = useState<PartnerWorkOrder[]>(INITIAL_PARTNER_WORK_ORDERS);
  const [districtFilter, setDistrictFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [jobActionBanner, setJobActionBanner] = useState<string | null>(null);

  // Price list search & reserve state
  const [priceSearch, setPriceSearch] = useState<string>("");
  const [reservedItems, setReservedItems] = useState<Record<string, number>>({});
  const [reserveNotice, setReserveNotice] = useState<string | null>(null);

  // Referral form state
  const [referredProjects, setReferredProjects] = useState<ReferredProject[]>(INITIAL_REFERRED_PROJECTS);
  const [refCustomerName, setRefCustomerName] = useState("");
  const [refCustomerPhone, setRefCustomerPhone] = useState("");
  const [refDistrict, setRefDistrict] = useState("منطقه ۱ - شمیرانات و نیاوران");
  const [refProjectType, setRefProjectType] = useState("خرید و نصب چیلر / مینی‌چیلر");
  const [refEstimatedValue, setRefEstimatedValue] = useState("");
  const [refNotes, setRefNotes] = useState("");
  const [refSuccessMsg, setRefSuccessMsg] = useState<string | null>(null);

  // Technical docs & Field AI Assistant
  const [techDocs, setTechDocs] = useState<TechDoc[]>([]);
  const [docSearchQuery, setDocSearchQuery] = useState("");
  const [techQuery, setTechQuery] = useState("");
  const [loadingTechAi, setLoadingTechAi] = useState(false);
  const [chatHistory, setChatHistory] = useState<{ sender: "user" | "ai"; text: string }[]>([
    {
      sender: "ai",
      text: "سلام همکار گرامی! من مشاور فنی ویژه استادکاران، نصاب‌ها و تکنسین‌های شمرون تاسیسات هستم. اگر سر پروژه در تهران هستید و درباره کدهای خطای چیلر و پکیج، مقدار شارژ گاز، سایز لوله و کابل، یا نحوه تنظیم مشعل و موتورخانه سوالی دارید، بپرسید."
    }
  ]);

  useEffect(() => {
    fetchLiveMaintenanceJobs();
    fetchTechDocs();
  }, []);

  const fetchLiveMaintenanceJobs = async () => {
    try {
      const res = await fetch("/api/maintenance-bookings");
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.bookings) && data.bookings.length > 0) {
        const mappedFromDb: PartnerWorkOrder[] = data.bookings.slice(0, 4).map((b: MaintenanceBooking, idx: number) => {
          const serviceLabel = b.serviceTypeLabel || b.serviceType || "سرویس و تعمیرات تخصصی";
          return {
            id: b.id || `JOB-DB-${idx + 100}`,
            title: `${serviceLabel} (${b.equipmentModel || b.equipmentType || "تهویه مطبوع"})`,
            category: serviceLabel.includes("نصب")
              ? "نصب و راه‌اندازی"
              : serviceLabel.includes("موتورخانه")
              ? "سرویس دوره‌ای موتورخانه"
              : "تعمیر و عیب‌یابی",
            district: b.city ? `استان تهران - ${b.city}` : "تهران - منطقه ۱",
            address: b.address || "تهران، خیابان شریعتی",
            customerName: b.fullName || "کارفرمای محترم",
            customerPhone: b.phoneNumber || "09120000000",
            equipmentModel: b.equipmentModel || b.equipmentType || "سیستم تهویه مطبوع مرکزی",
            preferredDate: b.preferredDate || "۱۴۰۵/۰۷/۱۰",
            preferredTime: b.preferredTime || "۰۹:۰۰ تا ۱۲:۰۰",
            estimatedFee: 3500000,
            commissionBonus: Math.round(3500000 * 0.15),
            urgency: b.status === "in_progress" ? "فوری (اعزام امروز)" : "عادی (طبق نوبت)",
            status: b.status === "completed" ? "completed" : b.status === "in_progress" ? "accepted" : "available",
            notes: b.notes || b.description || "هماهنگی تلفنی با کارفرما پیش از مراجعه به محل پروژه در تهران انجام شود."
          };
        });

        setWorkOrders((prev) => {
          const existingIds = new Set(prev.map((item) => item.id));
          const uniqueNew = mappedFromDb.filter((item) => !existingIds.has(item.id));
          return [...uniqueNew, ...prev];
        });
      }
    } catch {
      // Keep default partner work orders
    }
  };

  const fetchTechDocs = async () => {
    try {
      const res = await fetch("/api/supervisor/rag-docs");
      const data = await res.json();
      if (data.success && Array.isArray(data.docs)) {
        setTechDocs(data.docs);
      }
    } catch {
      // Silent fallback
    }
  };

  const handleAcceptJob = (jobId: string) => {
    setWorkOrders((prev) =>
      prev.map((job) => (job.id === jobId ? { ...job, status: "accepted" } : job))
    );
    setJobActionBanner(`حواله کار شماره ${jobId} به نام شما ثبت شد. لطفاً پیش از حرکت با کارفرما تماس بگیرید.`);
    setTimeout(() => setJobActionBanner(null), 5000);
  };

  const handleCompleteJob = (jobId: string) => {
    setWorkOrders((prev) =>
      prev.map((job) => (job.id === jobId ? { ...job, status: "completed" } : job))
    );
    setJobActionBanner(`اتمام کار ${jobId} ثبت گردید. دستمزد اجرا و پاداش نصب به حساب همکاری شما منظور شد.`);
    setTimeout(() => setJobActionBanner(null), 5000);
  };

  const handleReservePart = (productName: string, productId: string) => {
    setReservedItems((prev) => ({
      ...prev,
      [productId]: (prev[productId] || 0) + 1
    }));
    setReserveNotice(`«${productName}» با قیمت همکاری برای تحویل از انبار مرکزی تهران به لیست رزرو شما اضافه شد.`);
    setTimeout(() => setReserveNotice(null), 4500);
  };

  const handleReferralSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!refCustomerName.trim() || !refCustomerPhone.trim()) return;

    const numericVal = Number(refEstimatedValue.replace(/[^0-9]/g, "")) || 85000000;
    const rate = 7;
    const newRef: ReferredProject = {
      id: `REF-${Math.floor(1000 + Math.random() * 900)}`,
      customerName: refCustomerName.trim(),
      customerPhone: refCustomerPhone.trim(),
      tehranDistrict: refDistrict,
      projectType: `${refProjectType}${refNotes ? ` (${refNotes.trim()})` : ""}`,
      estimatedValue: numericVal,
      commissionRate: rate,
      commissionAmount: Math.round((numericVal * rate) / 100),
      date: new Date().toLocaleDateString("fa-IR"),
      status: "در حال کارشناسی"
    };

    setReferredProjects((prev) => [newRef, ...prev]);
    setRefCustomerName("");
    setRefCustomerPhone("");
    setRefEstimatedValue("");
    setRefNotes("");
    setRefSuccessMsg(`پروژه معرفی‌شده با کد ${newRef.id} ثبت شد. پس از صدور فاکتور، ${rate}٪ پورسانت همکاری به حساب شما واریز می‌گردد.`);
    setTimeout(() => setRefSuccessMsg(null), 6000);
  };

  const handleTechQuestionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!techQuery.trim()) return;

    const userMsg = techQuery.trim();
    setChatHistory((prev) => [...prev, { sender: "user", text: userMsg }]);
    setTechQuery("");
    setLoadingTechAi(true);

    try {
      const res = await fetch("/api/supervisor/rag-query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: userMsg })
      });
      const data = await res.json();
      if (data.success && data.answer) {
        setChatHistory((prev) => [...prev, { sender: "ai", text: data.answer }]);
      } else {
        setChatHistory((prev) => [
          ...prev,
          {
            sender: "ai",
            text: "همکار گرامی، برای این مورد لطفاً ابتدا فشار گیج و آمپر مصرفی کمپرسور را بررسی نمایید یا با خط مستقیم واحد فنی استادکاران (۰۲۱-۳۳۰۰۳۶۵۸) تماس بگیرید."
          }
        ]);
      }
    } catch {
      setChatHistory((prev) => [
        ...prev,
        {
          sender: "ai",
          text: "در حال حاضر ارتباط برقرار نشد. لطفاً با پشتیبانی فنی همکاران تاسیساتی (۰۲۱-۳۳۰۰۳۶۵۸) تماس بگیرید."
        }
      ]);
    } finally {
      setLoadingTechAi(false);
    }
  };

  const quickTechQuestions = [
    "علت خطای E1 و بالا رفتن فشار دیسچارژ در چیلر چیست؟",
    "فشار استاندارد شارژ گاز R410a در تابستان تهران چقدر است؟",
    "چه نوع کمپرسورهایی در چیلرهای شمرون تاسیسات استفاده می‌شود؟",
    "نحوه هواگیری فن‌کویل سقفی و تنظیم فلوسوئیچ چیلر"
  ];

  const filteredWorkOrders = useMemo(() => {
    return workOrders.filter((job) => {
      const matchesDistrict = districtFilter === "all" || job.district.includes(districtFilter);
      const matchesCategory = categoryFilter === "all" || job.category === categoryFilter;
      return matchesDistrict && matchesCategory;
    });
  }, [workOrders, districtFilter, categoryFilter]);

  const filteredProducts = useMemo(() => {
    const q = priceSearch.trim().toLowerCase();
    if (!q) return HVAC_PRODUCTS;
    return HVAC_PRODUCTS.filter(
      (p) =>
        p.persianName.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }, [priceSearch]);

  const filteredTechDocs = useMemo(() => {
    return techDocs.filter(
      (doc) =>
        doc.title.toLowerCase().includes(docSearchQuery.toLowerCase()) ||
        doc.content.toLowerCase().includes(docSearchQuery.toLowerCase())
    );
  }, [techDocs, docSearchQuery]);

  const availableJobsCount = workOrders.filter((w) => w.status === "available").length;
  const acceptedJobsCount = workOrders.filter((w) => w.status === "accepted").length;
  const totalEarnedCommission =
    referredProjects.reduce((acc, r) => acc + r.commissionAmount, 0) +
    workOrders
      .filter((w) => w.status === "completed" || w.status === "accepted")
      .reduce((acc, w) => acc + w.estimatedFee + w.commissionBonus, 0);

  return (
    <div
      id="supervisor-container"
      className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8 md:py-12 min-w-0 animate-fade-in"
      dir="rtl"
    >
      {/* Header Banner specifically for HVAC Installers, Technicians & Contractors */}
      <div className="bg-gradient-to-l from-[#112532] via-[#183142] to-[#112532] text-white rounded-3xl p-5 sm:p-8 mb-8 border border-[#88A5B7]/25 shadow-xl relative overflow-hidden">
        <div className="absolute -left-16 -bottom-16 w-52 sm:w-64 h-52 sm:h-64 bg-[#E0680E]/15 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 relative z-10">
          <div className="space-y-2.5 max-w-3xl min-w-0">
            <div className="inline-flex items-center gap-2 bg-[#E0680E]/20 border border-[#F4B044]/40 text-[#F4B044] text-xs px-3.5 py-1.5 rounded-full font-bold">
              <Hammer className="w-4 h-4 shrink-0" />
              <span>ویژه استادکاران، نصاب‌ها، سرویس‌کاران موتورخانه و مجریان تاسیسات استان تهران</span>
            </div>
            <h1 className="text-[clamp(1.25rem,1.05rem+1.1vw,1.875rem)] font-black tracking-tight text-white leading-snug">
              دریافت نمایندگی مجاز <span className="text-[#F4B044]">شمرون تاسیسات</span>
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed font-light">
              اعطای نمایندگی رسمی نصب، تعمیرات، خدمات پس از فروش و عاملیت فروش تجهیزات تهویه مطبوع در مناطق ۲۲گانه و شهرهای استان تهران ویژه استادکاران، نصاب‌ها، تعمیرکاران موتورخانه و فروشگاه‌های تاسیساتی.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
            <div className="bg-[#0e1e29]/90 border border-[#88A5B7]/30 rounded-2xl px-4 py-3 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
                <UserCheck className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] text-[#88A5B7] block">سطح عضویت همکار تاسیساتی</span>
                <span className="text-xs sm:text-sm font-black text-emerald-400">
                  مجری و نصاب مجاز درجه یک (تهران)
                </span>
              </div>
            </div>
            <a
              href="tel:02128424135"
              className="bg-[#E0680E] hover:bg-[#c6580a] text-white font-bold px-5 py-3 rounded-2xl text-xs flex items-center justify-center gap-2 shadow-md transition-all"
            >
              <Phone className="w-4 h-4" />
              <span>خط مستقیم هماهنگی نصاب‌ها و انبار: ۰۲۱-۲۸۴۲۴۱۳۵</span>
            </a>
          </div>
        </div>
      </div>

      {/* 4 Practical KPI Cards for HVAC Technicians */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <div className="flex justify-between items-center mb-3">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-bold">
              سرویس‌ها و کارهای آماده ارجاع
            </span>
            <Wrench className="w-5 h-5 text-[#E0680E]" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black font-mono text-slate-900 dark:text-white">
              {availableJobsCount}
            </span>
            <span className="text-xs text-slate-500">حواله فعال در تهران</span>
          </div>
          <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium block mt-2">
            + {acceptedJobsCount} کار در دست اقدام شما
          </span>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <div className="flex justify-between items-center mb-3">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-bold">
              کارمزد نصب و پورسانت همکاری
            </span>
            <Wallet className="w-5 h-5 text-emerald-500" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl font-black font-mono text-slate-900 dark:text-white">
              {totalEarnedCommission.toLocaleString("fa-IR")}
            </span>
            <span className="text-[11px] text-slate-500">تومان</span>
          </div>
          <span className="text-[11px] text-slate-400 block mt-2">
            تسویه هفتگی دستمزد نصب و پورسانت معرفی
          </span>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <div className="flex justify-between items-center mb-3">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-bold">
              تخفیف خرید قطعه و تجهیزات
            </span>
            <Percent className="w-5 h-5 text-blue-500" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-black font-mono text-slate-900 dark:text-white">
              ۱۲٪ تا ۱۸٪
            </span>
            <span className="text-xs text-slate-500">کسر از لیست قیمت</span>
          </div>
          <span className="text-[11px] text-blue-600 dark:text-cyan-400 font-medium block mt-2">
            تحویل فوری از انبار مرکزی تهران
          </span>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <div className="flex justify-between items-center mb-3">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-bold">
              امتیاز فنی و تاییدیه گارانتی
            </span>
            <Award className="w-5 h-5 text-amber-500" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-black font-mono text-slate-900 dark:text-white">
              ۴.۹
            </span>
            <span className="text-xs text-slate-500">از ۵ (۴۸ پروژه موفق)</span>
          </div>
          <span className="text-[11px] text-amber-600 dark:text-amber-400 font-medium block mt-2">
            دارای مجوز مهر و تایید برگ گارانتی
          </span>
        </div>
      </div>

      {/* Navigation Tabs for HVAC Partners */}
      <div className="flex overflow-x-auto sm:flex-wrap border-b border-slate-200 dark:border-slate-800 gap-2 mb-8 scrollbar-none">
        <button
          type="button"
          onClick={() => setActiveTab("agency")}
          className={`px-4 sm:px-5 py-3 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === "agency"
              ? "border-[#E0680E] text-[#E0680E] dark:border-[#F4B044] dark:text-[#F4B044]"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
          }`}
        >
          <Award className="w-4 h-4 shrink-0" />
          <span>دریافت نمایندگی مجاز</span>
          <span className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[10px] px-2 py-0.5 rounded-full font-bold">
            استان تهران
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("jobs")}
          className={`px-4 sm:px-5 py-3 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === "jobs"
              ? "border-[#E0680E] text-[#E0680E] dark:border-[#F4B044] dark:text-[#F4B044]"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
          }`}
        >
          <ClipboardCheck className="w-4 h-4 shrink-0" />
          <span>کارتابل ارجاع کار نصب و تعمیرات (تهران)</span>
          <span className="bg-[#E0680E]/15 text-[#E0680E] dark:text-[#F4B044] text-[10px] px-2 py-0.5 rounded-full font-mono font-bold">
            {workOrders.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("pricelist")}
          className={`px-4 sm:px-5 py-3 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === "pricelist"
              ? "border-[#E0680E] text-[#E0680E] dark:border-[#F4B044] dark:text-[#F4B044]"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
          }`}
        >
          <Package className="w-4 h-4 shrink-0" />
          <span>لیست قیمت همکاری تجهیزات و قطعات</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("referral")}
          className={`px-4 sm:px-5 py-3 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === "referral"
              ? "border-[#E0680E] text-[#E0680E] dark:border-[#F4B044] dark:text-[#F4B044]"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
          }`}
        >
          <PlusCircle className="w-4 h-4 shrink-0" />
          <span>ثبت معرفی پروژه و دریافت پورسانت</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("troubleshooting")}
          className={`px-4 sm:px-5 py-3 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === "troubleshooting"
              ? "border-[#E0680E] text-[#E0680E] dark:border-[#F4B044] dark:text-[#F4B044]"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
          }`}
        >
          <Gauge className="w-4 h-4 shrink-0" />
          <span>کدهای خطا، جداول شارژ گاز و مشاور فنی</span>
        </button>
      </div>

      {/* TAB 0: DEALERSHIP & AGENCY APPLICATION FOR HVAC TECHNICIANS & STORES */}
      {activeTab === "agency" && (
        <div className="space-y-8 animate-fade-in">
          {/* 3 Agency Tracks */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
              <div className="w-11 h-11 rounded-2xl bg-[#E0680E]/15 text-[#E0680E] flex items-center justify-center mb-4">
                <Wrench className="w-5 h-5" />
              </div>
              <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white mb-2">
                ۱. نمایندگی نصب و خدمات پس از فروش
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                ویژه نصاب‌ها، تعمیرکاران چیلر، پکیج و اسپلیت و استادکاران موتورخانه در مناطق تهران. ارجاع مستقیم حواله نصب و سرویس در محدوده فعالیت شما با اجرت مصوب + حق تایید برگ گارانتی.
              </p>
              <span className="inline-block text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-lg">
                بدون نیاز به مغازه تجاری (ویژه استادکاران سیار و کارگاهی)
              </span>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
              <div className="w-11 h-11 rounded-2xl bg-blue-500/15 text-blue-600 dark:text-cyan-400 flex items-center justify-center mb-4">
                <Package className="w-5 h-5" />
              </div>
              <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white mb-2">
                ۲. عاملیت مجاز فروش تجهیزات و قطعات
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                ویژه فروشگاه‌های تاسیساتی، دفاتر فنی مهندسی و تامین‌کنندگان تجهیزات ساختمانی در استان تهران. بهره‌مندی از ۱۲٪ تا ۱۸٪ تخفیف همکاری، ارسال فوری از انبار مرکزی و تابلو نمایندگی.
              </p>
              <span className="inline-block text-[11px] font-bold text-blue-600 dark:text-cyan-400 bg-blue-500/10 px-3 py-1 rounded-lg">
                اعطای گواهی رسمی عاملیت فروش شمرون تاسیسات
              </span>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
              <div className="w-11 h-11 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-4">
                <Building2 className="w-5 h-5" />
              </div>
              <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white mb-2">
                ۳. پیمانکاران اجرایی و مجریان پروژه‌ها
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                ویژه مجریان لوله‌کشی، کانال‌سازی و پیمانکاران مکانیک ساختمان. دریافت پورسانت مستقیم ۶٪ تا ۸٪ بابت معرفی پروژه‌های ساختمانی به همراه اولویت قرارداد اجرای نصب پروژه.
              </p>
              <span className="inline-block text-[11px] font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-3 py-1 rounded-lg">
                تسویه نقدی پورسانت بلافاصله پس از فاکتور
              </span>
            </div>
          </div>

          {/* Application Form + Active Applications Status */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 lg:gap-8 min-w-0">
            <div className="lg:col-span-3 min-w-0 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 sm:p-8 shadow-sm">
              <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-4 mb-6">
                <div className="w-10 h-10 rounded-xl bg-[#E0680E] text-white flex items-center justify-center shrink-0">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                    فرم ثبت درخواست دریافت نمایندگی و کد همکاری تاسیساتی
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    مشخصات خود را وارد نمایید تا کارشناسان امور نمایندگان شمرون تاسیسات ظرف ۲۴ ساعت با شما تماس بگیرند.
                  </p>
                </div>
              </div>

              {agencySubmittedCode && (
                <div className="mb-6 bg-emerald-500/15 border border-emerald-500/40 text-emerald-800 dark:text-emerald-300 p-4 rounded-2xl text-xs space-y-1">
                  <div className="font-black text-sm flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>درخواست دریافت نمایندگی شما با موفقیت ثبت شد!</span>
                  </div>
                  <p className="leading-relaxed">
                    کد پیگیری پرونده نمایندگی شما: <strong className="font-mono">{agencySubmittedCode}</strong> — واحد اعطای نمایندگی شمرون تاسیسات جهت هماهنگی و فعال‌سازی کد همکاری با شما تماس خواهد گرفت.
                  </p>
                </div>
              )}

              <form onSubmit={handleAgencySubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    نام و نام خانوادگی متقاضی (استادکار / مدیر) *
                  </label>
                  <input
                    type="text"
                    required
                    value={agencyApplicantName}
                    onChange={(e) => setAgencyApplicantName(e.target.value)}
                    placeholder="مثلاً: استاد علی محمدی"
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-900 dark:text-white outline-none focus:border-[#E0680E]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    نام فروشگاه، کارگاه یا مجموعه فنی (اختیاری)
                  </label>
                  <input
                    type="text"
                    value={agencyWorkshopName}
                    onChange={(e) => setAgencyWorkshopName(e.target.value)}
                    placeholder="مثلاً: خدمات فنی و تاسیسات محمدی"
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-900 dark:text-white outline-none focus:border-[#E0680E]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    شماره موبایل تماس *
                  </label>
                  <input
                    type="tel"
                    required
                    value={agencyPhone}
                    onChange={(e) => setAgencyPhone(e.target.value)}
                    placeholder="0912..."
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-900 dark:text-white font-mono outline-none focus:border-[#E0680E]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    منطقه فعالیت در شهر یا استان تهران *
                  </label>
                  <select
                    value={agencyDistrict}
                    onChange={(e) => setAgencyDistrict(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-900 dark:text-white outline-none"
                  >
                    <option>منطقه ۱ - شمیرانات، نیاوران و تجریش</option>
                    <option>منطقه ۲ - سعادت‌آباد، شهرک غرب و صادقیه</option>
                    <option>منطقه ۳ - پاسداران، جردن و شریعتی</option>
                    <option>منطقه ۴ - تهرانپارس، هروی و نارمک</option>
                    <option>منطقه ۵ - پونک، جنت‌آباد و شهران</option>
                    <option>مناطق مرکزی تهران (یوسف‌آباد، مطهری، انقلاب، بازار)</option>
                    <option>مناطق شرق، غرب و جنوب تهران</option>
                    <option>حومه و شهرهای استان تهران (لواسان، دماوند، شهریار، اسلامشهر، پرند)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    نوع نمایندگی درخواستی *
                  </label>
                  <select
                    value={agencyType}
                    onChange={(e) => setAgencyType(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-900 dark:text-white outline-none"
                  >
                    <option>نمایندگی نصب، راه‌اندازی و خدمات پس از فروش (ویژه تاسیساتی‌ها)</option>
                    <option>عاملیت مجاز فروش تجهیزات و تامین قطعات</option>
                    <option>پیمانکار اجرایی موتورخانه، چیلر و لوله‌کشی</option>
                    <option>نمایندگی جامع فروش و خدمات فنی در منطقه</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    سابقه فعالیت در حوزه تاسیسات و تهویه مطبوع
                  </label>
                  <select
                    value={agencyExperienceYears}
                    onChange={(e) => setAgencyExperienceYears(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-900 dark:text-white outline-none"
                  >
                    <option>کمتر از ۳ سال سابقه</option>
                    <option>۳ تا ۵ سال سابقه کار تاسیسات</option>
                    <option>۵ تا ۱۰ سال سابقه کار تاسیسات</option>
                    <option>بیش از ۱۰ سال سابقه کار تاسیسات</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    نشانی محل کسب یا محدوده پوشش خدمات در استان تهران
                  </label>
                  <input
                    type="text"
                    value={agencyAddress}
                    onChange={(e) => setAgencyAddress(e.target.value)}
                    placeholder="مثلاً: تهران، خیابان شریعتی، بالاتر از پل سیدخندان..."
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-900 dark:text-white outline-none focus:border-[#E0680E]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    تخصص‌های فنی (چیلر، موتورخانه، پکیج، داکت اسپلیت، لوله‌کشی) و توضیحات تکمیلی
                  </label>
                  <textarea
                    rows={3}
                    value={agencyNotes}
                    onChange={(e) => setAgencyNotes(e.target.value)}
                    placeholder="تخصص‌های اصلی، ابزار و تجهیزات کارگاهی یا برندهایی که کار کرده‌اید را بنویسید..."
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-900 dark:text-white outline-none focus:border-[#E0680E]"
                  />
                </div>

                <div className="sm:col-span-2 pt-2">
                  <button
                    type="submit"
                    className="w-full bg-[#E0680E] hover:bg-[#c6580a] text-white font-black py-3.5 rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-2 text-xs sm:text-sm"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>ثبت نهایی درخواست دریافت نمایندگی شمرون تاسیسات</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Right / Side Column: Benefits & Recent Approved Dealers */}
            <div className="lg:col-span-2 min-w-0 space-y-6">
              <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
                <h4 className="text-sm font-black text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-500" />
                  <span>مزایای اخذ نمایندگی شمرون تاسیسات</span>
                </h4>
                <ul className="space-y-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>ارجاع مستمر پروژه‌های نصب، سرویس و تعمیرات مشتریان همان منطقه به نماینده مجاز</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>تخصیص کد نمایندگی و مهر تایید گارانتی رسمی جهت راه‌اندازی تجهیزات</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>تامین قطعات یدکی اصلی و تجهیزات با ۱۲٪ تا ۱۸٪ تخفیف ویژه همکاران</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>پشتیبانی فنی مستقیم مهندسان کارخانه و ارائه نقشه‌ها و کاتالوگ‌های اجرایی</span>
                  </li>
                </ul>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
                <h4 className="text-sm font-black text-slate-900 dark:text-white mb-4">
                  آخرین درخواست‌ها و نمایندگی‌های ثبت‌شده در تهران
                </h4>
                <div className="space-y-3">
                  {agencyApplications.map((app) => (
                    <div
                      key={app.code}
                      className="bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800 rounded-2xl p-3.5 text-xs space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-[#E0680E] dark:text-[#F4B044]">
                          {app.code}
                        </span>
                        <span className="text-[10px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-full">
                          {app.status}
                        </span>
                      </div>
                      <div className="font-black text-slate-900 dark:text-white">
                        {app.applicantName} — <span className="font-normal text-slate-500">{app.workshopName}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {app.district} | {app.type}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 1: WORK ORDERS & DISPATCH IN TEHRAN */}
      {activeTab === "jobs" && (
        <div className="space-y-6 animate-fade-in">
          {jobActionBanner && (
            <div className="bg-emerald-500/15 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 px-5 py-3.5 rounded-2xl text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{jobActionBanner}</span>
            </div>
          )}

          {/* Filter Controls */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 shadow-sm">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                فیلتر نوع خدمات:
              </span>
              {["all", "نصب و راه‌اندازی", "تعمیر و عیب‌یابی", "سرویس دوره‌ای موتورخانه", "شارژ گاز و لوله‌کشی"].map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      categoryFilter === cat
                        ? "bg-[#E0680E] text-white"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
                    }`}
                  >
                    {cat === "all" ? "همه کارها" : cat}
                  </button>
                )
              )}
            </div>

            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#E0680E]" />
              <select
                value={districtFilter}
                onChange={(e) => setDistrictFilter(e.target.value)}
                className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 dark:text-slate-200 outline-none"
              >
                <option value="all">تمامی مناطق استان تهران</option>
                <option value="منطقه ۱">منطقه ۱ (شمیرانات، نیاوران، تجریش)</option>
                <option value="منطقه ۲">منطقه ۲ (سعادت‌آباد، شهرک غرب)</option>
                <option value="منطقه ۳">منطقه ۳ (پاسداران، جردن، دروس)</option>
                <option value="منطقه ۵">منطقه ۵ (پونک، صادقیه، جنت‌آباد)</option>
                <option value="منطقه ۶">منطقه ۶ (یوسف‌آباد، امیرآباد)</option>
              </select>
            </div>
          </div>

          {/* List of HVAC Work Orders */}
          <div className="grid grid-cols-1 gap-5">
            {filteredWorkOrders.map((job) => (
              <div
                key={job.id}
                className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-sm hover:border-[#E0680E]/40 transition-all"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4 mb-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2.5 py-1 rounded-lg">
                        {job.id}
                      </span>
                      <span className="text-xs font-bold px-3 py-1 rounded-lg bg-blue-500/10 text-blue-600 dark:text-cyan-400">
                        {job.category}
                      </span>
                      <span
                        className={`text-xs font-bold px-3 py-1 rounded-lg ${
                          job.urgency.includes("فوری")
                            ? "bg-red-500/15 text-red-600 dark:text-red-400"
                            : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                        }`}
                      >
                        {job.urgency}
                      </span>
                      <span
                        className={`text-xs font-bold px-3 py-1 rounded-lg ${
                          job.status === "completed"
                            ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                            : job.status === "accepted"
                            ? "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400"
                            : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                        }`}
                      >
                        {job.status === "completed"
                          ? "انجام و تسویه شده"
                          : job.status === "accepted"
                          ? "در کارتابل شما (پذیرفته‌شده)"
                          : "آماده پذیرش توسط همکار"}
                      </span>
                    </div>
                    <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                      {job.title}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 bg-slate-50 dark:bg-slate-950 px-4 py-3 rounded-2xl border border-slate-100 dark:border-slate-800">
                    <div>
                      <span className="text-[10px] text-slate-400 block">اجرت مصوب نصب / سرویس</span>
                      <span className="font-mono text-sm font-black text-slate-900 dark:text-white">
                        {job.estimatedFee.toLocaleString("fa-IR")} تومان
                      </span>
                    </div>
                    <div className="w-px h-8 bg-slate-200 dark:bg-slate-800" />
                    <div>
                      <span className="text-[10px] text-emerald-600 dark:text-emerald-400 block font-bold">
                        پاداش خوش‌قولی همکار
                      </span>
                      <span className="font-mono text-sm font-black text-emerald-600 dark:text-emerald-400">
                        + {job.commissionBonus.toLocaleString("fa-IR")} تومان
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs mb-4">
                  <div className="flex items-start gap-2 text-slate-600 dark:text-slate-300">
                    <MapPin className="w-4 h-4 text-[#E0680E] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold block text-slate-900 dark:text-white">
                        {job.district}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">{job.address}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2 text-slate-600 dark:text-slate-300">
                    <ThermometerSnowflake className="w-4 h-4 text-cyan-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold block text-slate-900 dark:text-white">
                        مدل دستگاه / سیستم:
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">{job.equipmentModel}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2 text-slate-600 dark:text-slate-300">
                    <Calendar className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold block text-slate-900 dark:text-white">
                        زمان حضور در محل کارفرما:
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">
                        {job.preferredDate} — ساعت {job.preferredTime}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-50 dark:bg-slate-950/80 rounded-2xl p-3.5 text-xs text-slate-600 dark:text-slate-300 border border-slate-100 dark:border-slate-800/80 mb-4">
                  <span className="font-bold text-slate-900 dark:text-white ml-1">
                    شرح فنی کار و ابزار مورد نیاز:
                  </span>
                  {job.notes}
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                  <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      کارفرما: <strong className="text-slate-800 dark:text-slate-200">{job.customerName}</strong>
                    </span>
                    <span>•</span>
                    <span className="font-mono">تلفن هماهنگی: {job.customerPhone}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {job.status === "available" && (
                      <button
                        type="button"
                        onClick={() => handleAcceptJob(job.id)}
                        className="px-5 py-2.5 rounded-xl bg-[#E0680E] hover:bg-[#c6580a] text-white font-bold text-xs flex items-center gap-2 shadow-sm transition-all cursor-pointer"
                      >
                        <Check className="w-4 h-4" />
                        <span>اعلام آمادگی و قبول این کار</span>
                      </button>
                    )}
                    {job.status === "accepted" && (
                      <button
                        type="button"
                        onClick={() => handleCompleteJob(job.id)}
                        className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-2 shadow-sm transition-all cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>ثبت اتمام کار و تایید برگ گارانتی</span>
                      </button>
                    )}
                    {job.status === "completed" && (
                      <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>صورت‌جلسه تحویل و کارمزد تایید شده است</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: WHOLESALE PARTNER PRICE LIST & SPARE PARTS */}
      {activeTab === "pricelist" && (
        <div className="space-y-6 animate-fade-in">
          {reserveNotice && (
            <div className="bg-emerald-500/15 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 px-5 py-3.5 rounded-2xl text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{reserveNotice}</span>
            </div>
          )}

          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
            <div className="relative w-full sm:max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-3" />
              <input
                type="text"
                value={priceSearch}
                onChange={(e) => setPriceSearch(e.target.value)}
                placeholder="جستجوی نام تجهیز، چیلر، فن‌کویل، کمپرسور یا قطعه..."
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl pr-10 pl-4 py-2.5 text-xs text-slate-900 dark:text-white outline-none focus:border-[#E0680E]"
              />
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>قیمت‌های زیر با احتساب درصد تخفیف همکاری ویژه استادکاران و نصاب‌ها محاسبه شده است.</span>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[740px] text-right text-xs">
                <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-4 px-5 font-bold">شرح تجهیز / قطعه تاسیساتی</th>
                    <th className="py-4 px-4 font-bold">ظرفیت / رده</th>
                    <th className="py-4 px-4 font-bold">قیمت مصرف‌کننده</th>
                    <th className="py-4 px-4 font-bold">تخفیف همکار</th>
                    <th className="py-4 px-4 font-bold">قیمت خالص همکاری</th>
                    <th className="py-4 px-4 font-bold">سود شما از تامین</th>
                    <th className="py-4 px-5 font-bold text-center">رزرو انبار تهران</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                  {filteredProducts.map((product, index) => {
                    const discountPercent = index % 2 === 0 ? 15 : 12;
                    const partnerPrice = Math.round(product.price * (1 - discountPercent / 100));
                    const partnerProfit = product.price - partnerPrice;
                    const reservedCount = reservedItems[product.id] || 0;

                    return (
                      <tr
                        key={product.id}
                        className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <td className="py-4 px-5">
                          <div className="font-black text-slate-900 dark:text-white text-xs sm:text-sm">
                            {product.name}
                          </div>
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            تحویل فوری از انبار مرکزی شمرون تاسیسات (تهران)
                          </div>
                        </td>
                        <td className="py-4 px-4 font-mono text-slate-600 dark:text-slate-300">
                          {product.capacityTon > 0 ? `${product.capacityTon} تن تبرید` : product.category}
                        </td>
                        <td className="py-4 px-4 font-mono text-slate-400 line-through">
                          {product.price.toLocaleString("fa-IR")} تومان
                        </td>
                        <td className="py-4 px-4">
                          <span className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 px-2.5 py-1 rounded-lg font-mono font-bold">
                            {discountPercent}% تخفیف همکار
                          </span>
                        </td>
                        <td className="py-4 px-4 font-mono font-black text-slate-900 dark:text-white text-sm">
                          {partnerPrice.toLocaleString("fa-IR")} تومان
                        </td>
                        <td className="py-4 px-4 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                          + {partnerProfit.toLocaleString("fa-IR")} تومان
                        </td>
                        <td className="py-4 px-5 text-center">
                          <button
                            type="button"
                            onClick={() => handleReservePart(product.name, product.id)}
                            className="px-3.5 py-2 rounded-xl bg-[#183142] hover:bg-[#E0680E] text-white font-bold text-[11px] transition-all cursor-pointer inline-flex items-center gap-1.5"
                          >
                            <Package className="w-3.5 h-3.5" />
                            <span>
                              {reservedCount > 0
                                ? `رزرو شده (${reservedCount})`
                                : "رزرو به قیمت همکار"}
                            </span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: PROJECT REFERRAL & COMMISSION FOR INSTALLERS */}
      {activeTab === "referral" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 min-w-0 animate-fade-in">
          {/* Form to Refer a Building / Project in Tehran */}
          <div className="min-w-0 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm">
            <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-4 mb-5">
              <div className="w-10 h-10 rounded-xl bg-[#E0680E]/15 text-[#E0680E] flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-black text-slate-900 dark:text-white">
                  معرفی پروژه جدید در استان تهران
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  معرفی کارفرما جهت خرید تجهیز یا بازسازی موتورخانه با پورسانت مستقیم
                </p>
              </div>
            </div>

            {refSuccessMsg && (
              <div className="mb-4 bg-emerald-500/15 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 p-3.5 rounded-2xl text-xs font-bold leading-relaxed">
                {refSuccessMsg}
              </div>
            )}

            <form onSubmit={handleReferralSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  نام کارفرما / مدیر ساختمان یا پروژه
                </label>
                <input
                  type="text"
                  required
                  value={refCustomerName}
                  onChange={(e) => setRefCustomerName(e.target.value)}
                  placeholder="مثلاً: مهندس کریمی - مجتمع مسکونی الهیه"
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-900 dark:text-white outline-none focus:border-[#E0680E]"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  شماره موبایل کارفرما
                </label>
                <input
                  type="tel"
                  required
                  value={refCustomerPhone}
                  onChange={(e) => setRefCustomerPhone(e.target.value)}
                  placeholder="0912..."
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-900 dark:text-white font-mono outline-none focus:border-[#E0680E]"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  منطقه و محله پروژه در تهران
                </label>
                <select
                  value={refDistrict}
                  onChange={(e) => setRefDistrict(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-900 dark:text-white outline-none"
                >
                  <option>منطقه ۱ - شمیرانات، نیاوران، زعفرانیه، الهیه</option>
                  <option>منطقه ۲ - سعادت‌آباد، شهرک غرب، مرزداران</option>
                  <option>منطقه ۳ - پاسداران، جردن، میرداماد، شریعتی</option>
                  <option>منطقه ۴ - تهرانپارس، هروی، نارمک</option>
                  <option>منطقه ۵ - پونک، صادقیه، جنت‌آباد</option>
                  <option>سایر مناطق شهر و استان تهران (لواسان، کرج، شهریار، دماوند)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  نوع تجهیز یا پروژه مورد نیاز
                </label>
                <select
                  value={refProjectType}
                  onChange={(e) => setRefProjectType(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-900 dark:text-white outline-none"
                >
                  <option>خرید و نصب چیلر / مینی‌چیلر</option>
                  <option>تامین تعداد فن‌کویل سقفی / دیواری</option>
                  <option>نوسازی کامل موتورخانه، دیگ و مشعل</option>
                  <option>تامین داکت اسپلیت و اجرای کانال‌کشی</option>
                  <option>قرارداد نگهداری سالانه موتورخانه برج مسکونی/اداری</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  برآورد تقریبی مبلغ تجهیزات (تومان)
                </label>
                <input
                  type="text"
                  value={refEstimatedValue}
                  onChange={(e) => setRefEstimatedValue(e.target.value)}
                  placeholder="مثلاً: 180000000"
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-900 dark:text-white font-mono outline-none focus:border-[#E0680E]"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  توضیحات فنی همکار (ظرفیت مورد نیاز، شرایط نصب)
                </label>
                <textarea
                  rows={2}
                  value={refNotes}
                  onChange={(e) => setRefNotes(e.target.value)}
                  placeholder="توضیحات بازدید اولیه شما از محل پروژه..."
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-900 dark:text-white outline-none focus:border-[#E0680E]"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#E0680E] hover:bg-[#c6580a] text-white font-bold py-3 rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <PlusCircle className="w-4 h-4" />
                <span>ثبت پروژه به نام همکار و رزرو پورسانت</span>
              </button>
            </form>
          </div>

          {/* List of Referred Projects & Commissions */}
          <div className="lg:col-span-2 min-w-0 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4 mb-5">
                <div>
                  <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                    سوابق پروژه‌های معرفی‌شده و پورسانت‌های دریافتی شما
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    علاوه بر پورسانت فروش تجهیزات، اولویت اجرای نصب هر پروژه نیز با خود همکار معرفی‌کننده است.
                  </p>
                </div>
                <span className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-xs font-bold px-3 py-1.5 rounded-xl">
                  پورسانت معرفی: ۶٪ تا ۸٪ مبلغ فاکتور
                </span>
              </div>

              <div className="space-y-4">
                {referredProjects.map((ref) => (
                  <div
                    key={ref.id}
                    className="bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-slate-400">{ref.id}</span>
                        <span className="font-black text-sm text-slate-900 dark:text-white">
                          {ref.customerName}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                            ref.status === "تسویه و واریز شده"
                              ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                              : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                          }`}
                        >
                          {ref.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                        {ref.projectType}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
                        <span>منطقه: {ref.tehranDistrict}</span>
                        <span>•</span>
                        <span>تاریخ ثبت: {ref.date}</span>
                      </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 px-4 py-3 rounded-xl border border-slate-200/60 dark:border-slate-800 text-left shrink-0">
                      <span className="text-[10px] text-slate-400 block">
                        سهم پورسانت همکار ({ref.commissionRate}٪)
                      </span>
                      <span className="font-mono text-sm font-black text-emerald-600 dark:text-emerald-400">
                        {ref.commissionAmount.toLocaleString("fa-IR")} تومان
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <strong>تضمین حفظ حقوق همکار تاسیساتی:</strong> به محض ثبت شماره تماس کارفرما در این سامانه، پروژه به نام کد همکاری شما قفل شده و حتی در صورت تماس مستقیم کارفرما با دفتر مرکزی شمرون تاسیسات، پورسانت و اجرای نصب متعلق به شما خواهد بود.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: FIELD TROUBLESHOOTING, ERROR CODES & TECHNICAL ADVISOR */}
      {activeTab === "troubleshooting" && (
        <div className="space-y-8 animate-fade-in">
          {/* Quick Reference Field Cards for Installers */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {FIELD_QUICK_GUIDES.map((guide, i) => (
              <div
                key={i}
                className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <span className="inline-block text-[10px] font-bold bg-[#E0680E]/15 text-[#E0680E] dark:text-[#F4B044] px-2.5 py-1 rounded-lg mb-3">
                    {guide.badge}
                  </span>
                  <h4 className="text-sm font-black text-slate-900 dark:text-white mb-4 leading-snug">
                    {guide.title}
                  </h4>
                  <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {guide.items.map((item, j) => (
                      <li key={j} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#E0680E] mt-1.5 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 min-w-0">
            {/* Field Technician AI Q&A Box */}
            <div
              id="panel-rag-chat"
              className="bg-slate-900 text-slate-100 rounded-3xl p-4 sm:p-6 border border-slate-800 shadow-xl flex flex-col justify-between min-h-[420px] h-[min(520px,68dvh)] min-w-0"
            >
              <div className="flex flex-col flex-1 min-h-0">
                <div className="flex flex-wrap justify-between items-center gap-2 border-b border-slate-800 pb-4 mb-4 shrink-0">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-[#E0680E]/20 flex items-center justify-center border border-[#F4B044]/30 shrink-0">
                      <Sparkles className="w-5 h-5 text-[#F4B044]" />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-white">
                        مشاور فنی استادکاران و عیب‌یابی در محل پروژه
                      </h3>
                      <p className="text-[11px] text-slate-400">
                        پاسخگویی سریع به سوالات نصب، کدهای خطا، سیم‌کشی و شارژ گاز
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4 overflow-y-auto flex-1 min-h-0 pl-2 pr-1 custom-scrollbar">
                  {chatHistory.map((chat, idx) => (
                    <div
                      key={idx}
                      className={`flex items-start gap-2.5 ${
                        chat.sender === "user" ? "justify-start flex-row-reverse" : "justify-start"
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center font-bold text-xs ${
                          chat.sender === "user"
                            ? "bg-[#E0680E] text-white"
                            : "bg-slate-800 text-[#F4B044] border border-slate-700"
                        }`}
                      >
                        {chat.sender === "user" ? "شما" : "فنی"}
                      </div>
                      <div
                        className={`p-3.5 rounded-2xl max-w-[85%] text-xs leading-relaxed ${
                          chat.sender === "user"
                            ? "bg-[#E0680E]/20 text-amber-100 border border-[#E0680E]/30"
                            : "bg-slate-800/90 text-slate-200 border border-slate-700"
                        }`}
                      >
                        {chat.text}
                      </div>
                    </div>
                  ))}
                  {loadingTechAi && (
                    <div className="flex items-center gap-2 text-xs text-slate-400 p-3">
                      <RefreshCw className="w-4 h-4 animate-spin text-[#F4B044]" />
                      <span>در حال بررسی کاتالوگ‌های تعمیرات و استخراج راهنمای فنی...</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="border-t border-slate-800 pt-4 mt-2">
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {quickTechQuestions.map((q, idx) => (
                    <button
                      type="button"
                      key={idx}
                      onClick={() => setTechQuery(q)}
                      className="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>

                <form onSubmit={handleTechQuestionSubmit} className="flex gap-2">
                  <input
                    type="text"
                    value={techQuery}
                    onChange={(e) => setTechQuery(e.target.value)}
                    placeholder="سوال فنی خود درباره نصب یا تعمیر دستگاه را بنویسید..."
                    className="flex-1 min-w-0 bg-slate-950 border border-slate-800 focus:border-[#F4B044] rounded-xl px-4 py-3 text-xs text-slate-100 outline-none"
                  />
                  <button
                    type="submit"
                    disabled={loadingTechAi || !techQuery.trim()}
                    className="bg-[#E0680E] hover:bg-[#c6580a] disabled:bg-slate-800 text-white font-bold px-4 rounded-xl flex items-center justify-center transition-all cursor-pointer shrink-0"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </div>

            {/* Factory Service Manuals & Technical Bulletins */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-4 sm:p-6 shadow-sm flex flex-col min-h-[420px] h-[min(520px,68dvh)] min-w-0">
              <div className="flex items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4 mb-4">
                <div className="flex items-center gap-2.5">
                  <FileText className="w-5 h-5 text-[#E0680E]" />
                  <div>
                    <h3 className="text-sm font-black text-slate-900 dark:text-white">
                      دفترچه راهنمای نصب و دستورالعمل‌های سرویس کارخانه
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      مستندات اجرایی ویژه تکنسین‌ها و سرویس‌کاران مجاز
                    </p>
                  </div>
                </div>
              </div>

              <div className="relative mb-4">
                <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-3" />
                <input
                  type="text"
                  value={docSearchQuery}
                  onChange={(e) => setDocSearchQuery(e.target.value)}
                  placeholder="جستجو در دستورالعمل‌های نصب چیلر، فن‌کویل، مشعل..."
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl pr-10 pl-4 py-2.5 text-xs text-slate-900 dark:text-white outline-none"
                />
              </div>

              <div className="space-y-3 overflow-y-auto flex-grow pr-1 custom-scrollbar">
                {filteredTechDocs.map((doc, idx) => (
                  <div
                    key={idx}
                    className="bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800 rounded-2xl p-4"
                  >
                    <h4 className="text-xs font-black text-slate-900 dark:text-white mb-1.5">
                      {doc.title}
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-light">
                      {doc.content}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
