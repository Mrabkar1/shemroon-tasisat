from rest_framework import serializers
from .models import Product, ServiceBooking, Order

def to_english_digits(text):
    if not text:
        return ""
    text = str(text)
    persian_digits = "۰۱۲۳۴۵۶۷۸۹"
    arabic_digits = "٠١٢٣٤٥٦٧٨٩"
    for i in range(10):
        text = text.replace(persian_digits[i], str(i)).replace(arabic_digits[i], str(i))
    return text

class CamelCaseModelSerializer(serializers.ModelSerializer):
    def to_internal_value(self, data):
        # Map camelCase keys to snake_case keys for database compatibility
        mapping = {
            'fullName': 'full_name',
            'phoneNumber': 'phone_number',
            'serviceType': 'service_type',
            'serviceTypeLabel': 'service_type_label',
            'preferredDate': 'preferred_date',
            'preferredTime': 'preferred_time',
            'buyerName': 'buyer_name',
            'nationalId': 'national_id',
            'totalAmount': 'total_amount',
        }
        mapped_data = data.copy()
        for camel, snake in mapping.items():
            if camel in data and camel != snake:
                mapped_data[snake] = data[camel]

        # Normalize phone numbers and national IDs to English digits
        if 'phone_number' in mapped_data:
            mapped_data['phone_number'] = to_english_digits(mapped_data['phone_number']).strip()
        if 'phone' in mapped_data:
            mapped_data['phone'] = to_english_digits(mapped_data['phone']).strip()
        if 'national_id' in mapped_data:
            mapped_data['national_id'] = to_english_digits(mapped_data['national_id']).strip()
                
        # Clean and validate nested items inside orders if present
        if 'items' in mapped_data and isinstance(mapped_data['items'], list):
            clean_items = []
            for item in mapped_data['items']:
                if isinstance(item, dict):
                    clean_item = {
                        'productId': item.get('productId') or item.get('product_id') or 'unknown',
                        'persianName': item.get('persianName') or item.get('persian_name') or 'دستگاه تهویه مطبوع',
                        'capacity': item.get('capacity') or 'کاتالوگ عمومی',
                        'quantity': int(item.get('quantity') or 1),
                        'price': float(item.get('price') or 0)
                    }
                    clean_items.append(clean_item)
            mapped_data['items'] = clean_items
            
        return super().to_internal_value(mapped_data)

    def to_representation(self, instance):
        # Map snake_case keys back to camelCase for the frontend representation
        ret = super().to_representation(instance)
        reverse_mapping = {
            'full_name': 'fullName',
            'phone_number': 'phoneNumber',
            'service_type': 'serviceType',
            'service_type_label': 'serviceTypeLabel',
            'preferred_date': 'preferredDate',
            'preferred_time': 'preferredTime',
            'buyer_name': 'buyerName',
            'national_id': 'nationalId',
            'total_amount': 'totalAmount',
            'order_id': 'id', # Frontend expects order's identifier to be 'id'
            'tracking_code': 'trackingCode',
            'created_at': 'createdAt',
        }
        new_ret = {}
        for key, value in ret.items():
            mapped_key = reverse_mapping.get(key, key)
            new_ret[mapped_key] = value
        return new_ret


class ProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = '__all__'


class ServiceBookingSerializer(CamelCaseModelSerializer):
    tracking_code = serializers.CharField(read_only=True)
    status = serializers.CharField(read_only=True)
    created_at = serializers.SerializerMethodField()

    class Meta:
        model = ServiceBooking
        fields = '__all__'

    def get_created_at(self, obj):
        # Return standard Persian date string format
        return obj.created_at.strftime("%Y/%m/%d %H:%M")


class OrderSerializer(CamelCaseModelSerializer):
    order_id = serializers.CharField(read_only=True)
    status = serializers.CharField(read_only=True)
    created_at = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = '__all__'

    def get_created_at(self, obj):
        return obj.created_at.strftime("%Y/%m/%d %H:%M")
