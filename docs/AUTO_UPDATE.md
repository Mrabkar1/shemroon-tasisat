# راهنمای سیستم اتصال گیت‌هاب و استقرار خودکار (`Mrabkar1/shemroon-tasisat`)

آدرس مخزن پیش‌فرض متصل: `https://github.com/Mrabkar1/shemroon-tasisat`

این سامانه دارای یک سیستم یکپارچه **GitHub Integration & CI/CD** در پنل مدیریت است که علاوه بر اتصال مستقیم به GitHub REST API، از دریافت رویدادهای Webhook با امضای امن **HMAC SHA-256**، صف پردازش غیرهم‌زمان، اجرای خودکار تست (`tsc --noEmit`) و بیلد (`vite build` + `esbuild`)، بررسی سلامت (`/api/system/health`)، انتشار اتمیک و **بازگشت فوری (Rollback)** پشتیبانی می‌کند.

---

## ۱. متغیرهای محیطی امن (`.env` / Server Secrets)

هیچ توکن یا کلید محرمانه‌ای در فرانت‌اند ذخیره یا ارسال نمی‌شود. مقادیر زیر را در تنظیمات امن سرور (`Settings > Secrets` یا فایل `.env`) تنظیم کنید:

- `GITHUB_REPO`: نام مخزن به فرمت `owner/repo` (پیش‌فرض: `Mrabkar1/shemroon-tasisat`)
- `GITHUB_BRANCH`: شاخه اصلی استقرار (پیش‌فرض: `main`)
- `GITHUB_TOKEN`: توکن دسترسی گیت‌هاب (Personal Access Token با دسترسی `repo:read` برای مخازن خصوصی یا افزایش محدودیت نرخ API)
- `GITHUB_WEBHOOK_SECRET`: کلید مخفی مشترک برای اعتبارسنجی امضای `X-Hub-Signature-256`
- `GITHUB_AUTO_SYNC`: `true` یا `false` برای بررسی دوره‌ای تغییرات جدید مخزن
- `GITHUB_AUTO_DEPLOY`: `true` یا `false` برای استقرار خودکار پس از دریافت Webhook یا تشخیص کامیت جدید
- `GITHUB_HOSTING_MODE`: یکی از حالت‌های `auto` | `node` | `docker` | `vps-atomic` | `cpanel-git`

---

## ۲. تنظیم Webhook در مخزن GitHub

1. در پنل مدیریت سایت وارد بخش **GitHub Integration → GitHub Settings** شوید و آدرس Webhook نمایش‌داده‌شده را کپی کنید:
   `https://<YOUR_DOMAIN>/api/webhooks/github`
2. در همین بخش یک `Webhook Secret` امن تعریف یا تولید کرده و ذخیره کنید.
3. در مخزن گیت‌هاب وارد `Settings → Webhooks → Add webhook` شوید:
   - **Payload URL**: آدرس کپی‌شده در مرحله ۱
   - **Content type**: `application/json`
   - **Secret**: همان کلید تعریف‌شده در پنل مدیریت
   - **Events**: رویدادهای `Just the push event` یا انتخاب سفارشی (`Push`, `Pull requests`, `Releases`, `Branch or tag creation`)
4. سیستم به‌صورت خودکار تمام درخواست‌ها را با **HMAC SHA-256** و **Replay Protection (`X-GitHub-Delivery`)** اعتبارسنجی می‌کند.

---

## ۳. چرخه استاندارد CI/CD و محافظت از داده‌ها

هر استقرار شامل ۱۲ مرحله پیوسته و قابل رصد در پنل مدیریت است:
1. دریافت رویداد (Push / PR Merge / Release / Tag / Manual / Auto-Sync)
2. همگام‌سازی آخرین کامیت از GitHub API
3. اعتبارسنجی امضای HMAC و سطح دسترسی ادمین (RBAC)
4. ورود به صف غیرهم‌زمان و تهیه پشتیبان اتمیک از خروجی `dist/` قبلی
5. دریافت کدها (پوشه‌های `data/`، `public/uploads/` و تنظیمات `.env` هرگز بازنویسی نمی‌شوند)
6. بررسی سلامت وابستگی‌ها (`package.json` و `node_modules`)
7. اجرای تست‌های تایپ‌اسکریپت (`npx tsc --noEmit`)
8. ساخت نسخه نهایی (`vite build` + `esbuild`)
9. تست زنده سلامت (`/api/system/health` و `/api/products`)
10. ذخیره اسنپ‌شات انتشار اتمیک در `data/github_releases/<id>`
11. تاییدیه مسیرهای کلیدی پس از استقرار
12. بروزرسانی متادیتای نسخه فعال

در صورت بروز خطا در هر مرحله، عملیات متوقف شده، نسخه قبلی به‌صورت خودکار حفظ/بازگردانی می‌شود و اعلان فوری برای مدیر ارشد ثبت می‌گردد.

---

## ۴. مستندات قراردادهای API (API Contracts)

- `POST /api/webhooks/github` — دریافت رویدادهای گیت‌هاب (احراز هویت با `X-Hub-Signature-256` و `X-GitHub-Delivery`)
- `GET /api/admin/github/overview` — دریافت وضعیت اتصال، شاخه‌ها، کامیت‌ها، ریلیزها، تاریخچه استقرار و لاگ‌های وب‌هوک *(نیازمند نقش `admin`)*
- `GET /api/admin/github/commits/:sha` — جزئیات فایل‌های تغییر یافته یک کامیت *(نیازمند نقش `admin`)*
- `POST /api/admin/github/connect` — اتصال یا تغییر مخزن متصل *(نیازمند نقش `admin`)*
- `POST /api/admin/github/disconnect` — قطع اتصال و توقف Auto Sync *(نیازمند نقش `admin`)*
- `PUT /api/admin/github/settings` — ویرایش تنظیمات مخزن، شاخه، میزبانی، Auto Sync/Deploy و کلیدهای امنیتی *(نیازمند نقش `admin`)*
- `POST /api/admin/github/sync` — بررسی فوری تغییرات جدید از گیت‌هاب *(نیازمند نقش `admin`)*
- `POST /api/admin/github/deploy` — آغاز فرآیند ساخت، تست و انتشار نسخه جدید *(نیازمند نقش `admin`)*
- `GET /api/admin/github/deployments/:id` — وضعیت لحظه‌ای مراحل ۱۲گانه و لاگ‌های استقرار *(نیازمند نقش `admin`)*
- `POST /api/admin/github/deployments/:id/retry` — تلاش مجدد برای استقرار ناموفق *(نیازمند نقش `admin`)*
- `POST /api/admin/github/rollback` — بازگشت اتمیک به نسخه سالم قبلی *(نیازمند نقش `admin`)*
- `POST /api/admin/github/webhook/test` — تست امضای HMAC SHA-256 و چرخه پردازش وب‌هوک *(نیازمند نقش `admin`)*

---

## ۵. روش‌های تکمیلی سرور (GitHub Actions / Cron)

- **GitHub Actions**: فایل `/.github/workflows/auto-deploy.yml` روی هر پوش به `main` بیلد و تست را اجرا کرده و از طریق SSH اسکریپت `scripts/auto-update.sh` را فراخوانی می‌کند.
- **Pull Cron روی VPS**: با اجرای `./scripts/install-auto-update-cron.sh 5`، سرور هر ۵ دقیقه تغییرات را بررسی و در صورت خطا خودکار Rollback می‌کند.
