from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    ProductViewSet,
    ServiceBookingViewSet,
    MaintenanceBookingViewSet,
    MaintenanceReminderViewSet,
    OrderViewSet,
    SupportConversationViewSet,
    KnowledgeDocumentViewSet,
    SiteSettingAPIView,
    HvacAdvisorAPIView,
    DjangoHealthAPI
)

router = DefaultRouter()
router.register(r'products', ProductViewSet, basename='product')
router.register(r'bookings', ServiceBookingViewSet, basename='booking')
router.register(r'maintenance-bookings', MaintenanceBookingViewSet, basename='maintenance-booking')
router.register(r'maintenance-reminders', MaintenanceReminderViewSet, basename='maintenance-reminder')
router.register(r'orders', OrderViewSet, basename='order')
router.register(r'support-conversations', SupportConversationViewSet, basename='support-conversation')
router.register(r'knowledge', KnowledgeDocumentViewSet, basename='knowledge')

urlpatterns = [
    path('health', DjangoHealthAPI.as_view(), name='django-health'),
    path('site-settings', SiteSettingAPIView.as_view(), name='site-settings'),
    path('hvac-advisor', HvacAdvisorAPIView.as_view(), name='hvac-advisor'),
    path('', include(router.urls)),
]
