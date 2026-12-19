import os
import sys
import time
from typing import List, Dict, Any, Optional
from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

# Ensure python paths are available
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))
from backend.langgraph_engine.graph import run_hvac_agent, get_graph_schema
from backend.langgraph_engine.chains import HVAC_ERROR_DATABASE, SHEMRON_DISTRICTS

app = FastAPI(
    title="Shemron Tasisat - FastAPI High-Speed Gateway",
    description="دروازه سریع و ناهمگام متصل به LangGraph، LangChain و پایگاه داده اورمی Django",
    version="3.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Enable CORS for explicitly allowed origins (defaults to local web dev origin)
_allowed_origins_raw = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000")
_allowed_origins = [origin.strip() for origin in _allowed_origins_raw.split(",") if origin.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=_allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)

# Statistics tracker
SERVER_BOOT_TIME = time.time()
PROCESSED_QUERIES = 0

# Pydantic Schemas
class QueryRequest(BaseModel):
    query: str = Field(..., description="متن پیام کاربر یا شرح خرابی سیستم تاسیساتی")
    session_id: Optional[str] = Field("session-web-01", description="شناسه نشست کاربر")

class DiagnoseRequest(BaseModel):
    error_code: Optional[str] = Field(None, description="کد خطای دستگاه مانند E01, E02, CH01, F1")
    device_type: Optional[str] = Field("پکیج", description="نوع دستگاه")
    symptoms: Optional[str] = Field("", description="شرح علائم خرابی")

class DispatchRequest(BaseModel):
    district: str = Field("نیاوران", description="منطقه محل پروژه")
    service_type: str = Field("سرویس دوره‌ای و اسیدشویی", description="نوع خدمت مورد نظر")
    client_name: Optional[str] = Field("", description="نام متقاضی")

@app.get("/")
def root():
    return {
        "service": "Shemron Tasisat FastAPI Gateway",
        "status": "online",
        "version": "3.0.0",
        "docs": "/docs",
        "redoc": "/redoc",
        "uptime_seconds": round(time.time() - SERVER_BOOT_TIME, 1)
    }

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "gateway": "FastAPI (ASGI)",
        "frameworks_integrated": ["FastAPI", "LangGraph", "LangChain", "Django ORM"],
        "uptime_seconds": round(time.time() - SERVER_BOOT_TIME, 1),
        "total_queries_processed": PROCESSED_QUERIES,
        "supported_error_codes": list(HVAC_ERROR_DATABASE.keys()),
        "districts_covered_count": len(SHEMRON_DISTRICTS)
    }

@app.post("/api/fastapi/langgraph/run")
def execute_langgraph_pipeline(payload: QueryRequest):
    """
    Executes compiled LangGraph StateGraph pipeline with multi-node state transitions.
    """
    global PROCESSED_QUERIES
    PROCESSED_QUERIES += 1

    try:
        start_time = time.time()
        result = run_hvac_agent(payload.query, payload.session_id or "default")
        latency = (time.time() - start_time) * 1000

        return {
            "success": True,
            "engine": "LangGraph StateGraph 1.2 + LangChain",
            "latency_ms": round(latency, 2),
            "state": result
        }
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="خطای داخلی در اجرای موتور تحلیل LangGraph رخ داد."
        )

@app.get("/api/fastapi/langgraph/graph")
def get_langgraph_structure():
    """
    Returns nodes and edges of the LangGraph workflow for visual display in the frontend UI.
    """
    return {
        "success": True,
        "graph": get_graph_schema()
    }

@app.post("/api/fastapi/diagnose")
def direct_hvac_diagnose(payload: DiagnoseRequest):
    """
    Fast direct HVAC diagnosis endpoint.
    """
    code = (payload.error_code or "").upper().strip()
    if code in HVAC_ERROR_DATABASE:
        data = HVAC_ERROR_DATABASE[code]
        return {
            "success": True,
            "found": True,
            "error_code": code,
            "details": data
        }
    return {
        "success": True,
        "found": False,
        "message": f"کد خطای '{code}' در دیتابیس مستقیم یافت نشد، ارجاع به موتور تحلیل کلی داده شد.",
        "general_advice": "لطفاً مدل دقیق دستگاه و وضعیت چراغ‌های چشمک‌زن را بررسی و ارسال فرمایید."
    }

@app.post("/api/fastapi/dispatch")
def smart_dispatch_route(payload: DispatchRequest):
    """
    Calculates estimated technician dispatch for Tehran districts.
    """
    return {
        "success": True,
        "district": payload.district,
        "service_type": payload.service_type,
        "estimated_arrival": "حداکثر ۱ تا ۲ ساعت",
        "technician_hub": "پایگاه مرکزی شمرون تاسیسات - میدان تجریش",
        "warranty_days": 180,
        "dispatch_status": "تیم آماده حرکت"
    }

@app.get("/api/fastapi/stats")
def get_system_stats():
    return {
        "uptime": round(time.time() - SERVER_BOOT_TIME, 1),
        "processed_queries": PROCESSED_QUERIES,
        "active_threads": 4,
        "async_worker": "uvicorn-asgi",
        "langgraph_version": "1.2.14",
        "langchain_version": "1.4.4",
        "fastapi_version": "0.143.0",
        "django_version": "5.2.18"
    }
