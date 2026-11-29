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
| `amoozal-site` | سایت اصلی amoozal.com — Nuxt 2 + Vuetify | `/srv/www/com.amoozal` | پورت 5001 (nginx proxy) |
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

## کارهای جاری
- [ ] آماده‌سازی staging با کد GitHub و ساخت روش deploy ساده (staging ← تأیید ← production).
- [ ] اصلاح ظاهر کارت‌های کمپین جمعه سیاه (موبایل و دسکتاپ) — اول روی staging.
