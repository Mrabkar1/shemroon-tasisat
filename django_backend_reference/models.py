from django.db import models

class Product(models.Model):
    """
    Model representing HVAC machinery and equipment.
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
    price = models.DecimalField(max_length=20, max_digits=20, decimal_places=0, verbose_name="قیمت (تومان)")
    brand = models.CharField(max_length=100, verbose_name="برند")
    rating = models.FloatField(default=5.0, verbose_name="امتیاز")
    capacity = models.CharField(max_length=100, verbose_name="ظرفیت فنی")
    specs = models.JSONField(verbose_name="مشخصات فنی (کلید-مقدار)")
    features = models.JSONField(verbose_name="ویژگی‌های برجسته (لیست)")
    image = models.CharField(max_length=100, verbose_name="نام تصویر یا کلید")

    def __str__(self):
        return f"{self.persian_name} ({self.capacity})"

    class Meta:
        verbose_name = "محصول تاسیساتی"
        verbose_name_plural = "محصولات تاسیساتی"


class ServiceBooking(models.Model):
    """
    Model for booking technician dispatch or engineering maintenance.
    """
    STATUS_CHOICES = [
        ('pending', 'در انتظار تماس کارشناس'),
        ('scheduled', 'تکنسین تخصیص یافت'),
        ('completed', 'پروژه پایان یافته'),
    ]

    full_name = models.CharField(max_length=255, verbose_name="نام کارفرما")
    phone_number = models.CharField(max_length=20, verbose_name="شماره تلفن")
    city = models.CharField(max_length=100, verbose_name="شهر محل پروژه")
    service_type = models.CharField(max_length=100, verbose_name="نوع خدمات")
    service_type_label = models.CharField(max_length=100, verbose_name="عنوان خدمات")
    preferred_date = models.CharField(max_length=100, verbose_name="تاریخ حضور پیشنهادی")
    preferred_time = models.CharField(max_length=100, verbose_name="ساعت حضور")
    address = models.TextField(verbose_name="نشانی دقیق پروژه")
    description = models.TextField(blank=True, default="", verbose_name="توضیحات خرابی/جزئیات")
    tracking_code = models.CharField(max_length=20, unique=True, verbose_name="کد پیگیری")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending', verbose_name="وضعیت")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="تاریخ ثبت سیستم")

    def __str__(self):
        return f"درخواست {self.service_type_label} - کارفرما: {self.full_name} ({self.tracking_code})"

    class Meta:
        verbose_name = "نوبت سرویس"
        verbose_name_plural = "نوبت‌های سرویس"


class Order(models.Model):
    """
    Model representing customer quotation orders of products.
    """
    STATUS_CHOICES = [
        ('pending_review', 'در انتظار بررسی واحد فنی'),
        ('in_production', 'در حال ساخت / تأمین قطعات'),
        ('shipped', 'ارسال شده به محل پروژه'),
        ('delivered', 'تحویل و نصب نهایی شده'),
    ]

    order_id = models.CharField(max_length=50, unique=True, verbose_name="شناسه پیش‌فاکتور")
    buyer_name = models.CharField(max_length=255, verbose_name="نام خریدار حقیقی/حقوقی")
    national_id = models.CharField(max_length=50, verbose_name="شناسه ملی / کد ملی خریدار")
    phone = models.CharField(max_length=20, verbose_name="شماره تماس هماهنگی")
    address = models.TextField(verbose_name="نشانی ارسال تجهیزات")
    items = models.JSONField(verbose_name="اقلام سبد خرید (جزئیات کالا)")
    total_amount = models.DecimalField(max_length=20, max_digits=20, decimal_places=0, verbose_name="مبلغ کل")
    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default='pending_review', verbose_name="وضعیت سفارش")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="تاریخ ثبت پیش‌فاکتور")

    def __str__(self):
        return f"پیش‌فاکتور {self.order_id} - خریدار: {self.buyer_name}"

    class Meta:
        verbose_name = "پیش‌فاکتور رسمی"
        verbose_name_plural = "پیش‌فاکتورهای رسمی"
