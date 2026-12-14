# پروژه amoozal.com — یادداشت مرجع

این فایل مرجع همیشگی پروژه است. هر گفتگوی جدید با Claude اول این را می‌خواند.
صاحب پروژه فنی نیست: قدم‌به‌قدم، به فارسی ساده، و هر بار فقط یک دستور بده و توضیح بده چه می‌کند.

## جهت کسب‌وکار
- آموزال در حال تبدیل شدن به **مدرسه تخصصی فشن** است. دپارتمان‌های غیر فشن (عکاسی، زبان، معماری) بعداً برداشته می‌شوند؛ تا آن موقع چیزی که آن‌ها را برجسته کند اضافه نکن.
- سبک طراحی: مینیمال و شیک، متناسب با برند فشن؛ هماهنگ با UI فعلی سایت. قبل از هر تغییر ظاهری، اول تصویر طرح برای تأیید بفرست.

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
- دستور انتشار فعلی: پوشه‌ی staging (که build شده و تأیید شده) کپی می‌شود به `com.amoozal-gh-next`، روی `main` checkout، `.env` از production کپی، نسخه‌ی فعلی به `com.amoozal-gh-prev` منتقل و `next` جایش می‌نشیند، `pm2 restart com.amoozal-gh`؛ اگر پورت 5001 جواب ندهد خودکار `prev` برمی‌گردد. پس قبل از انتشار، staging باید دقیقاً روی همان commit باشد.
- برگشت به نسخه‌ی قبلی: `cd /srv/www && mv com.amoozal-gh com.amoozal-gh-failed && mv com.amoozal-gh-prev com.amoozal-gh && pm2 restart com.amoozal-gh`.
- **از ۲۰۲۶-۱۲-۰۶ فقط یک نسخه‌ی قبلی نگه داشته می‌شود:** در دستور انتشار، `com.amoozal-gh-prev` موجود پاک شود (نه تغییر نام) — هر نسخه ~۸۰۰ مگابایت است. پنج نسخه‌ی قدیمی پاک شد و دیسک از ۹۱٪ به ۸۶٪ رسید. دستور انتشار باید قبل از جابه‌جایی چک کند `main` پوشه‌ی جدید = commit پوشه‌ی staging (بعد از `git fetch`).
- **برگشت به نسخه‌ی قدیمی (قبل از GitHub):** `pm2 stop com.amoozal-gh && pm2 start com.amoozal && pm2 save` (pm2 `com.amoozal` = پوشه‌ی قدیمی، متوقف).
- staging قدیمی: pm2 `com.amoozal-staging` (متوقف)، پوشه `/srv/www/com.amoozal-staging`.
- اسکریپت‌های `package.json` از `set NODE_OPTIONS=...` (سینتکس ویندوز) استفاده می‌کنند و روی لینوکس اثر ندارد؛ build را با `NODE_OPTIONS=--openssl-legacy-provider npx nuxt build` اجرا کن.
- همه‌ی صفحات از API اصلی (`https://api.amoozal.ir`، در `plugins/dynamic-domain.js`) می‌خوانند؛ staging هم به دیتای واقعی وصل است.
- سرور اتصال‌های خارج از ایران را قطع می‌کند؛ Claude نمی‌تواند سایت را مستقیم باز کند → صاحب پروژه عکس می‌فرستد.

## روش انتشار API (amoozal-api) — از ۲۰۲۶-۱۲-۰۴
- سرور با کلید فقط‌خواندنی (`/root/.ssh/amoozal_api_deploy`، host alias `github-amoozal-api`) از GitHub می‌خواند. پوشه‌های live و staging هر دو git متصل به GitHub دارند؛ تاریخچه‌ی GitLab قدیمی در `.git-gitlab-old` داخل همان پوشه‌ها (کنار گذاشته، پاک نشده).
- **live:** `/srv/www/com.amoozal.api`، شاخه `main`. Laravel از php8.2-fpm (`web-server/public`)، Go با systemd `amoozal-go-api` (پورت 3001، `.env` داخل `go-server`). دیتابیس `amoozal`. تنظیمات Laravel کش نشده (`.env` مستقیم خوانده می‌شود).
- **staging:** `/srv/www/com.amoozal-staging.api` → `staging-api.amoozal.com`؛ Go: systemd `amoozal-staging-go-api` (پورت 3004). **دیتابیس جدا: `amoozal_staging`** (هم Laravel هم Go) → آزمایش روی staging به داده‌ی واقعی دست نمی‌زند. **از ۲۰۲۶-۱۲-۰۹ کپی تازه‌ی دیتابیس اصلی است** و مالکش کاربر `amoozal_staging_app` است (قبلاً مالک کاربر دیتابیس اصلی بود و staging اجازه‌ی foreign key نداشت). دیتابیس قبلی staging: `amoozal_staging_old_20261209` (اتصال بسته، پاک نشده). روش تازه کردن دوباره: `/root/staging-db-swap-20261209.sh` (pg_dump اصلی ← کنار گذاشتن staging فعلی ← ساخت دیتابیس به اسم `amoozal_staging_app` + `CREATE EXTENSION jalali_utils` ← `pg_restore --no-owner --no-acl --role=amoozal_staging_app` ← `migrate` ← کش Go). فایل کپی `/root/amoozal-for-staging-20261209.dump` داده‌ی واقعی دارد → بعد از تأیید پاک شود. ⚠️ در دستورهای sed روی `.env` از `-e '$a\'` جلوی `-e` دیگر استفاده نکن (GNU sed متن بعدی را به‌عنوان خط اضافه می‌کند؛ یک بار `.env` staging را خراب کرد). بکاپ کد قدیمی staging: `/root/backup-staging-api-20261204.tgz`.
- روند: شاخه‌ی کاری در GitHub ← روی staging: `git fetch && git reset --hard origin/<شاخه>` + `php artisan migrate --force` ← تأیید صاحب پروژه ← merge به `main` ← روی live: بکاپ دیتابیس (pg_dump) + ذخیره‌ی commit فعلی + `git pull --ff-only` + `php artisan migrate --force`.
- برگشت live: `git reset --hard <commit قبلی>` (+ rollback migration در صورت نیاز).
- migration معلق روی live (۲۰۲۶-۱۲-۰۴): `2026_10_19_021326_make_intro_video_arvan_uuid_nullable_in_courses_table` (فقط DROP NOT NULL، بی‌خطر؛ با اولین migrate اجرا می‌شود). روی staging: `2026_10_25_041916_create_auto_video_uploads_table`.
- `composer.lock` در git است؛ vendor روی سرور (در git نیست). اگر composer.lock عوض شد، `composer install --no-dev` لازم است.
- **زمان‌بند (بررسی شد ۲۰۲۶-۱۲-۰۶):** `/etc/cron.d/com_amoozal_api` هر دقیقه `schedule:run` را **فقط روی پوشه‌ی live** اجرا می‌کند (لاگ: `web-server/storage/logs/scheduler.log`). staging زمان‌بند ندارد.
- صف‌های supervisor (`/etc/supervisor/conf.d/com.amoozal.api*.conf`، کاربر root): سه `queue:work` روی پوشه‌ی live با `--max-time=3600` (هر ساعت خودشان با کد جدید بالا می‌آیند).

## روش انتشار پنل ادمین (amoozal-admin) — از ۲۰۲۶-۱۲-۰۴
- Nuxt با `ssr:false` و `target:'static'`؛ nginx فقط پوشه‌ی `dist` را سرو می‌کند. کلید فقط‌خواندنی: `/root/.ssh/amoozal_admin_deploy`، host alias `github-amoozal-admin`.
- **live:** `/srv/www/com.amoozal.admin` (admin.amoozal.ir)، شاخه `main`. **staging:** `/srv/www/com.amoozal-staging.admin` (staging-admin.amoozal.com). هر دو git متصل به GitHub؛ git قدیمی در `.git-gitlab-old`. بکاپ staging قدیمی: `/root/backup-staging-admin-20261204.tgz`.
- `plugins/dynamic-domain.js`: روی `staging-admin.*` به `https://staging-api.amoozal.com` وصل می‌شود (دیتابیس staging)؛ بقیه به `api.amoozal.ir`. چون این تصمیم در مرورگر گرفته می‌شود، **همان dist برای هر دو کار می‌کند**.
- ورود در staging: پیامک نمی‌آید؛ کد = مقدار مخفی `STAGING_OTP_CODE` در `.env` سرور staging-api (از ۲۰۲۶-۱۲-۰۹، `app/Support/TestOtp.php`؛ قبلاً سال+ماه میلادی بود). اگر تنظیم نشده باشد کسی وارد نمی‌شود. فقط local/testing هنوز سال+ماه است.
- staging: `git fetch && git reset --hard origin/<شاخه>` ← `NODE_OPTIONS=--openssl-legacy-provider npx nuxt generate` (حدود ۳-۵ دقیقه، لاگ در `/root/staging-admin-build.log`).
- production (پیشنهاد، هنوز اجرا نشده): بعد از تأیید و merge به `main`، در پوشه live: `git pull --ff-only`، بعد `dist` فعلی ← `dist-prev` و `dist` ساخته‌شده‌ی staging (روی همان commit) کپی شود. برگشت: جابه‌جایی `dist-prev`.
- ⚠️ `dist/` در git ثبت شده (۱۴۷ فایل). برداشتن آن از git باید با احتیاط باشد (pull روی live فایل‌های dist را پاک می‌کند) → اول `dist` را از روند pull جدا کن.

## کمپین جمعه سیاه — با کد روشن و خاموش می‌شود (نه از پنل ادمین)
- **قیمت‌ها و اینکه کدام دوره در کمپین است** در API تعیین می‌شود: `amoozal-api/web-server/config/black_friday.php`
  - `enabled` (از env `BLACK_FRIDAY_ENABLED`، پیش‌فرض true) کل کمپین را روشن/خاموش می‌کند.
  - `course_prices`: کلید = شناسه‌ی CourseSellType، مقدار = قیمت کمپین (تومان). فقط sell typeهای این لیست `is_black_friday` می‌گیرند.
  - `package_discounts`: درصد تخفیف پکیج‌ها.
  - سرویس: `app/Services/BlackFridayPricingService.php`.
- دوره‌ای که تخفیف معمولی (fake_price) دارد ولی در این لیست نیست، بج تخفیف می‌گیرد ولی دکمه «جمعه سیاه» نه (مثل Learning-Figure-Drawing).
- **سایت:** شمارنده‌ها با `blackFridayEndsAt` در `amoozal-site/config/homeMobile.js` خودکار مخفی می‌شوند. `config/blackFriday.js` (enabled:false) فقط بنر استاتیک هدر را کنترل می‌کند.
- **کمپین ۲۰۲۶ خاموش شد (۲۰۲۶-۱۲-۰۴):** در `.env` لایو API `BLACK_FRIDAY_ENABLED=false` (بکاپ `.env` قبلی: `/root/env-api-before-bf-off-20261204`). روشن کردن دوباره: همان خط را `true` کن + پاک کردن کش Go (پایین).
- ⚠️ **کش Go:** مسیرهای `/api/v1/shared/*` (album، course، package، slider، banner، …) در nginx به سرویس Go (پورت 3001) می‌روند که جواب Laravel را در **Redis کش** می‌کند. بعد از هر تغییر قیمت/محتوا که از API می‌آید: `curl -sk --resolve api.amoozal.ir:443:127.0.0.1 https://api.amoozal.ir/api/v1/shared/clean` (بی‌خطر؛ فقط کش را خالی می‌کند).

## ردیف «دوره‌های حضوری و کارگاه‌ها» (پل موقت به وردپرس) — از ۲۰۲۶-۱۲
- کارگاه‌ها در وردپرس جدا هستند: `amoozal.com/ws` (پوشه `/srv/www/ws`، Elementor + ACF، post type `workshops`).
- گروه ACF «مشخصات کارگاه» برای REST روشن شد (show_in_rest=1)؛ سایت از `https://amoozal.com/ws/wp-json/wp/v2/workshops?acf_format=standard` می‌خواند.
- کد: `utils/workshops.js` (بارگذاری و مرتب‌سازی بر اساس ترتیب لینک‌ها در صفحه `/ws`)، `components/home/HomeWorkshops.vue`، `components/home/WorkshopCard.vue`، تنظیمات در `config/workshops.js`.
- فقط وضعیت «در حال ثبت نام» نمایش داده می‌شود. ردیف بلافاصله بعد از اولین ردیف دوره‌ها (دوره‌های جدید) است.
- قیمت جمعه سیاه کارگاه‌ها در `config/workshops.js` بر اساس قیمت نوشته‌شده در وردپرس (۱۳.۹←۱۲.۹، ۱۶←۱۴، ۱۱←۱۰ میلیون؛ مینی مستر بدون تخفیف)، تا پایان شمارنده.
- عنوان فارسی/انگلیسی مینی مستر و برچسب «راهبر» در `config/workshops.js`.
- کارت‌های دوره آنلاین به‌جای اسم دسته، برچسب «دوره آنلاین» (نقطه سبز) دارند؛ کارت‌های حضوری نقطه مشکی.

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
9. **(کد ورود staging از ۲۰۲۶-۱۲-۰۹ مخفی شد — `STAGING_OTP_CODE`؛ بقیه‌ی این بند باقی است)** **staging-admin و staging-api عمومی‌اند** و کد ورود staging قابل حدس است (`APP_ENV=staging` ← کد = سال‌ماه میلادی، مثلاً `2612`؛ پیامک فرستاده نمی‌شود) در حالی که دیتابیس staging کپی داده‌ی واقعی است → محدود کردن staging با رمز (basic auth در nginx) یا IP.
11. نام کاربری و رمز درگاه بانک ملت در `web-server/config/gateway.php` به‌صورت متن ثابت است و در GitHub هم هست → به `.env` منتقل شود (و در صورت امکان رمز درگاه عوض شود).
10. نام کاربری و رمز سرویس پیامک `linepayamak` به‌صورت متن در کد است (`web-server/app/Http/Controllers/V1/Auth/LoginController.php`، تابع `sendMessage`، استفاده نمی‌شود) و در GitHub هم هست → رمز آن سرویس عوض شود و از کد برداشته شود.
12. **⚠️ مهم — روی سایت اصلی:** در `LoginController@send` برای کاربرانی که شماره‌ی خارج از ایران دارند (`inIran()` false) کد ورود همیشه ثابت `1404` است (با واتساپ فرستاده می‌شود) ← هر کسی شماره‌ی چنین کاربری را بداند می‌تواند وارد حسابش شود. باید کد تصادفی شود (پیدا شد ۲۰۲۶-۱۲-۰۹، هنوز درست نشده).

## فرم‌ساز آموزال (جایگزین پرسلاین) — برنامه از ۲۰۲۶-۱۲-۰۴
- هدف: فرم‌های پیش‌ثبت‌نام/نظرسنجی داخل خود آموزال؛ هر کسی فرم را پر کند با موبایلش **کاربر سایت** هم می‌شود؛ اتصال به درگاه در صورت نیاز.
- ترتیب: (۰) deploy امن برای API و ادمین + عوض کردن رمز دیتابیس ← (۱) جدول‌ها و API در Laravel ← (۲) فرم‌ساز در پنل ادمین ← (۳) نمایش فرم در سایت ← (۴) آزمایش روی staging با یک فرم کارگاه ← جایگزینی لینک‌های پرسلاین.
- طرح فرم‌ساز پنل ادمین تأیید شد (۲۰۲۶-۱۲-۰۴): لیست فرم‌ها (با دکمه کپی فرم)، صفحه‌ی ویرایش سه‌ستونه (لیست سؤال‌ها | ویرایش سؤال + پرش شرطی | پیش‌نمایش موبایل)، صفحه‌ی پاسخ‌ها با آمار و خروجی اکسل.
- طرح تأییدشده (کاربر): هر صفحه یک سؤال، مینیمال، مشکی + سبز زمردی لوگو (`#3ad4a7`)، فونت ایران‌یکان، نوار پیشرفت، دکمه گرد مشکی. **بدون نوشته‌ی انگلیسی «AMOOZAL · FORM»**. صفحه شروع: عکس کارگاه، و اگر عکس نبود زمینه تیره ساده؛ عنوان کارگاه فارسی.
- ساخت کاربر: موبایل یک‌دست (09…) ← اگر کاربر هست وصل، نبود ساخته شود (users + student_profiles + user_profilizes). تأیید موبایل با کد پیامکی پیشنهاد شده.
- پرداخت: جدول جدا `form_payments` (نه `invoices`، تا ثبت‌نام دوره و گزارش‌های قدیمی قاطی نشوند) با همان درگاه‌های فعلی (بانک ملت، اسنپ‌پی) — بخش «پرداخت فرم».
- تحلیل فرم‌های پرسلاین (۱۱۶ فرم، ۱۲۷۶ سؤال؛ ۶۱ فرم کارگاه). نوع سؤال‌ها در API پرسلاین (عدد ← معنی): 1 صفحه خوشامد، 2 متنی (نام/موبایل/ایمیل/کد تخفیف/متن بلند)، 3 چندگزینه‌ای (گاهی با عکس)، 4 چندگزینه‌ای چندانتخابی، 5 متن توضیحی (مثل توضیح پرداخت دومرحله‌ای)، 6 امتیازدهی (ستاره/طیف، گاهی ردیفی)، 7 امتیاز ۰ تا ۱۰، 8 گروه سؤال، 9 صفحه پایان (گاهی چندتا با شرط)، 10 لیست کشویی، 12 آپلود فایل (رزومه/پروژه)، 13 اتصال به درگاه.
- قابلیت‌های استفاده‌شده در پرسلاین: پرش شرطی، چند صفحه پایان، آوردن جواب قبلی در متن (`{{answer…}}` مثل اسم)، آزمون با نمره و قبولی/ردی (`computational_variable`)، کد تخفیف، پرداخت دومرحله‌ای (نصف هزینه).
- فایل ساختار فرم‌ها (بدون پاسخ‌ها) روی سرور: `/root/porsline_structure.json`.

### ✅ انتقال فرم‌های پرسلاین — ۲۰۲۶-۱۲-۰۶ (روی سایت اصلی انجام شد)
- `php artisan porsline:fetch` (فقط خواندن از پرسلاین؛ کلید فقط از متغیر محیطی `PK` با `read -rsp`، ذخیره نمی‌شود) ← پوشه‌ی `/root/porsline_dump` (هر فرم `survey_<id>.json`: ساختار v2 + جدول پاسخ؛ اطلاعات شخصی، فقط root). API: `api/v2/surveys/{id}/` (سؤال‌ها با choices/edges، welcome، appreciations) و `api/v2/surveys/{id}/responses/results-table/` (ستون سؤال چندانتخابی به تعداد گزینه‌ها؛ تاریخ‌ها شمسی `1405/09/11-01:37:57`).
- `php artisan porsline:import {--dry-run} {--only=} {--fresh}` ← فرم‌ها با آدرس `porsline-<id>`، وضعیت «بسته شده»، `settings.source=porsline`، دیدار خاموش؛ پاسخ‌ها با تاریخ اصلی؛ پرش‌های شرطی منتقل نمی‌شوند. `--fresh` فقط فرم‌های پرسلاینی را پاک و از نو می‌سازد.
- `php artisan porsline:create-users` ← برای شماره‌های بدون کاربر، کاربر سایت (بدون پیامک؛ تاریخ عضویت = اولین پاسخ؛ ایمیل تکراری گذاشته نمی‌شود).
- نتیجه‌ی live: ۱۱۶ فرم، ۱۲۷۶ سؤال، ۲۹۶۰ پاسخ، ۱۲۳۹ کاربر جدید. بکاپ قبل از انتقال: `/root/backup-amoozal-db-20261206f.dump`. فرم «Amoozal Academy» (۱۵ پاسخ) ستون‌هایش جور نشد ← فقط تاریخ پاسخ‌ها آمده.
- پاسخ‌های بعد از ۲۰۲۶-۱۲-۰۶ در پرسلاین منتقل نشده‌اند (فرمِ منتقل‌شده دوباره خوانده نمی‌شود) — برای دریافت تکمیلی باید گزینه‌ی افزودن پاسخ‌های جدید ساخته شود.
- لیست فرم‌ها و پاسخ‌ها در پنل: جدیدترین اول. ستون نام پاسخ بدون کاربر سایت از جواب سؤال نام (`maps_to`).

### قدم ۱ — جدول‌ها و API (شاخه‌ی `form-builder`، ۲۰۲۶-۱۲-۰۴)
- migration: `2026_12_04_100000_create_form_builder_tables` ← جدول‌های `forms`، `form_questions` (soft delete تا جواب‌های قدیمی بمانند)، `form_submissions`، `form_answers`. فقط جدول جدید می‌سازد، به جدول‌های موجود دست نمی‌زند؛ rollback امتحان شده.
- کاربر دیتابیس staging روی جدول‌های قدیمی (مثل `workshops`) اجازه‌ی REFERENCES ندارد → به جدول‌های قدیمی foreign key نزن، فقط index (اولین migrate روی staging به همین خطا خورد و کامل برگشت خورد).
- کد: `app/Models/Form/*`، `app/Services/Forms/*` (منطق اصلی)، `app/Http/Controllers/V1/Admin/Form/*`، `app/Http/Controllers/V1/Shared/Form/PublicFormController.php`، `app/Http/Resources/Form/*`. تست: `tests/Feature/FormBuilderTest.php`.
- نوع سؤال‌ها: `welcome`، `statement`، `ending`، `short_text`، `long_text`، `mobile`، `email`، `number`، `single_choice`، `multi_choice`، `dropdown`، `rating`، `scale`، `file_upload`. گزینه‌ها در `settings.options` (`id`، `label`، `image`، `score`). `settings.maps_to` (name/family/email) پروفایل کاربر جدید را پر می‌کند.
- پرش شرطی در `logic` هر سؤال (فقط رو به جلو)؛ شرط روی جواب یا امتیاز (`source: score`). مسیر و صفحه‌ی پایان روی سرور دوباره حساب می‌شود؛ سؤال اجباریِ خارج از مسیر لازم نیست. متن پایان: `{{answer.<ref>}}` و `{{score}}`.
- API ادمین (`/api/v1/admin/form`): CRUD فرم، `PUT {id}/questions` (ذخیره‌ی یکجای همه‌ی سؤال‌ها؛ سؤال جدید با `key` موقت)، `POST {id}/duplicate`، `GET {id}/submission`، `GET {id}/submission/export` (اکسل)، `GET {id}/file?path=` (دانلود رزومه)، `POST form/media` (عکس).
- API عمومی (`/api/v1/public_v1/form/{slug}`): `GET`، `POST otp`، `POST otp/verify`، `POST upload`، `POST submit`. پیش‌نویس دیده نمی‌شود؛ فرم بسته دیده می‌شود ولی ثبت نمی‌پذیرد. محدودیت درخواست برای هر IP و هر عمل جدا در کنترلر (نه با middleware `throttle` که در لاراول ۸ یک شمارنده‌ی مشترک با throttle:600 کلی دارد).
- **تصمیم صاحب پروژه (۲۰۲۶-۱۲-۰۴): تأیید شماره با کد و ساخته شدن کاربر سایت برای همه‌ی فرم‌ها اجباری است** (در مدل `Form` همیشه true؛ در پنل گزینه‌ای برای خاموش کردن نیست). فرم بدون سؤال موبایل اجباری منتشر نمی‌شود و هیچ پرش شرطی نباید از روی سؤال موبایل رد شود.
- کد تأیید با همان پیامک ورود؛ روی staging پیامک نمی‌رود و کد = سال‌ماه (مثل ورود). توکن ورود به سایت ساخته **نمی‌شود**. کاربر موجود فقط وصل می‌شود و پروفایلش تغییر نمی‌کند.
- گزارش در پنل ادمین: `GET {id}/submission/stats` (کل، کاربر جدید، کاربر قبلی، امروز) و خروجی اکسل واقعی `.xlsx` (راست‌به‌چپ؛ همه‌ی خانه‌ها متن تا صفرِ اول موبایل نیفتد).
- **بعداً: وصل کردن پاسخ‌های فرم به CRM «دیدار»** — صاحب پروژه بعد از نهایی شدن فرم‌ساز دسترسی می‌دهد. (CRM داخلی Identity/Opportunity هم در کد هست.)
- فایل‌های آپلودی در `storage/app/forms/<form>/<question>/` (عمومی نیست؛ فقط ادمین دانلود می‌کند).
- هنوز نیست: ثبت در CRM (Identity/Opportunity)، گروه سؤال، پاک کردن فایل‌های آپلودیِ بی‌استفاده.
- ⚠️ migrationهای قدیمی `2024_03_19_*` قبل از ساخت جدول‌هایشان (`boot_camps`، `workshops`) اجرا می‌شوند → روی دیتابیس خالی `migrate` خطا می‌دهد (روی سرور مشکلی نیست چون اجرا شده‌اند).

### قدم ۲ — فرم‌ساز در پنل ادمین (مخزن `amoozal-admin`، شاخه‌ی `form-builder`، ۲۰۲۶-۱۲-۰۴)
- منوی «فرم‌ها» (`/form`). صفحه‌ها: `pages/form/index.vue` (لیست، کپی لینک، کپی فرم)، `pages/form/edit.vue?id=` (سه‌ستونه: لیست سؤال‌ها | ویرایش + پرش شرطی | پیش‌نمایش موبایل؛ تب تنظیمات)، `pages/form/responses.vue?id=` (آمار، جدول، جزئیات، خروجی اکسل، دانلود فایل).
- کد: `store/form.js`، `components/form-builder/*`، `utils/form-builder.js`، آدرس‌ها در `api/index.js`. فرم جدید با قالب آماده ساخته می‌شود (خوشامد، نام، نام خانوادگی، موبایل، پایان «{{answer.name}} عزیز…»).
- ترتیب ذخیره: اطلاعات فرم ← همه‌ی سؤال‌ها (`PUT questions`) ← بعد تغییر وضعیت (تا خطای انتشار بعد از ذخیره‌ی سؤال‌ها بیاید).
- آدرس عمومی فرم فعلاً `https://amoozal.com/form/<slug>` فرض شده (`FORM_PUBLIC_BASE` در `utils/form-builder.js`) — صفحه‌اش در قدم ۳ در سایت ساخته می‌شود.
- بعد از صفحه‌ی پایان فرم تمام می‌شود: سؤالِ بعد از یک صفحه‌ی پایان فقط با پرش شرطی دیده می‌شود (در لیست هشدار نشان داده می‌شود).
- در Vue اسم متد کامپوننت را `render` نگذار (با تابع render خود Vue قاطی می‌شود).

### قدم ۳ — صفحه‌ی فرم در سایت (مخزن `amoozal-site`، شاخه‌ی `form-builder`، ۲۰۲۶-۱۲-۰۵)
- آدرس: `/form/<slug>` ← `pages/form/_slug.vue` (layout `empty`، بدون هدر/فوتر)، ورودی هر نوع سؤال در `components/public-form/QuestionInput.vue`، منطق پرش/اعتبارسنجی/جایگذاری متن (کپی قواعد سرور) در `utils/public-form.js`.
- **آدرس API فرم‌ها:** `$formApiUrl` در `plugins/dynamic-domain.js` — روی `staging.*` ← `https://staging-api.amoozal.com` (دیتابیس staging؛ بقیه‌ی سایت staging همچنان از API اصلی می‌خواند)، بقیه ← `api.amoozal.ir`. برای آزمایش محلی: env `FORM_API_URL`.
- پنل ادمین روی staging-admin لینک فرم را با `staging.amoozal.com/form/` نشان می‌دهد (`utils/form-builder.js`).
- طرح تأییدشده (۲۰۲۶-۱۲-۰۵): موبایل = صفحه‌ی شروع تمام‌عکس + دکمه‌ی سبز، هر صفحه یک سؤال، نوار پیشرفت، تأیید کد ۴ رقمی، صفحه‌ی پایان با اسم؛ دسکتاپ = عکس کاور ستون چپ (۴۴٪)، سؤال‌ها سمت راست، کلید Enter. فونت همان ایران‌یکان سایت. کلاس `green` نگذار (با کلاس رنگ Vuetify تداخل دارد؛ از `mint` استفاده شده).
- پرش‌هایی که به **امتیاز** وابسته‌اند در مرورگر حساب نمی‌شوند (امتیاز گزینه‌ها به سایت فرستاده نمی‌شود) ← `POST /api/v1/public_v1/form/{slug}/next` (`question_id` + `answers`) سؤال بعد را می‌دهد.
- عکس کاور: **دسکتاپ** کامل (`object-fit: contain`) با پس‌زمینه‌ی بلور همان عکس. **موبایل: عکس تمام‌صفحه (cover) با متن و دکمه‌ی سبز روی عکس** — صاحب پروژه (۲۰۲۶-۱۲-۰۵) نسخه‌ی contain موبایل را نپسندید و همین را خواست.
- چت **گفتینو** روی صفحه‌های `/form/` نیست (در `app.html` بار نمی‌شود + کلاس `pf-no-chat` روی body اگر از صفحه‌ی دیگر آمده باشد). آدرس دکمه‌ی صفحه‌ی پایان بدون `https://` خودکار کامل می‌شود.
- تک‌انتخابی خودکار می‌رود سؤال بعد؛ بعد از سؤال موبایل کد پیامکی (اگر شماره عوض شود دوباره)؛ خطای سرور در ثبت ← برگشت به همان سؤال با پیام.
- آپلود فایل با `fetch` (نه axios سایت که هدر JSON پیش‌فرض دارد). `extensions` در تنظیمات سؤال هم لیست و هم متن «pdf,jpg» پذیرفته می‌شود.
- CORS: سایت staging از مرورگر مستقیم به `staging-api.amoozal.com` درخواست می‌دهد؛ CORS در Laravel تنظیم نشده (احتمالاً در nginx) — روی staging بررسی شود.

### قدم ۴ — پرداخت فرم (هر سه مخزن، شاخه‌ی `form-builder`، ۲۰۲۶-۱۲-۰۵، محلی آزمایش شد)
- طرح تأییدشده (۲۰۲۶-۱۲-۰۵): صفحه‌ی پرداخت بعد از آخرین سؤال (خلاصه: کل، پرداخت امروز، مانده؛ کد تخفیف؛ انتخاب درگاه) ← درگاه ← برگشت: موفق = صفحه‌ی پایان + رسید، ناموفق = «پرداخت انجام نشد» + تلاش دوباره.
- **API:** migration `2026_12_05_100000_add_payment_to_form_builder` (ستون `forms.payment`، ستون‌های پرداخت روی `form_submissions`، جدول جدید `form_payments`؛ به جدول‌های قدیمی دست نمی‌زند؛ rollback امتحان شد). منطق: `app/Services/Forms/FormPaymentService.php`. تست: `tests/Feature/FormPaymentTest.php`.
  - تنظیم فرم `payment`: `enabled`، `price` (تومان)، `two_stage`، `first_amount`، `title`، `gateways` (`bank`/`snappay`). صفحه‌ی پایان با `settings.no_payment` پرداخت ندارد (مثل ردی آزمون).
  - ثبت فرم ← پاسخ با وضعیت `unpaid` ذخیره می‌شود و `payment.token` برمی‌گردد. وضعیت‌ها: `unpaid` | `first_paid` | `paid`.
  - عمومی: `GET payment?token=`، `POST payment/discount` (`token`, `code`)، `POST payment/start` (`token`, `gateway`) ← `redirect_url`.
  - مسیر وب (با امضا): `/form-pay/{id}` ← درگاه؛ `/form-pay/{id}/verify` ← تأیید ← `{site}/form/{slug}?payment=<token>&result=ok|failed`. (در `VerifyCsrfToken` استثنا شده.)
  - **درگاه آزمایشی:** روی staging/local خودکار (`config/forms.php`، env `FORM_PAYMENT_TEST`) — صفحه‌ی «پرداخت موفق / انصراف»، پولی جابه‌جا نمی‌شود. روی live درگاه واقعی. آدرس برگشت: staging ← staging.amoozal.com، بقیه ← amoozal.com (env `FORM_SITE_URL`).
  - کد تخفیف: فقط کدی که در «تخفیف‌ها» با نوع محصول **«فرم»** به همان فرم وصل شده (`discountables` با `source_type = App\Models\Form\Form`). از کل مبلغ کم می‌شود؛ مرحله‌ی اول ثابت، مانده کم می‌شود. ظرفیت (`seed`/`used`) بعد از اولین پرداخت موفق یکی زیاد می‌شود.
  - پنل: `POST admin/form/{id}/submission/{sid}/payment` (`amount`, `note`) ثبت دستی مرحله‌ی دوم؛ `stats.payment` (پرداخت‌کرده، پرداخت‌نشده، دریافتی، مانده)؛ فیلتر `payment_status`؛ ستون‌های پرداخت در اکسل.
- **پنل ادمین:** کارت «پرداخت» در تب تنظیمات فرم (`components/form-builder/FormPayment.vue`)، تیک «بدون پرداخت» در صفحه‌ی پایان، صفحه‌ی پاسخ‌ها (آمار پرداخت، ستون وضعیت/پرداختی/مانده/کد تخفیف، فیلتر وضعیت، دکمه‌ی «ثبت پرداخت مرحله‌ی دوم»)، نوع «فرم» در منبع کد تخفیف (`DiscountForm.vue`، `TypeSelectsWithAutocomplete.vue`).
- **سایت:** `components/public-form/PaymentStep.vue` + فازهای `pay`، `loading`، `payfail` و رسید در `pages/form/_slug.vue`.
- آزمایش محلی: `php artisan serve` متغیرهای env خارج از `.env` را به سرور نمی‌دهد → `FORM_SITE_URL` را در `.env` محلی بگذار.
- **انتخاب کاربر + دکمه‌ی مشاوره (خواسته‌ی صاحب پروژه، ۲۰۲۶-۱۲-۰۵):** در فرم دومرحله‌ای خود کاربر بین «پرداخت کامل» و «پرداخت دومرحله‌ای» انتخاب می‌کند (پیش‌فرض از ۲۰۲۶-۱۲-۰۹: **پرداخت کامل**) ← `POST payment/start` با `plan` (`full`|`two_stage`). دکمه‌ی «هنوز مطمئن نیستم، نیاز به مشاوره دارم» ← `POST payment/consult` (`token`) ← ستون `form_submissions.consult_requested_at` (migration `2026_12_05_120000_add_consult_request_to_form_submissions`) ← صفحه‌ی «درخواست مشاوره ثبت شد» + برگشت به پرداخت. پنل: برچسب «مشاوره»، فیلتر `payment_status=consult` (درخواست مشاوره و پرداخت‌نشده)، عدد در آمار، ستون در اکسل.
- **✅ اصلاح صفحه‌ی پرداخت — منتشر شد روی سایت اصلی (۲۰۲۶-۱۲-۰۹، سایت `7a8afc5`):** پیش‌فرض «پرداخت کامل»؛ دکمه‌ی متنی مشاوره زیر دکمه‌ی پرداخت برداشته شد و جایش گزینه‌ی سوم «مشاوره» (متن «برای دریافت مشاوره از کارشناسان آموزال»، برچسب «رایگان» مشکی) آمد ← دکمه «ثبت درخواست مشاوره‌ی رایگان» (همان `payment/consult`)؛ زیر دکمه‌ی پرداخت: «لطفاً VPN خود را خاموش کنید». فرم بدون دومرحله‌ای: «پرداخت کامل» + «مشاوره». فقط همین تغییر با cherry-pick روی `main` رفت (صفحه‌های حضوری نه). روش انتشار این بار: کپی پوشه‌ی live ← `com.amoozal-gh-next` ← `main` ← build ← جابه‌جایی (چون staging روی `form-builder` با تغییرهای دیگر بود). نسخه‌ی قبلی: `/srv/www/com.amoozal-gh-prev`. بعد (همان روز، سایت `7c43872`): نوشته‌ی VPN وسطِ زیر دکمه (دکمه و نوشته در `.ps-paywrap`).

### ✅ انتشار فرم‌ساز روی سایت اصلی — ۲۰۲۶-۱۲-۰۵
- هر سه مخزن: `main` = `form-builder` (API `7d95f0d`، ادمین `b97d6ba`، سایت `2ab4f4f`).
- API live: بکاپ دیتابیس قبل از انتشار `/root/backup-amoozal-db-20261205.dump` (۳۹M)؛ commit قبلی در `/root/api-commit-before-20261205.txt` (`b0cc2f2`)؛ ۴ migration اجرا شد (شامل migration معلق `2026_10_19_*`).
- ادمین live: `dist` قبلی ← `/srv/www/com.amoozal.admin/dist-prev-20261205`؛ `dist` از staging-admin کپی شد. ⚠️ در git پوشه‌ی live، `dist` تغییر‌کرده دیده می‌شود (عادی است).
- سایت live: الان `a7398a4` (عکس تمام‌صفحه‌ی موبایل، بدون گفتینو در فرم، لینک «رفتن به سایت» بعد از درخواست مشاوره). نسخه‌ی قبلی ← `/srv/www/com.amoozal-gh-prev`؛ پوشه‌های قدیمی‌تر `com.amoozal-gh-prev-old-20261205` و `com.amoozal-gh-prev-2026…` (بعد از چند روز بدون مشکل پاک شوند؛ دیسک ~۸۶٪).
- روی live درگاه **واقعی** است. باقی‌مانده: یک پرداخت واقعی کوچک (۱۰۰۰ تومان) برای آزمایش، عوض کردن رمز دیتابیس، انتقال رمز درگاه ملت به `.env`.

### پرداخت فرم — خواسته‌ی صاحب پروژه (۲۰۲۶-۱۲-۰۵)
- هر فرم یک **قیمت ثابت** در تنظیمات فرم‌ساز دارد. تیک «**پرداخت دومرحله‌ای**»: مبلغ مرحله‌ی اول **دستی** وارد می‌شود (همیشه نصف نیست؛ مثلاً هزینه‌ی رزرو کلاس حضوری). مرحله‌ی دوم را کارشناس پیگیری می‌کند (در پاسخ‌ها: پرداختی/مانده).
- **کد تخفیف اختیاری** در صفحه‌ی پرداخت، از همان سیستم «تخفیف‌ها»ی پنل ادمین. کد به محصول با جدول `discountables` (`source_type`/`source_id`) وصل می‌شود (الان COURSE/CATEGORY/…) → پیشنهاد: **خود فرم** به‌عنوان یک نوع محصول (`FORM`) اضافه شود تا برای این کار لازم نباشد کارگاه در ادمین دوم تعریف شود.
- **ادمین دوم:** `api.amoozal.ir/admin` (Blade، `routes/web.php` گروه `admin`، `app/Http/Controllers/Admin/*`) را بک‌اند دولوپر قبلی ساخته: کارگاه‌ها (`workshops`، `workshop_user`، پیوست پرداخت، یادداشت)، بوت‌کمپ، CRM داخلی (identity/opportunity، وضعیت، تگ، first_contact)، پیامک‌ها (scheduler، پیام/صدای آماده)، کمپین، لینک کوتاه، گواهی دستی، باگ، گزارش، تلگرام. صاحب پروژه می‌خواهد **همه به ادمین اصلی منتقل و یکی شود** — پروژه‌ی جدا، بعد از فرم‌ساز، بخش‌به‌بخش.

## محتوای سایت از پنل ادمین + ظاهر جدید پنل — ۲۰۲۶-۱۲-۱۳ (شاخه‌ی `form-builder`، روی staging)
- **API:** جدول `site_settings` (migration `2026_12_13_100000_create_site_settings_table`)؛ پنل: `admin/site-home` (+ `search`، `site-media`)، `admin/site-banners`، `admin/site-promo`؛ عمومی: `public_v1/site/home`، `site/banners`، `site/promo`. تست: `tests/Feature/SiteHomeTest.php`.
- **ادمین:** منوی «محتوای سایت»: `pages/site-home.vue` (صفحه‌ی اصلی)، `pages/site-banners.vue` («بنرهای لیست دوره‌ها»: سه سبک، بازه‌ی نمایش، بعد از ردیف چندم، دسته‌ها، پیش‌نمایش)، `pages/site-promo.vue` («نوار بالای سایت»: لوگو، شمارنده، بازه). پیش‌فرض‌ها در `utils/site-home.js`.
- **سایت:** صفحه‌ی اصلی از `public_v1/site/home` می‌خواند (اگر ذخیره نشده باشد ← `config/fashionHome.js`)؛ بنرهای لیست در `FlList.vue` (اگر نباشد ← `config/adBanners.js`)؛ نوار بالا در `plugins/site-content.js` (روی سرور با axios ساده — نه `$axios` که `$auth` هنوز آماده نیست — ۶۰ ثانیه کش؛ اگر نباشد ← `config/headerPromo.js`).
- **ظاهر پنل ادمین شبیه سایت:** فونت IRANSansX، لوگوی سوزن، منوی سفید گروه‌بندی‌شده (`components/drawer/Drawer.vue`؛ `DrawerGroup`/`DrawerListItem` حذف شدند)، استایل‌ها `assets/scss/_panel.scss`، رنگ‌ها در `vuetify.options.js`.
- **هیرو صفحه‌ی اصلی:** کارت کلاس دکمه‌ی «ثبت‌نام/پیش‌ثبت‌نام» دارد، هم‌ردیف اسم مدرس و تاریخ (دو خط کوتاه؛ اسم روز هفته در کارت حذف می‌شود). «رو به اتمام» (`few`) نقطه‌ی نارنجی. عکس هیرو همان تصویرسازی کمد (`hero-closet.jpg`)؛ عکس واقعی کلاه شطرنجی امتحان شد و صاحب پروژه نپسندید. عرض و جای کارت را عوض نکن (صاحب پروژه خواسته).
- **تب‌بار پایین موبایل:** تب همان لحظه‌ی لمس روشن می‌شود (`pressed` در `FhTabBar.vue`)؛ blur پشت تب‌بار برداشته شد (لگ اسکرول).
- **دکمه‌ی «مشاوره»ی هدر** فقط وقتی فرم مشاوره در پنل ← کلاس‌های حضوری ← «ویدیوها و تنظیمات صفحه» انتخاب شده باشد (روی staging و live هر کدام جدا در پنل خودش).
- **⚠️ شماره‌ی تکراری کاربران:** ستون `users.mobile_number` روی سرور ایندکس یکتا **ندارد** و بعضی شماره‌ها دو ردیف دارند (مثلاً شماره‌ی صاحب پروژه: یکی ادمین، یکی نه). `first()` بدون ترتیب روی staging (کپی دیتابیس) ردیف غیرادمین را برمی‌گرداند ← «دسترسی ندارید». اصلاح (API `a4a03a6`): scope `adminFirst()` در `User` برای ورود (`LoginController@send/verify`) و `StaffController`. **هنوز روی live نرفته.** به جاهای دیگری که با موبایل کاربر پیدا می‌کنند هم دقت کن.
- **پیامک کارگاه کمد:** کوئری فقط‌خواندنی `web-server/scripts/sms/closet-weekend-1405-09.sql` (لایه‌های A/B/C، بدون مینی‌مستر و بدون پرکنندگان فرم کمد در ۷ روز اخیر). فایل‌های خروجی شماره‌ها (`/root/sms-closet/` و روی کامپیوتر صاحب پروژه) **بعد از یادآوری چهارشنبه پاک شوند**؛ شماره‌ها در چت یا git نیایند.
- بعدی: فرم دوره/کلاس در پنل (آیکن ویژگی‌ها، بیو مدرس از API، پوستر مربعی، مدت جلسه + پیش‌نمایش رایگان).

## ویرایش‌های ۲۰۲۶-۱۲-۱۴ (۹ بند صاحب پروژه + لوگو؛ شاخه‌ی `form-builder`، روی staging برای تأیید)
- **هیرو دو حالت دارد** (پنل ← صفحه‌ی اصلی ← هیرو ← «شکل بالای صفحه»): «فلش» (همان قبلی) و «اسلایدی» (`components/fashion-home/FhHeroSlider.vue`). اسلایدی **فقط پوستر** است، بدون متن و دکمه روی عکس (خواسته‌ی صاحب پروژه)؛ کل پوستر لینک است؛ **هر پوستر ۳ ثانیه**؛ نوار پیشرفت و فلش‌ها زیر پوستر. پوستر دسکتاپ ۵:۲ (۱۹۲۰×۷۶۸)، موبایل مربع ۱۰۸۰×۱۰۸۰ (اگر نباشد همان دسکتاپ). بدون پوستر در پنل ← پوستر مربعی کلاس‌های ثبت‌نام‌باز. API: `hero.mode` (`flash`|`slider`) و `hero.slides[]` (`image`، `image_mobile`، `url`، `title`) در `HomeSettings`. مقایسه بدون ذخیره: `?preview=1&hero_mode=slider|flash`.
- **مشاوره فقط در هدر** + کادر «نمی‌دانی از کجا شروع کنی» صفحه‌ی اصلی و کادر پایین هاب حضوری. از منوی موبایل، فوتر، کادر قیمت/نوار پایین موبایل/بخش مشکی صفحه‌ی دوره و کلاس، و هیروی هاب برداشته شد — دوباره نگذار.
- صفحه‌ی اصلی: زیر «از کجا شروع کنی؟» لینک «همه‌ی دوره‌ها» نیست؛ عنوان بخش آنلاین «دوره‌های جدید آنلاین»؛ لینک «همه‌ی …» زیر بخش‌ها دکمه‌ی گرد خط‌دار وسط‌چین (`.fh-foot .fh-more`)، نه متن زیرخط‌دار. عکس بخش مشکی مینی‌مستر = عکس خود کلاس مینی‌مستر (اگر در پنل عکس نگذاشته باشند).
- **تقویم:** روزی که فقط یک کلاس دارد اسم کلاس را زیر تاریخ می‌نویسد؛ کلاس ترمی «جلسه‌ی اول/دوم…»؛ چند کلاس ← «N کلاس».
- **صندلی/مهلت** (پنل ← کلاس حضوری ← «ظرفیت، مهلت و محل»): `urgency` = `both` | `seats` | `deadline` | `none` (migration `2026_12_14_100000_add_urgency_to_in_person_classes`؛ سایت: `showsSeats`/`showsDeadline` در `utils/in-person.js`).
- **بیوی مدرس** در صفحه‌ی کلاس: بیش از ۲۸۰ حرف ← ۳ خط + «ادامه‌ی معرفی»؛ موبایل عکس گرد کوچک کنار اسم.
- **فوتر:** خط «سایر دوره‌ها» برداشته شد؛ آخر ستون «دوره‌ها» دکمه‌ی «منهای فشن +» که دسته‌های غیرفشن را با برچسب «آنلاین» باز می‌کند (همه‌ی منهای فشن‌ها آنلاین‌اند). دسته‌ی مادر «منهای فشن» با زیرمجموعه = فاز ۳ درخت دسته‌ها.
- آیکن‌های تازه‌ی ویژگی‌ها (`utils/feature-icons.js`): دوربین (عکاسی)، چوب‌لباسی (کمد/لباس)، قیچی (دوخت/الگو)، پالت (رنگ/طراحی)، کیت (ابزار/لوازم)، فنجان (پذیرایی).
- فاصله‌ی کلمه‌ی پیدا: `word-spacing: 0.08em` (قبلاً 0.16em؛ صاحب پروژه زیاد دانست).
- **لوگو نسخه‌ی «ج» (تأیید ۲۰۲۶-۱۲-۱۴):** حروف حدود ۱۸٪ ضخیم‌تر و «ل/ا/ز» جمع‌تر به سمت «مو»، نقطه‌ی «ز» مربع گوشه‌گرد، نخ کمی ضخیم‌تر؛ سوزن همان. `static/images/logo-needle.svg` و `-light.svg` در سایت و پنل. ساخته از روی لوگوی قبلی با shapely (buffer 0.32 + جابه‌جایی افقی). بسته‌ی گرافیست (خارج از git) هنوز لوگوی قبلی را دارد ← باید به‌روز شود.

## کارهای جاری
- [x] staging با کد GitHub و روش deploy (staging ← تأیید ← production) — ۲۰۲۶-۱۱-۲۹.
- [x] کارت‌های جمعه سیاه (بج قرمز تخفیف + ردیف قیمت با «… تومان کمتر») — روی سایت اصلی منتشر شد ۲۰۲۶-۱۱-۲۹.
- [x] صفحه اصلی جدید (۲۰۲۶-۱۱-۲۹/۳۰): موبایل همه دسته‌ها زیر هم (بدون تب)، شمارنده جمعه سیاه، نوار اعتماد زمردی (+۵۵,۰۰۰ دانشجو، +۱۱۰ دوره، +۴۰ مدرس)، کادر مشاوره، سوالات پرتکرار، نوار مینی مستر بنفش؛ دسکتاپ: شمارنده به‌جای بنر هدر تا پایان کمپین، نوار اعتماد بعد از ردیف اول، کادر مشاوره یک‌ردیفه، FAQ دوستونه. محتوا در `config/homeMobile.js` (تاریخ پایان کمپین: ۲۰۲۶-۱۲-۰۵ ۰۰:۰۰ تهران).
- [x] پایان کمپین جمعه سیاه: شمارنده‌ها خودکار (۲۰۲۶-۱۲-۰۵ ۰۰:۰۰)، قیمت‌ها با خاموش کردن کلید API + پاک کردن کش Go — ۲۰۲۶-۱۲-۰۴.
- [ ] **داشبورد فروش و مارکتینگ — خواسته‌ی نهایی‌شده (۲۰۲۶-۱۲-۰۶):** طرح اولیه فرستاده شد (`scratchpad/mock/sales.html` و `marketing.html`)؛ منتظر خروجی گرافانا (کوئری‌های فعلی) برای نهایی کردن.
  - **نقش «فروش»:** همه‌ی عدد و رقم‌ها (لید + خرید موفق/ناموفق + مبلغ فروش)، لیست کامل لیدها **با شماره**، ~~خروجی اکسل مجاز~~ (از ۲۰۲۶-۱۲-۰۸ اکسل فقط برای ادمین کامل)؛ ولی **هیچ ویرایش/حذفی** (نه پاسخ فرم، نه رکورد خرید). بازه‌های زمانی (امروز، دیروز، ۷/۳۰ روز، ماه، دلخواه). اعلان داخل پنل برای لید جدید و خرید موفق جدید.
  - **نقش «مارکتینگ»:** فقط‌خواندنی، **بدون شماره**، **بدون اکسل**؛ تعداد لید و فروش به تفکیک موضوع (فرم/دوره آنلاین) و منبع (utm).
  - لیدها = پاسخ فرم‌ها + خرید ناموفق/نیمه‌کاره‌ی دوره‌های آنلاین (`invoices` با `status` INIT/FAILED؛ SUCCEED = خرید موفق)، با برچسب عنوان دوره/فرم.
  - **سازنده‌ی لینک utm در پنل ادمین** (صاحب پروژه از این به بعد utm می‌زند) + ذخیره‌ی utm روی پاسخ فرم‌ها و خریدها برای گزارش «منبع لید».
  - نقش «view» (فقط GET) از قبل در `OnlyAdminMiddleWare` هست؛ نقش‌ها در `admin_profiles.role`.
  - **کاربران پنل (خواسته‌ی ۲۰۲۶-۱۲-۰۶):** صفحه‌ی «کاربران پنل» فقط برای ادمین کامل: افزودن با نام + موبایل + سطح (ادمین کامل `administrator` / فروش `sales` / مارکتینگ `marketing`)، تغییر سطح، حذف دسترسی (توکن‌ها باطل شوند؛ خودش و آخرین ادمین کامل حذف‌شدنی نیستند). ورود با همان کد پیامکی پنل. ⚠️ الان پنل فقط نقش `ADMIN-PROFILE` را راه می‌دهد (`middleware/admin.js`) و سرور (`OnlyAdminMiddleWare`) به هر نقش غیر از `view` **همه‌ی** API ادمین را می‌دهد → برای sales/marketing باید لیست سفید مسیرها در سرور گذاشته شود (پیش‌فرض: ممنوع).
  - **ساخته شد (۲۰۲۶-۱۲-۰۶، شاخه‌ی `form-builder`):** قدم ۱ «کاربران پنل» (API: جدول جدید `admin_staff`، `StaffController`، لیست سفید `config/panel_roles.php` در `OnlyAdminMiddleWare`؛ ادمین: `pages/staff.vue`، `middleware/role.js`، `utils/panel-roles.js`) — روی staging تأیید شد. قدم ۲ «پنل فروش» (API: `app/Services/Dashboard/SalesReportService.php` + `Admin/Dashboard/SalesDashboardController.php`، مسیرهای `admin/dashboard/sales/{summary,leads,leads/export,purchases,purchases/export,followup,feed}`؛ ادمین: `pages/sales/index.vue`، اعلان هر ۶۰ ثانیه `components/sales/SalesFeedWatcher.vue`). مارکتینگ هنوز صفحه‌ی موقت `/panel` دارد. «کاربران پنل» همراه پنل فروش روی سایت اصلی می‌رود.
  - **✅ منتشر شد روی سایت اصلی (۲۰۲۶-۱۲-۰۶):** API `5668f24` (بکاپ دیتابیس `/root/backup-amoozal-db-20261206.dump`، commit قبلی در `/root/api-commit-before-20261206.txt` = `7d95f0d`؛ migrationهای `2026_12_06_100000` و `2026_12_06_110000`)؛ ادمین `cae27cf` (dist قبلی ← `/srv/www/com.amoozal.admin/dist-prev-20261206`). برگشت ادمین: جابه‌جایی `dist` و `dist-prev-20261206`. دیتابیس staging فقط تا ۲۰۲۶-۱۰-۲۲ داده دارد (کپی قدیمی). بعدی: پنل مارکتینگ + سازنده‌ی لینک utm؛ گرافانا بعد از تأیید عددها خاموش شود.
  - **✅ قدم ۳ منتشر شد (۲۰۲۶-۱۲-۰۶):** پنل مارکتینگ (`pages/marketing/index.vue`، API `admin/dashboard/marketing/summary`) + لینک‌ساز utm (`pages/utm.vue`، API `admin/utm-link`، جدول `utm_links`) + ثبت منبع: سایت utm را ۳۰ روز در `localStorage` (`amz_utm`، `utils/utm.js`، `plugins/utm.client.js`) نگه می‌دارد و با خرید (`store/course.js` → `invoice/buy`) و ثبت فرم با کلید `utm` می‌فرستد؛ API با رویداد `created` مدل‌های `Invoice` و `FormSubmission` در جدول `utm_attributions` ذخیره می‌کند (بدون تغییر جدول `invoices`). بدون utm و با ارجاع از سایت دیگر ← همان سایت منبع (`referral`/`organic`). API `fdbb582` (بکاپ `/root/backup-amoozal-db-20261206b.dump`، commit قبلی در `/root/api-commit-before-20261206b.txt`)، سایت `f4f0454`، ادمین `5c827b0` (dist قبلی ← `dist-prev-20261206b`). «دوره‌ی قبل» در داشبورد = همان تعداد روز درست قبل از بازه (پیشنهاد مقایسه با سال قبل داده شد). دیسک ۹۱٪.
  - **بعدی — اتصال خودکار لیدها به CRM دیدار (خواسته‌ی ۲۰۲۶-۱۲-۰۶):** طرح پیشنهادی: هر لید (پاسخ فرم، مشاوره، خرید ناموفق با چند دقیقه تأخیر) ← جستجوی مخاطب با موبایل در دیدار ← ساخت/وصل مخاطب ← معامله در فانل/مرحله‌ی انتخاب‌شده در صفحه‌ی تنظیمات پنل؛ خرید موفق بعدی ← معامله «موفق»؛ صف با تلاش دوباره (جدول outbox)، وضعیت «رفت به دیدار» در پنل فروش. منتظر: مستندات API دیدار، لیست فانل/مرحله‌ها، مالک معامله، فیلدهای فعلی؛ کلید API را صاحب پروژه خودش در `.env` سرور می‌گذارد (نه در چت). بررسی شود: cron/صف روی سرور (`schedule:run`؟).
  - **✅ دیدار روشن شد روی سایت اصلی (۲۰۲۶-۱۲-۰۶):** API `f7b8112`؛ `.env` live: `DIDAR_API_KEY`، `DIDAR_SYNC_ENABLED=true`، `DIDAR_EXCLUDE_MOBILES` (شماره‌های همکاران: بهنام اسلامی، مریم رحیمی). بکاپ `.env`: `/root/env-api-before-didar-20261206` و `/root/env-api-before-didar-on-20261206`؛ بکاپ دیتابیس `/root/backup-amoozal-db-20261206c.dump`. ارسال ۳۰ روز گذشته: ۶۹ معامله در «دوره‌های آنلاین» (گزارش `/root/didar-backfill-30d.txt`). هر لیدی که کلمه‌ی «تست/test» دارد یا شماره‌اش در فهرست است `skipped` می‌شود. خاموش کردن: `DIDAR_SYNC_ENABLED=false`. API دیدار پاک کردن ندارد؛ برای برگرداندن، شناسه‌ی معامله‌ها در `didar_syncs.deal_id` هست. مخاطب تکراری: جستجو با همه‌ی شکل‌های شماره + `PersonSearch`. `php artisan didar:sync --retry-failed` خطاداها را از نو امتحان می‌کند. روی `form-builder` و هنوز منتشرنشده: `f9245f3` (ردیف تکراریِ یک لید skipped‌شده دیگر pending نمی‌ماند).
  - **ساخته شد (۲۰۲۶-۱۲-۰۶):** جدول `didar_syncs` (صف)، `app/Services/Didar/DidarSyncService.php`، دستور `php artisan didar:sync {--since=روز} {--dry-run}` (زمان‌بندی هر ۲ دقیقه با `--scheduled`، فقط وقتی `DIDAR_SYNC_ENABLED=true`؛ نیاز به cron `schedule:run` روی سرور)، تنظیمات `config/didar.php` (مالک پیش‌فرض: مریم رحیمی؛ فانل خرید ناموفق: دوره‌های آنلاین؛ حدس فانل فرم از عنوان: مینی/ترم/کارگاه). فانل هر فرم در `forms.settings.didar.pipeline_id` (خالی = ارسال نشود) ← کارت «فانل دیدار» در تنظیمات فرم‌ساز (API `admin/didar/pipelines`). پاسخ تکراری همان شخص به همان فرم ← همان معامله. پرداخت مرحله اول ← آخرین مرحله‌ی فانل؛ پرداخت کامل/خرید موفق ← Won (فقط مرحله و وضعیت عوض می‌شود، ویرایش‌های کارشناس می‌ماند). مبلغ‌ها تومان فرض شده (`DIDAR_PRICE_MULTIPLIER`). تست: `tests/Feature/DidarSyncTest.php`.
  - **✅ گزارش بر اساس محصول — منتشر شد روی سایت اصلی (۲۰۲۶-۱۲-۰۸):** API `ce763e3` (بکاپ `/root/backup-amoozal-db-20261208b.dump`، commit قبلی در `/root/api-commit-before-20261208b.txt`)، ادمین `f72e458` (dist قبلی ← `/srv/www/com.amoozal.admin/dist-prev-20261208`؛ برگشت: جابه‌جایی `dist` و `dist-prev-20261208`).
    - API: `app/Services/Dashboard/ProductReportService.php` (هر لید/خرید ← کد محصول: `course-`/`package-`/کد کاتالوگ دیدار برای کارگاه و دوره‌ی حضوری، `mini-…` مینی‌مستر، `form-<id>` بقیه؛ همه‌ی فرم‌های یک کارگاه یک محصول). مسیرها: `dashboard/marketing/products` و `dashboard/marketing/product?code=`؛ `dashboard/sales/products?since=`، `dashboard/sales/leads?product=&status=` (با `meta.status_counts`)، `leads/mobiles`، `leads/answers/{submission}`. تست: `tests/Feature/ProductReportTest.php`.
    - ادمین: صفحه‌ی `pages/marketing/products.vue` («گزارش محصول»: انتخاب محصول، لید/فرم/مشاوره، روند، منبع و کمپین، جدول همه‌ی محصولات)؛ تب «لیدها بر اساس محصول» در پنل فروش (`components/sales/ProductLeads.vue`: لیست محصولات با «X جدید» از آخرین بازدید — `localStorage` کلید `amz_sales_products_seen`؛ فیلتر وضعیت، کپی همه‌ی شماره‌ها، اکسل، دیدن پاسخ‌ها)؛ فیلتر محصول و ستون «منبع» در «همه‌ی لیدها»؛ بازه‌ی «ماه قبل» در `RangeBar`.
    - **قانون صاحب پروژه (۲۰۲۶-۱۲-۰۸): خروجی اکسل لیدها و خریدها فقط برای ادمین کامل** ← `config/panel_roles.php` بخش `deny` (`GET dashboard/sales/*/export` برای sales) + دکمه‌ها برای غیر ادمین مخفی. نیروی فروش «کپی همه‌ی شماره‌ها» را فقط برای یک محصول دارد (`leads/mobiles` بدون `product` برای sales ← 403).
    - **نشان «لید جدید» مارکتینگ:** عدد قرمز روی منوی «گزارش محصول» (`dashboard/marketing/new-leads?since=`، هر ۲ دقیقه در `Drawer.vue`) و «X جدید» کنار هر محصول در جدول (`products?since=` ← ستون `new`)؛ آخرین بازدید در `localStorage` کلید `amz_mk_products_seen`. فقط تعداد، بدون اسم و شماره.
    - **قانون صاحب پروژه (۲۰۲۶-۱۲-۰۸): هیچ عدد فروشی در پنل مارکتینگ نباشد** (نه مبلغ، نه تعداد خرید موفق، نه نرخ تبدیل) ← `MarketingDashboardController::stripSales` از همه‌ی پاسخ‌های مارکتینگ برمی‌دارد؛ لینک‌ساز utm فقط «خرید ناموفق» می‌شمارد. عدد فروش فقط در پنل فروش و ادمین کامل.
  - **بعداً (بعد از یکی کردن دو ادمین):** سیستم پیامک فردی/گروهی به لیدها و کاربران.
  - **گرافانا (روی همین سرور، `/var/lib/grafana/grafana.db`؛ داشبوردهای Sale، Sale Copy، Sale Copy Copy، sales reports — بیشترشان تکراری):** معیارهای فعلی که باید در داشبورد جدید باشند: جمع/تعداد فروش موفق (`invoices.status='SUCCEED'`) کل و به تفکیک بانکی (`type!='snappay'`) / اسنپ‌پی، پکیج (`source_type=App\Models\Cms\Package`)، تمدید با مدرک (`course_sell_types.type='extended_with_degree'`)، کارگاه (`App\Models\Workshop`)؛ ماهانه‌ی شمسی (تابع دیتابیسی `format_jalali`)؛ لیست خرید موفق (عنوان دوره/پکیج، نوع فروش، مدرس‌ها، کد تخفیف، درگاه، مبلغ، نام، موبایل، ایمیل، فیلتر دسته)؛ **خرید ناموفق بدون تکرار** (آخرین تلاش ناموفق هر کاربر برای هر محصول که بعداً خرید موفق نداشته = لید خرید)؛ کاربران جدید و کل کاربران؛ پایان دسترسی دوره (`student_courses.expired_at`) برای پیگیری تمدید؛ لینک دعوت تلگرام؛ جستجوهای سایت (`search_logs`)؛ پرداخت کارگاه‌های قدیمی (`temp_invoices` + `gateway_transactions`)؛ پیگیری پیامک‌های زمان‌بندی‌شده (`user_sms_schedulers`). پنل «foold» لیست شماره‌ی ثابت است (نیاز نیست). پرداخت‌های فرم (`form_payments`) در گرافانا نیست و باید به جمع فروش اضافه شود. گرافانا تا تأیید داشبورد جدید روشن می‌ماند.
  - حذف پاسخ فرم از پنل حالا برگشت‌پذیر است (soft delete، migration `2026_12_06_100000_add_soft_delete_to_form_submissions`، روی شاخه‌ی `form-builder` API، هنوز منتشر نشده).
- [ ] **داشبورد نیروی فروش (خواسته‌ی صاحب پروژه، ۲۰۲۶-۱۲-۰۵، بعد از فرم‌ساز):** فقط‌خواندنی؛ وقتی پنل را باز می‌کنند خودش (بدون دکمه/خروجی) نشان دهد چه کسانی چه فرمی پر کرده‌اند و چه کسانی پرداخت کرده‌اند/نکرده‌اند. دسترسی جدا برای کارشناس فروش (بدون امکان ویرایش/حذف). قبل از ساخت: طرح برای تأیید.
- [ ] **انتقال کلاس‌ها و کارگاه‌های حضوری از وردپرس (`amoozal.com/ws`) به پنل و سایت اصلی (خواسته‌ی ۲۰۲۶-۱۲-۰۸):** ساخته شد (۲۰۲۶-۱۲-۰۸، شاخه‌ی `form-builder` هر سه مخزن) ← نصب روی staging و تأیید صاحب پروژه.
  - **API:** migration `2026_12_09_100000_create_in_person_tables` (جدول‌های جدید `in_person_classes`، `in_person_sessions`، `in_person_locations`؛ فقط index، بدون foreign key به جدول‌های قدیمی). مدل‌ها `app/Models/InPerson/*`، منطق نمایش/وضعیت/قیمت/صندلی `app/Services/InPerson/InPersonPresenter.php`، تنظیمات `config/in_person.php` (آمار صفحه، `wp_base`). پنل: `admin/in-person` (CRUD + `duplicate` + `media`)، `admin/in-person-location`. عمومی: `GET public_v1/in-person` (`?limit=` و `with_archive=0`) و `public_v1/in-person/{slug}` (slug وردپرس هم پیدا می‌شود). تست: `tests/Feature/InPersonTest.php`.
  - **وضعیت خودکار:** برگزار شد (مهم‌تر از همه: دستی یا گذشتن آخرین جلسه) ← در حال برگزاری ← بسته (دستی) ← تکمیل ظرفیت ← بسته (مهلت؛ پیش‌فرض شب قبل از جلسه‌ی اول) ← پیش‌ثبت‌نام/ثبت‌نام زودهنگام (دستی) ← رو به اتمام (≤۳ صندلی یا ≤۲۰٪) ← باز. صندلی باقی‌مانده = ظرفیت − پاسخ‌های پرداخت‌شده‌ی فرم ثبت‌نام (`first_paid`/`paid`) − «صندلی پرشده‌ی دستی». قیمت از تنظیمات پرداخت فرم؛ اگر نبود `price_text`.
  - **import از وردپرس:** `php artisan in-person:import-wp --local --dry-run` (اول خشک، بعد بدون `--dry-run`؛ `--update` برای بازنویسی، `--only=<slug>`). `--local` وردپرس را از خود سرور (127.0.0.1) می‌خواند. عکس‌ها/ویدیوها دانلود نمی‌شوند؛ همان آدرس `wp-content/uploads` می‌ماند → بعد از بایگانی وردپرس، پوشه‌ی uploads باید سرو شود. فرم‌ها فقط اگر منتشرشده و هم‌اسم باشند خودکار وصل می‌شوند؛ بقیه لینک ثبت‌نام وردپرس به‌عنوان جایگزین (`register_url`) می‌ماند.
  - **redirect:** `php artisan in-person:redirects` تکه‌ی nginx (`/ws` ← `/in-person/`، هر `/ws/workshops/<slug>` ← `/in-person/<slug>`، بقیه‌ی `/ws/*` به‌جز uploads ← `/in-person/`) را چاپ می‌کند. **فقط بعد از تأیید و انتشار روی سایت اصلی** اعمال شود؛ اگر کانفیگ وردپرس `location ^~ /ws/` دارد، regexها اثر نمی‌کنند — قبلش چک شود. sitemap هم `in-person` را دارد.
  - **ادمین:** منوی «کلاس‌های حضوری» (`pages/in-person/index.vue` لیست + مکان‌ها، `pages/in-person/edit.vue?id=` پنج تب: اطلاعات و جلسه‌ها، ثبت‌نام و فرم، محتوا، عکس و ویدیو، سئو)، کامپوننت‌ها `components/in-person/*`، `utils/in-person.js`.
  - **سایت (طرح روشن تأییدشده ۲۰۲۶-۱۲-۰۹):** `pages/in-person/index.vue` (هاب: هیرو روشن + کادر «نزدیک‌ترین کلاس» با پوستر مربعی، آمار، تقویم دوهفته‌ای `components/in-person/IpCalendar.vue` (موبایل ۷ روز)، تب نوع + «فقط ثبت‌نام باز»، کارگاه‌های پیش رو، دوره‌های ترمیک، ویدیو نظرات `IpVideoTile.vue` (کلیک ← پخش)، «پیش‌ثبت‌نام دوره‌های بعدی»، مدرس‌ها با بیو، مشاوره، آرشیو فشرده)، `pages/in-person/_slug.vue` (هیرو: اطلاعات راست + پوستر مربعی ۴۰۰px، چهار خانه‌ی مدرس/تاریخ/مدت/مکان، کادر قیمت؛ نوار لنگر چسبان؛ «برای چه کسانی» با عکس دایره‌ای، ویژگی‌ها با آیکن، گالری ۸ عکس + «+N عکس دیگر»؛ کارت ثابت دسکتاپ، نوار پایین موبایل؛ SSR، og:image، JSON-LD، slug قدیمی ← 301)، کارت `IpCard.vue` (پوستر مربعی، قیمت + دکمه). صفحه‌ی اصلی: ردیف روشن `components/home/HomeInPersonRow.vue` بعد از اولین ردیف دوره‌ها (در `HomeCourses.vue`)؛ تایم‌لاین تیره حذف شد. در گریدها `minmax(0, 1fr)` بگذار (وگرنه ردیف‌های اسکرولی ستون را در موبایل پهن می‌کنند). آدرس API: `$inPersonApiUrl` (= `$formApiUrl`؛ روی staging ← staging-api؛ env `IN_PERSON_API_URL` برای آزمایش محلی). ردیف پل وردپرس (`HomeWorkshops`) از صفحه‌ی اصلی برداشته شد (فایل‌هایش هنوز هست). منو: «کلاس‌ها و کارگاه‌های حضوری» ← `/in-person`؛ مینی‌مستر ← `/in-person/fashion-marketing-mini-master`.
  - **اضافه‌شده (۲۰۲۶-۱۲-۰۹):** حالت `next` = «پیش‌ثبت‌نام دوره‌ی بعد» (دستی، یا خودکار وقتی حالت `pre` است و همه‌ی تاریخ‌ها گذشته) ← بدون تاریخ، دکمه «پیش‌ثبت‌نام رایگان»، در هاب بخش جدا (`data.next`). تنظیمات هاب در جدول `in_person_settings` (کلید `hub`: `videos`، `consult_form_id`، `teachers`) ← API `admin/in-person-hub` و دکمه‌ی «ویدیوها و تنظیمات صفحه» در پنل (`components/in-person/HubDialog.vue`). `php artisan in-person:import-wp --local --hub {--dry-run} {--update}` ویدیوهای نظرات و «معرفی اساتید» صفحه‌ی `/ws` را می‌خواند (مدرس‌ها همیشه، ویدیوها فقط اگر خالی یا با `--update`). کارت‌ها `dates` دارند (برای تقویم). «برای چه کسانی» `{text, image}` و ویژگی‌ها `{title, desc, image}` با عکس از وردپرس.
  - **قانون صاحب پروژه: هر دکمه‌ی ثبت‌نام/مشاوره (کارت، صفحه‌ی کارگاه، تایم‌لاین) به یک فرم از فرم‌ساز وصل است** — در پنل برای هر کلاس فرم ثبت‌نام (و فرم مشاوره‌ی اختیاری) انتخاب می‌شود؛ قیمت از تنظیمات پرداخت فرم، صندلی باقی‌مانده = ظرفیت − پرداخت موفق فرم، محصول دیدار و گزارش‌ها از همین اتصال. اگر نه فرم وصل است نه لینک جایگزین، دکمه «ثبت‌نام به‌زودی» (غیرفعال) است و در لیست پنل هشدار «فرم وصل نیست» می‌آید.
  - **آدرس:** `amoozal.com/in-person/` و `amoozal.com/in-person/<slug>` (همان slug وردپرس). **قانون صاحب پروژه (۲۰۲۶-۱۲-۰۸): همه‌ی لینک‌های وردپرس با redirect 301 به صفحه‌ی جدیدشان بروند تا سئو خراب نشود**؛ بعد از انتشار با curl چک شود.
  - **یک صفحه‌ی اصلی برای همه‌ی حضوری‌ها** (نه دو صفحه‌ی جدا برای کارگاه و دوره؛ فیلتر نوع در همان صفحه).
- [x] **شمارنده‌ی بالای سایت «کارگاه عملی استایلینگ — ادیشن حبرات» — منتشر شد روی سایت اصلی (۲۰۲۶-۱۲-۰۹، سایت `9380ce9`):** تنظیمات در `config/headerPromo.js` (عنوان، ادیشن، تاریخ، لینک `amoozal.com/ws/workshops/workshop-fashion-styling-closet/`، لوگو `static/images/promo/hobrat.png`، `startsAt`/`endsAt` = پایان ۲۵ آذر ۱۴۰۵ ۲۳:۵۹ تهران). کامپوننت `components/shared/PromoTopBar.vue` (طوسی `#414143` + نارنجی حبرات `#f15a29`)، شرط فعال بودن `utils/headerPromo.js`؛ در `Appbar.vue` قبل از جمعه سیاه و بنر پنل نشان داده می‌شود و بعد از مهلت خودکار پنهان می‌شود (بنر پنل برمی‌گردد). خاموش کردن زودتر: `enabled: false`. برای رویداد بعدی فقط همین فایل تنظیمات عوض شود. `layouts/default.vue` متغیر CSS `--amz-header` (ارتفاع هدر ثابت + نوار بالا) می‌دهد ← بخش‌های چسبان صفحه‌ها `top: var(--amz-header)` بگیرند (صفحه‌ی کارگاه حضوری روی `form-builder` اصلاح شد). نسخه‌ی قبلی: `/srv/www/com.amoozal-gh-prev`.
- [ ] پیشنهاد آینده: گالری «آثار دانشجویان» (نیاز به عکس از صاحب پروژه).
- [x] deploy امن API (live و staging متصل به GitHub) — ۲۰۲۶-۱۲-۰۴.
- [x] ادمین live و staging متصل به GitHub؛ staging-admin به staging-api وصل است — ۲۰۲۶-۱۲-۰۴.
- [ ] فرم‌ساز آموزال (بخش بالا) — قدم ۱ (جدول‌ها و API) روی شاخه‌ی `form-builder`؛ روی staging-api نصب شد و migration اجرا شد، API جواب می‌دهد (۲۰۲۶-۱۲-۰۴). staging-api الان روی شاخه‌ی `form-builder` است. قدم ۲ (فرم‌ساز پنل ادمین) روی شاخه‌ی `form-builder` مخزن `amoozal-admin` ساخته و محلی آزمایش شد (۲۰۲۶-۱۲-۰۴) ← نصب روی staging-admin و تأیید صاحب پروژه. قدم ۳ (صفحه‌ی فرم در سایت) روی شاخه‌ی `form-builder` مخزن `amoozal-site` ساخته و محلی آزمایش شد (۲۰۲۶-۱۲-۰۵) ← نصب روی staging. قدم ۴ (پرداخت و کد تخفیف) در هر سه مخزن ساخته و محلی آزمایش شد (۲۰۲۶-۱۲-۰۵) ← نصب روی staging و تأیید صاحب پروژه. **بعدی: داشبورد نیروی فروش (پایین).** عوض کردن رمز دیتابیس را صاحب پروژه به بعد موکول کرد (۲۰۲۶-۱۲-۰۴)؛ قبل از انتشار فرم‌ساز روی سایت اصلی یادآوری شود.
