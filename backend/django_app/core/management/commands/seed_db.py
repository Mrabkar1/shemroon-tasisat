from django.core.management.base import BaseCommand
from core.models import Product, ServiceBooking, Order, KnowledgeDocument, SiteSetting

class Command(BaseCommand):
    help = 'Seeds database with real HVAC products and test data for Shemron Tasisat'

    def handle(self, *args, **options):
        self.stdout.write("Seeding Shemron Tasisat Django Database...")

        # Site Settings
        setting, created = SiteSetting.objects.get_or_create(
            id=1,
            defaults={
                "site_title": "شمرون تاسیسات | طراح و تولیدکننده زنت و تجهیزات تهویه مطبوع",
                "phone_number": "021-28424135",
                "emergency_phone": "09121234567",
                "email": "info@shemron-tasisat.ir",
                "address": "تهران، شهرک صنعتی بهاریه",
                "working_hours": "شنبه تا چهارشنبه ۸ الی ۱۸ - پنجشنبه ۸ الی ۱۴",
                "banner_message": "جشنواره فروش مستقیم زنت کوپل مستقیم ضدآب و مینی‌چیلر با ۵ سال گارانتی طلایی",
                "banner_active": True
            }
        )
        if created:
            self.stdout.write(self.style.SUCCESS("Created initial SiteSetting."))

        # Products
        if Product.objects.count() == 0:
            products_data = [
                {
                    "product_id": "zent-arun-horizontal-4000",
                    "name": "Arun Direct-Drive Horizontal Zent 4000",
                    "persian_name": "دستگاه زنت افقی کوپل مستقیم ۴۰۰۰ شمرون تاسیسات",
                    "category": "cooling",
                    "category_label": "سرمایشی و برودتی",
                    "description": "دستگاه زنت افقی مجهز به فن و الکتروموتور کوپل مستقیم ضدآب و پد سلولزی ۱۰ سانتی‌متر.",
                    "detailed_description": "استراکچر آلومینیومی ۳ سانتی ضخیم با هوابندی کامل، مجهز به ترموستات لمسی هوشمند ۵ سرعته و کویل گرمایشی استاندارد فولادی.",
                    "price": 42000000,
                    "brand": "شمرون تاسیسات (Arun)",
                    "rating": 5.0,
                    "capacity": "4000 CFM",
                    "specs": {"نوع فن": "فوروارد کوپل مستقیم", "ضخامت پد": "۱۰ سانتی‌متر فنلاندی", "استراکچر": "پروفیل آلومینیوم ۳ سانتی"},
                    "features": ["کاملاً بی‌صدا و ضدآب", "عدم نیاز به تسمه و یاتاقان", "کاهش ۶۰ درصدی مصرف برق"],
                    "image": "arun_zent_horizontal_1789981155787.jpg",
                    "in_stock": True,
                    "stock_count": 14,
                    "discount_percentage": 5
                },
                {
                    "product_id": "zent-arun-vertical-6000",
                    "name": "Arun Direct-Drive Vertical Zent 6000",
                    "persian_name": "دستگاه زنت عمودی کوپل مستقیم ۶۰۰۰ شمرون تاسیسات",
                    "category": "cooling",
                    "category_label": "سرمایشی و برودتی",
                    "description": "دستگاه زنت ایستاده عمودی با ظرفیت هوادهی ۶۰۰۰ فوت مکعب در دقیقه جهت فضاهای تا ۲۰۰ متر.",
                    "detailed_description": "طراحی جمع‌وجور عمودی مناسب برای بالکن و تراس، پد سلولزی ۱۵ سانتی و الکتروموتور کم‌مصرف استاندارد با گرید انرژی A.",
                    "price": 58000000,
                    "brand": "شمرون تاسیسات (Arun)",
                    "rating": 4.9,
                    "capacity": "6000 CFM",
                    "specs": {"نوع فن": "کوپل مستقیم ضدآب", "ضخامت پد": "۱۵ سانتی‌متر", "ترموستات": "لمسی ۵ سرعته وای‌فای"},
                    "features": ["راندمان خنک‌سازی بالا", "بدنه گالوانیزه ضدپوسیدگی با رنگ الکترواستاتیک", "دارای کویل آبگرم تست شده در فشار ۱۰ بار"],
                    "image": "arun_zent_vertical_1789981168226.jpg",
                    "in_stock": True,
                    "stock_count": 8,
                    "discount_percentage": 0
                },
                {
                    "product_id": "thermostat-arun-wifi-5speed",
                    "name": "Arun Smart Touch WiFi Thermostat 5-Speed",
                    "persian_name": "ترموستات لمسی وای‌فای ۵ سرعته اختصاصی زنت",
                    "category": "ventilation",
                    "category_label": "تجهیزات تهویه و توزیع هوا",
                    "description": "ترموستات هوشمند لمسی شیشه‌ای با قابلیت کنترل از طریق موبایل و سنسور دقیق دیجیتال دما.",
                    "detailed_description": "قابلیت تنظیم ۵ دور متغیر سرعت فن، فرمان خودکار پمپ آب، حالت تابستانه/زمستانه و تایمر خواب هوشمند.",
                    "price": 3800000,
                    "brand": "شمرون تاسیسات (Arun)",
                    "rating": 4.95,
                    "capacity": "کنترل ۵ دور مجزا",
                    "specs": {"نوع صفحه": "لمسی خازنی کریستالی", "ارتباط": "وای‌فای و اپلیکیشن اختصاصی", "حداکثر توان خروجی": "۱۶ آمپر"},
                    "features": ["نصب سریع و آسان", "نمایشگر دیجیتال دمای محیط", "حافظه داخلی در قطعی برق"],
                    "image": "arun_smart_thermostat_1789981180115.jpg",
                    "in_stock": True,
                    "stock_count": 45,
                    "discount_percentage": 10
                }
            ]
            for p in products_data:
                Product.objects.create(**p)
            self.stdout.write(self.style.SUCCESS(f"Created {len(products_data)} HVAC Products."))

        self.stdout.write(self.style.SUCCESS("Django seeding finished successfully!"))
