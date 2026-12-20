import {
  FORM,
  FORM_DUPLICATE,
  FORM_FILE,
  FORM_MEDIA,
  FORM_QUESTIONS,
  FORM_SUBMISSION,
  FORM_SUBMISSION_EXPORT,
  FORM_SUBMISSION_PAYMENT,
  FORM_SUBMISSION_STATS,
  FORM_SUBMISSIONS
} from '~/api';

export const state = () => ({
  statuses: [
    { text: 'پیش‌نویس', value: 'draft', color: 'grey' },
    { text: 'منتشر شده', value: 'published', color: 'primary' },
    { text: 'بسته شده', value: 'closed', color: 'error' }
  ],
  // نوع سؤال‌ها (هماهنگ با App\Models\Form\FormQuestion در API)
  types: [
    { value: 'welcome', text: 'صفحه خوشامد', icon: 'mdi-star-outline', answerable: false },
    { value: 'short_text', text: 'متن کوتاه', icon: 'mdi-form-textbox', answerable: true },
    { value: 'long_text', text: 'متن بلند', icon: 'mdi-text-long', answerable: true },
    { value: 'mobile', text: 'موبایل (با تأیید کد)', icon: 'mdi-cellphone', answerable: true },
    { value: 'email', text: 'ایمیل', icon: 'mdi-email-outline', answerable: true },
    { value: 'number', text: 'عدد', icon: 'mdi-numeric', answerable: true },
    { value: 'single_choice', text: 'چندگزینه‌ای (یک انتخاب)', icon: 'mdi-radiobox-marked', answerable: true },
    { value: 'multi_choice', text: 'چندگزینه‌ای (چند انتخاب)', icon: 'mdi-checkbox-marked-outline', answerable: true },
    { value: 'dropdown', text: 'لیست کشویی', icon: 'mdi-form-dropdown', answerable: true },
    { value: 'rating', text: 'امتیاز ستاره‌ای', icon: 'mdi-star-half-full', answerable: true },
    { value: 'scale', text: 'طیف (۰ تا ۱۰)', icon: 'mdi-gauge', answerable: true },
    { value: 'file_upload', text: 'آپلود فایل', icon: 'mdi-paperclip', answerable: true },
    { value: 'statement', text: 'متن توضیحی', icon: 'mdi-information-outline', answerable: false },
    { value: 'ending', text: 'صفحه پایان', icon: 'mdi-flag-checkered', answerable: false }
  ]
});

export const getters = {
  statuses: (state) => state.statuses,
  types: (state) => state.types,
  getStatus: (state) => (value) => state.statuses.find((item) => item.value === value) || {},
  getType: (state) => (value) => state.types.find((item) => item.value === value) || {}
};

export const actions = {
  get(_, payload) {
    return this.$axios.$get(FORM(payload));
  },
  single(_, id) {
    return this.$axios.$get(FORM(id));
  },
  add(_, body) {
    return this.$axios.$post(FORM(), body);
  },
  update(_, { id, body }) {
    return this.$axios.$put(FORM(id), body);
  },
  delete(_, id) {
    return this.$axios.$delete(FORM(id));
  },
  saveQuestions(_, { id, questions }) {
    return this.$axios.$put(FORM_QUESTIONS(id), { questions });
  },
  duplicate(_, id) {
    return this.$axios.$post(FORM_DUPLICATE(id));
  },
  uploadMedia(_, file) {
    const body = new FormData();
    body.append('file', file);
    return this.$axios.$post(FORM_MEDIA(), body, { headers: { 'Content-Type': 'multipart/form-data' } });
  },
  submissions(_, { id, query = '' }) {
    return this.$axios.$get(FORM_SUBMISSIONS(id, query));
  },
  stats(_, id) {
    return this.$axios.$get(FORM_SUBMISSION_STATS(id));
  },
  submission(_, { id, submissionId }) {
    return this.$axios.$get(FORM_SUBMISSION(id, submissionId));
  },
  // ثبت دستی پرداخت (مرحله‌ی دوم، حضوری، کارت‌به‌کارت)
  recordPayment(_, { id, submissionId, amount, note }) {
    return this.$axios.$post(FORM_SUBMISSION_PAYMENT(id, submissionId), { amount, note });
  },
  seatDeducted(_, { id, submissionId, deducted }) {
    return this.$axios.$patch(`${FORM_SUBMISSION(id, submissionId)}/seat`, { deducted });
  },
  deleteSubmission(_, { id, submissionId }) {
    return this.$axios.$delete(FORM_SUBMISSION(id, submissionId));
  },
  // فایل‌ها با توکن ادمین دانلود می‌شوند (لینک مستقیم کار نمی‌کند)
  exportExcel(_, id) {
    return this.$axios.$get(FORM_SUBMISSION_EXPORT(id), { responseType: 'blob' });
  },
  downloadFile(_, { id, path }) {
    return this.$axios.$get(FORM_FILE(id, path), { responseType: 'blob' });
  }
};
