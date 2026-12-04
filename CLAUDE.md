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
- **برگشت به نسخه‌ی قدیمی (قبل از GitHub):** `pm2 stop com.amoozal-gh && pm2 start com.amoozal && pm2 save` (pm2 `com.amoozal` = پوشه‌ی قدیمی، متوقف).
- staging قدیمی: pm2 `com.amoozal-staging` (متوقف)، پوشه `/srv/www/com.amoozal-staging`.
- اسکریپت‌های `package.json` از `set NODE_OPTIONS=...` (سینتکس ویندوز) استفاده می‌کنند و روی لینوکس اثر ندارد؛ build را با `NODE_OPTIONS=--openssl-legacy-provider npx nuxt build` اجرا کن.
- همه‌ی صفحات از API اصلی (`https://api.amoozal.ir`، در `plugins/dynamic-domain.js`) می‌خوانند؛ staging هم به دیتای واقعی وصل است.
- سرور اتصال‌های خارج از ایران را قطع می‌کند؛ Claude نمی‌تواند سایت را مستقیم باز کند → صاحب پروژه عکس می‌فرستد.

## روش انتشار API (amoozal-api) — از ۲۰۲۶-۱۲-۰۴
- سرور با کلید فقط‌خواندنی (`/root/.ssh/amoozal_api_deploy`، host alias `github-amoozal-api`) از GitHub می‌خواند. پوشه‌های live و staging هر دو git متصل به GitHub دارند؛ تاریخچه‌ی GitLab قدیمی در `.git-gitlab-old` داخل همان پوشه‌ها (کنار گذاشته، پاک نشده).
- **live:** `/srv/www/com.amoozal.api`، شاخه `main`. Laravel از php8.2-fpm (`web-server/public`)، Go با systemd `amoozal-go-api` (پورت 3001، `.env` داخل `go-server`). دیتابیس `amoozal`. تنظیمات Laravel کش نشده (`.env` مستقیم خوانده می‌شود).
- **staging:** `/srv/www/com.amoozal-staging.api` → `staging-api.amoozal.com`؛ Go: systemd `amoozal-staging-go-api` (پورت 3004). **دیتابیس جدا: `amoozal_staging`** (هم Laravel هم Go) → آزمایش روی staging به داده‌ی واقعی دست نمی‌زند. بکاپ کد قدیمی staging: `/root/backup-staging-api-20261204.tgz`.
- روند: شاخه‌ی کاری در GitHub ← روی staging: `git fetch && git reset --hard origin/<شاخه>` + `php artisan migrate --force` ← تأیید صاحب پروژه ← merge به `main` ← روی live: بکاپ دیتابیس (pg_dump) + ذخیره‌ی commit فعلی + `git pull --ff-only` + `php artisan migrate --force`.
- برگشت live: `git reset --hard <commit قبلی>` (+ rollback migration در صورت نیاز).
- migration معلق روی live (۲۰۲۶-۱۲-۰۴): `2026_10_19_021326_make_intro_video_arvan_uuid_nullable_in_courses_table` (فقط DROP NOT NULL، بی‌خطر؛ با اولین migrate اجرا می‌شود). روی staging: `2026_10_25_041916_create_auto_video_uploads_table`.
- `composer.lock` در git است؛ vendor روی سرور (در git نیست). اگر composer.lock عوض شد، `composer install --no-dev` لازم است.
- بررسی‌نشده: صف‌های supervisor (اگر worker به این پوشه‌ها وصل است، بعد از تغییر کد باید restart شود).

## روش انتشار پنل ادمین (amoozal-admin) — از ۲۰۲۶-۱۲-۰۴
- Nuxt با `ssr:false` و `target:'static'`؛ nginx فقط پوشه‌ی `dist` را سرو می‌کند. کلید فقط‌خواندنی: `/root/.ssh/amoozal_admin_deploy`، host alias `github-amoozal-admin`.
- **live:** `/srv/www/com.amoozal.admin` (admin.amoozal.ir)، شاخه `main`. **staging:** `/srv/www/com.amoozal-staging.admin` (staging-admin.amoozal.com). هر دو git متصل به GitHub؛ git قدیمی در `.git-gitlab-old`. بکاپ staging قدیمی: `/root/backup-staging-admin-20261204.tgz`.
- `plugins/dynamic-domain.js`: روی `staging-admin.*` به `https://staging-api.amoozal.com` وصل می‌شود (دیتابیس staging)؛ بقیه به `api.amoozal.ir`. چون این تصمیم در مرورگر گرفته می‌شود، **همان dist برای هر دو کار می‌کند**.
- ورود در staging: پیامک نمی‌آید؛ کد = سال+ماه میلادی (مثلاً دسامبر ۲۰۲۶ ← `2612`).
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
9. **staging-admin و staging-api عمومی‌اند** و کد ورود staging قابل حدس است (`APP_ENV=staging` ← کد = سال‌ماه میلادی، مثلاً `2612`؛ پیامک فرستاده نمی‌شود) در حالی که دیتابیس staging کپی داده‌ی واقعی است → محدود کردن staging با رمز (basic auth در nginx) یا IP.

## فرم‌ساز آموزال (جایگزین پرسلاین) — برنامه از ۲۰۲۶-۱۲-۰۴
- هدف: فرم‌های پیش‌ثبت‌نام/نظرسنجی داخل خود آموزال؛ هر کسی فرم را پر کند با موبایلش **کاربر سایت** هم می‌شود؛ اتصال به درگاه در صورت نیاز.
- ترتیب: (۰) deploy امن برای API و ادمین + عوض کردن رمز دیتابیس ← (۱) جدول‌ها و API در Laravel ← (۲) فرم‌ساز در پنل ادمین ← (۳) نمایش فرم در سایت ← (۴) آزمایش روی staging با یک فرم کارگاه ← جایگزینی لینک‌های پرسلاین.
- طرح تأییدشده (کاربر): هر صفحه یک سؤال، مینیمال، مشکی + سبز زمردی لوگو (`#3ad4a7`)، فونت ایران‌یکان، نوار پیشرفت، دکمه گرد مشکی. **بدون نوشته‌ی انگلیسی «AMOOZAL · FORM»**. صفحه شروع: عکس کارگاه، و اگر عکس نبود زمینه تیره ساده؛ عنوان کارگاه فارسی.
- ساخت کاربر: موبایل یک‌دست (09…) ← اگر کاربر هست وصل، نبود ساخته شود (users + student_profiles + user_profilizes). تأیید موبایل با کد پیامکی پیشنهاد شده.
- پرداخت: از `invoices` (source_type/source_id) و درگاه‌های فعلی (bank، snappay).
- تحلیل فرم‌های پرسلاین (۱۱۶ فرم، ۱۲۷۶ سؤال؛ ۶۱ فرم کارگاه). نوع سؤال‌ها در API پرسلاین (عدد ← معنی): 1 صفحه خوشامد، 2 متنی (نام/موبایل/ایمیل/کد تخفیف/متن بلند)، 3 چندگزینه‌ای (گاهی با عکس)، 4 چندگزینه‌ای چندانتخابی، 5 متن توضیحی (مثل توضیح پرداخت دومرحله‌ای)، 6 امتیازدهی (ستاره/طیف، گاهی ردیفی)، 7 امتیاز ۰ تا ۱۰، 8 گروه سؤال، 9 صفحه پایان (گاهی چندتا با شرط)، 10 لیست کشویی، 12 آپلود فایل (رزومه/پروژه)، 13 اتصال به درگاه.
- قابلیت‌های استفاده‌شده در پرسلاین: پرش شرطی، چند صفحه پایان، آوردن جواب قبلی در متن (`{{answer…}}` مثل اسم)، آزمون با نمره و قبولی/ردی (`computational_variable`)، کد تخفیف، پرداخت دومرحله‌ای (نصف هزینه).
- فایل ساختار فرم‌ها (بدون پاسخ‌ها) روی سرور: `/root/porsline_structure.json`.

## کارهای جاری
- [x] staging با کد GitHub و روش deploy (staging ← تأیید ← production) — ۲۰۲۶-۱۱-۲۹.
- [x] کارت‌های جمعه سیاه (بج قرمز تخفیف + ردیف قیمت با «… تومان کمتر») — روی سایت اصلی منتشر شد ۲۰۲۶-۱۱-۲۹.
- [x] صفحه اصلی جدید (۲۰۲۶-۱۱-۲۹/۳۰): موبایل همه دسته‌ها زیر هم (بدون تب)، شمارنده جمعه سیاه، نوار اعتماد زمردی (+۵۵,۰۰۰ دانشجو، +۱۱۰ دوره، +۴۰ مدرس)، کادر مشاوره، سوالات پرتکرار، نوار مینی مستر بنفش؛ دسکتاپ: شمارنده به‌جای بنر هدر تا پایان کمپین، نوار اعتماد بعد از ردیف اول، کادر مشاوره یک‌ردیفه، FAQ دوستونه. محتوا در `config/homeMobile.js` (تاریخ پایان کمپین: ۲۰۲۶-۱۲-۰۵ ۰۰:۰۰ تهران).
- [x] پایان کمپین جمعه سیاه: شمارنده‌ها خودکار (۲۰۲۶-۱۲-۰۵ ۰۰:۰۰)، قیمت‌ها با خاموش کردن کلید API + پاک کردن کش Go — ۲۰۲۶-۱۲-۰۴.
- [ ] پیشنهاد آینده: گالری «آثار دانشجویان» (نیاز به عکس از صاحب پروژه).
- [x] deploy امن API (live و staging متصل به GitHub) — ۲۰۲۶-۱۲-۰۴.
- [x] ادمین live و staging متصل به GitHub؛ staging-admin به staging-api وصل است — ۲۰۲۶-۱۲-۰۴.
- [ ] فرم‌ساز آموزال (بخش بالا) — **قدم بعدی: جدول‌ها و API فرم‌ساز روی شاخه‌ی `form-builder` و staging-api.** عوض کردن رمز دیتابیس را صاحب پروژه به بعد موکول کرد (۲۰۲۶-۱۲-۰۴)؛ قبل از انتشار فرم‌ساز روی سایت اصلی یادآوری شود.
