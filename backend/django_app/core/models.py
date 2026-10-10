from django.db import models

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

    def __str__(self):
        return f"{self.persian_name} ({self.brand}) - {self.capacity}"

    class Meta:
        verbose_name = "محصول تاسیساتی"
        verbose_name_plural = "محصولات تاسیساتی"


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
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="زمان ثبت")

    def __str__(self):
        return f"سرویس {self.service_type_label} - {self.full_name} ({self.tracking_code})"

    class Meta:
        verbose_name = "نوبت سرویس تکنسین"
        verbose_name_plural = "نوبت‌های سرویس"


class Order(models.Model):
    """
    Quotation and Product Purchase Orders
    """
    STATUS_CHOICES = [
        ('pending_review', 'در حال بررسی واحد فروش'),
        ('confirmed', 'تایید شده و صدور فاکتور'),
        ('dispatched', 'تحویل واحد لجستیک و ارسال'),
        ('delivered', 'تحویل نهایی شده'),
    ]

    order_id = models.CharField(max_length=50, unique=True, verbose_name="شماره پیش‌فاکتور")
    buyer_name = models.CharField(max_length=255, verbose_name="نام و نام خانوادگی خریدار")
    phone = models.CharField(max_length=20, verbose_name="تلفن همراه")
    national_id = models.CharField(max_length=20, blank=True, default="", verbose_name="کد ملی")
    address = models.TextField(verbose_name="نشانی ارسال")
    items = models.JSONField(verbose_name="اقلام سفارش")
    total_amount = models.DecimalField(max_digits=20, decimal_places=0, verbose_name="مبلغ نهایی (تومان)")
    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default='pending_review', verbose_name="وضعیت")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="تاریخ ثبت")

    def __str__(self):
        return f"پیش‌فاکتور {self.order_id} - {self.buyer_name}"

    class Meta:
        verbose_name = "سفارش و پیش‌فاکتور"
        verbose_name_plural = "سفارشات فروشگاه"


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


class SeoAuditLog(models.Model):
    """
    SEO and AEO automated audit logs
    """
    url_path = models.CharField(max_length=255, verbose_name="آدرس صفحه")
    score = models.IntegerField(default=100, verbose_name="امتیاز سئو")
    tier1_keywords = models.JSONField(default=list, verbose_name="کلمات کلیدی اصلی")
    issues_detected = models.JSONField(default=list, verbose_name="خطاهای سئو")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"ممیزی سئو: {self.url_path} ({self.score}/100)"
