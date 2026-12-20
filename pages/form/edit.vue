<template>
  <div>
    <div>
      <div v-if="flag.loading" class="text-center pa-12">
        <v-progress-circular color="primary" indeterminate />
      </div>

      <template v-else-if="form">
        <!-- سربرگ (مشترک با صفحه‌ی پاسخ‌ها) -->
        <FormHead
          :active="tab"
          :form="form"
          :published="serverStatus === 'published'"
          :status-text="status.text"
          @tab="tab = $event"
        >
          <template #meta>
            <span v-if="dirty" class="dirty">تغییرات ذخیره نشده</span>
          </template>
          <template #actions>
            <v-btn
              :disabled="flag.saving"
              :loading="flag.saving && !flag.publishing"
              class="ml-2"
              depressed
              outlined
              rounded
              @click="save()"
            >
              <v-icon small>mdi-content-save-outline</v-icon><span class="mr-1">ذخیره</span>
            </v-btn>
            <v-btn
              v-if="serverStatus !== 'published'"
              :disabled="flag.saving"
              :loading="flag.publishing"
              color="black"
              dark
              depressed
              rounded
              @click="save(true)"
            >
              ذخیره و انتشار
            </v-btn>
          </template>
        </FormHead>

        <!-- سؤال‌ها -->
        <div v-show="tab === 'questions'" class="d-flex align-start" style="gap: 18px">
          <div style="width: 280px; flex-shrink: 0">
            <QuestionList
              :questions="questions"
              :selected-key="selectedKey"
              @add="addQuestion"
              @move="moveQuestion"
              @select="selectedKey = $event"
            />
          </div>
          <div class="flex-grow-1" style="min-width: 0">
            <QuestionEditor
              v-if="selected"
              :key="selected.key"
              :question="selected"
              :questions="questions"
              @remove="removeQuestion(selected)"
            />
            <div v-else class="grey--text pa-8 text-center">یک سؤال را از لیست انتخاب کنید یا سؤال جدید بسازید.</div>
          </div>
          <div class="d-none d-lg-block" style="flex-shrink: 0">
            <PhonePreview :form="form" :question="selected" :questions="questions" />
          </div>
        </div>

        <!-- تنظیمات -->
        <FormSettings v-show="tab === 'settings'" :form="form" />
      </template>
    </div>
  </div>
</template>

<script>
import FormHead from '~/components/form-builder/FormHead';
import FormSettings from '~/components/form-builder/FormSettings';
import PhonePreview from '~/components/form-builder/PhonePreview';
import QuestionEditor from '~/components/form-builder/QuestionEditor';
import QuestionList from '~/components/form-builder/QuestionList';
import { isoToLocal } from '~/utils/form-builder';

let keySeed = 0;
const newKey = () => `n${Date.now()}${keySeed++}`;
const CHOICE = ['single_choice', 'multi_choice', 'dropdown'];

/** سؤال API ← مدل داخلی فرم‌ساز (ارجاع‌ها با key) */
function toLocal(q) {
  const key = String(q.id);
  return {
    key,
    id: q.id,
    type: q.type,
    ref: q.ref,
    title: q.title,
    description: q.description,
    image: q.image,
    image_url: q.image_url,
    is_required: q.is_required,
    settings: JSON.parse(JSON.stringify(q.settings || {})),
    logic: (q.logic || []).map((rule) => ({
      match: rule.match || 'all',
      goto: String(rule.goto),
      conditions: (rule.conditions || []).map((c) =>
        c.source === 'score'
          ? { source: 'score', op: c.op, value: c.value }
          : { question: String(c.question_id), op: c.op, value: c.value }
      )
    }))
  };
}

const empty = (v) => v === null || v === undefined || v === '';

/** مدل داخلی ← بدنه‌ی PUT questions */
function toPayload(q) {
  const settings = {};
  for (const [k, v] of Object.entries(q.settings || {})) {
    if (k === 'options') {
      settings.options = v.map((o) => {
        const out = { id: o.id, label: o.label };
        if (o.image) out.image = o.image;
        if (!empty(o.score)) out.score = Number(o.score);
        return out;
      });
    } else if (!empty(v) && !(Array.isArray(v) && !v.length)) {
      settings[k] = v;
    }
  }
  return {
    id: q.id || undefined,
    key: q.key,
    type: q.type,
    ref: q.ref || null,
    title: q.title,
    description: q.description || null,
    image: q.image || null,
    is_required: !!q.is_required,
    settings,
    logic: (q.logic || []).map((rule) => ({
      match: rule.match,
      goto: rule.goto,
      conditions: rule.conditions.map((c) =>
        c.source === 'score'
          ? { source: 'score', op: c.op, value: c.value }
          : { question: c.question, op: c.op, value: c.value }
      )
    }))
  };
}

function newQuestion(type, extra = {}) {
  const q = {
    key: newKey(),
    id: null,
    type,
    ref: null,
    title: '',
    description: '',
    image: null,
    image_url: null,
    is_required: type === 'mobile',
    settings: {},
    logic: [],
    ...extra
  };
  if (CHOICE.includes(type)) {
    q.settings.options = ['گزینه ۱', 'گزینه ۲'].map((label) => ({
      id: Math.random().toString(36).slice(2, 8),
      label,
      score: null
    }));
  }
  if (type === 'file_upload') q.settings = { extensions: ['pdf', 'jpg', 'jpeg', 'png'], max_size_mb: 10 };
  if (type === 'rating') q.settings = { max: 5 };
  if (type === 'scale') q.settings = { min: 0, max: 10 };
  return q;
}

/** قالب پیش‌فرض فرم کارگاه */
function starterQuestions(title) {
  return [
    newQuestion('welcome', { title }),
    newQuestion('short_text', { title: 'نام شما؟', is_required: true, ref: 'name', settings: { maps_to: 'name' } }),
    newQuestion('short_text', { title: 'نام خانوادگی؟', is_required: true, settings: { maps_to: 'family' } }),
    newQuestion('mobile', { title: 'شماره موبایل', description: 'یک کد تأیید برایتان پیامک می‌شود' }),
    newQuestion('ending', {
      title: '{{answer.name}} عزیز، ثبت‌نام شما انجام شد',
      description: 'به‌زودی با شما تماس می‌گیریم.'
    })
  ];
}

export default {
  components: { FormHead, FormSettings, PhonePreview, QuestionEditor, QuestionList },
  beforeRouteLeave(to, from, next) {
    if (this.dirty && !window.confirm('تغییرات ذخیره نشده‌اند. از صفحه خارج می‌شوید؟')) return next(false);
    next();
  },
  data: () => ({
    flag: { loading: true, saving: false, publishing: false },
    tab: 'questions',
    form: null,
    serverStatus: 'draft',
    questions: [],
    selectedKey: null,
    snapshot: ''
  }),
  head() {
    return { title: this.form ? `ویرایش فرم: ${this.form.title}` : 'ویرایش فرم' };
  },
  computed: {
    selected() {
      return this.questions.find((q) => q.key === this.selectedKey) || null;
    },
    status() {
      return this.$store.getters['form/getStatus'](this.serverStatus);
    },
    current() {
      return JSON.stringify({ form: this.formPayload(), questions: this.questions.map(toPayload) });
    },
    dirty() {
      return !!this.snapshot && this.current !== this.snapshot;
    }
  },
  mounted() {
    window.addEventListener('beforeunload', this.onUnload);
    if (this.$route.query.tab === 'settings') this.tab = 'settings';
    this.load();
  },
  beforeDestroy() {
    window.removeEventListener('beforeunload', this.onUnload);
  },
  methods: {
    onUnload(e) {
      if (this.dirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    },
    async load() {
      this.flag.loading = true;
      try {
        const { data } = await this.$store.dispatch('form/single', this.$route.query.id);
        this.apply(data);
        if (!this.questions.length) {
          // فرم تازه: قالب پیش‌فرض (ذخیره نشده تا ادمین «ذخیره» بزند)
          this.questions = starterQuestions(data.title);
          this.selectedKey = this.questions[0].key;
          this.snapshot = JSON.stringify({ form: this.formPayload(), questions: [] });
        }
      } catch (e) {
        this.errorHandler(e);
      }
      this.flag.loading = false;
    },
    apply(data, keepIndex = null) {
      this.form = {
        id: data.id,
        title: data.title,
        slug: data.slug,
        description: data.description,
        cover_image: data.cover_image,
        cover_image_url: data.cover_image_url,
        status: data.status,
        settings: Array.isArray(data.settings) ? {} : data.settings || {},
        didar_pipeline_id: data.didar_pipeline_id || '',
        payment: {
          enabled: false,
          price: null,
          two_stage: false,
          first_amount: null,
          title: '',
          gateways: ['bank', 'snappay'],
          ...(data.payment || {})
        },
        opens_at: isoToLocal(data.opens_at),
        closes_at: isoToLocal(data.closes_at)
      };
      this.serverStatus = data.status;
      this.questions = (data.questions || []).map(toLocal);
      const index = keepIndex !== null ? Math.min(keepIndex, this.questions.length - 1) : 0;
      this.selectedKey = this.questions.length ? this.questions[Math.max(0, index)].key : null;
      this.snapshot = this.current;
    },
    formPayload() {
      if (!this.form) return {};
      const { title, slug, description, cover_image, settings, payment, opens_at, closes_at } = this.form;
      return {
        title,
        slug,
        description,
        cover_image,
        settings,
        payment: {
          ...payment,
          price: Number(payment.price) || 0,
          first_amount: payment.two_stage ? Number(payment.first_amount) || 0 : 0,
          two_stage: payment.two_stage && !(payment.seat && payment.seat.enabled && payment.seat.mode === 'choice')
        },
        opens_at: opens_at || null,
        closes_at: closes_at || null
      };
    },

    // ---------- ویرایش لیست ----------
    addQuestion(type) {
      const q = newQuestion(type);
      let index;
      if (type === 'ending') {
        index = this.questions.length;
      } else {
        const sel = this.questions.findIndex((x) => x.key === this.selectedKey);
        const firstEnding = this.questions.findIndex((x) => x.type === 'ending');
        index = sel === -1 || this.questions[sel].type === 'ending' ? firstEnding : sel + 1;
        if (index === -1) index = this.questions.length;
      }
      this.questions.splice(index, 0, q);
      this.selectedKey = q.key;
    },
    moveQuestion(from, to) {
      this.questions.splice(to, 0, this.questions.splice(from, 1)[0]);
    },
    removeQuestion(q) {
      if (!window.confirm(`«${q.title || 'این سؤال'}» حذف شود؟ (پاسخ‌های قبلی آن در گزارش می‌مانند)`)) return;
      const index = this.questions.indexOf(q);
      this.questions.splice(index, 1);
      // قانون‌های پرشی که به این سؤال اشاره داشتند حذف می‌شوند
      for (const other of this.questions) {
        other.logic = (other.logic || [])
          .filter((rule) => rule.goto !== q.key)
          .map((rule) => ({ ...rule, conditions: rule.conditions.filter((c) => c.question !== q.key) }));
      }
      const next = this.questions[Math.min(index, this.questions.length - 1)];
      this.selectedKey = next ? next.key : null;
    },

    // ---------- ذخیره ----------
    validate(publish) {
      for (const [i, q] of this.questions.entries()) {
        if (!q.title || !q.title.trim()) return this.fail(q, `سؤال ${i + 1}: متن سؤال خالی است.`);
        if (CHOICE.includes(q.type)) {
          if (!q.settings.options || !q.settings.options.length)
            return this.fail(q, `«${q.title}»: حداقل یک گزینه لازم است.`);
          if (q.settings.options.some((o) => !o.label || !o.label.trim()))
            return this.fail(q, `«${q.title}»: متن یکی از گزینه‌ها خالی است.`);
        }
        const later = this.questions.slice(i + 1).map((x) => x.key);
        if ((q.logic || []).some((rule) => !later.includes(rule.goto))) {
          return this.fail(q, `«${q.title}»: مقصد یکی از پرش‌ها معتبر نیست (باید سؤال بعدی باشد).`);
        }
      }
      const pay = this.form.payment;
      if (pay.enabled) {
        const price = Number(pay.price) || 0;
        const first = Number(pay.first_amount) || 0;
        const bad = (message) => {
          this.tab = 'settings';
          this.$toast.error(message, { duration: 5000 });
          return false;
        };
        if (price < 1000) return bad('پرداخت: مبلغ فرم را به تومان وارد کنید.');
        if (pay.two_stage && (first < 1000 || first >= price))
          return bad('پرداخت: مبلغ مرحله‌ی اول باید از کل مبلغ کمتر باشد.');
        if (pay.seat && pay.seat.enabled && (Number(pay.seat.amount) || 0) < 1000)
          return bad('پرداخت: مبلغ سیت را به تومان وارد کنید.');
        if (!pay.gateways || !pay.gateways.length) return bad('پرداخت: حداقل یک روش پرداخت انتخاب کنید.');
      }
      if (publish || this.form.status === 'published') {
        if (!this.questions.some((q) => q.type === 'mobile')) {
          this.$toast.error('برای انتشار، فرم باید یک سؤال «موبایل» داشته باشد.');
          return false;
        }
      }
      return true;
    },
    fail(q, message) {
      this.selectedKey = q.key;
      this.tab = 'questions';
      this.$toast.error(message, { duration: 5000 });
      return false;
    },
    async save(publish = false) {
      if (!this.validate(publish)) return;
      this.flag.saving = true;
      this.flag.publishing = publish;
      const id = this.form.id;
      const keepIndex = this.questions.findIndex((q) => q.key === this.selectedKey);
      const wantedStatus = publish ? 'published' : this.form.status;
      try {
        // ۱) اطلاعات فرم (بدون وضعیت)، ۲) سؤال‌ها، ۳) وضعیت — تا فرم با سؤال‌های تازه منتشر شود
        await this.$store.dispatch('form/update', { id, body: this.formPayload() });
        await this.$store.dispatch('form/saveQuestions', { id, questions: this.questions.map(toPayload) });
        if (wantedStatus !== this.serverStatus) {
          await this.$store.dispatch('form/update', { id, body: { status: wantedStatus } });
        }
        const { data } = await this.$store.dispatch('form/single', id);
        this.apply(data, keepIndex);
        this.$toast.success(publish ? 'فرم منتشر شد' : 'ذخیره شد');
      } catch (e) {
        this.errorHandler(e);
      }
      this.flag.saving = false;
      this.flag.publishing = false;
    }
  }
};
</script>

<style lang="scss" scoped>
.dirty {
  color: #b26a00;
  font-size: 12px;
}
.tabs {
  display: flex;
  gap: 4px;
  background: #f4f4f4;
  border-radius: 30px;
  padding: 4px;

  span,
  a {
    padding: 6px 18px;
    border-radius: 30px;
    font-weight: 700;
    font-size: 13px;
    color: #777;
    cursor: pointer;
    text-decoration: none;
  }

  .on {
    background: #111;
    color: #fff;
  }
}
</style>
