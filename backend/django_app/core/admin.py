from django.contrib import admin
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

# Custom admin header and title
admin.site.site_header = "سامانه مدیریت شمرون تاسیسات (Django Admin)"
admin.site.site_title = "پنل مدیریت شمرون تاسیسات"
admin.site.index_title = "میزکار و پنل اختصاصی مدیریت تجهیزات و سفارشات"


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ('persian_name', 'product_id', 'category', 'price', 'brand', 'in_stock', 'stock_count')
    list_filter = ('category', 'in_stock', 'brand')
    search_fields = ('persian_name', 'name', 'product_id', 'brand', 'description')
    ordering = ('-id',)
    fieldsets = (
        ("اطلاعات شناسنامه‌ای محصول", {
            "fields": ("product_id", "name", "persian_name", "brand", "category", "category_label", "image")
        }),
        ("قیمت‌گذاری و انبارداری", {
            "fields": ("price", "discount_percentage", "in_stock", "stock_count")
        }),
        ("مشخصات فنی و ویژگی‌ها", {
            "fields": ("capacity", "description", "detailed_description", "specs", "features", "tags", "rating")
        }),
    )


@admin.register(ServiceBooking)
class ServiceBookingAdmin(admin.ModelAdmin):
    list_display = ('tracking_code', 'full_name', 'phone_number', 'service_type_label', 'preferred_date', 'status', 'assigned_technician')
    list_filter = ('status', 'district', 'service_type')
    search_fields = ('tracking_code', 'full_name', 'phone_number', 'address', 'assigned_technician')
    date_hierarchy = 'created_at'
    actions = ['mark_dispatched', 'mark_completed']

    @admin.action(description='تغییر وضعیت به اعزام تکنسین')
    def mark_dispatched(self, request, queryset):
        queryset.update(status='dispatched')

    @admin.action(description='تغییر وضعیت به تکمیل شده')
    def mark_completed(self, request, queryset):
        queryset.update(status='completed')


@admin.register(MaintenanceBooking)
class MaintenanceBookingAdmin(admin.ModelAdmin):
    list_display = ('customer_name', 'phone', 'system_type', 'plan_tier', 'visit_date', 'status')
    list_filter = ('status', 'plan_tier')
    search_fields = ('customer_name', 'phone', 'system_type', 'address')


@admin.register(MaintenanceReminder)
class MaintenanceReminderAdmin(admin.ModelAdmin):
    list_display = ('customer_name', 'phone_number', 'equipment_type', 'due_date', 'sms_sent')
    list_filter = ('sms_sent', 'equipment_type')
    search_fields = ('customer_name', 'phone_number')


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ('order_id', 'buyer_name', 'phone', 'total_amount', 'status', 'created_at')
    list_filter = ('status', 'created_at')
    search_fields = ('order_id', 'buyer_name', 'phone', 'national_id', 'address')
    actions = ['mark_confirmed', 'mark_dispatched']

    @admin.action(description='تایید سفارش و صدور پیش‌فاکتور رسمی')
    def mark_confirmed(self, request, queryset):
        queryset.update(status='confirmed')

    @admin.action(description='تحویل واحد لجستیک و ارسال')
    def mark_dispatched(self, request, queryset):
        queryset.update(status='dispatched')


@admin.register(SupportConversation)
class SupportConversationAdmin(admin.ModelAdmin):
    list_display = ('conversation_id', 'customer_name', 'phone_number', 'status', 'updated_at')
    list_filter = ('status',)
    search_fields = ('conversation_id', 'customer_name', 'phone_number')


@admin.register(SiteSetting)
class SiteSettingAdmin(admin.ModelAdmin):
    list_display = ('site_title', 'phone_number', 'emergency_phone', 'banner_active')


@admin.register(KnowledgeDocument)
class KnowledgeDocumentAdmin(admin.ModelAdmin):
    list_display = ('title', 'category', 'created_at')
    list_filter = ('category',)
    search_fields = ('title', 'content')


@admin.register(SeoAuditLog)
class SeoAuditLogAdmin(admin.ModelAdmin):
    list_display = ('url_path', 'score', 'created_at')
    search_fields = ('url_path',)
