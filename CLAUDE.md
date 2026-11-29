# پروژه amoozal.com — یادداشت مرجع

این فایل مرجع همیشگی پروژه است. هر گفتگوی جدید با Claude اول این را می‌خواند.
صاحب پروژه فنی نیست: قدم‌به‌قدم، به فارسی ساده، و هر بار فقط یک دستور بده و توضیح بده چه می‌کند.

## قوانین طلایی
1. **هیچ تغییری مستقیم روی سرور داده نمی‌شود.** اول در GitHub ثبت، بعد روی سرور.
2. **هر تغییری اول روی staging** (`staging.amoozal.com`) می‌رود، صاحب پروژه تأیید می‌کند، بعد روی سایت اصلی.
3. هیچ رمز، توکن یا فایل `.env` در git یا در چت قرار نمی‌گیرد.
4. قبل از هر کار پرخطر روی سرور: بکاپ، و ترجیحاً جابه‌جا کردن به‌جای پاک کردن.

## مخزن‌ها (GitHub: `amoozalteam-cloud`)
| مخزن | چیست | پوشه روی سرور | اجرا |
|---|---|---|---|
| `amoozal-site` | سایت اصلی amoozal.com — Nuxt 2 + Vuetify | `/srv/www/com.amoozal-gh` (از ۲۰۲۶-۱۱-۲۹؛ قبلی: `com.amoozal`) | pm2 `com.amoozal-gh`، پورت 5001 |
| `amoozal-api` | API — `go-server` (Go، پورت 3001، live) + `web-server` (Laravel) + `blog-server` | `/srv/www/com.amoozal.api` | api.amoozal.ir |
| `amoozal-admin` | پنل ادمین — Nuxt، فایل‌های build در `dist` سرو می‌شود | `/srv/www/com.amoozal.admin` | admin.amoozal.ir |

- این مخزن‌ها در ۲۰۲۶-۱۱-۲۹ **بدون تاریخچه** از روی کد زنده‌ی سرور ساخته شدند (تاریخچه‌ی قدیمی شامل بکاپ دیتابیس بود).
- تاریخچه‌ی قدیمی هنوز در پوشه‌های `.git` روی سرور هست (remote آن‌ها GitLab قدیمی است: `behnameslami/*` و `amoozal.com/back-end` — دیگر استفاده نمی‌شود).
- پوشه‌های `.git` روی سرور هنوز به GitLab اشاره می‌کنند؛ در راه‌اندازی deploy باید به GitHub وصل شوند.

## سرور
- یک VPS با nginx، کاربر root. کدها در `/srv/www`. تنظیمات nginx در `/etc/nginx/sites-enabled/com.amoozal*`.
- محیط‌های تست موجود: `staging.amoozal.com` (پورت 5002، پوشه `com.amoozal-staging`)، `staging-api.amoozal.com`، `staging-admin.amoozal.com`، و نسخه‌های beta (`p.amoozal.com`، `api-beta`، `admin-beta`).
- دیسک ~۸۵٪ پر (۲۰۲۶-۱۱-۲۹). پوشه‌های بکاپ قدیمی زیاد: `backup/`، `amoozal-release/`، `staging-safety-*`، `mag/` (۱۶ گیگ) و غیره.
- کپی آماده‌ی انتقال: `/root/amoozal-export/` (قابل پاک شدن).

## روش انتشار سایت (amoozal-site) — از ۲۰۲۶-۱۱-۲۹
- سرور با کلید فقط‌خواندنی (`/root/.ssh/amoozal_site_deploy`، host alias `github-amoozal-site`) از GitHub می‌خواند.
- **staging:** پوشه `/srv/www/com.amoozal-staging-gh`، pm2 `com.amoozal-staging-gh`، پورت 5002، شاخه‌ی کاری (مثلاً `black-friday-cards`).
  به‌روزرسانی: `git pull` ← `NODE_OPTIONS=--openssl-legacy-provider npx nuxt build` ← `pm2 restart com.amoozal-staging-gh`.
- **production:** پوشه `/srv/www/com.amoozal-gh`، pm2 `com.amoozal-gh`، پورت 5001، شاخه `main`. env در pm2: `PORT=5001 HOST=127.0.0.1 NODE_ENV=production`.
- روند: تغییر روی شاخه ← staging ← تأیید صاحب پروژه ← merge به `main` ← build/کپی در پوشه‌ی production ← `pm2 restart com.amoozal-gh`.
- **برگشت به نسخه‌ی قدیمی (قبل از GitHub):** `pm2 stop com.amoozal-gh && pm2 start com.amoozal && pm2 save` (pm2 `com.amoozal` = پوشه‌ی قدیمی، متوقف).
- staging قدیمی: pm2 `com.amoozal-staging` (متوقف)، پوشه `/srv/www/com.amoozal-staging`.
- اسکریپت‌های `package.json` از `set NODE_OPTIONS=...` (سینتکس ویندوز) استفاده می‌کنند و روی لینوکس اثر ندارد؛ build را با `NODE_OPTIONS=--openssl-legacy-provider npx nuxt build` اجرا کن.
- همه‌ی صفحات از API اصلی (`https://api.amoozal.ir`، در `plugins/dynamic-domain.js`) می‌خوانند؛ staging هم به دیتای واقعی وصل است.
- سرور اتصال‌های خارج از ایران را قطع می‌کند؛ Claude نمی‌تواند سایت را مستقیم باز کند → صاحب پروژه عکس می‌فرستد.

## کارهای انجام‌شده (۲۰۲۶-۱۱-۲۹)
- انتقال کد سه بخش به GitHub.
- از `web-server/public` (live و staging) برداشته و به `/root/quarantine-public/` منتقل شد: `amoozal.dump` (بکاپ PostgreSQL — **عمومی بود**)، `adminer.php`، `MadelineProto.log`، نصب‌کننده‌های VPN (apk/msi/dmg/zip)، `config.json` ابزار SNI-Spoofing.
- فایل‌های `S3/S4/S6/S7.ovpn` (عمومی بودند) پاک شدند.
- سرویس‌های `openvpn@server`، `openvpn`، `iptables-openvpn` و `x-ui` (Xray) خاموش و disable شدند (پاک نشده‌اند).
- `safe.directory` برای `com.amoozal.api` و `com.amoozal.admin` به git config سراسری root اضافه شد.

## ⚠️ کارهای امنیتی باقی‌مانده (صاحب پروژه خواسته بعداً انجام شود)
1. بکاپ دیتابیس از ۲۰۲۳ عمومی بوده؛ لاگ‌ها فقط از ۲۰۲۶-۱۱-۱۵ موجودند → عوض کردن رمز دیتابیس، رمز ادمین‌ها، و کلیدهای مهم (`.env` ها: go-server و web-server).
2. حذف کامل OpenVPN و x-ui (پکیج‌ها، پنل x-ui، قوانین iptables، اینترفیس 10.8.0.1).
3. بررسی و حذف ابزارهای بی‌ربط در `/srv/www`: `SNI-Spoofing/`، `tgbg-main/`، `pip_of/`، `ws/` (روی `/ws/` سرو می‌شود)، `hamed/`، `ssl/` (داخل `/srv/www`!).
4. فایل `amoozal.dump` در تاریخچه‌ی GitLab قدیمی هم هست → حذف/بستن مخزن‌های GitLab و قطع دسترسی برنامه‌نویس قبلی (سرور، GitLab، دیتابیس).
5. بررسی کاربران و کلیدهای SSH روی سرور.
6. مرتب‌سازی دیسک و بکاپ‌های قدیمی.
7. فایل `com.amoozal.backup` در `sites-enabled` با سایت اصلی تداخل `server_name` دارد.
8. پوشه‌های بکاپ build قدیمی (`.nuxt.backup-*`، `.nuxt.before-*`، `.nuxt.after-*`) و `nohup.out` اشتباهی در مخزن `amoozal-site` ثبت شده‌اند → حذف و اضافه به `.gitignore`.

## کارهای جاری
- [x] staging با کد GitHub و روش deploy (staging ← تأیید ← production) — ۲۰۲۶-۱۱-۲۹.
- [x] کارت‌های جمعه سیاه (بج قرمز تخفیف + ردیف قیمت با «… تومان کمتر») — روی سایت اصلی منتشر شد ۲۰۲۶-۱۱-۲۹.
- [ ] همین روش deploy برای `amoozal-api` و `amoozal-admin` (هنوز از پوشه‌های قدیمی و git قدیمی اجرا می‌شوند).
