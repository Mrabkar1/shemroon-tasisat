from django.urls import path
from .views import (
    HvacAdvisorView,
    ProductListAPI,
    ServiceBookingCreateAPI,
    ServiceBookingDetailAPI,
    OrderCreateAPI,
    OrderDetailAPI,
    TrackAllAPI
)

urlpatterns = [
    # AI HVAC Thermal Load Advisor
    path('hvac-advisor', HvacAdvisorView.as_view(), name='hvac-advisor'),

    # Product catalog API
    path('products', ProductListAPI.as_view(), name='products-list'),

    # Service maintenance bookings
    path('service-booking', ServiceBookingCreateAPI.as_view(), name='service-booking-create'),
    path('service-booking/<str:tracking_code>', ServiceBookingDetailAPI.as_view(), name='service-booking-detail'),

    # Cart official invoice orders
    path('orders', OrderCreateAPI.as_view(), name='orders-create'),
    path('orders/<str:order_id>', OrderDetailAPI.as_view(), name='orders-detail'),

    # Track all orders and bookings by phone number
    path('track-all/<str:phone>', TrackAllAPI.as_view(), name='track-all'),
]
