import os
import random
import json
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework import generics
import google.generativeai as genai

from .models import Product, ServiceBooking, Order
from .serializers import ProductSerializer, ServiceBookingSerializer, OrderSerializer

class HvacAdvisorView(APIView):
    """
    AI-powered mechanical engineering advisor.
    Uses Python's official google-generativeai SDK to run thermal calculations
    on Gemini 3.5 Flash and return structured JSON, with a robust rule-of-thumb fallback.
    """
    def post(self, request):
        area = request.data.get('area')
        usage = request.data.get('usage', 'مسکونی')
        exposure = request.data.get('exposure', 'معتدل')
        windows = request.data.get('windows', 'متوسط (تک جداره)')
        city = request.data.get('city', 'تهران')

        if not area or not str(area).isdigit() or int(area) <= 0:
            return Response({"error": "لطفاً متراژ معتبر وارد کنید."}, status=status.HTTP_400_BAD_REQUEST)

        area_num = int(area)
        api_key = os.getenv("GEMINI_API_KEY")

        if api_key:
            try:
                genai.configure(api_key=api_key)
                model = genai.GenerativeModel("gemini-3.5-flash")
                
                prompt = f"""
                به عنوان یک مهندس ارشد تاسیسات مکانیکی و تهویه مطبوع (HVAC) مجرب، یک محاسبه بار برودتی و حرارتی اولیه و دقیق برای پروژه با مشخصات زیر انجام دهید. محاسبات بر اساس استانداردهای ASHRAE و شرایط اقلیمی ایران باشد.

                مشخصات پروژه:
                - متراژ کل بنا: {area_num} متر مربع
                - نوع کاربری: {usage}
                - موقعیت جغرافیایی/شهر: {city}
                - میزان آفتاب‌گیر بودن / جهت ساختمان: {exposure}
                - وضعیت پنجره‌ها و بازشوها: {windows}

                لطفاً خروجی را دقیقاً در قالب ساختار JSON زیر به زبان فارسی تولید کنید:
                {{
                  "coolingLoadBtu": 123456,
                  "coolingLoadTon": 10.5,
                  "heatingLoadKcal": 20000,
                  "recommendedEquipment": [
                    {{
                      "type": "نوع دستگاه پیشنهادی مثلاً چیلر مینی، چیلر جذبی، داکت اسپلیت، VRF، فن کویل یا دیگ آبگرم",
                      "capacity": "ظرفیت پیشنهادی مناسب برای این متراژ",
                      "reason": "علت انتخاب و مزیت فنی این دستگاه برای این پروژه خاص"
                    }}
                  ],
                  "engineeringAnalysis": "تحلیل تخصصی و مهندسی شرایط اقلیمی شهر پروژه، تاثیر آفتاب‌گیر بودن و نوع بازشوها در بار محاسباتی (حداقل ۳ جمله تخصصی)",
                  "energySavingTips": [
                    "توصیه اول کاربردی برای کاهش مصرف انرژی و بهینه‌سازی سیستم",
                    "توصیه دوم کاربردی برای کاهش مصرف انرژی و بهینه‌سازی سیستم",
                    "توصیه سوم کاربردی برای کاهش مصرف انرژی و بهینه‌سازی سیستم"
                  ]
                }}
                """

                response = model.generate_content(
                    prompt,
                    generation_config={"response_mime_type": "application/json"}
                )
                
                result_data = json.loads(response.text)
                return Response({"success": True, **result_data})

            except Exception as e:
                # Log error and trigger fallback gracefully
                print(f"Gemini API Python Error: {e}")

        # Rule-of-Thumb Mechanical Calculation Fallback (ASHRAE Standards in Iran)
        btu_multiplier = 400
        if "اداری" in usage or "تجاری" in usage:
            btu_multiplier = 650
        if "رستوران" in usage or "فروشگاه" in usage:
            btu_multiplier = 800

        if "شدید" in exposure or "جنوبی" in exposure:
            btu_multiplier *= 1.2
        if "تک‌جداره" in windows or "نمای تمام شیشه‌ای" in windows:
            btu_multiplier *= 1.15

        cooling_load_btu = int(area_num * btu_multiplier)
        cooling_load_ton = round((cooling_load_btu / 12000) * 10) / 10
        heating_load_kcal = int(area_num * 130)

        recommended_equipment = []
        if area_num < 150:
            recommended_equipment = [
                {
                    "type": "مینی چیلر آپارتمانی و فن کویل سقفی",
                    "capacity": f"{int(cooling_load_ton) + 1} تن تبرید",
                    "reason": "بهترین انتخاب برای مستقل‌سازی سیستم سرمایش و گرمایش واحدها، دارای راندمان بالا و کنترل دمای مجزای اتاق‌ها."
                },
                {
                    "type": "سیستم داکت اسپلیت اینورتر",
                    "capacity": f"{int(cooling_load_btu / 12000)} تن تبرید",
                    "reason": "هزینه اولیه مناسب‌تر، کانال‌کشی توکار برای تهویه یکنواخت و کاربری آسان برای فضاهای مسکونی متوسط."
                }
            ]
        else:
            recommended_equipment = [
                {
                    "type": "چیلر هواخنک اسکرال به همراه فن‌کویل‌های چندگانه",
                    "capacity": f"{int(cooling_load_ton) + 1} تن تبرید",
                    "reason": "راندمان عالی انرژی، عدم نیاز به آب برای خنک‌سازی، طول عمر بسیار بالا و صدای فوق‌العاده کم در مقایسه با اسپلیت‌ها."
                },
                {
                    "type": "دیگ آبگرم چدنی یا فولادی موتورخانه مرکزی به همراه کویل آبگرم",
                    "capacity": f"{int(heating_load_kcal * 1.2)} kcal/h",
                    "reason": "تامین گرمایش مطمئن، گرمای مطبوع و آب گرم بهداشتی بدون وقفه برای کلیه واحدها با گاز شهری."
                }
            ]

        fallback_result = {
            "success": True,
            "coolingLoadBtu": cooling_load_btu,
            "coolingLoadTon": cooling_load_ton,
            "heatingLoadKcal": heating_load_kcal,
            "recommendedEquipment": recommended_equipment,
            "engineeringAnalysis": f"محاسبه تخمینی بر اساس ضریب تقریبی اقلیم {city} با کاربری {usage} و ضریب آفتاب‌گیری ساختمان انجام شد. با توجه به بارگیری حرارتی {cooling_load_ton} تن تبرید، استفاده از سیستم‌های مبرد دوستدار محیط زیست پیشنهاد می‌شود.",
            "energySavingTips": [
                "استفاده از سیستم کنترل هوشمند ترموستاتیک در اتاق‌ها جهت قطع خودکار فن‌کویل در زمان عدم حضور.",
                "عایق‌کاری استاندارد لوله‌های رفت و برگشت مبرد به منظور کاهش تلفات حرارتی در طول مسیر.",
                "استفاده از پنجره‌های دوجداره با گاز آرگون برای کاهش بار برودتی ساختمان تا میزان ۳۰ درصد کل بار خارجی."
            ]
        }
        return Response(fallback_result)


class ProductListAPI(generics.ListCreateAPIView):
    """
    Endpoint to fetch product catalog list or insert new ones (Admin).
    """
    queryset = Product.objects.all().order_by('-id')
    serializer_class = ProductSerializer


class ServiceBookingCreateAPI(APIView):
    """
    Endpoint to book engineering or maintenance services.
    Generates a unique tracking code.
    """
    def post(self, request):
        serializer = ServiceBookingSerializer(data=request.data)
        if serializer.is_valid():
            # Generate unique tracking code
            tracking_code = f"BF-{random.randint(100000, 999999)}"
            while ServiceBooking.objects.filter(tracking_code=tracking_code).exists():
                tracking_code = f"BF-{random.randint(100000, 999999)}"
                
            serializer.save(tracking_code=tracking_code, status='pending')
            return Response({
                "success": True,
                "booking": serializer.data
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


def to_english_digits(text):
    if not text:
        return ""
    text = str(text)
    persian_digits = "۰۱۲۳۴۵۶۷۸۹"
    arabic_digits = "٠١٢٣٤٥٦٧٨٩"
    for i in range(10):
        text = text.replace(persian_digits[i], str(i)).replace(arabic_digits[i], str(i))
    return text


class ServiceBookingDetailAPI(APIView):
    """
    Endpoint to retrieve service booking by tracking code.
    """
    def get(self, request, tracking_code):
        clean_code = to_english_digits(tracking_code.strip())
        try:
            booking = ServiceBooking.objects.get(tracking_code__iexact=clean_code)
            serializer = ServiceBookingSerializer(booking)
            return Response({
                "success": True,
                "booking": serializer.data
            })
        except ServiceBooking.DoesNotExist:
            return Response({
                "success": False,
                "error": "درخواستی با این کد پیگیری پیدا نشد."
            }, status=status.HTTP_404_NOT_FOUND)


class OrderCreateAPI(APIView):
    """
    Endpoint to submit dynamic shopping carts as official quote orders.
    """
    def post(self, request):
        serializer = OrderSerializer(data=request.data)
        if serializer.is_valid():
            order_id = f"BF-ORD-{random.randint(10000, 99999)}"
            while Order.objects.filter(order_id=order_id).exists():
                order_id = f"BF-ORD-{random.randint(10000, 99999)}"
                
            serializer.save(order_id=order_id, status='pending_review')
            return Response({
                "success": True,
                "order": serializer.data
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class OrderDetailAPI(APIView):
    """
    Endpoint to retrieve order details by order_id.
    """
    def get(self, request, order_id):
        clean_id = to_english_digits(order_id.strip()).upper()
        try:
            order = Order.objects.get(order_id__iexact=clean_id)
            serializer = OrderSerializer(order)
            return Response({
                "success": True,
                "order": serializer.data
            })
        except Order.DoesNotExist:
            return Response({
                "success": False,
                "error": "سفارشی با این شماره سفارش پیدا نشد."
            }, status=status.HTTP_404_NOT_FOUND)


class TrackAllAPI(APIView):
    """
    Endpoint to retrieve all service bookings and orders associated with a phone number.
    """
    def get(self, request, phone):
        clean_phone = to_english_digits(phone.strip())
        if len(clean_phone) < 4:
            return Response({
                "success": True,
                "bookings": [],
                "orders": []
            })
            
        # Search bookings & orders containing or matching phone number
        bookings = ServiceBooking.objects.filter(phone_number__contains=clean_phone)
        orders = Order.objects.filter(phone__contains=clean_phone)
        
        booking_serializer = ServiceBookingSerializer(bookings, many=True)
        order_serializer = OrderSerializer(orders, many=True)
        
        return Response({
            "success": True,
            "bookings": booking_serializer.data,
            "orders": order_serializer.data
        })
