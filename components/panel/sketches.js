// طرح ساده‌ی صفحه‌های سایت برای راهنمای پنل. هر ردیف: k = کلید بخش (برای پررنگ شدن)، t = اسم بخش،
// h = ارتفاع (px در طرح دسکتاپ)، kind = شکل داخلش (bar، hero، cards، dark، text، logos، form، split).
export const SKETCHES = {
  home: {
    url: '/?preview=1',
    rows: [
      { k: 'promo', t: 'نوار بالای سایت', h: 12, kind: 'bar' },
      { k: 'header', t: 'منو', h: 16, kind: 'bar' },
      { k: 'hero', t: 'بالای صفحه (هیرو)', h: 74, kind: 'hero' },
      { k: 'stats', t: 'آمار', h: 16, kind: 'text' },
      { k: 'paths', t: 'از کجا شروع کنی؟ (موضوع‌ها)', h: 40, kind: 'cards' },
      { k: 'inperson', t: 'در حال ثبت‌نام (حضوری)', h: 44, kind: 'cards' },
      { k: 'online', t: 'دوره‌های جدید آنلاین', h: 44, kind: 'cards' },
      { k: 'mini', t: 'مینی‌مستر', h: 36, kind: 'dark' },
      { k: 'consult', t: 'کادر مشاوره', h: 20, kind: 'text' },
      { k: 'faq', t: 'سؤالات پرتکرار', h: 28, kind: 'text' },
      { k: 'footer', t: 'فوتر', h: 22, kind: 'dark' }
    ]
  },
  list: {
    url: '/course-list?preview=1',
    rows: [
      { k: 'header', t: 'منو', h: 16, kind: 'bar' },
      { k: 'hero', t: 'عنوان و جستجو', h: 40, kind: 'text' },
      { k: 'topics', t: 'کاشی موضوع‌ها', h: 26, kind: 'cards' },
      { k: 'filters', t: 'نوار دسته‌ها', h: 12, kind: 'bar' },
      { k: 'cards', t: 'کارت دوره‌ها', h: 44, kind: 'cards' },
      { k: 'banner', t: 'بنر لابه‌لای کارت‌ها', h: 24, kind: 'dark' },
      { k: 'cards2', t: 'کارت دوره‌ها', h: 44, kind: 'cards' },
      { k: 'footer', t: 'فوتر', h: 22, kind: 'dark' }
    ]
  },
  course: {
    url: '/course-list?preview=1',
    rows: [
      { k: 'header', t: 'منو', h: 16, kind: 'bar' },
      { k: 'hero', t: 'عنوان، ویدیوی معرفی و ویژگی‌ها', h: 62, kind: 'split' },
      { k: 'about', t: 'درباره‌ی دوره', h: 30, kind: 'text' },
      { k: 'syllabus', t: 'سرفصل‌ها', h: 36, kind: 'text' },
      { k: 'teachers', t: 'مدرس', h: 24, kind: 'split' },
      { k: 'samples', t: 'ویدیوهای نمونه', h: 30, kind: 'cards' },
      { k: 'works', t: 'کار هنرجوها', h: 30, kind: 'cards' },
      { k: 'faq', t: 'سؤالات', h: 24, kind: 'text' },
      { k: 'register', t: 'ثبت‌نام و قیمت', h: 34, kind: 'dark' }
    ]
  },
  topic: {
    url: '/path/design?preview=1',
    rows: [
      { k: 'header', t: 'منو', h: 16, kind: 'bar' },
      { k: 'hero', t: 'عنوان موضوع', h: 44, kind: 'text' },
      { k: 'inperson', t: 'کلاس‌های حضوری این موضوع', h: 40, kind: 'cards' },
      { k: 'start', t: 'پیشنهاد ما برای شروع (پکیج)', h: 34, kind: 'dark' },
      { k: 'cards', t: 'دوره‌های آنلاین این موضوع', h: 44, kind: 'cards' },
      { k: 'faq', t: 'سؤالات', h: 24, kind: 'text' }
    ]
  },
  inperson: {
    url: '/in-person?preview=1',
    rows: [
      { k: 'header', t: 'منو', h: 16, kind: 'bar' },
      { k: 'hero', t: 'نزدیک‌ترین کلاس', h: 52, kind: 'split' },
      { k: 'calendar', t: 'تقویم', h: 22, kind: 'cards' },
      { k: 'cards', t: 'کارت کلاس‌ها', h: 44, kind: 'cards' },
      { k: 'videos', t: 'ویدیوهای نظرات', h: 30, kind: 'dark' },
      { k: 'teachers', t: 'مدرس‌ها', h: 28, kind: 'cards' },
      { k: 'consult', t: 'کادر مشاوره', h: 20, kind: 'text' }
    ]
  },
  about: {
    url: '/about?preview=1',
    rows: [
      { k: 'header', t: 'منو', h: 16, kind: 'bar' },
      { k: 'hero', t: 'درباره‌ی آموزال', h: 50, kind: 'text' },
      { k: 'team', t: 'تیم آموزال', h: 40, kind: 'cards' },
      { k: 'partners', t: 'همکاران و برندها', h: 20, kind: 'logos' },
      { k: 'footer', t: 'فوتر', h: 22, kind: 'dark' }
    ]
  },
  contact: {
    url: '/contact?preview=1',
    rows: [
      { k: 'header', t: 'منو', h: 16, kind: 'bar' },
      { k: 'hero', t: 'راه‌های ارتباط', h: 44, kind: 'text' },
      { k: 'form', t: 'فرم پیام', h: 50, kind: 'form' },
      { k: 'footer', t: 'فوتر', h: 22, kind: 'dark' }
    ]
  },
  form: {
    url: '',
    rows: [
      { k: 'cover', t: 'صفحه‌ی شروع (عکس کاور)', h: 70, kind: 'hero' },
      { k: 'form', t: 'یک سؤال در هر صفحه', h: 44, kind: 'form' },
      { k: 'pay', t: 'پرداخت (اگر روشن باشد)', h: 30, kind: 'dark' }
    ]
  }
};
