from rest_framework import serializers
from .models import (
    Product,
    ServiceBooking,
    MaintenanceBooking,
    MaintenanceReminder,
    Order,
    SupportConversation,
    SiteSetting,
    KnowledgeDocument,
    SeoAuditLog
)

class ProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = '__all__'


class ServiceBookingSerializer(serializers.ModelSerializer):
    class Meta:
        model = ServiceBooking
        fields = '__all__'
        read_only_fields = ('tracking_code', 'created_at', 'updated_at')


class MaintenanceBookingSerializer(serializers.ModelSerializer):
    class Meta:
        model = MaintenanceBooking
        fields = '__all__'
        read_only_fields = ('tracking_code', 'created_at', 'updated_at')


class MaintenanceReminderSerializer(serializers.ModelSerializer):
    class Meta:
        model = MaintenanceReminder
        fields = '__all__'
        read_only_fields = ('created_at', 'updated_at')


class OrderSerializer(serializers.ModelSerializer):
    class Meta:
        model = Order
        fields = '__all__'
        read_only_fields = ('order_id', 'created_at', 'updated_at')


class SupportConversationSerializer(serializers.ModelSerializer):
    class Meta:
        model = SupportConversation
        fields = '__all__'
        read_only_fields = ('conversation_id', 'created_at', 'updated_at')


class SiteSettingSerializer(serializers.ModelSerializer):
    class Meta:
        model = SiteSetting
        fields = '__all__'
        read_only_fields = ('updated_at',)


class KnowledgeDocumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = KnowledgeDocument
        fields = '__all__'
        read_only_fields = ('created_at',)


class SeoAuditLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = SeoAuditLog
        fields = '__all__'
        read_only_fields = ('created_at',)
