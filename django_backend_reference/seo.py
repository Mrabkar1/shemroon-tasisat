"""
Backend SEO & AEO (Answer Engine Optimization) Module (seo.py)
Provides dynamic meta tags, OpenGraph / Twitter Card configurations,
sitemap.xml, robots.txt, and Schema.org JSON-LD structured data for Shemron Tasisat & Arun HVAC.
"""

from datetime import date
from django.http import HttpResponse, JsonResponse
from django.views import View
from .models import Product


BRAND_NAME = "شمرون تاسیسات و آرون تهویه"
DEFAULT_BASE_URL = "https://shemron-tasisat.ir"

PAGE_METADATA = {
    "home": {
        "title": "شمرون تاسیسات و آرون تهویه | تجهیزات سرمایش و گرمایش خانگی",
        "description": "خرید مستقیم دستگاه زنت کوپل مستقیم آرون تهویه، مینی چیلر اینورتر، پکیج و تصفیه آب خانگی همراه با اعزام فوری نصاب مجاز و ۲۴ ماه گارانتی طلایی.",
        "path": "/",
        "keywords": ["شمرون تاسیسات", "آرون تهویه", "دستگاه زنت کوپل مستقیم", "مینی چیلر آپارتمانی", "پکیج شوفاژ دیواری"],
    },
    "store": {
        "title": "فروشگاه تجهیزات تهویه مطبوع، زنت و پکیج | شمرون تاسیسات",
        "description": "مشاهده قیمت روز و خرید آنلاین زنت کوپل مستقیم، کولر پلیمری، پکیج دیواری و تصفیه آب ۶ مرحله‌ای با تضمین اصالت و ارسال سریع.",
        "path": "/#store",
        "keywords": ["فروشگاه تاسیسات", "قیمت زنت آرون تهویه", "خرید کولر سلولزی", "خرید پکیج دیواری"],
    },
    "services": {
        "title": "اعزام تکنسین و خدمات نصب و سرویس تاسیسات | شمرون تاسیسات",
        "description": "ثبت آنلاین درخواست نصب، راه‌اندازی، اسیدشویی پکیج و سرویس دوره‌ای کولر، اسپلیت و زنت توسط تکنسین‌های مجاز با ضمانت کتبی.",
        "path": "/#services",
        "keywords": ["نصب پکیج", "سرویس کولر آبی و سلولزی", "تعمیر زنت و چیلر", "اعزام نصاب تاسیسات"],
    },
    "faq": {
        "title": "سوالات متداول نصب، سرویس و گارانتی محصولات | شمرون تاسیسات",
        "description": "پاسخ مهندسان شمرون تاسیسات به پرسش‌های متداول درباره استانداردهای نصب، سرویس دوره‌ای و شرایط گارانتی ۲۴ ماهه تجهیزات سرمایشی و گرمایشی.",
        "path": "/#faq",
        "keywords": ["سوالات متداول تاسیسات", "شرایط گارانتی شمرون تاسیسات", "راهنمای نصب پکیج و کولر"],
    },
}


def build_json_ld_graph(base_url: str = DEFAULT_BASE_URL):
    """Generates Schema.org JSON-LD graph for Organization, WebApplication, and FAQPage."""
    return {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "HVACBusiness",
                "@id": f"{base_url}/#organization",
                "name": BRAND_NAME,
                "url": base_url,
                "telephone": "+98-21-28424135",
                "address": {
                    "@type": "PostalAddress",
                    "addressLocality": "تهران",
                    "addressRegion": "تهران",
                    "addressCountry": "IR",
                },
            },
            {
                "@type": "WebApplication",
                "@id": f"{base_url}/#webapp",
                "name": BRAND_NAME,
                "applicationCategory": "BusinessApplication",
                "operatingSystem": "All",
                "url": base_url,
                "description": PAGE_METADATA["home"]["description"],
            },
        ],
    }


class SeoMetadataAPIView(View):
    """Returns OpenGraph, Twitter Card, Canonical, and Schema.org JSON-LD metadata for any route."""

    def get(self, request):
        route = request.GET.get("route", "home").lower()
        cfg = PAGE_METADATA.get(route, PAGE_METADATA["home"])
        scheme = request.headers.get("X-Forwarded-Proto", request.scheme or "https")
        host = request.get_host() if hasattr(request, "get_host") else "shemron-tasisat.ir"
        base_url = f"{scheme}://{host}"
        canonical_url = f"{base_url}{cfg['path']}"

        return JsonResponse(
            {
                "success": True,
                "metadata": {
                    "route": route,
                    "title": cfg["title"],
                    "description": cfg["description"],
                    "canonicalUrl": canonical_url,
                    "keywords": cfg["keywords"],
                    "openGraph": {
                        "type": "website",
                        "title": cfg["title"],
                        "description": cfg["description"],
                        "siteName": BRAND_NAME,
                        "locale": "fa_IR",
                        "url": canonical_url,
                    },
                    "twitter": {
                        "card": "summary_large_image",
                        "title": cfg["title"],
                        "description": cfg["description"],
                    },
                    "jsonLd": build_json_ld_graph(base_url),
                },
            }
        )


class SitemapXmlView(View):
    """Generates dynamic XML sitemap for search engines."""

    def get(self, request):
        today = date.today().isoformat()
        products = Product.objects.filter(in_stock=True)
        urls = [
            f"  <url><loc>{DEFAULT_BASE_URL}/</loc><lastmod>{today}</lastmod><priority>1.0</priority></url>",
            f"  <url><loc>{DEFAULT_BASE_URL}/#store</loc><lastmod>{today}</lastmod><priority>0.95</priority></url>",
            f"  <url><loc>{DEFAULT_BASE_URL}/#services</loc><lastmod>{today}</lastmod><priority>0.90</priority></url>",
            f"  <url><loc>{DEFAULT_BASE_URL}/#faq</loc><lastmod>{today}</lastmod><priority>0.85</priority></url>",
        ]
        for prod in products:
            urls.append(
                f"  <url><loc>{DEFAULT_BASE_URL}/#product-{prod.slug}</loc><lastmod>{today}</lastmod><priority>0.90</priority></url>"
            )

        xml_body = (
            '<?xml version="1.0" encoding="UTF-8"?>\n'
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
            + "\n".join(urls)
            + "\n</urlset>"
        )
        return HttpResponse(xml_body, content_type="application/xml; charset=utf-8")
