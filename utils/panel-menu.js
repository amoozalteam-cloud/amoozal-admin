// پنل یکپارچه (۲۰۲۶-۱۲-۱۴): منو، عنوان و توضیح هر صفحه، و راهنمای «این بخش کجای سایت است؟» همه از همین فایل.
// sketch = طرح کوچک کدام صفحه‌ی سایت (components/panel/SiteSketch.vue)، hl = بخش‌های پررنگ‌شده در آن طرح.
// صفحه‌ای که روی سایت دیده نمی‌شود sketch ندارد و فقط متن راهنما دارد.

export const MENU = [
  { items: [{ title: 'پیشخوان', path: '/', icon: 'mdi-view-dashboard-outline' }] },
  {
    title: 'گزارش‌ها',
    items: [
      { title: 'فروش و لیدها', path: '/sales', icon: 'mdi-chart-bar' },
      { title: 'مارکتینگ', path: '/marketing', icon: 'mdi-chart-donut' },
      { title: 'گزارش محصول', path: '/marketing/products', icon: 'mdi-package-variant' },
      { title: 'لینک‌ها و utm', path: '/utm', icon: 'mdi-link-variant' },
      { title: 'هیت‌مپ', path: '/heatmap', icon: 'mdi-gesture-tap' }
    ]
  },
  {
    title: 'محتوای سایت',
    items: [
      { title: 'صفحه‌ی اصلی', path: '/site-home', icon: 'mdi-home-outline' },
      { title: 'موضوع‌ها', path: '/topics', icon: 'mdi-view-grid-outline' },
      { title: 'دوره‌های صفحه‌ی اصلی', path: '/contents/album', icon: 'mdi-view-carousel-outline' },
      { title: 'هدرساز (نوار بالای سایت)', path: '/site-promo', icon: 'mdi-page-layout-header' },
      {
        key: 'banners',
        title: 'بنرهای لیست دوره‌ها',
        icon: 'mdi-image-outline',
        children: [
          { title: 'بنرهای ساختنی', path: '/site-banners' },
          { title: 'بنرهای عکسی', path: '/advertisement' }
        ]
      },
      {
        key: 'about',
        title: 'درباره‌ی ما',
        icon: 'mdi-account-group-outline',
        children: [
          { title: 'تیم آموزال', path: '/contents/teams' },
          { title: 'همکاران و برندها', path: '/contents/partners' }
        ]
      },
      { title: 'پیام‌های تماس با ما', path: '/contents/contact', icon: 'mdi-email-outline' }
    ]
  },
  {
    title: 'دوره‌های آنلاین',
    items: [
      { title: 'دوره‌ها', path: '/course', icon: 'mdi-play-box-outline' },
      { title: 'پکیج‌ها', path: '/package', icon: 'mdi-package-variant-closed' },
      {
        key: 'tree',
        title: 'دپارتمان‌ها و دسته‌ها',
        icon: 'mdi-file-tree-outline',
        children: [
          { title: 'دپارتمان‌ها', path: '/department' },
          { title: 'دسته‌ها', path: '/category' }
        ]
      },
      {
        key: 'learn',
        title: 'بانک محتوای دوره‌ها',
        icon: 'mdi-bookshelf',
        children: [
          { title: 'فصل‌ها', path: '/learn/season' },
          { title: 'ویدیوها', path: '/learn/video' },
          { title: 'مطالعه‌ها', path: '/learn/reading' },
          { title: 'امتحان‌ها', path: '/learn/exam' },
          { title: 'سؤال‌های امتحان', path: '/learn/question' },
          { title: 'ویژگی‌ها', path: '/learn/property' },
          { title: 'باکس‌های «چه فرقی…»', path: '/questionBox' },
          { title: 'سؤالات پرتکرار دوره', path: '/faq' },
          { title: 'تگ‌ها', path: '/learn/tags' }
        ]
      },
      { title: 'جلسه‌ی زنده', path: '/live', icon: 'mdi-broadcast' },
      { title: 'گزارش‌های مشکل', path: '/lesson-report', icon: 'mdi-flag-outline' }
    ]
  },
  {
    title: 'کلاس‌های حضوری',
    items: [
      { title: 'کلاس‌ها و کارگاه‌ها', path: '/in-person', icon: 'mdi-calendar-blank-outline' },
      { title: 'مکان‌ها', path: '/in-person?open=locations', icon: 'mdi-map-marker-outline' },
      { title: 'تنظیمات صفحه‌ی حضوری', path: '/in-person?open=hub', icon: 'mdi-cog-outline' }
    ]
  },
  {
    title: 'مشترک',
    items: [{ title: 'مدرس‌ها', path: '/teacher', icon: 'mdi-account-outline' }]
  },
  {
    title: 'ثبت‌نام و فروش',
    items: [
      { title: 'فرم‌ها', path: '/form', icon: 'mdi-file-document-outline' },
      { title: 'کدهای تخفیف', path: '/discount', icon: 'mdi-tag-outline' },
      { title: 'دانشجویان', path: '/student', icon: 'mdi-school-outline' },
      { title: 'دیدگاه‌ها', path: '/comments', icon: 'mdi-comment-outline' },
      { title: 'نظرسنجی‌ها', path: '/survey', icon: 'mdi-poll' }
    ]
  },
  {
    title: 'تنظیمات',
    items: [
      { title: 'کاربران پنل', path: '/staff', icon: 'mdi-account-key-outline' },
      {
        key: 'old',
        title: 'بایگانی سایت قدیمی',
        icon: 'mdi-archive-outline',
        old: true,
        children: [
          { title: 'اسلایدر', path: '/contents/slider' },
          { title: 'بنرهای قدیمی', path: '/contents/banner' },
          { title: 'سخن همکاران', path: '/contents/teacherQuote' },
          { title: 'پارالل‌ها', path: '/contents/parallel' }
        ]
      }
    ]
  }
];

const OLD = {
  sketch: null,
  where: 'فقط در ظاهر قدیمی سایت (سایت فعلی) دیده می‌شود و در سایت جدید جایی ندارد.',
  note: 'بعد از رفتن ظاهر جدید روی سایت اصلی، این بخش از پنل برداشته می‌شود؛ تا آن موقع تغییرش لازم نیست.'
};
const BANK = (what) => ({
  sketch: 'course',
  hl: ['syllabus'],
  where: `${what} در «بانک محتوا» یک بار ساخته می‌شود و بعد به دوره‌ها وصل می‌شود.`,
  changes: ['ساخت و ویرایش، بدون وصل شدن خودکار به دوره', 'وصل کردن به دوره از فرم همان دوره'],
  note: 'به‌زودی این کارها داخل صفحه‌ی خود دوره (تب «سرفصل‌ها و ویدیوها») انجام می‌شود.'
});
const COURSE_SUB = (title, desc, hl) => ({
  group: 'دوره‌های آنلاین / دوره‌ها',
  title,
  desc,
  guide: { sketch: 'course', hl, where: 'صفحه‌ی همان دوره در سایت.' }
});

// عنوان، توضیح و راهنمای هر صفحه. کلید = مسیر صفحه (بدون ?).
export const PAGES = {
  '/': { title: 'پیشخوان', desc: 'وضعیت سایت و میان‌بر بخش‌ها', head: false },
  '/sales': {
    group: 'گزارش‌ها',
    title: 'فروش و لیدها',
    desc: 'خریدها، لیدها و پیگیری فروش در بازه‌ی دلخواه',
    guide: { where: 'فقط در پنل؛ روی سایت دیده نمی‌شود.', note: 'لید = پاسخ فرم یا خرید ناتمام دوره‌ی آنلاین.' }
  },
  '/marketing': {
    group: 'گزارش‌ها',
    title: 'مارکتینگ',
    desc: 'تعداد لید و فروش به تفکیک موضوع و منبع',
    guide: { where: 'فقط در پنل.', note: 'منبع هر لید از لینک‌های utm خوانده می‌شود.' }
  },
  '/marketing/products': { group: 'گزارش‌ها', title: 'گزارش محصول', desc: 'لیدهای هر دوره، کلاس و فرم' },
  '/lesson-report': {
    group: 'دوره‌های آنلاین',
    title: 'گزارش‌های مشکل جلسه‌ها',
    desc: 'مشکل‌هایی که دانشجوها هنگام دیدن جلسه‌ها گزارش داده‌اند',
    guide: {
      where: 'در پنل دانشجو، بالای هر جلسه‌ی ویدیویی دکمه‌ی «گزارش مشکل».',
      changes: [
        'نوع مشکل، توضیح دانشجو، دقیقه‌ی ویدیو، دستگاه و کیفیت پخش',
        'وضعیت هر گزارش: تازه، در حال بررسی، حل شد',
        'یادداشت داخلی که فقط ادمین می‌بیند'
      ],
      note: 'عدد کنار منو = گزارش‌های تازه. گزارش پاک نمی‌شود؛ فقط وضعیتش عوض می‌شود. یک دانشجو برای یک جلسه حداکثر ۳ گزارش در روز می‌فرستد.'
    }
  },
  '/heatmap': {
    group: 'گزارش‌ها',
    title: 'هیت‌مپ',
    desc: 'کاربران روی هر صفحه‌ی سایت کجا کلیک می‌کنند و تا کجا پایین می‌روند',
    guide: {
      where: 'فقط در پنل؛ روی سایت چیزی دیده نمی‌شود.',
      changes: [
        '«کلیک‌ها»: هرچه رنگ قرمزتر، کلیک بیشتر؛ صفحه‌ی امروز سایت زیر لایه‌ی رنگی نشان داده می‌شود و می‌شود داخلش اسکرول کرد',
        '«اسکرول»: چند درصد کاربران به هر بخش صفحه رسیده‌اند',
        'موبایل و دسکتاپ جدا شمرده می‌شوند'
      ],
      note: 'هیچ اطلاعات شخصی (کاربر، IP، متن تایپ‌شده) ذخیره نمی‌شود. داده از روز نصب جمع می‌شود. اگر صفحه از آن موقع عوض شده باشد، جای لکه‌ها ممکن است کمی جابه‌جا باشد.'
    }
  },
  '/utm': {
    group: 'گزارش‌ها',
    title: 'لینک‌ها و utm',
    desc: 'آدرس همه‌ی صفحه‌های سایت، لینک‌ساز utm و لینک کوتاه با تعداد کلیک',
    guide: {
      where: 'لینک کوتاه یا لینک utm را در استوری، پیامک، بیو یا تبلیغ بگذار.',
      changes: [
        '«صفحه‌های سایت»: آدرس هر دوره، کلاس، فرم و موضوع خودکار اینجاست؛ «کوتاهش کن» لینک کوتاه می‌سازد و کپی می‌کند',
        '«لینک‌های utm»: کلیک = ورود به سایت با همان لینک (از ۲۵ آذر ۱۴۰۵)؛ لید = پاسخ فرم با همان منبع',
        '«لینک‌های کوتاه»: لینک‌های پنل قبلی هم اینجاست و کار می‌کنند؛ حذف لینک کوتاه آن را از کار می‌اندازد'
      ],
      note: 'سایت منبع (utm) را ۳۰ روز نگه می‌دارد. لینک کوتاه شکل api.amoozal.ir/p/XXXXXX دارد.'
    }
  },

  '/site-home': {
    group: 'محتوای سایت',
    title: 'صفحه‌ی اصلی',
    desc: 'متن، عکس و ترتیب بخش‌های صفحه‌ی اصلی. خانه‌ی خالی یعنی همان متن پیش‌فرض سایت.',
    guide: {
      sketch: 'home',
      hl: ['hero'],
      url: '/?preview=1',
      where: 'بالای صفحه‌ی اصلی؛ اولین چیزی که بازدیدکننده می‌بیند.',
      changes: ['شکل بالای صفحه: فلش یا اسلایدی', 'پوسترهای اسلایدر و لینک هر کدام', 'متن و دکمه‌های حالت فلش'],
      sizes: ['پوستر دسکتاپ ۱۹۲۰×۷۶۸', 'پوستر موبایل ۱۰۸۰×۶۰۸', 'بدون متن ریز روی عکس']
    },
    // راهنمای هر تب (به همان ترتیب تب‌های صفحه)
    tabs: [
      null,
      {
        hl: ['stats'],
        where: 'نوار عددهای زیر بالای صفحه (دانشجو، دوره، مدرس).',
        changes: ['هر عدد و توضیح کوتاهش'],
        sizes: [],
        note: 'جداکننده‌ی هزارگان «,» است؛ مثل ۵۵,۰۰۰.'
      },
      {
        hl: ['paths'],
        where: 'بخش «از کجا شروع کنی؟» صفحه‌ی اصلی؛ هر کارت به صفحه‌ی همان موضوع می‌رود.',
        changes: [
          'عنوان و عکس هر موضوع',
          'دسته‌ی آنلاینی که هر موضوع به آن وصل است (کاشی‌های فضای آنلاین هم از همین می‌خوانند)'
        ],
        sizes: ['عکس عمودی ۳:۴، حداقل ۹۰۰×۱۲۰۰'],
        note: 'اگر دسته انتخاب نشود، سایت از روی اسم دسته‌ها حدس می‌زند.'
      },
      {
        hl: ['mini'],
        where: 'بخش مشکی مینی‌مستر صفحه‌ی اصلی.',
        changes: ['عنوان، متن و دکمه', 'عکس (اگر خالی باشد عکس خود کلاس مینی‌مستر)'],
        sizes: ['عکس افقی ۱۶۰۰×۹۰۰']
      },
      {
        hl: ['inperson', 'online', 'paths', 'mini'],
        where: 'ترتیب و نمایش بخش‌های صفحه‌ی اصلی.',
        changes: ['جابه‌جایی یا پنهان کردن بخش‌ها', 'چیدمان «۴تایی» یا «یک ردیف» روی کامپیوتر'],
        sizes: [],
        note: 'در حالت ۴تایی فقط ردیف کامل نشان داده می‌شود.'
      },
      {
        hl: ['consult'],
        where: 'کادر «نمی‌دانی از کجا شروع کنی؟» نزدیک پایین صفحه‌ی اصلی.',
        changes: ['متن کادر و دکمه'],
        sizes: [],
        note: 'فرم دکمه‌ی «مشاوره‌ی رایگان» کل سایت (هدر کنار منو، همین کادر، صفحه‌ی حضوری) همین‌جا انتخاب می‌شود.'
      },
      {
        hl: ['teachers'],
        where: 'بخش مدرس‌های صفحه‌ی اصلی و صفحه‌ی کلاس‌های حضوری (تا ۱۲ نفر؛ صفحه‌ی اصلی ۶ تا و بقیه با فلش).',
        changes: ['خودکار یا انتخاب دستی', 'کدام مدرس‌ها و به چه ترتیبی'],
        sizes: []
      },
      { hl: ['faq'], where: 'سؤالات پرتکرار پایین صفحه‌ی اصلی.', changes: ['سؤال‌ها، جواب‌ها و ترتیبشان'], sizes: [] }
    ]
  },
  '/contents/album': {
    group: 'محتوای سایت',
    title: 'دوره‌های صفحه‌ی اصلی',
    desc: 'فهرست‌های دوره (آلبوم) که در بخش «دوره‌های جدید آنلاین» صفحه‌ی اصلی می‌آیند',
    guide: {
      sketch: 'home',
      hl: ['online'],
      url: '/?preview=1',
      where: 'بخش «دوره‌های جدید آنلاین» صفحه‌ی اصلی. هر آلبوم منتشرشده یک دکمه‌ی فیلتر بالای کارت‌ها می‌شود.',
      changes: ['دوره‌ها و پکیج‌های هر آلبوم و ترتیبشان', 'منتشر بودن یا نبودن آلبوم'],
      note: 'روی کامپیوتر فقط ردیف کامل نشان داده می‌شود (۴ یا ۸ کارت).'
    }
  },
  '/site-promo': {
    group: 'محتوای سایت',
    title: 'هدرساز',
    desc: 'نوار باریک بالای همه‌ی صفحه‌ها برای رویداد، کارگاه یا اطلاعیه؛ چند نوار با زمان‌بندی',
    guide: {
      sketch: 'home',
      hl: ['promo'],
      url: '/?preview=1',
      where: 'بالای همه‌ی صفحه‌های سایت، بالاتر از منو.',
      changes: [
        'نوع نوار: متنی، عکس + نوشته، فقط عکس',
        'عنوان، زیرعنوان، دکمه، لینک و لوگو',
        'شمارنده (اختیاری) و بازه‌ی نمایش؛ نوار بعدی خودکار جایش می‌آید',
        'رنگ‌ها: ترکیب‌های آماده‌ی سایت یا رنگ لوگو'
      ],
      sizes: [
        'لوگو: PNG شفاف، ارتفاع حداقل ۶۰',
        'عکس پشت نوار: افقی، حداقل ۱۹۲۰ عرض',
        'فقط عکس: دسکتاپ ۱۹۲۰×۶۴، موبایل ۷۵۰×۱۲۰'
      ],
      note: 'بعد از اولین ذخیره، بنر عکسی قدیمی بالای سایت دیگر نشان داده نمی‌شود.'
    }
  },
  '/site-banners': {
    group: 'محتوای سایت / بنرهای لیست دوره‌ها',
    title: 'بنرهای ساختنی',
    desc: 'بنرهای متنی که لابه‌لای کارت‌های لیست دوره‌ها می‌آیند',
    guide: {
      sketch: 'list',
      hl: ['banner'],
      url: '/course-list?preview=1',
      where: 'لیست دوره‌های آنلاین، بعد از ردیف چندم کارت‌ها.',
      changes: ['سبک (مشکی، نارنجی، روشن)، متن و دکمه', 'بعد از ردیف چندم و در کدام دسته‌ها', 'بازه‌ی نمایش'],
      note: 'نارنجی فقط برای تخفیف، ظرفیت محدود و شمارنده.'
    }
  },
  '/advertisement': {
    group: 'محتوای سایت / بنرهای لیست دوره‌ها',
    title: 'بنرهای عکسی',
    desc: 'بنرهای عکسی آماده که لابه‌لای کارت‌های یک دپارتمان می‌آیند',
    guide: {
      sketch: 'list',
      hl: ['banner'],
      url: '/course-list?preview=1',
      where: 'لیست دوره‌های همان دپارتمان، سرتاسری میان کارت‌ها.',
      sizes: ['دسکتاپ ۱۶۰۰×۲۶۰', 'موبایل جدا (اختیاری)']
    }
  },
  '/contents/teams': {
    group: 'محتوای سایت / درباره‌ی ما',
    title: 'تیم آموزال',
    desc: 'اعضای تیم در صفحه‌ی درباره‌ی ما',
    guide: {
      sketch: 'about',
      hl: ['team'],
      url: '/about?preview=1',
      where: 'بخش «تیم آموزال» صفحه‌ی درباره‌ی ما.',
      sizes: ['عکس مربع، حداقل ۶۰۰×۶۰۰']
    }
  },
  '/contents/partners': {
    group: 'محتوای سایت / درباره‌ی ما',
    title: 'همکاران و برندها',
    desc: 'لوگوی برندها و مجموعه‌های همکار',
    guide: {
      sketch: 'about',
      hl: ['partners'],
      url: '/about?preview=1',
      where: 'بخش همکاران صفحه‌ی درباره‌ی ما.',
      sizes: ['لوگو با زمینه‌ی شفاف (PNG)']
    }
  },
  '/contents/contact': {
    group: 'محتوای سایت',
    title: 'پیام‌های تماس با ما',
    desc: 'پیام‌هایی که از فرم صفحه‌ی تماس با ما فرستاده شده',
    guide: { sketch: 'contact', hl: ['form'], url: '/contact?preview=1', where: 'فرم پایین صفحه‌ی تماس با ما.' }
  },

  '/course': {
    group: 'دوره‌های آنلاین',
    title: 'دوره‌ها',
    desc: 'همه‌ی دوره‌های آنلاین؛ از منوی هر ردیف به سرفصل، قیمت، ویدیوی نمونه و دانشجویان برو',
    guide: {
      sketch: 'course',
      hl: ['hero', 'about'],
      url: '/course-list?preview=1',
      where: 'صفحه‌ی هر دوره و کارت آن در همه‌ی لیست‌ها.',
      changes: ['عنوان، دسته، سطح و مدرس', 'پوستر کارت و کاور صفحه', 'متن‌ها و سرفصل‌ها'],
      sizes: ['پوستر کارت: مربع ۱۰۸۰×۱۰۸۰'],
      note: 'سطح دوره ترتیب آن را در صفحه‌ی موضوع تعیین می‌کند (مقدماتی اول).'
    }
  },
  '/topics': { group: 'محتوای سایت', title: 'موضوع‌ها', head: false },
  '/course/edit': { group: 'دوره‌های آنلاین / دوره‌ها', title: 'دوره', head: false },
  '/package/edit': { group: 'دوره‌های آنلاین / پکیج‌ها', title: 'پکیج', head: false },
  '/course/sell-type': COURSE_SUB('ثبت‌نام و قیمت دوره', 'نوع‌های ثبت‌نام (با مدرک، بدون مدرک، تمدید) و قیمت هر کدام', [
    'register'
  ]),
  '/course/video': COURSE_SUB('ویدیوهای نمونه‌ی دوره', 'ویدیوهای رایگانی که همه می‌توانند ببینند', ['samples']),
  '/course/portfolio': COURSE_SUB('کار هنرجوها', 'نمونه‌کار هنرجوهای این دوره', ['works']),
  '/course/student': {
    group: 'دوره‌های آنلاین / دوره‌ها',
    title: 'دانشجویان دوره',
    desc: 'ثبت‌نام‌شده‌ها، وضعیت و دسترسی',
    guide: { where: 'فقط در پنل.' }
  },
  '/course/invite': {
    group: 'دوره‌های آنلاین / دوره‌ها',
    title: 'دعوت‌های دوره',
    desc: 'لینک دعوت گروه پشتیبانی',
    guide: { where: 'در «دوره‌های من» دانشجو، دکمه‌ی گروه پشتیبانی.' }
  },
  '/course/package': {
    group: 'دوره‌های آنلاین / دوره‌ها',
    title: 'پکیج‌های این دوره',
    desc: 'پکیج‌هایی که این دوره در آن‌هاست'
  },
  '/package': {
    group: 'دوره‌های آنلاین',
    title: 'پکیج‌ها',
    desc: 'چند دوره‌ی مرتبط به ترتیب پیشنهادی، با یک ثبت‌نام',
    guide: {
      sketch: 'topic',
      hl: ['start'],
      url: '/course-list?packages=1&preview=1',
      where: 'صفحه‌ی هر پکیج، بخش «پکیج‌ها»ی فضای آنلاین، و کادر «پیشنهاد ما برای شروع» در صفحه‌ی موضوع.',
      changes: ['دوره‌های پکیج و ترتیبشان', 'گام‌های «مسیر یادگیری»', 'قیمت پکیج'],
      note: 'اولین پکیج هر دسته، «پیشنهاد ما برای شروع» صفحه‌ی همان موضوع می‌شود. در صفحه‌ی پکیج قیمت جداگانه‌ی دوره‌ها نشان داده نمی‌شود.'
    }
  },
  '/package/steps': {
    group: 'دوره‌های آنلاین / پکیج‌ها',
    title: 'مسیر یادگیری پکیج',
    desc: 'گام‌های پکیج به ترتیب',
    guide: {
      sketch: 'topic',
      hl: ['start'],
      where: 'بخش «مسیر یادگیری» صفحه‌ی پکیج و قدم‌های کادر «پیشنهاد ما برای شروع».'
    }
  },
  '/package/video': {
    group: 'دوره‌های آنلاین / پکیج‌ها',
    title: 'ویدیوهای نمونه‌ی پکیج',
    desc: 'ویدیوهای رایگان پکیج'
  },
  '/department': {
    group: 'دوره‌های آنلاین / دپارتمان‌ها و دسته‌ها',
    title: 'دپارتمان‌ها',
    desc: 'گروه‌های اصلی دوره‌های آنلاین (طراحی لباس، تصویرسازی، …)',
    guide: {
      sketch: 'list',
      hl: ['filters'],
      url: '/course-list?preview=1',
      where: 'دکمه‌های فیلتر لیست دوره‌ها و آدرس هر دسته (amoozal.com/course-list/<آدرس>).',
      note: 'آدرس دپارتمان را عوض نکن؛ لینک‌های گوگل به آن وابسته‌اند. دسته‌های غیرفشن کم‌رنگ و آخر نشان داده می‌شوند.'
    }
  },
  '/category': {
    group: 'دوره‌های آنلاین / دپارتمان‌ها و دسته‌ها',
    title: 'دسته‌ها',
    desc: 'زیرگروه‌های دپارتمان‌ها',
    guide: { sketch: 'list', hl: ['filters'], where: 'برچسب دسته روی کارت دوره و فیلتر لیست.' }
  },
  '/learn/season': {
    group: 'دوره‌های آنلاین / بانک محتوا',
    title: 'فصل‌ها',
    desc: 'فصل‌های دوره‌ها',
    guide: BANK('فصل')
  },
  '/learn/video': {
    group: 'دوره‌های آنلاین / بانک محتوا',
    title: 'ویدیوها',
    desc: 'ویدیوی جلسه‌ها',
    guide: BANK('ویدیو')
  },
  '/learn/reading': {
    group: 'دوره‌های آنلاین / بانک محتوا',
    title: 'مطالعه‌ها',
    desc: 'متن‌ها و فایل‌های جلسه‌ها',
    guide: BANK('مطالعه')
  },
  '/learn/exam': {
    group: 'دوره‌های آنلاین / بانک محتوا',
    title: 'امتحان‌ها',
    desc: 'امتحان پایان فصل یا دوره',
    guide: BANK('امتحان')
  },
  '/learn/question': {
    group: 'دوره‌های آنلاین / بانک محتوا',
    title: 'سؤال‌های امتحان',
    desc: 'سؤال‌ها و گزینه‌های امتحان‌ها',
    guide: BANK('سؤال')
  },
  '/learn/property': {
    group: 'دوره‌های آنلاین / بانک محتوا',
    title: 'ویژگی‌ها',
    desc: 'خانه‌های کوتاه بالای صفحه‌ی دوره (مدت، پروژه، …)',
    guide: {
      sketch: 'course',
      hl: ['hero'],
      where: 'نوار خانه‌های کوچک بالای صفحه‌ی دوره.',
      note: 'آیکن هر ویژگی خودکار از روی عنوانش انتخاب می‌شود.'
    }
  },
  '/questionBox': {
    group: 'دوره‌های آنلاین / بانک محتوا',
    title: 'باکس‌های «چه فرقی…»',
    desc: 'کادرهای توضیحی که به دوره و پکیج وصل می‌شوند',
    guide: { sketch: 'course', hl: ['about'], where: 'بخش «چه فرقی…» صفحه‌ی دوره و پکیج.' }
  },
  '/faq': {
    group: 'دوره‌های آنلاین / بانک محتوا',
    title: 'سؤالات پرتکرار دوره',
    desc: 'سؤال و جواب‌هایی که به دوره‌ها وصل می‌شوند',
    guide: { sketch: 'course', hl: ['faq'], where: 'بخش سؤالات صفحه‌ی دوره.' }
  },
  '/learn/tags': {
    group: 'دوره‌های آنلاین / بانک محتوا',
    title: 'تگ‌ها',
    desc: 'برچسب‌های جستجو',
    guide: { where: 'در جستجوی سایت استفاده می‌شود؛ جایی نمایش داده نمی‌شود.' }
  },
  '/live': {
    group: 'دوره‌های آنلاین',
    title: 'جلسه‌ی زنده',
    desc: 'جلسه‌های زنده‌ی دوره‌ها',
    guide: { where: 'در «دوره‌های من» دانشجوهای همان دوره.' }
  },

  '/in-person': {
    group: 'کلاس‌های حضوری',
    title: 'کلاس‌ها و کارگاه‌ها',
    desc: 'همه‌ی کلاس‌ها، کارگاه‌ها و دوره‌های حضوری',
    guide: {
      sketch: 'inperson',
      hl: ['calendar', 'cards'],
      url: '/in-person?preview=1',
      where: 'صفحه‌ی حضوری‌ها، صفحه‌ی هر کلاس، بخش «در حال ثبت‌نام» صفحه‌ی اصلی و صفحه‌ی موضوع همان کلاس.',
      changes: ['تاریخ‌ها، قیمت (از فرم) و صندلی‌ها', 'موضوع کلاس (صفحه‌ی موضوع)', 'فرم ثبت‌نام'],
      sizes: ['پوستر مربع ۱۰۸۰×۱۰۸۰'],
      note: 'هر دکمه‌ی ثبت‌نام باید به یک فرم وصل باشد؛ کلاس بدون فرم «ثبت‌نام به‌زودی» نشان می‌دهد.'
    }
  },
  '/in-person/edit': { group: 'کلاس‌های حضوری / کلاس‌ها و کارگاه‌ها', title: 'ویرایش کلاس', head: false },

  '/teacher': {
    group: 'مشترک',
    title: 'مدرس‌ها',
    desc: 'مدرس‌های دوره‌های آنلاین و کلاس‌های حضوری',
    guide: {
      sketch: 'course',
      hl: ['teachers'],
      where: 'بخش مدرس صفحه‌ی دوره و پکیج، و اسم مدرس روی کارت‌ها.',
      sizes: ['عکس مربع، حداقل ۶۰۰×۶۰۰']
    }
  },

  '/form': {
    group: 'ثبت‌نام و فروش',
    title: 'فرم‌ها',
    desc: 'فرم‌های ثبت‌نام، پیش‌ثبت‌نام، مشاوره و نظرسنجی',
    guide: {
      sketch: 'form',
      hl: ['form'],
      where: 'amoozal.com/form/<آدرس فرم> و دکمه‌های ثبت‌نام و مشاوره‌ی کلاس‌ها.',
      changes: ['سؤال‌ها و پرش شرطی', 'قیمت، پرداخت دومرحله‌ای و درگاه', 'متن صفحه‌ی پایان'],
      note: 'هر کسی فرم را پر کند با شماره‌اش کاربر سایت هم می‌شود.'
    }
  },
  '/form/edit': { group: 'ثبت‌نام و فروش / فرم‌ها', title: 'ویرایش فرم', head: false },
  '/form/responses': { group: 'ثبت‌نام و فروش / فرم‌ها', title: 'پاسخ‌های فرم', head: false },
  '/discount': {
    group: 'ثبت‌نام و فروش',
    title: 'کدهای تخفیف',
    desc: 'کدهای تخفیف دوره، پکیج، دسته و فرم',
    guide: {
      where: 'هنگام خرید دوره یا در صفحه‌ی پرداخت فرم وارد می‌شود.',
      note: 'برای فرم، نوع محصول را «فرم» انتخاب کن.'
    }
  },
  '/student': {
    group: 'ثبت‌نام و فروش',
    title: 'دانشجویان',
    desc: 'کاربرهای سایت و دوره‌هایشان',
    guide: { where: 'فقط در پنل.' }
  },
  '/comments': {
    group: 'ثبت‌نام و فروش',
    title: 'دیدگاه‌ها',
    desc: 'نظرهای کاربران درباره‌ی دوره‌ها',
    guide: { where: 'در صفحه‌ی دوره (ظاهر قدیمی).' }
  },
  '/survey': {
    group: 'ثبت‌نام و فروش',
    title: 'نظرسنجی‌ها',
    desc: 'نظرسنجی‌های پایان دوره',
    guide: { where: 'در «دوره‌های من» دانشجو.' }
  },

  '/staff': {
    group: 'تنظیمات',
    title: 'کاربران پنل',
    desc: 'چه کسانی وارد پنل می‌شوند و چه چیزی می‌بینند',
    guide: {
      where: 'فقط در پنل.',
      changes: ['ادمین کامل: همه‌چیز', 'فروش: گزارش فروش و لیدها', 'مارکتینگ: آمار بدون شماره']
    }
  },
  '/contents/slider': { group: 'تنظیمات / بایگانی سایت قدیمی', title: 'اسلایدر (قدیمی)', guide: OLD },
  '/contents/banner': { group: 'تنظیمات / بایگانی سایت قدیمی', title: 'بنرهای قدیمی', guide: OLD },
  '/contents/teacherQuote': { group: 'تنظیمات / بایگانی سایت قدیمی', title: 'سخن همکاران (قدیمی)', guide: OLD },
  '/contents/parallel': { group: 'تنظیمات / بایگانی سایت قدیمی', title: 'پارالل‌ها (قدیمی)', guide: OLD }
};

export function pageMeta(path) {
  const p = (path || '/').replace(/\/$/, '') || '/';
  return PAGES[p] || null;
}

// همه‌ی صفحه‌های منو، تخت (برای جستجوی Ctrl+K)
export function flatMenu(menu = MENU) {
  const out = [];
  menu.forEach((s) =>
    s.items.forEach((it) => {
      if (it.children)
        it.children.forEach((c) => out.push({ ...c, group: [s.title, it.title].filter(Boolean).join(' / ') }));
      else out.push({ ...it, group: s.title || '' });
    })
  );
  return out;
}

// «نقشه‌ی سایت» پیشخوان: هر صفحه‌ی سایت و اینکه هر قسمتش از کجای پنل عوض می‌شود.
// k = بخش همان طرح در sketches.js (با بردن موس روی ردیف، همان بخش در طرح سبز می‌شود)
export const SITE_MAP = [
  {
    title: 'صفحه‌ی اصلی',
    sketch: 'home',
    parts: [
      { t: 'بالای صفحه و پوسترها', to: '/site-home', k: 'hero' },
      { t: 'از کجا شروع کنی؟', to: '/site-home?tab=paths', k: 'paths' },
      { t: 'در حال ثبت‌نام', to: '/in-person', k: 'inperson' },
      { t: 'دوره‌های جدید آنلاین', to: '/contents/album', k: 'online' },
      { t: 'نوار بالای سایت (هدرساز)', to: '/site-promo', k: 'promo' }
    ]
  },
  {
    title: 'صفحه‌ی موضوع',
    sketch: 'topic',
    parts: [
      { t: 'متن و عکس موضوع', to: '/topics', k: 'hero' },
      { t: 'کلاس‌های حضوری موضوع', to: '/in-person', k: 'inperson' },
      { t: 'پیشنهاد ما برای شروع', to: '/package', k: 'start' },
      { t: 'دوره‌های آنلاین موضوع', to: '/course', k: 'cards' },
      { t: 'سؤالات موضوع', to: '/topics', k: 'faq' }
    ]
  },
  {
    title: 'فضای دوره‌های آنلاین',
    sketch: 'list',
    parts: [
      { t: 'کاشی موضوع‌ها', to: '/site-home?tab=paths', k: 'topics' },
      { t: 'نوار دسته‌ها', to: '/department', k: 'filters' },
      { t: 'بنرهای لابه‌لای کارت‌ها', to: '/site-banners', k: 'banner' },
      { t: 'کارت دوره‌ها', to: '/course', k: 'cards' }
    ]
  },
  {
    title: 'صفحه‌ی دوره و پکیج',
    sketch: 'course',
    parts: [
      { t: 'عنوان، ویدیو و ویژگی‌ها', to: '/course', k: 'hero' },
      { t: 'فصل‌ها و ویدیوها', to: '/course', k: 'syllabus' },
      { t: 'مدرس', to: '/teacher', k: 'teachers' },
      { t: 'سؤالات', to: '/faq', k: 'faq' },
      { t: 'ثبت‌نام و قیمت', to: '/course', k: 'register' }
    ]
  },
  {
    title: 'کلاس‌های حضوری',
    sketch: 'inperson',
    parts: [
      { t: 'تقویم و کارت کلاس‌ها', to: '/in-person', k: 'cards' },
      { t: 'ویدیوهای نظرات', to: '/in-person?open=hub', k: 'videos' },
      { t: 'مدرس‌ها', to: '/in-person?open=hub', k: 'teachers' },
      { t: 'فرم مشاوره', to: '/site-home?tab=consult', k: 'teachers' },
      { t: 'مکان‌ها', to: '/in-person?open=locations', k: 'hero' }
    ]
  },
  {
    title: 'درباره‌ی ما و تماس',
    sketch: 'about',
    parts: [
      { t: 'تیم آموزال', to: '/contents/teams', k: 'team' },
      { t: 'همکاران و برندها', to: '/contents/partners', k: 'partners' },
      { t: 'پیام‌های فرم تماس', to: '/contents/contact', k: '' }
    ]
  },
  {
    title: 'فرم‌های ثبت‌نام',
    sketch: 'form',
    parts: [
      { t: 'صفحه‌ی شروع و سؤال‌ها', to: '/form', k: 'form' },
      { t: 'پرداخت و قیمت', to: '/form', k: 'pay' },
      { t: 'کد تخفیف', to: '/discount', k: 'pay' }
    ]
  }
];
