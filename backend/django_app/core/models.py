from django.db import models
from django.contrib.auth.models import User

class Product(models.Model):
    """
    HVAC Machinery, Heating & Cooling Equipment model
    """
    CATEGORY_CHOICES = [
        ('cooling', 'سرمایشی و برودتی'),
        ('heating', 'گرمایشی و موتورخانه'),
        ('ventilation', 'تجهیزات تهویه و توزیع هوا'),
    ]

    product_id = models.CharField(max_length=100, unique=True, verbose_name="شناسه محصول")
    name = models.CharField(max_length=255, verbose_name="نام انگلیسی")
    persian_name = models.CharField(max_length=255, verbose_name="نام فارسی")
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES, verbose_name="دسته‌بندی")
    category_label = models.CharField(max_length=100, verbose_name="برچسب دسته‌بندی")
    description = models.TextField(verbose_name="توضیحات کوتاه")
    detailed_description = models.TextField(verbose_name="توضیحات تفصیلی")
    price = models.DecimalField(max_digits=20, decimal_places=0, verbose_name="قیمت (تومان)")
    brand = models.CharField(max_length=100, verbose_name="برند")
    rating = models.FloatField(default=5.0, verbose_name="امتیاز")
    capacity = models.CharField(max_length=100, verbose_name="ظرفیت فنی")
    specs = models.JSONField(default=dict, blank=True, verbose_name="مشخصات فنی")
    features = models.JSONField(default=list, blank=True, verbose_name="ویژگی‌ها")
    image = models.CharField(max_length=255, verbose_name="آیکون یا تصویر")
    in_stock = models.BooleanField(default=True, verbose_name="موجود در انبار")
    stock_count = models.IntegerField(default=10, verbose_name="تعداد موجودی در انبار")
    discount_percentage = models.IntegerField(default=0, verbose_name="درصد تخفیف")
    tags = models.JSONField(default=list, blank=True, verbose_name="برچسب‌ها")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="تاریخ ثبت")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="آخرین بروزرسانی")

    def __str__(self):
        return f"{self.persian_name} ({self.brand}) - {self.capacity}"

    class Meta:
        verbose_name = "محصول تاسیساتی"
        verbose_name_plural = "محصولات تاسیساتی"
        ordering = ['-id']


class ServiceBooking(models.Model):
    """
    Technician Dispatch & Maintenance Reservation
    """
    STATUS_CHOICES = [
        ('pending', 'در انتظار بررسی کارشناس'),
        ('dispatched', 'تکنسین اعزام شد'),
        ('in_progress', 'در حال سرویس و تعمیر'),
        ('completed', 'تکمیل شده و تحویل کارفرما'),
        ('cancelled', 'لغو شده'),
    ]

    full_name = models.CharField(max_length=255, verbose_name="نام کارفرما")
    phone_number = models.CharField(max_length=20, verbose_name="شماره تماس")
    district = models.CharField(max_length=100, default="تهران", verbose_name="منطقه / محله (شمران، تجریش، نیاوران و...)")
    service_type = models.CharField(max_length=100, verbose_name="نوع خدمات")
    service_type_label = models.CharField(max_length=100, verbose_name="عنوان فارسی خدمات")
    preferred_date = models.CharField(max_length=50, verbose_name="تاریخ حضور")
    preferred_time = models.CharField(max_length=50, verbose_name="ساعت حضور")
    address = models.TextField(verbose_name="آدرس دقیق")
    description = models.TextField(blank=True, default="", verbose_name="شرح عیب یا مشکل")
    tracking_code = models.CharField(max_length=30, unique=True, verbose_name="کد پیگیری")
    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default='pending', verbose_name="وضعیت")
    assigned_technician = models.CharField(max_length=100, blank=True, default="", verbose_name="تکنسین مسئول")
    estimated_cost = models.DecimalField(max_digits=15, decimal_places=0, default=0, verbose_name="هزینه برآوردی (تومان)")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="زمان ثبت")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="آخرین بروزرسانی")

    def __str__(self):
        return f"سرویس {self.service_type_label} - {self.full_name} ({self.tracking_code})"

    class Meta:
        verbose_name = "نوبت سرویس تکنسین"
        verbose_name_plural = "نوبت‌های سرویس"
        ordering = ['-created_at']


class MaintenanceBooking(models.Model):
    """
    Regular HVAC Maintenance & Inspection Plan
    """
    STATUS_CHOICES = [
        ('scheduled', 'برنامه‌ریزی شده'),
        ('in_progress', 'در حال انجام بازرسی'),
        ('completed', 'انجام شده'),
        ('cancelled', 'لغو شده'),
    ]

    customer_name = models.CharField(max_length=255, verbose_name="نام مشتری")
    phone = models.CharField(max_length=20, verbose_name="تلفن همراه")
    system_type = models.CharField(max_length=100, verbose_name="نوع دستگاه (چیلر، پکیج، زنت...)")
    plan_tier = models.CharField(max_length=50, default="standard", verbose_name="سطح اشتراک سرویس")
    visit_date = models.CharField(max_length=50, verbose_name="تاریخ بازرسی")
    visit_time = models.CharField(max_length=50, default="10:00", verbose_name="ساعت بازرسی")
    address = models.TextField(verbose_name="نشانی محل دستگاه")
    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default='scheduled', verbose_name="وضعیت")
    notes = models.TextField(blank=True, default="", verbose_name="یادداشت‌های فنی")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="تاریخ ثبت")

    def __str__(self):
        return f"قرارداد نگهداری {self.system_type} - {self.customer_name}"

    class Meta:
        verbose_name = "قرارداد نگهداری دوره‌ای"
        verbose_name_plural = "قراردادهای نگهداری دوره‌ای"
        ordering = ['-created_at']


class MaintenanceReminder(models.Model):
    """
    Automated SMS and Notification Reminders for Seasonal HVAC Maintenance
    """
    customer_name = models.CharField(max_length=255, verbose_name="نام مخاطب")
    phone_number = models.CharField(max_length=20, verbose_name="شماره تماس پیامکی")
    equipment_type = models.CharField(max_length=100, verbose_name="نوع تجهیز")
    due_date = models.CharField(max_length=50, verbose_name="تاریخ سررسید سرویس")
    message_text = models.TextField(verbose_name="متن پیامک ارسالی")
    sms_sent = models.BooleanField(default=False, verbose_name="پیامک ارسال شده؟")
    last_sent_at = models.DateTimeField(null=True, blank=True, verbose_name="تاریخ آخرین ارسال")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"یادآور پیامکی {self.equipment_type} برای {self.customer_name}"

    class Meta:
        verbose_name = "یادآور سرویس دوره‌ای"
        verbose_name_plural = "یادآورهای سرویس دوره‌ای"


class Order(models.Model):
    """
    Quotation and Product Purchase Orders
    """
    STATUS_CHOICES = [
        ('pending_review', 'در حال بررسی واحد فروش'),
        ('confirmed', 'تایید شده و صدور فاکتور'),
        ('dispatched', 'تحویل واحد لجستیک و ارسال'),
        ('delivered', 'تحویل نهایی شده'),
        ('cancelled', 'لغو شده'),
    ]

    order_id = models.CharField(max_length=50, unique=True, verbose_name="شماره پیش‌فاکتور")
    buyer_name = models.CharField(max_length=255, verbose_name="نام و نام خانوادگی خریدار")
    phone = models.CharField(max_length=20, verbose_name="تلفن همراه")
    national_id = models.CharField(max_length=20, blank=True, default="", verbose_name="کد ملی")
    address = models.TextField(verbose_name="نشانی ارسال")
    items = models.JSONField(verbose_name="اقلام سفارش")
    total_amount = models.DecimalField(max_digits=20, decimal_places=0, verbose_name="مبلغ نهایی (تومان)")
    discount_amount = models.DecimalField(max_digits=20, decimal_places=0, default=0, verbose_name="مبلغ تخفیف")
    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default='pending_review', verbose_name="وضعیت")
    payment_method = models.CharField(max_length=50, default="درگاه بانکی / حواله", verbose_name="نحوه پرداخت")
    notes = models.TextField(blank=True, default="", verbose_name="توضیحات خریدار")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="تاریخ ثبت")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="آخرین بروزرسانی")

    def __str__(self):
        return f"پیش‌فاکتور {self.order_id} - {self.buyer_name}"

    class Meta:
        verbose_name = "سفارش و پیش‌فاکتور"
        verbose_name_plural = "سفارشات فروشگاه"
        ordering = ['-created_at']


class SupportConversation(models.Model):
    """
    Customer Live Support Chat Conversation
    """
    STATUS_CHOICES = [
        ('open', 'درحال گفتگو'),
        ('waiting_admin', 'در انتظار پاسخ پشتیبان'),
        ('closed', 'پایان یافته'),
    ]

    conversation_id = models.CharField(max_length=100, unique=True, verbose_name="شناسه گفتگو")
    customer_name = models.CharField(max_length=255, default="مشتری شمرون تاسیسات", verbose_name="نام کاربر")
    phone_number = models.CharField(max_length=20, blank=True, default="", verbose_name="شماره تماس")
    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default='open', verbose_name="وضعیت")
    messages = models.JSONField(default=list, blank=True, verbose_name="تاریخچه پیام‌ها")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="زمان ایجاد")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="آخرین فعالیت")

    def __str__(self):
        return f"گفتگوی پشتیبانی {self.conversation_id} ({self.customer_name})"

    class Meta:
        verbose_name = "گفتگوی پشتیبانی آنلاین"
        verbose_name_plural = "گفتگوهای پشتیبانی آنلاین"
        ordering = ['-updated_at']


class SiteSetting(models.Model):
    """
    Global Store & HVAC Company Settings
    """
    site_title = models.CharField(max_length=255, default="شمرون تاسیسات", verbose_name="نام سامانه")
    phone_number = models.CharField(max_length=50, default="021-28424135", verbose_name="تلفن تماس شرکت")
    emergency_phone = models.CharField(max_length=50, default="09121234567", verbose_name="تلفن کشیک اضطراری")
    email = models.EmailField(default="info@shemron-tasisat.ir", verbose_name="ایمیل سازمانی")
    address = models.TextField(default="تهران، شهرک صنعتی بهاریه", verbose_name="نشانی دفتر مرکزی و کارخانه")
    working_hours = models.CharField(max_length=100, default="شنبه تا چهارشنبه ۸ الی ۱۸ - پنجشنبه ۸ الی ۱۴", verbose_name="ساعات کاری")
    banner_message = models.CharField(max_length=255, blank=True, default="", verbose_name="پیام اعلان بنر بالای سایت")
    banner_active = models.BooleanField(default=False, verbose_name="نمایش بنر اعلان فعال است؟")
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"تنظیمات عمومی: {self.site_title}"

    class Meta:
        verbose_name = "تنظیمات عمومی سایت"
        verbose_name_plural = "تنظیمات عمومی سایت"


class KnowledgeDocument(models.Model):
    """
    HVAC technical knowledge and error code manuals for LangChain/LangGraph RAG
    """
    title = models.CharField(max_length=255, verbose_name="عنوان سند یا راهنما")
    category = models.CharField(max_length=100, verbose_name="دسته‌بندی فنی")
    content = models.TextField(verbose_name="محتوای متنی راهنما")
    error_codes = models.JSONField(default=list, blank=True, verbose_name="کدهای خطای مرتبط")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"راهنمای فنی: {self.title}"

    class Meta:
        verbose_name = "سند فنی پایگاه دانش (RAG)"
        verbose_name_plural = "اسناد پایگاه دانش (RAG)"


class SeoAuditLog(models.Model):
    """
    SEO and AEO automated audit logs
    """
    url_path = models.CharField(max_length=255, verbose_name="آدرس صفحه")
    score = models.IntegerField(default=100, verbose_name="امتیاز سئو")
    tier1_keywords = models.JSONField(default=list, verbose_name="کلمات کلیدی اصلی")
    issues_detected = models.JSONField(default=list, verbose_name="خطاهای سئو")
    meta_title = models.CharField(max_length=255, blank=True, default="", verbose_name="عنوان متاتگ")
    meta_description = models.TextField(blank=True, default="", verbose_name="توضیحات متا")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"ممیزی سئو: {self.url_path} ({self.score}/100)"

    class Meta:
        verbose_name = "لاگ ممیزی سئو"
        verbose_name_plural = "لاگ‌های ممیزی سئو"
