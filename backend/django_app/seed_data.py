import os
import sys
import django

# Setup Django environment
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'shemron_project.settings')
django.setup()

from core.models import Product, ServiceBooking, Order, KnowledgeDocument

def seed_database():
    print("Seeding Django Database...")

    # Seed Knowledge Documents
    if KnowledgeDocument.objects.count() == 0:
        docs = [
            {
                "title": "راهنمای جامع عیب‌یابی پکیج‌های دیواری بوتان و ایران رادیاتور",
                "category": "heating",
                "content": "کد خطای E01 در پکیج‌های بوتان به معنای عدم تشکیل یا تشخیص شعله است. ابتدا شیر گاز ورودی، فشار بار سیستم (باید بین ۱.۲ تا ۱.۵ بار باشد) و تمیزی یون حسگر شعله را بررسی کنید. کد خطای E02 نشانه عملکرد کلید حرارتی حد (بیمتال) به دلیل رسوب‌گرفتگی مبدل یا خرابی پمپ ویلو/گراندفوس است.",
                "error_codes": ["E01", "E02", "E03", "E04", "E1", "E2", "70-80", "40-70-80"]
            },
            {
                "title": "دستورالعمل سرویس داکت اسپلیت و چیلرهای تراکمی در مناطق شمال تهران",
                "category": "cooling",
                "content": "در مناطق شمران، نیاوران و ولنجک به دلیل سختی آب و فشار باد در ارتفاعات، اسیدشویی دوره‌ای کندانسور و شارژ گاز مبرد R410A / R22 با گیج دیجیتال پیش از شروع فصل گرما الزامی است. لرزه‌گیرهای کمپرسور کوپلند یا اسکرال باید بازبینی شوند.",
                "error_codes": ["CH01", "CH02", "F1", "F3", "H1", "E4"]
            },
            {
                "title": "استانداردهای نگهداری موتورخانه مرکزی، دیگ چدنی و مشعل‌های گازی",
                "category": "ventilation",
                "content": "تنظیم نسبت هوا به سوخت در مشعل‌های ایران رادیاتور و گرم‌ایران، تعویض به موقع ترموکوپل و رله شکوه ۷۹۰، روغن‌کاری پپ‌های سیرکولاتور خطی سمنان یا گراندفوس و شستشوی منبع کوئلی با اسید دیسکلر با دوز استاندارد.",
                "error_codes": ["NO_FLAME", "LOW_PRESSURE", "PUMP_SEIZE"]
            }
        ]
        for d in docs:
            KnowledgeDocument.objects.create(**d)
        print(f"Created {len(docs)} Knowledge Documents.")

    # Seed Products if empty
    if Product.objects.count() == 0:
        products = [
            {
                "product_id": "pkg-butan-perla-24",
                "name": "Butan Perla Pro 24RSI",
                "persian_name": "پکیج شوفاژ دیواری بوتان مدل پرلا پرو ۲۴ هزار",
                "category": "heating",
                "category_label": "گرمایشی و موتورخانه",
                "description": "پکیج دو مبدل فن‌دار با راندمان ۹۳ درصد، پمپ سه سرعته گراندفوس و قطعات استاندارد اروپایی.",
                "detailed_description": "مناسب برای واحدهای مسکونی تا مساحت ۱۶۰ متر مربع با سیستم ضد یخ‌زدگی و عیب‌یاب هوشمند دیجیتال.",
                "price": 28500000,
                "brand": "بوتان (Butane)",
                "rating": 4.9,
                "capacity": "24,000 kcal/h",
                "specs": {"نوع مبدل": "دو مبدل حرارتی مونومتریک", "فن": "دارد (فن‌دار)", "پمپ": "گراندفوس سه سرعته", "گارانتی": "۲۴ ماه ضمانت رسمی"},
                "features": ["سیستم عیب‌یاب هوشمند دیجیتال", "تولید صدای بسیار کم", "سیستم ایمنی ضد گریپاژ پمپ"],
                "image": "package-butan",
                "in_stock": True
            },
            {
                "product_id": "chiller-carrier-10ton",
                "name": "Carrier Modular Scroll Chiller 10TR",
                "persian_name": "مینی چیلر تراکمی اسکرال مدولار ۱۰ تن تبرید",
                "category": "cooling",
                "category_label": "سرمایشی و برودتی",
                "description": "چیلر هواخنک با دو کمپرسور اسکرال دانفوس، مبرد دوستدار محیط‌زیست R410A و اواپراتور صفحه‌ای استیل.",
                "detailed_description": "طراحی اختصاصی برای اقلیم تهران و شرایط بار حرارتی تابستان، مجهز به کنترلر PLC با قابلیت اتصال به BMS.",
                "price": 290000000,
                "brand": "کرییر / کوپلند",
                "rating": 5.0,
                "capacity": "10 تن تبرید واقعی",
                "specs": {"نوع کمپرسور": "اسکرال دانفوس / کوپلند", "کندانسور": "هواخنک فین آلومینیومی هایدروفیلیک", "فن": "محوری کم‌صدا EBM"},
                "features": ["راندمان انرژی A+", "کنترل پیوسته ظرفیت", "مقاوم در برابر نوسانات ولتاژ"],
                "image": "chiller-carrier",
                "in_stock": True
            },
            {
                "product_id": "duct-daikin-36000",
                "name": "Daikin Inverter Duct Split 36000",
                "persian_name": "داکت اسپلیت اینورتر دایکین ۳۶۰۰۰ فوق کم‌مصرف",
                "category": "cooling",
                "category_label": "سرمایشی و برودتی",
                "description": "داکت اسپلیت با تکنولوژی اینورتر هوشمند ژاپن، گرید انرژی A+++ و کویل آب گرم فابریک.",
                "detailed_description": "پرتاب باد ۴ جهته، قابلیت اتصال به ترموستات لمسی هوشمند با کنترل از راه دور از طریق اپلیکیشن موبایل.",
                "price": 95000000,
                "brand": "دایکین (Daikin)",
                "rating": 4.95,
                "capacity": "36,000 BTU/h (3 تن)",
                "specs": {"اینورتر": "مجهز به Full DC Inverter", "گاز مبرد": "R410A", "سطح صدا": "۳۲ دسی‌بل در حالت سایلنت"},
                "features": ["فیلتر تصفیه هوا ضد آلرژی", "کاهش ۶۰٪ مصرف برق", "۵ سال ضمانت کمپرسور"],
                "image": "duct-split-daikin",
                "in_stock": True
            }
        ]
        for p in products:
            Product.objects.create(**p)
        print(f"Created {len(products)} Products.")

    print("Django Database seeding completed successfully!")

if __name__ == '__main__':
    seed_database()
