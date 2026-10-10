import time
from typing import Dict, Any, List
from langgraph.graph import StateGraph, START, END
from .state import HVACAgentState
from .nodes import (
    analyze_intent_node,
    hvac_fault_diagnostics_node,
    rag_retriever_node,
    technician_dispatch_node,
    response_synthesis_node
)

# Build LangGraph StateGraph
builder = StateGraph(HVACAgentState)

# Add processing nodes
builder.add_node("analyze_intent", analyze_intent_node)
builder.add_node("hvac_diagnostics", hvac_fault_diagnostics_node)
builder.add_node("rag_retriever", rag_retriever_node)
builder.add_node("technician_dispatch", technician_dispatch_node)
builder.add_node("response_synthesis", response_synthesis_node)

# Add start edge
builder.add_edge(START, "analyze_intent")

# Routing condition
def router_condition(state: HVACAgentState) -> str:
    intent = state.get("intent", "GENERAL_KNOWLEDGE")
    if intent in ["FAULT_DIAGNOSIS", "EMERGENCY_SAFETY"]:
        return "hvac_diagnostics"
    elif intent == "DISPATCH_BOOKING":
        return "technician_dispatch"
    else:
        return "rag_retriever"

builder.add_conditional_edges(
    "analyze_intent",
    router_condition,
    {
        "hvac_diagnostics": "hvac_diagnostics",
        "technician_dispatch": "technician_dispatch",
        "rag_retriever": "rag_retriever",
    }
)

builder.add_edge("hvac_diagnostics", "technician_dispatch")
builder.add_edge("technician_dispatch", "response_synthesis")
builder.add_edge("rag_retriever", "response_synthesis")
builder.add_edge("response_synthesis", END)

# Compile LangGraph app
hvac_langgraph_app = builder.compile()

def run_hvac_agent(user_query: str, session_id: str = "default_session") -> Dict[str, Any]:
    """
    Executes compiled LangGraph StateGraph pipeline on user query.
    Returns complete state, trace, execution time, and generated Persian response.
    """
    initial_state: HVACAgentState = {
        "user_query": user_query,
        "session_id": session_id,
        "intent": "GENERAL_KNOWLEDGE",
        "device_info": {},
        "district": None,
        "diagnostic_details": None,
        "rag_documents": [],
        "recommended_parts": [],
        "dispatch_quote": None,
        "safety_alert": None,
        "steps_executed": [],
        "final_response": "",
        "confidence_score": 0.0,
        "execution_time_ms": 0.0
    }

    start_time = time.time()
    result = hvac_langgraph_app.invoke(initial_state)
    total_time = (time.time() - start_time) * 1000
    result["execution_time_ms"] = round(total_time, 2)

    return result

def get_graph_schema() -> Dict[str, Any]:
    """
    Returns visual representation of LangGraph nodes, edges and state fields for frontend visualization.
    """
    return {
        "nodes": [
            {"id": "START", "label": "ورودی کاربر (User Query)", "type": "entry"},
            {"id": "analyze_intent", "label": "تحلیل قصد و استخراج عیب (Intent & Entity Classifier)", "type": "agent"},
            {"id": "hvac_diagnostics", "label": "موتور عیب‌یابی تخصصی تاسیسات (HVAC Diagnostics Node)", "type": "agent"},
            {"id": "rag_retriever", "label": "جستجوی معنایی اسناد فنی (RAG Knowledge Retriever)", "type": "tool"},
            {"id": "technician_dispatch", "label": "مسیریابی اعزام تکنسین شمران (Technician Dispatch Router)", "type": "tool"},
            {"id": "response_synthesis", "label": "سنتز خروجی فارسی مهندسی (Multi-Agent Response Synthesizer)", "type": "agent"},
            {"id": "END", "label": "پایان و خروجی ساختاریافته (Structured Output)", "type": "exit"}
        ],
        "edges": [
            {"source": "START", "target": "analyze_intent", "type": "direct"},
            {"source": "analyze_intent", "target": "hvac_diagnostics", "type": "conditional", "condition": "عیب‌یابی / خطا / فوریت"},
            {"source": "analyze_intent", "target": "technician_dispatch", "type": "conditional", "condition": "درخواست تکنسین"},
            {"source": "analyze_intent", "target": "rag_retriever", "type": "conditional", "condition": "پرسش کاتالوگ / قیمت / عمومی"},
            {"source": "hvac_diagnostics", "target": "technician_dispatch", "type": "direct"},
            {"source": "technician_dispatch", "target": "response_synthesis", "type": "direct"},
            {"source": "rag_retriever", "target": "response_synthesis", "type": "direct"},
            {"source": "response_synthesis", "target": "END", "type": "direct"}
        ]
    }
