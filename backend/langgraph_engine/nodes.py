import time
from typing import Dict, Any
from .state import HVACAgentState
from .chains import analyze_user_intent_and_entities, HVAC_ERROR_DATABASE, SHEMRON_DISTRICTS

def analyze_intent_node(state: HVACAgentState) -> Dict[str, Any]:
    """
    Node 1: LangGraph Intent Classifier & Entity Extraction
    """
    start = time.time()
    query = state.get("user_query", "")
    analysis = analyze_user_intent_and_entities(query)

    steps = list(state.get("steps_executed", []))
    steps.append("analyze_intent_node: استخراج نوع دستگاه، برند، کد خطا و قصد کاربر")

    safety_alert = None
    if analysis["intent"] == "EMERGENCY_SAFETY":
        safety_alert = "⚠️ هشدار فوری ایمنی: لطفاً فوراً فلکه اصلی گاز را ببندید، پنجره‌ها را باز کنید، از قطع و وصل کلیدهای برق خودداری کرده و با شماره ۱۲۵ آتش‌نشانی یا شماره اضطراری شمرون تاسیسات ۰۲۱۳۳۰۰۳۶۵۸ تماس حاصل فرمایید."

    return {
        "intent": analysis["intent"],
        "device_info": {
            "type": analysis["device_type"],
            "brand": analysis["brand"],
            "error_code": analysis["error_code"],
        },
        "district": analysis["district"],
        "safety_alert": safety_alert,
        "steps_executed": steps,
        "execution_time_ms": state.get("execution_time_ms", 0) + (time.time() - start) * 1000
    }


def hvac_fault_diagnostics_node(state: HVACAgentState) -> Dict[str, Any]:
    """
    Node 2: HVAC Technical Expert Diagnostics Node
    Consults technical error database and mechanical troubleshooting rules.
    """
    start = time.time()
    steps = list(state.get("steps_executed", []))
    steps.append("hvac_fault_diagnostics_node: تحلیل عیب مهندسی، علت‌یابی و راهکارهای رفع خرابی")

    device_info = state.get("device_info", {})
    error_code = device_info.get("error_code")
    query = state.get("user_query", "")

    diagnostic_details = {}
    recommended_parts = []

    if error_code and error_code in HVAC_ERROR_DATABASE:
        err_data = HVAC_ERROR_DATABASE[error_code]
        diagnostic_details = {
            "error_code": error_code,
            "title": f"تحلیل کد خطای {error_code} ({err_data['brand']})",
            "description": err_data["description"],
            "causes": err_data["causes"],
            "solution": err_data["solution"],
            "urgency": err_data["urgency"],
            "estimated_cost": err_data["estimated_part_cost"]
        }
        recommended_parts.append({
            "part_name": f"کیت تعمیری یا قطعه مرتبط با خطای {error_code}",
            "brand": err_data["brand"],
            "estimated_price": err_data["estimated_part_cost"]
        })
    else:
        # Heuristic fault diagnosis
        if "آب گرم نمیشه" in query or "سردی آب" in query:
            diagnostic_details = {
                "title": "علت‌یابی سرد بودن آب مصرفی پکیج",
                "description": "فلوسوئیچ/فلومتر آب را سنس نمی‌کند یا مبدل ثانویه رسوب شدید دارد.",
                "causes": ["رسوب‌گرفتگی مبدل صفحه‌ای ثانویه", "خرابی یا گیرپاژ میکروسوئیچ یا فلومتر", "سوختن شیر موتوری یا گیرکردن کیت سه راهی"],
                "solution": "بررسی باز شدن شیر بای‌پس، اسیدشویی مبدل ثانویه و تست میکروسوئیچ با اهم‌متر.",
                "urgency": "عادی",
                "estimated_cost": "۶۵۰,۰۰۰ الی ۱,۸۰۰,۰۰۰ تومان"
            }
        elif "صدا میده" in query or "تق تق" in query:
            diagnostic_details = {
                "title": "علت‌یابی صدای غیرعادی پکیج یا چیلر",
                "description": "هوا گرفتن مدار، رسوب لوله‌ها، خرابی بلبرینگ پمپ یا بالانس نبودن پروانه فن.",
                "causes": ["هوا داشتن رادیاتورها یا مبدل اصلی", "کاهش فشار باد منبع انبساط", "لق بودن فن دودکش"],
                "solution": "هواگیری کامل رادیاتورها و مبدل، شارژ باد منبع انبساط تا ۱ بار.",
                "urgency": "متوسط",
                "estimated_cost": "۴۰۰,۰۰۰ الی ۹۰۰,۰۰۰ تومان"
            }
        else:
            diagnostic_details = {
                "title": "بررسی عمومی سیستم تاسیسات",
                "description": "عیب نیازمند بازدید حضوری کارشناس و اندازه‌گیری گیج فشار و تست مدار الکترونیکی است.",
                "causes": ["نوسانات برق", "افت فشار گاز یا آب", "فرسودگی قطعات مکانیکی"],
                "solution": "ریست کامل دستگاه و در صورت رفع نشدن، ثبت نوبت اعزام تکنسین شمرون تاسیسات.",
                "urgency": "متوسط",
                "estimated_cost": "طبق تعرفه مصوب اتحادیه تاسیسات تهران"
            }

    return {
        "diagnostic_details": diagnostic_details,
        "recommended_parts": recommended_parts,
        "steps_executed": steps,
        "execution_time_ms": state.get("execution_time_ms", 0) + (time.time() - start) * 1000
    }


def rag_retriever_node(state: HVACAgentState) -> Dict[str, Any]:
    """
    Node 3: LangChain Semantic Knowledge Base Retrieval Node
    """
    start = time.time()
    steps = list(state.get("steps_executed", []))
    steps.append("rag_retriever_node: بازیابی اسناد فنی از پایگاه دانش و کاتالوگ شمرون تاسیسات")

    query = state.get("user_query", "")
    retrieved_docs = []

    # Mock RAG retrieval from technical manuals
    if any(k in query for k in ["پکیج", "شوفاژ", "بوتان", "ایران رادیاتور"]):
        retrieved_docs.append({
            "source": "دفترچه راهنمای رسمی بوتان و ایران رادیاتور ۱۴۰۴",
            "snippet": "فشار استاندارد بار مانومتر پکیج باید همواره بین ۱.۲ الی ۱.۵ بار در حالت سرد باشد. استفاده از ضدیخ مخصوص پکیج و صافی مغناطیسی مدار گرمایش طول عمر مبدل را تا ۲ برابر افزایش می‌دهد."
        })
    if any(k in query for k in ["چیلر", "داکت اسپلیت", "اسپلیت", "برودتی"]):
        retrieved_docs.append({
            "source": "دستورالعمل نگهداری چیلرهای تراکمی و داکت اسپلیت دایکین/کرییر",
            "snippet": "در مناطق شمالی تهران (شمران، نیاوران و ولنجک) به دلیل بار برودتی تابستان، شستشوی سالیانه کندانسور با واترپمپ و مواد نانو شوینده جهت تثبیت فشار کندانس توصیه اکید می‌شود."
        })

    return {
        "rag_documents": retrieved_docs,
        "steps_executed": steps,
        "execution_time_ms": state.get("execution_time_ms", 0) + (time.time() - start) * 1000
    }


def technician_dispatch_node(state: HVACAgentState) -> Dict[str, Any]:
    """
    Node 4: Technician Dispatch Calculator & Smart Scheduler
    """
    start = time.time()
    steps = list(state.get("steps_executed", []))
    steps.append("technician_dispatch_node: محاسبه سریع نزدیک‌ترین تکنسین و برآورد زمان رسیدن")

    district = state.get("district") or "شمران / شمال تهران"
    device_type = state.get("device_info", {}).get("type", "سیستم تاسیساتی")

    dispatch_quote = {
        "district": district,
        "device_type": device_type,
        "service_team": "تیم تخصصی شمرون تاسیسات - شعبه تجریش / نیاوران",
        "estimated_arrival": "کمتر از ۲ ساعت (اعزام فوری با ابزار مجهز)",
        "base_visit_fee": "۳۵۰,۰۰۰ تومان (ایاب و ذهاب + عیب‌یابی اولیه)",
        "guarantee": "۱۸۰ روز ضمانت رسمی کتبی بر روی تمامی قطعات و خدمات",
        "phone_hotline": "۰۲۱-۳۳۰۰۳۶۵۸ و ۰۹۱۲۸۳۸۷۸۰۹"
    }

    return {
        "dispatch_quote": dispatch_quote,
        "steps_executed": steps,
        "execution_time_ms": state.get("execution_time_ms", 0) + (time.time() - start) * 1000
    }


def response_synthesis_node(state: HVACAgentState) -> Dict[str, Any]:
    """
    Node 5: Multi-Agent Persian Response Synthesizer
    Assembles all chain outputs into a polished, professional response.
    """
    start = time.time()
    steps = list(state.get("steps_executed", []))
    steps.append("response_synthesis_node: ترکیب هوشمند خروجی‌های ایجنت به پاسخ تخصصی و روان فارسی")

    safety_alert = state.get("safety_alert")
    diagnostic = state.get("diagnostic_details")
    dispatch = state.get("dispatch_quote")
    rag = state.get("rag_documents", [])
    device = state.get("device_info", {})
    intent = state.get("intent", "GENERAL_KNOWLEDGE")

    parts = []

    # If safety alert exists
    if safety_alert:
        parts.append(safety_alert)
        parts.append("\n" + "="*40 + "\n")

    # Header
    parts.append(f"درود! کارشناس فنی هوشمند شمرون تاسیسات پاسخگوی شماست.")

    # Device identified
    if device.get("type") != "نامشخص":
        parts.append(f"🔹 **تجهیز شناسایی شده:** {device.get('type')} ({device.get('brand')})")

    # Diagnostic response
    if diagnostic:
        parts.append(f"\n📋 **{diagnostic.get('title', 'تحلیل مهندسی خرابی')}:**")
        parts.append(f"• **شرح وضعیت:** {diagnostic.get('description')}")
        if "causes" in diagnostic:
            parts.append("• **علل احتمالی:**")
            for c in diagnostic["causes"]:
                parts.append(f"   - {c}")
        if "solution" in diagnostic:
            parts.append(f"• **اقدام و راهکار:** {diagnostic.get('solution')}")
        if "estimated_cost" in diagnostic:
            parts.append(f"• **برآورد هزینه:** {diagnostic.get('estimated_cost')}")

    # RAG Tips
    if rag:
        parts.append(f"\n💡 **نکته تخصصی دفترچه استاندارد:**")
        for r in rag:
            parts.append(f"• {r.get('snippet')}")

    # Dispatch proposal
    if dispatch and intent in ["FAULT_DIAGNOSIS", "DISPATCH_BOOKING", "EMERGENCY_SAFETY"]:
        parts.append(f"\n🚚 **اعزام سریع تکنسین مجرب در {dispatch['district']}:**")
        parts.append(f"• زمان رسیدن: {dispatch['estimated_arrival']}")
        parts.append(f"• هزینه کارشناسی و عیب‌یابی: {dispatch['base_visit_fee']}")
        parts.append(f"• گارانتی خدمات: {dispatch['guarantee']}")
        parts.append(f"• تماس فوری: {dispatch['phone_hotline']}")

    final_text = "\n".join(parts)

    return {
        "final_response": final_text,
        "confidence_score": 0.96,
        "steps_executed": steps,
        "execution_time_ms": state.get("execution_time_ms", 0) + (time.time() - start) * 1000
    }
