from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    ProductViewSet,
    ServiceBookingViewSet,
    OrderViewSet,
    KnowledgeDocumentViewSet,
    DjangoHealthAPI
)

router = DefaultRouter()
router.register(r'products', ProductViewSet, basename='product')
router.register(r'bookings', ServiceBookingViewSet, basename='booking')
router.register(r'orders', OrderViewSet, basename='order')
router.register(r'knowledge', KnowledgeDocumentViewSet, basename='knowledge')

urlpatterns = [
    path('health', DjangoHealthAPI.as_view(), name='django-health'),
    path('', include(router.urls)),
]
