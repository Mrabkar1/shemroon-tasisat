import os
import sys
import json

# Setup paths
BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
sys.path.append(BASE_DIR)
sys.path.append(os.path.join(BASE_DIR, "backend", "django_app"))

from backend.langgraph_engine.graph import run_hvac_agent, get_graph_schema

def main():
    if len(sys.argv) < 2:
        print(json.dumps({"error": "No action specified"}))
        return

    action = sys.argv[1]

    if action == "langgraph_run":
        query = sys.argv[2] if len(sys.argv) > 2 else "پکیج بوتان ارور میده"
        session_id = sys.argv[3] if len(sys.argv) > 3 else "default"
        res = run_hvac_agent(query, session_id)
        print(json.dumps({"success": True, "result": res}, ensure_ascii=False))

    elif action == "langgraph_schema":
        schema = get_graph_schema()
        print(json.dumps({"success": True, "schema": schema}, ensure_ascii=False))

    elif action == "django_stats":
        # Setup Django
        os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.django_app.shemron_project.settings')
        import django
        django.setup()
        from core.models import Product, ServiceBooking, Order, KnowledgeDocument
        stats = {
            "products": Product.objects.count(),
            "bookings": ServiceBooking.objects.count(),
            "orders": Order.objects.count(),
            "knowledge": KnowledgeDocument.objects.count()
        }
        print(json.dumps({"success": True, "stats": stats}, ensure_ascii=False))

    else:
        print(json.dumps({"error": f"Unknown action {action}"}))

if __name__ == "__main__":
    main()
