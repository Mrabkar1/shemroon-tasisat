from typing import TypedDict, List, Dict, Any, Optional

class HVACAgentState(TypedDict):
    """
    LangGraph Agent State for Shemron Tasisat HVAC Expert System.
    Maintains graph execution state across nodes.
    """
    user_query: str
    session_id: str
    intent: str  # 'FAULT_DIAGNOSIS', 'PRICE_INQUIRY', 'DISPATCH_BOOKING', 'EMERGENCY_SAFETY', 'GENERAL_KNOWLEDGE'
    device_info: Dict[str, Any]  # {'type': 'package|chiller|duct', 'brand': 'butan|iran_radiator|daikin', 'error_code': 'E01'}
    district: Optional[str]      # e.g., 'نیاوران', 'زعفرانیه', 'تجریش', 'شمران'
    diagnostic_details: Optional[Dict[str, Any]]
    rag_documents: List[Dict[str, Any]]
    recommended_parts: List[Dict[str, Any]]
    dispatch_quote: Optional[Dict[str, Any]]
    safety_alert: Optional[str]
    steps_executed: List[str]
    final_response: str
    confidence_score: float
    execution_time_ms: float
