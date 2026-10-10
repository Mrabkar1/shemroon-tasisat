import re
from typing import Dict, Any, List
from langchain_core.prompts import PromptTemplate

# Known HVAC error database
HVAC_ERROR_DATABASE = {
    "E01": {
        "brand": "بوتان / ایران رادیاتور",
        "description": "عدم تشکیل یا عدم تشخیص شعله توسط میله یونیزاسیون",
        "causes": ["قطعی یا افت فشار گاز شهری", "کثیفی یا اکسید شدن الکترود جرقه‌زن و یون", "خرابی برد الکترونیکی یا شیر گاز سیت ۸۴۵"],
        "solution": "۱. بررسی باز بودن شیر زرد گاز ۲. ریست دستگاه با چرخاندن ولوم ۳. در صورت عدم رفع عیب، نیاز به سرویس شیر گاز و الکترود توسط تکنسین شمرون تاسیسات.",
        "urgency": "متوسط",
        "estimated_part_cost": "۳۵۰,۰۰۰ الی ۱,۲۰۰,۰۰۰ تومان"
    },
    "E02": {
        "brand": "بوتان",
        "description": "عملکرد کلید حرارتی حد (بیمتال ۱۰۵ درجه) به علت افزایش دمای بیش از حد آب",
        "causes": ["رسوب‌گرفتگی شدید مبدل اصلی و ثانویه", "سوختن یا گریپاژ پمپ سیرکولاتور ویلو/گراندفوس", "بسته بودن شیرهای رفت و برگشت رادیاتورها"],
        "solution": "دستگاه را خاموش کنید تا خنک شود. پس از ۱۰ دقیقه ریست کنید. اگر تکرار شد، اسیدشویی مبدل و تست پمپ الزامی است.",
        "urgency": "فوری (خطر آسیب به مبدل)",
        "estimated_part_cost": "۸۰۰,۰۰۰ الی ۲,۵۰۰,۰۰۰ تومان"
    },
    "E03": {
        "brand": "بوتان",
        "description": "عملکرد کلید ایمنی دود (پرشر سوئیچ دود) یا مسدودی مسیر دودکش",
        "causes": ["مسدود شدن کلاهک H دودکش در پشت‌بام", "خرابی یا گیر کردن پروانه فن خروجی", "خرابی ونتوری یا پرشر سوئیچ دود"],
        "solution": "دستگاه را بلافاصله خاموش کنید. مسیر لوله دودکش را بررسی کنید. برای جلوگیری از بازگشت گاز مونوکسید کربن، حتماً از تکنسین مجاز کمک بگیرید.",
        "urgency": "بسیار بالا (هشدار ایمنی دودکش)",
        "estimated_part_cost": "۴۵۰,۰۰۰ الی ۹۵۰,۰۰۰ تومان"
    },
    "E04": {
        "brand": "بوتان",
        "description": "افت فشار آب مدار گرمایش به زیر ۰.۵ بار",
        "causes": ["نشتی در رادیاتورها یا اتصالات پکیج", "خرابی منبع انبساط و باد نداشتن آن", "باز ماندن شیر هواگیری"],
        "solution": "شیر پرکن مشکی یا آبی کوچک زیر پکیج را به سمت چپ باز کنید تا عقربه فشار به ۱.۵ بار برسد، سپس شیر را محکم ببندید.",
        "urgency": "عادی (اقدام توسط کاربر بدون نیاز به هزینه)",
        "estimated_part_cost": "صفر تومان (اقدام کاربر)"
    },
    "70-80": {
        "brand": "ایران رادیاتور",
        "description": "عدم تشکیل یا تشخیص شعله (معادل E01 بوتان)",
        "causes": ["بسته بودن گاز یا خرابی حسگر شعله"],
        "solution": "دکمه ریست دایره‌ای روی پنل را فشار دهید و گاز ورودی را چک کنید.",
        "urgency": "متوسط",
        "estimated_part_cost": "۴۰۰,۰۰۰ الی ۱,۱۰۰,۰۰۰ تومان"
    },
    "40-70-80": {
        "brand": "ایران رادیاتور",
        "description": "فعال شدن کلید حرارتی حد (بیمتال / داغ شدن بیش از حد)",
        "causes": ["رسوب مبدل، خرابی پمپ، یا هوا گرفتن سیستم"],
        "solution": "شیرهای مدار را چک کنید و بگذارید سیستم خنک شود.",
        "urgency": "فوری",
        "estimated_part_cost": "۷۰۰,۰۰۰ الی ۲,۰۰۰,۰۰۰ تومان"
    },
    "CH01": {
        "brand": "داکت اسپلیت ال‌جی / دایکین",
        "description": "خطای سنسور دمای هوای ورودی یونیت داخلی",
        "causes": ["قطعی کابل سنسور روم یا کثیفی شدید فیلترهای هوا"],
        "solution": "فیلترهای یونیت داخلی را شستشو دهید و سیستم را ۵ دقیقه خاموش و روشن کنید.",
        "urgency": "پایین",
        "estimated_part_cost": "۳۵۰,۰۰۰ الی ۶۰۰,۰۰۰ تومان"
    },
    "F1": {
        "brand": "چیلر / داکت اسپلیت",
        "description": "افت فشار مبرد (Low Pressure Switch / نشت گاز)",
        "causes": ["نشتی در مهره‌های برنجی لوله‌های مسی یا اوپراتور و تخلیه گاز مبرد"],
        "solution": "کمپرسور برای محافظت متوقف شده است. نیاز به نشت‌یابی با ازت و شارژ مجدد گاز R410A دارد.",
        "urgency": "فوری",
        "estimated_part_cost": "۱,۵۰۰,۰۰۰ الی ۴,۵۰۰,۰۰۰ تومان"
    }
}

# Tehran northern districts coverage
SHEMRON_DISTRICTS = [
    "شمران", "تجریش", "نیاوران", "زعفرانیه", "ولنجک", "الهیه", "فرمانیه",
    "اقدسیه", "کامرانیه", "قیطریه", "قلهک", "پاسداران", "دروس", "سعادت‌آباد",
    "شهرک غرب", "ونک", "میرداماد", "صاحبقرانیه", "محمودیه"
]

def analyze_user_intent_and_entities(query: str) -> Dict[str, Any]:
    """
    Analyzes intent and extracts HVAC entities from query text using regex and rules.
    """
    lower_q = query.lower()
    intent = "GENERAL_KNOWLEDGE"

    # Emergency safety check
    if any(k in query for k in ["بوی گاز", "نشت گاز", "آتش‌سوزی", "انفجار", "خفگی", "برق‌گرفتگی", "ترکیدگی لوله"]):
        intent = "EMERGENCY_SAFETY"
    elif any(k in query for k in ["ارور", "خطا", "error", "کد", "کار نمیکنه", "روشن نمیشه", "سرد", "گرم نمیکنه", "آب گرم نمیشه", "صدا میده", "خاموش شده", "خراب"]):
        intent = "FAULT_DIAGNOSIS"
    elif any(k in query for k in ["قیمت", "خرید", "فروش", "هزینه چقدره", "چند تومنه", "موجودی", "مشخصات"]):
        intent = "PRICE_INQUIRY"
    elif any(k in query for k in ["تکنسین", "سرویسکار", "اعزام", "تعمیرکار", "نوبت", "رزرو", "بیاد خونه", "سرویس دوره"]):
        intent = "DISPATCH_BOOKING"

    # Extract error code
    found_error = None
    for code in HVAC_ERROR_DATABASE.keys():
        pattern = rf"(?:\b|_|\s|^){re.escape(code.lower())}(?:\b|_|\s|$)"
        if re.search(pattern, lower_q) or code.lower() in lower_q:
            found_error = code
            break

    # Extract device type
    device_type = "نامشخص"
    if any(k in query for k in ["پکیج", "شوفاژ", "رادیاتور", "آبگرمکن"]):
        device_type = "پکیج شوفاژ دیواری"
    elif any(k in query for k in ["چیلر", "مینی چیلر", "برودت"]):
        device_type = "چیلر و سیستم برودتی"
    elif any(k in query for k in ["داکت اسپلیت", "اسپلیت", "کولر گازی", "داکت"]):
        device_type = "داکت اسپلیت و تهویه مطبوع"
    elif any(k in query for k in ["موتورخانه", "مشعل", "دیگ", "پمپ"]):
        device_type = "موتورخانه مرکزی"

    # Extract brand
    brand = "عمومی"
    if any(k in query for k in ["بوتان", "butan", "پرلا", "کالدا", "اپتیما"]):
        brand = "بوتان (Butane)"
    elif any(k in query for k in ["ایران رادیاتور", "iran radiator"]):
        brand = "ایران رادیاتور"
    elif any(k in query for k in ["دایکین", "daikin"]):
        brand = "دایکین (Daikin)"
    elif any(k in query for k in ["کرییر", "carrier", "کوپلند"]):
        brand = "کرییر / کوپلند"
    elif any(k in query for k in ["ال جی", "lg"]):
        brand = "ال‌جی (LG)"

    # Extract district
    detected_district = None
    for d in SHEMRON_DISTRICTS:
        if d in query:
            detected_district = d
            break

    return {
        "intent": intent,
        "device_type": device_type,
        "brand": brand,
        "error_code": found_error,
        "district": detected_district
    }
