# راهنمای آپدیت خودکار سایت از گیت‌هاب (`Mrabkar1/shemroon-tasisat`)

آدرس مخزن متصل: `https://github.com/Mrabkar1/shemroon-tasisat`

این پروژه به دو روش استاندارد و امن برای **آپدیت خودکار (Auto-Update / CI-CD)** مجهز شده است تا هر بار تغییری روی شاخه `main` پوش شود، کد ابتدا تست و بیلد شود و سپس با قابلیت **برگشت خودکار (Rollback)** روی سرور اصلی منتشر گردد:

## روش ۱: انتشار خودکار با GitHub Actions (پیشنهادی)
فایل `/.github/workflows/auto-deploy.yml` روی هر `push` به شاخه `main`:
1. نصب وابستگی‌ها، بررسی خطاهای TypeScript (`npm run lint`) و بیلد نهایی (`npm run build`) را اجرا می‌کند.
2. فقط در صورت سالم بودن بیلد، از طریق SSH به سرور متصل شده و اسکریپت `scripts/auto-update.sh --force` را اجرا می‌کند.

در تنظیمات مخزن گیت‌هاب (`Settings -> Secrets and variables -> Actions`) این موارد را اضافه کنید:
- `DEPLOY_HOST`: آی‌پی یا دامنه سرور
- `DEPLOY_USER`: نام کاربری SSH
- `DEPLOY_SSH_KEY`: کلید خصوصی SSH سرور
- `DEPLOY_PATH` *(اختیاری)*: مسیر پروژه روی سرور (پیش‌فرض `/var/www/shemroon-tasisat`)
- `DEPLOY_PORT` *(اختیاری)*: پورت SSH (پیش‌فرض `22`)
- `DEPLOY_MODE` *(اختیاری)*: `auto` (پیش‌فرض)، `docker` یا `node`

## روش ۲: بررسی خودکار دوره‌ای روی سرور (Pull Cron)
اگر نمی‌خواهید پورت SSH سرور را در دسترس GitHub Actions قرار دهید، روی سرور اصلی یک‌بار این دستور را اجرا کنید:

```bash
chmod +x scripts/auto-update.sh scripts/install-auto-update-cron.sh
./scripts/install-auto-update-cron.sh 5
```

از این پس سرور هر ۵ دقیقه مخزن `Mrabkar1/shemroon-tasisat` را چک می‌کند؛ در صورت وجود کامیت جدید، نسخه تازه را دریافت، بیلد و راه‌اندازی مجدد می‌کند، سلامت `/api/system/health` را بررسی می‌کند و اگر خطایی رخ دهد به کامیت قبلی برمی‌گردد.
