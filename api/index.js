// Auth
export const AUTH = () => '/auth/send';
export const LOGIN = () => '/auth/verify';
export const LOGOUT = () => '/auth/logout';
export const PROFILE = () => '/auth/me';

// private
export const CATEGORY = (payload = '') => `/admin/category/${payload}`;
export const SLIDER = (payload = '') => `/admin/slider/${payload}`;
export const BANNER = (payload = '') => `/admin/banner/${payload}`;
export const PARALLEL = (payload = '') => `/admin/parallel/${payload}`;
export const EXAM = (payload = '') => `/admin/exam/${payload}`;
export const VIDEO = (payload = '') => `/admin/video/${payload}`;
export const READING = (payload = '') => `/admin/reading/${payload}`;
export const SEASON = (payload = '') => `/admin/season/${payload}`;
export const TAG = (payload = '') => `/admin/tag/${payload}`;
export const PROPERTY = (payload = '') => `/admin/property/${payload}`;
export const ALBUM = (payload = '') => `/admin/album/${payload}`;
export const DISCOUNT = (payload = '') => `/admin/discount/${payload}`;
export const DISCOUNT_BULK = (payload = '') => `/admin/discount/bulk/${payload}`;

export const PACKAGE = (payload = '') => `/admin/package/${payload}`;
export const PACKAGE_VIDEO = (packageId = '', id = '', payload = '') =>
  `/admin/package/${packageId}/free_video/${id}${payload}`;

export const PACKAGE_ACCESS = () => '/admin/package/manual_access';
export const PACKAGE_STEPS = (packageId = '', id = '') => `/admin/package/${packageId}/step_package/${id}`;
export const TEAMS = (payload = '') => `/admin/team/${payload}`;
export const QUESTION = (payload = '') => `/admin/question/${payload}`;
export const COMMENT = (payload = '') => `/admin/comment/${payload}`;
export const SURVEY = (payload = '') => `/admin/survey/${payload}`;
export const LIVE = (payload = '') => `/admin/live/${payload}`;
export const DEPARTMENT = (payload = '') => `/admin/department/${payload}`;
export const BLOG_LEARNING = (payload = '') => `/admin/blog_learning_path/${payload}`;
export const PARTNERS = (payload = '') => `/admin/partner/${payload}`;

export const QUESTION_BOX = (payload = '') => `/admin/question_box/${payload}`;
export const CONTACTUS = (payload = '') => `/admin/contactus/${payload}`;

export const FAQ = (payload = '') => `/admin/faq/${payload}`;
export const ADVERTISEMENT = (payload = '') => `/admin/advertisement_banner/${payload}`;

export const TEACHER = (payload = '') => `/admin/teacher/${payload}`;
export const TEACHER_QUOTE = (payload = '') => `/admin/teacher_quote/${payload}`;

export const STUDENT = (payload = '') => `/admin/student/${payload}`;
export const STUDENT_REPLACE_NUMBER = (payload = '') => `/admin/student/replace_number/${payload}`;
export const STUDENT_WALLET = (id = '') => `/admin/student/${id}/wallet`;
export const STUDENT_WALLET_CHARGE = (id = '') => `/admin/student/${id}/wallet/charge`;
export const STUDENT_WALLET_DECREASE = (id = '') => `/admin/student/${id}/wallet/decharge`;

export const CONTACT = (payload = '') => `/admin/contactus/${payload}`;
export const CONTACT_REPLY = (id) => `/admin/contactus/${id}/reply/`;
export const CONTACT_REPLY_LIST = (id, payload) => `/api/admin/contactus/${id}/replies/${payload}`;

export const LEARNING_PATH = (payload = '') => `/admin/learning_path/${payload}`;
export const LEARNING_PATH_MODEL = (id = '', payload = '') =>
  `/admin/learning_path/${id}/learning_path_model/${payload}`;
export const LEARNING_PATH_MODEL_STEP = (id = '', payloadID = '', payload = '') =>
  `/admin/learning_path/${id}/learning_path_model/${payloadID}/step/${payload}`;

// فرم‌ساز
export const FORM = (payload = '') => `/admin/form/${payload}`;
export const FORM_QUESTIONS = (id) => `/admin/form/${id}/questions`;
export const FORM_DUPLICATE = (id) => `/admin/form/${id}/duplicate`;
export const FORM_MEDIA = () => '/admin/form/media';
export const FORM_SUBMISSIONS = (id, payload = '') => `/admin/form/${id}/submission${payload}`;
export const FORM_SUBMISSION = (id, submissionId) => `/admin/form/${id}/submission/${submissionId}`;
export const FORM_SUBMISSION_PAYMENT = (id, submissionId) => `/admin/form/${id}/submission/${submissionId}/payment`;
export const FORM_SUBMISSION_STATS = (id) => `/admin/form/${id}/submission/stats`;
export const FORM_SUBMISSION_EXPORT = (id) => `/admin/form/${id}/submission/export`;
export const FORM_FILE = (id, path) => `/admin/form/${id}/file?path=${encodeURIComponent(path)}`;
export const STAFF = (payload = '') => `/admin/staff/${payload}`;
export const IN_PERSON = (payload = '') => `/admin/in-person/${payload}`;
export const IN_PERSON_MEDIA = () => '/admin/in-person/media';
export const IN_PERSON_HUB = () => '/admin/in-person-hub';
export const IN_PERSON_COHORT = (id, payload = '') => `/admin/in-person/${id}/cohort/${payload}`;
export const IN_PERSON_LOCATION = (payload = '') => `/admin/in-person-location/${payload}`;
export const SALES = (path = '') => `/admin/dashboard/sales/${path}`;
export const MARKETING = (path = '') => `/admin/dashboard/marketing/${path}`;
export const DIDAR_PIPELINES = () => '/admin/didar/pipelines';
export const UTM_LINK = (payload = '') => `/admin/utm-link/${payload}`;
export const SHORT_LINK = (payload = '') => `/admin/short-link/${payload}`;
export const LINK_PAGES = () => '/admin/links/pages';
export const HEATMAP = (path = '') => `/admin/heatmap${path}`;
export const LESSON_REPORT = (path = '') => `/admin/lesson-report${path}`;

// site content (home page) edited from the panel
export const SITE_HOME = () => '/admin/site-home';
export const SITE_HOME_SEARCH = () => '/admin/site-home/search';
export const SITE_MEDIA = () => '/admin/site-media';
export const SITE_BANNERS = () => '/admin/site-banners';
export const SITE_PROMO = () => '/admin/site-promo';
export const SITE_HEADER = () => '/admin/site-header';
export const SITE_HEADER_LOGO_COLOR = () => '/admin/site-header/logo-color';
export const SITE_TOPICS = () => '/admin/site-topics';
export const PUBLIC_DEPARTMENTS = () => '/shared/department';

// ویدیوهای دوره (آپلود از پنل) و سرفصل‌ها
export const VIDEO_UPLOAD = (payload = '') => `/admin/video-upload/${payload}`;
export const COURSE_CURRICULUM = (courseId, rest = '') => `/admin/course/${courseId}/curriculum${rest}`;
export const CURRICULUM = (rest = '') => `/admin/curriculum/${rest}`;
