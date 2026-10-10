from rest_framework import serializers
from .models import Product, ServiceBooking, Order, KnowledgeDocument, SeoAuditLog

class ProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = '__all__'

class ServiceBookingSerializer(serializers.ModelSerializer):
    class Meta:
        model = ServiceBooking
        fields = '__all__'

class OrderSerializer(serializers.ModelSerializer):
    class Meta:
        model = Order
        fields = '__all__'

class KnowledgeDocumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = KnowledgeDocument
        fields = '__all__'

class SeoAuditLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = SeoAuditLog
        fields = '__all__'
