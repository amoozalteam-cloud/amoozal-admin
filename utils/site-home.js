// «صفحه‌ی اصلی سایت»: what the site shows today (amoozal-site config/fashionHome.js).
// The form opens with these when nothing is saved yet; an empty field means «use the site default».
const onStaging = typeof window !== 'undefined' && /staging-admin\./.test(window.location.host);
export const SITE_BASE = onStaging ? 'https://staging.amoozal.com' : 'https://amoozal.com';

export const HOME_DEFAULTS = {
  hero: {
    kicker: 'آموزال · آکادمی فشن',
    line1: 'فشن را',
    line2_light: 'حرفه‌ای',
    line2: 'یاد بگیر.',
    lead: 'از اسکیس اول تا کالکشن و برند خودت؛ با مدرس‌هایی که هر روز در صنعت فشن کار می‌کنند. آنلاین، حضوری و کارگاهی.',
    cta1_text: 'مسیرت را انتخاب کن',
    cta1_url: '#fh-paths',
    cta2_text: 'کلاس‌های حضوری',
    cta2_url: '/in-person',
    images: ['/images/fashion/hero-closet.jpg'],
    card: { mode: 'auto', type: null, id: null, label: '', until: '' }
  },
  stats: [
    { value: '+۵۵٬۰۰۰', label: 'دانشجو' },
    { value: '+۱۱۰', label: 'دوره' },
    { value: '+۴۰', label: 'مدرس فعال صنعت' }
  ],
  paths: [
    { title: 'طراحی لباس و دیزاین', image: '/images/fashion/paths/design.jpg', department: '' },
    { title: 'تصویرسازی فشن', image: '/images/fashion/paths/illustration.jpg', department: '' },
    { title: 'الگو و دوخت', image: '/images/fashion/paths/pattern.jpg', department: '' },
    { title: 'استایلینگ', image: '/images/fashion/paths/styling.jpg', department: '' },
    { title: 'مارکتینگ و برندینگ', image: '/images/fashion/paths/marketing.jpg', department: '' },
    { title: 'کسب‌وکار فشن', image: '/images/fashion/paths/business.jpg', department: '' },
    { title: 'فناوری و AI در فشن', image: '/images/fashion/paths/ai.jpg', department: '' }
  ],
  mini_master: {
    in_person_id: null,
    title: 'مینی‌مستر فشن مارکتینگ',
    en: 'Fashion Marketing Mini-Master',
    text: 'یک دوره‌ی فشرده برای کسانی که می‌خواهند برند فشن بسازند یا بازاریابی آن را حرفه‌ای انجام دهند؛ با گواهی مشترک.',
    partner: 'با همکاری دانشگاه صنعتی امیرکبیر',
    image: ''
  },
  consult: {
    title: 'نمی‌دانی از کدام دوره شروع کنی؟',
    text: 'کارشناس‌های آموزال رایگان کمکت می‌کنند مسیر مناسبت را پیدا کنی.'
  },
  faq_ids: []
};

export const CARD_TYPES = { course: 'دوره‌ی آنلاین', package: 'پکیج', in_person: 'کلاس حضوری' };
