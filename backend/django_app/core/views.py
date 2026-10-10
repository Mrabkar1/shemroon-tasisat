from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db.models import Q
from .models import Product, ServiceBooking, Order, KnowledgeDocument, SeoAuditLog
from .serializers import (
    ProductSerializer,
    ServiceBookingSerializer,
    OrderSerializer,
    KnowledgeDocumentSerializer,
    SeoAuditLogSerializer
)

class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        category = self.request.query_params.get('category')
        search = self.request.query_params.get('search')
        if category and category != 'all':
            qs = qs.filter(category=category)
        if search:
            qs = qs.filter(
                Q(name__icontains=search) |
                Q(persian_name__icontains=search) |
                Q(brand__icontains=search) |
                Q(description__icontains=search)
            )
        return qs


class ServiceBookingViewSet(viewsets.ModelViewSet):
    queryset = ServiceBooking.objects.all().order_by('-created_at')
    serializer_class = ServiceBookingSerializer
    lookup_field = 'tracking_code'


class OrderViewSet(viewsets.ModelViewSet):
    queryset = Order.objects.all().order_by('-created_at')
    serializer_class = OrderSerializer
    lookup_field = 'order_id'


class KnowledgeDocumentViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = KnowledgeDocument.objects.all()
    serializer_class = KnowledgeDocumentSerializer


class DjangoHealthAPI(APIView):
    def get(self, request):
        return Response({
            "status": "healthy",
            "framework": "Django 5.2 + Django REST Framework",
            "orm_database": "SQLite / PostgreSQL Ready",
            "models": {
                "products_count": Product.objects.count(),
                "bookings_count": ServiceBooking.objects.count(),
                "orders_count": Order.objects.count(),
                "knowledge_docs": KnowledgeDocument.objects.count(),
            },
            "message": "سیستم مرکزی ORM جنگو شمرون تاسیسات به درستی در حال اجراست."
        })
