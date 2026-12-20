// کلاس‌ها و کارگاه‌های حضوری
export const KINDS = [
  { value: 'workshop', text: 'کارگاه' },
  { value: 'term', text: 'دوره‌ی حضوری (ترمیک)' },
  { value: 'mini', text: 'مینی‌مستر' },
  { value: 'talk', text: 'نشست' }
];
// موضوع فشن کلاس: کلاس در صفحه‌ی همان موضوع در سایت (amoozal.com/path/<کلید>) کنار دوره‌های آنلاین نشان داده می‌شود.
// همان لیست config/in_person.php (topics) در API.
export const TOPICS = [
  { value: 'design', text: 'طراحی لباس' },
  { value: 'illustration', text: 'تصویرسازی فشن' },
  { value: 'pattern', text: 'الگو و دوخت' },
  { value: 'styling', text: 'استایلینگ' },
  { value: 'marketing', text: 'مارکتینگ و برندینگ' },
  { value: 'business', text: 'کسب‌وکار فشن' },
  { value: 'ai', text: 'فناوری و AI در فشن' }
];
export const MODES = [
  { value: 'auto', text: 'خودکار (از روی تاریخ و ظرفیت)' },
  { value: 'pre', text: 'پیش‌ثبت‌نام' },
  { value: 'next', text: 'پیش‌ثبت‌نام دوره‌ی بعد (تاریخ هنوز معلوم نیست)' },
  { value: 'early', text: 'ثبت‌نام زودهنگام' },
  { value: 'open', text: 'ثبت‌نام باز' },
  { value: 'closed', text: 'ثبت‌نام بسته' },
  { value: 'done', text: 'برگزار شد (آرشیو)' }
];
export const STATE_COLORS = {
  open: 'success',
  few: 'orange',
  early: 'teal',
  pre: 'pink',
  next: 'pink lighten-2',
  full: 'grey darken-1',
  closed: 'grey',
  running: 'indigo',
  done: 'grey lighten-1'
};
export const kindText = (v) => (KINDS.find((k) => k.value === v) || {}).text || v;
export const emptyClass = () => ({
  title: '',
  title_en: '',
  slug: '',
  kind: 'workshop',
  format: 'in_person',
  published: false,
  registration_mode: 'auto',
  start_label: '',
  date_mode: 'days', // days | month («فقط ماه برگزاری»)
  month: null, // Jalali «1405-10»
  duration_text: '',
  summary: '',
  cover_image: '',
  card_image: '',
  intro_video: '',
  location_id: null,
  location_text: '',
  map_url: '',
  capacity: null,
  seats_taken_manual: 0,
  registration_deadline: null,
  urgency: 'both',
  topic: null,
  form_id: null,
  consult_form_id: null,
  register_url: '',
  price_text: '',
  teachers: [],
  content: {
    about: '',
    for_whom: [],
    outcomes: [],
    features: [],
    syllabus: [],
    faq: [],
    includes: [],
    quotes: [],
    partners: [],
    // «اساتید مهمان»، «اعضای پنل» و …: {title, desc, style: cards|compact, people: [{teacher_id, name}]}
    people_groups: [],
    price_before: null
  },
  gallery: [],
  testimonials: [],
  seo: { title: '', description: '' },
  sort: 0,
  sessions: []
});

// Jalali months for «فقط ماه برگزاری»
export const JALALI_MONTHS = [
  'فروردین',
  'اردیبهشت',
  'خرداد',
  'تیر',
  'مرداد',
  'شهریور',
  'مهر',
  'آبان',
  'آذر',
  'دی',
  'بهمن',
  'اسفند'
];

// گروه‌های آماده‌ی مینی‌مستر
export const MINI_GROUPS = () => [
  { title: 'اساتید مهمان', desc: '', style: 'cards', people: [] },
  { title: 'اعضای پنل', desc: '', style: 'compact', people: [] }
];
