<template>
  <div class="lk">
    <!-- هر آدرسی را کوتاه کن -->
    <div class="card quick">
      <b>هر آدرسی را کوتاه کن</b>
      <input
        v-model="quickUrl"
        class="in"
        dir="ltr"
        placeholder="https://… آدرس را اینجا بچسبان"
        @keyup.enter="quick"
      />
      <v-btn :loading="busy === 'quick'" color="black" dark depressed rounded small @click="quick">کوتاهش کن</v-btn>
    </div>

    <div class="card">
      <div class="tabs">
        <span v-for="(t, i) in tabs" :key="t" :class="{ on: tab === i }" @click="setTab(i)">{{ t }}</span>
      </div>

      <!-- صفحه‌های سایت -->
      <div v-show="tab === 0">
        <div class="bar">
          <input v-model="q" class="sr" placeholder="جستجوی اسم دوره، کلاس، فرم…" />
          <div class="chips">
            <span v-for="t in types" :key="t.v" :class="{ on: type === t.v }" @click="type = t.v">{{ t.t }}</span>
          </div>
        </div>
        <div v-if="loading.pages" class="empty">در حال دریافت…</div>
        <div v-else-if="!filteredPages.length" class="empty">صفحه‌ای پیدا نشد</div>
        <table v-else>
          <tr>
            <th>صفحه</th>
            <th>لینک کوتاه</th>
            <th></th>
          </tr>
          <tr v-for="p in filteredPages" :key="p.url">
            <td>
              <b>{{ p.title }}</b
              ><small class="k">{{ typeName(p.type) }}</small>
              <div class="u" dir="ltr">{{ p.url.replace(/^https?:\/\//, '') }}</div>
            </td>
            <td class="sc">
              <template v-if="p.short">
                <div class="sh">
                  <span dir="ltr">{{ p.short.short_url.replace(/^https?:\/\//, '') }}</span>
                  <a @click="copy(p.short.short_url)">کپی</a>
                </div>
                <small class="clk">{{ fa(p.short.clicks) }} کلیک</small>
              </template>
              <v-btn v-else :loading="busy === p.url" color="black" dark depressed rounded small @click="makeFor(p)"
                >کوتاهش کن</v-btn
              >
            </td>
            <td class="act">
              <a @click="copy(p.url)">کپی آدرس</a>
              <a @click="toUtm(p)">ساخت utm</a>
            </td>
          </tr>
        </table>
      </div>

      <!-- لینک‌ساز utm -->
      <div v-show="tab === 1">
        <div ref="builder" class="builder">
          <v-text-field v-model="m.base_url" dense dir="ltr" label="آدرس صفحه (فرم، دوره، صفحه‌ی اصلی …)" outlined />
          <div class="label">منبع (کجا منتشر می‌شود؟)</div>
          <div class="presets">
            <span v-for="s in sources" :key="s.v" :class="{ on: m.source === s.v }" @click="m.source = s.v">{{
              s.t
            }}</span>
          </div>
          <div class="label">نوع</div>
          <div class="presets">
            <span
              v-for="s in mediums"
              :key="s.v"
              :class="{ on: m.medium === s.v }"
              @click="m.medium = m.medium === s.v ? '' : s.v"
              >{{ s.t }}</span
            >
          </div>
          <v-row dense class="mt-2">
            <v-col cols="12" md="3"><v-text-field v-model="m.source" dense dir="ltr" label="source" outlined /></v-col>
            <v-col cols="12" md="3"
              ><v-text-field v-model="m.medium" dense dir="ltr" label="medium (اختیاری)" outlined
            /></v-col>
            <v-col cols="12" md="3">
              <v-text-field
                v-model="m.campaign"
                dense
                dir="ltr"
                label="نام کمپین (campaign)"
                outlined
                placeholder="yalda-1405"
              />
            </v-col>
            <v-col cols="12" md="3"
              ><v-text-field v-model="m.content" dense dir="ltr" label="content (اختیاری)" outlined
            /></v-col>
          </v-row>
          <v-text-field v-model="m.label" dense label="یادداشت برای خودتان (مثلاً استوری یلدا – پیج اصلی)" outlined />
          <div class="preview" dir="ltr">{{ preview || 'آدرس، منبع و نام کمپین را وارد کنید' }}</div>
          <v-btn :disabled="!preview" :loading="saving" class="mt-3" color="primary" depressed rounded @click="save">
            <v-icon small>mdi-link-variant</v-icon> ساخت و کپی لینک
          </v-btn>
        </div>

        <h3>لینک‌های ساخته‌شده <span>کلیک = ورود به سایت با همین لینک (از ۲۵ آذر ۱۴۰۵)</span></h3>
        <div v-if="loading.utm" class="empty">در حال دریافت…</div>
        <div v-else-if="!utmLinks.length" class="empty">هنوز لینکی ساخته نشده</div>
        <table v-else>
          <tr>
            <th>لینک</th>
            <th>منبع / نوع / کمپین</th>
            <th>کلیک</th>
            <th>پاسخ فرم</th>
            <th>خرید ناموفق</th>
            <th>لینک کوتاه</th>
            <th></th>
          </tr>
          <tr v-for="item in utmLinks" :key="item.id">
            <td>
              <b>{{ item.label || item.campaign }}</b>
              <div class="u" dir="ltr">{{ item.url }}</div>
              <small class="grey--text">{{ dateTime(item.created_at) }}</small>
            </td>
            <td>
              <span class="code" dir="ltr">{{
                [item.source, item.medium, item.campaign].filter(Boolean).join(' / ')
              }}</span>
            </td>
            <td class="n">
              <b>{{ fa(item.clicks) }}</b>
              <div v-if="!item.clicks" class="wait">هنوز کسی با این لینک وارد نشده</div>
            </td>
            <td class="n">{{ fa(item.form_leads) }}</td>
            <td class="n">{{ fa(item.invoices) }}</td>
            <td class="sc">
              <template v-if="item.short">
                <div class="sh">
                  <span dir="ltr">{{ item.short.short_url.replace(/^https?:\/\//, '') }}</span>
                  <a @click="copy(item.short.short_url)">کپی</a>
                </div>
                <small class="clk">{{ fa(item.short.clicks) }} کلیک</small>
              </template>
              <v-btn
                v-else
                :loading="busy === 'u' + item.id"
                color="black"
                dark
                depressed
                rounded
                small
                @click="makeForUtm(item)"
                >کوتاهش کن</v-btn
              >
            </td>
            <td class="act">
              <a @click="copy(item.url)">کپی</a>
              <a class="del" @click="removeUtm(item)">حذف</a>
            </td>
          </tr>
        </table>
      </div>

      <!-- لینک‌های کوتاه -->
      <div v-show="tab === 2">
        <div class="bar">
          <input v-model="sq" class="sr" placeholder="جستجوی عنوان یا آدرس…" />
        </div>
        <div v-if="loading.short" class="empty">در حال دریافت…</div>
        <div v-else-if="!filteredShorts.length" class="empty">لینک کوتاهی نیست</div>
        <table v-else>
          <tr>
            <th>آدرس اصلی</th>
            <th>لینک کوتاه</th>
            <th>کلیک</th>
            <th></th>
          </tr>
          <tr v-for="s in filteredShorts" :key="s.id">
            <td>
              <b v-if="s.title">{{ s.title }}</b>
              <small v-if="s.old" class="k">پنل قبلی</small>
              <div class="u" dir="ltr">{{ s.url }}</div>
              <small class="grey--text">{{ dateTime(s.created_at) }}</small>
            </td>
            <td class="sc">
              <div class="sh">
                <span dir="ltr">{{ s.short_url.replace(/^https?:\/\//, '') }}</span>
                <a @click="copy(s.short_url)">کپی</a>
              </div>
            </td>
            <td class="n">
              <b>{{ fa(s.clicks) }}</b>
            </td>
            <td class="act"><a class="del" @click="removeShort(s)">حذف</a></td>
          </tr>
        </table>
      </div>
    </div>
  </div>
</template>

<script>
import { LINK_PAGES, SHORT_LINK, UTM_LINK } from '~/api';
import { jalaliDateTime } from '~/utils/form-builder';

const norm = (v) =>
  (v || '')
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, '-')
    .replace(/^-+|-+$/g, '');

const fa = (n) => Number(n || 0).toLocaleString('fa-IR');

const TAB_KEYS = ['pages', 'utm', 'short'];

export default {
  data: () => ({
    tab: 0,
    tabs: ['صفحه‌های سایت', 'لینک‌های utm', 'لینک‌های کوتاه (قدیمی و جدید)'],
    pages: [],
    utmLinks: [],
    shorts: [],
    loading: { pages: false, utm: false, short: false },
    busy: '',
    saving: false,
    quickUrl: '',
    q: '',
    sq: '',
    type: '',
    types: [
      { v: '', t: 'همه' },
      { v: 'in_person', t: 'کلاس حضوری' },
      { v: 'course', t: 'دوره‌ی آنلاین' },
      { v: 'package', t: 'پکیج' },
      { v: 'topic', t: 'موضوع' },
      { v: 'category', t: 'دسته‌ی آنلاین' },
      { v: 'form', t: 'فرم' },
      { v: 'page', t: 'صفحه‌ها' }
    ],
    m: { base_url: 'https://amoozal.com/', source: 'instagram', medium: 'story', campaign: '', content: '', label: '' },
    sources: [
      { v: 'instagram', t: 'اینستاگرام' },
      { v: 'telegram', t: 'تلگرام' },
      { v: 'whatsapp', t: 'واتس‌اپ' },
      { v: 'youtube', t: 'یوتیوب' },
      { v: 'google', t: 'گوگل' },
      { v: 'sms', t: 'پیامک' },
      { v: 'email', t: 'ایمیل' },
      { v: 'influencer', t: 'اینفلوئنسر' }
    ],
    mediums: [
      { v: 'story', t: 'استوری' },
      { v: 'post', t: 'پست' },
      { v: 'reel', t: 'ریلز' },
      { v: 'bio', t: 'بیو' },
      { v: 'direct', t: 'دایرکت' },
      { v: 'ads', t: 'تبلیغ پولی' },
      { v: 'channel', t: 'کانال' }
    ]
  }),
  computed: {
    preview() {
      const base = (this.m.base_url || '').trim();
      if (!/^https?:\/\/\S+\.\S+/.test(base) || !norm(this.m.source) || !norm(this.m.campaign)) return '';
      const [main, hash] = base.split('#');
      const p = new URLSearchParams();
      ['source', 'medium', 'campaign', 'content'].forEach(
        (k) => norm(this.m[k]) && p.append('utm_' + k, norm(this.m[k]))
      );
      return main + (main.includes('?') ? '&' : '?') + p.toString() + (hash ? '#' + hash : '');
    },
    filteredPages() {
      const q = this.q.trim();
      return this.pages.filter((p) => (!this.type || p.type === this.type) && (!q || (p.title + p.url).includes(q)));
    },
    filteredShorts() {
      const q = this.sq.trim();
      return this.shorts.filter((s) => !q || ((s.title || '') + s.url + s.key).includes(q));
    }
  },
  watch: {
    '$route.query.tab'(t) {
      this.tab = Math.max(0, TAB_KEYS.indexOf(t));
    }
  },
  mounted() {
    this.tab = Math.max(0, TAB_KEYS.indexOf(this.$route.query.tab));
    this.$nuxt.$emit('page-tab', this.tab);
    this.load('pages');
    this.load('utm');
    this.load('short');
  },
  methods: {
    dateTime: jalaliDateTime,
    fa,
    typeName(t) {
      return (
        {
          in_person: 'کلاس حضوری',
          course: 'دوره‌ی آنلاین',
          package: 'پکیج',
          topic: 'موضوع',
          category: 'دسته‌ی آنلاین',
          form: 'فرم',
          page: 'صفحه'
        }[t] || ''
      );
    },
    setTab(i) {
      this.tab = i;
      this.$nuxt.$emit('page-tab', i);
      const key = i ? TAB_KEYS[i] : undefined;
      if ((this.$route.query.tab || undefined) !== key)
        this.$router.replace({ query: { ...this.$route.query, tab: key } });
    },
    async load(which) {
      this.loading[which] = true;
      try {
        const url = { pages: LINK_PAGES(), utm: UTM_LINK(), short: SHORT_LINK() }[which];
        const { data } = await this.$axios.$get(url);
        this[{ pages: 'pages', utm: 'utmLinks', short: 'shorts' }[which]] = data;
      } catch (e) {
        this.$toast.error('خطا در دریافت لینک‌ها');
      }
      this.loading[which] = false;
    },
    async shorten(url, title, utmLinkId, busyKey) {
      this.busy = busyKey;
      try {
        const { data } = await this.$axios.$post(SHORT_LINK(), { url, title, utm_link_id: utmLinkId });
        this.copy(data.short_url, 'لینک کوتاه ساخته و کپی شد');
        this.load('short');
        return data;
      } catch (e) {
        this.$toast.error(this.errorOf(e) || 'لینک کوتاه ساخته نشد');
        return null;
      } finally {
        this.busy = '';
      }
    },
    async quick() {
      const url = this.quickUrl.trim();
      if (!/^https?:\/\/\S+\.\S+/.test(url)) return this.$toast.error('آدرس کامل را با https:// بچسبانید');
      if (await this.shorten(url, null, null, 'quick')) this.quickUrl = '';
    },
    async makeFor(p) {
      const s = await this.shorten(p.url, p.title, null, p.url);
      if (s) p.short = s;
    },
    async makeForUtm(item) {
      const s = await this.shorten(item.url, item.label || item.campaign, item.id, 'u' + item.id);
      if (s) item.short = s;
    },
    toUtm(p) {
      this.m.base_url = p.url;
      this.m.label = p.title;
      this.setTab(1);
      this.$nextTick(() => this.$refs.builder && this.$refs.builder.scrollIntoView({ behavior: 'smooth' }));
    },
    async save() {
      this.saving = true;
      try {
        const { data } = await this.$axios.$post(UTM_LINK(), this.m);
        this.copy(data.url, 'لینک ساخته و کپی شد');
        this.m.campaign = '';
        this.m.content = '';
        this.m.label = '';
        this.load('utm');
      } catch (e) {
        this.$toast.error(this.errorOf(e) || 'ذخیره نشد');
      }
      this.saving = false;
    },
    async removeUtm(item) {
      if (!confirm('این لینک از لیست حذف شود؟ (لینکی که منتشر شده همچنان کار می‌کند)')) return;
      await this.$axios.$delete(UTM_LINK(item.id));
      this.load('utm');
    },
    async removeShort(s) {
      if (!confirm('لینک کوتاه حذف شود؟ هر جا منتشر شده باشد دیگر به این صفحه نمی‌رود (به صفحه‌ی اصلی سایت می‌رود).'))
        return;
      await this.$axios.$delete(SHORT_LINK(s.id));
      this.load('short');
      this.load('pages');
      this.load('utm');
    },
    errorOf(e) {
      const d = e.response && e.response.data;
      const errors = d && d.errors ? Object.values(d.errors).flat() : [];
      return errors[0] || (d && d.message);
    },
    copy(text, msg = 'کپی شد') {
      navigator.clipboard.writeText(text).then(
        () => this.$toast.success(msg),
        () => this.$toast.info(text)
      );
    }
  }
};
</script>

<style scoped>
.lk {
  padding: 4px 8px;
}
.card {
  background: #fff;
  border: 1px solid #e9e4dc;
  border-radius: 6px;
  padding: 18px 20px;
  margin-bottom: 16px;
}
.quick {
  display: flex;
  gap: 10px;
  align-items: center;
}
.quick b {
  white-space: nowrap;
  font-size: 14px;
}
.in,
.sr {
  border: 1px solid #d8d2c6;
  padding: 8px 12px;
  font-size: 13px;
  outline: none;
}
.in {
  flex: 1;
  border-radius: 6px;
  text-align: left;
}
.sr {
  width: 260px;
  border-radius: 999px;
}
.tabs {
  display: flex;
  gap: 22px;
  border-bottom: 1px solid #e9e4dc;
  margin: -4px 0 14px;
}
.tabs span {
  padding: 8px 0;
  font-size: 14px;
  color: #6b6b6b;
  cursor: pointer;
}
.tabs span.on {
  color: #111;
  font-weight: 700;
  border-bottom: 2px solid #111;
}
.bar {
  display: flex;
  gap: 10px;
  align-items: center;
  flex-wrap: wrap;
  margin-bottom: 10px;
}
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.chips span {
  font-size: 12px;
  border: 1px solid #ddd;
  border-radius: 999px;
  padding: 3px 12px;
  cursor: pointer;
}
.chips span.on {
  background: #eaf8f3;
  border-color: #3ad4a7;
}
table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13.5px;
}
th {
  font-weight: 500;
  color: #6b6b6b;
  font-size: 12px;
  text-align: right;
  padding: 6px 8px;
  border-bottom: 1px solid #e9e4dc;
}
td {
  padding: 10px 8px;
  border-bottom: 1px solid #f0ece5;
  vertical-align: middle;
}
td small {
  display: block;
}
small.k {
  display: inline-block;
  margin-right: 8px;
  background: #f1eee8;
  border-radius: 3px;
  padding: 0 6px;
  font-size: 11.5px;
  color: #555;
}
.u {
  text-align: right;
  color: #888;
  font-size: 12px;
  margin-top: 3px;
  word-break: break-all;
  max-width: 520px;
  font-family: monospace;
}
.sc {
  white-space: nowrap;
}
.sh {
  display: inline-flex;
  gap: 8px;
  align-items: center;
  background: #eaf8f3;
  border-radius: 4px;
  padding: 4px 10px;
}
.sh span {
  font-family: monospace;
  font-size: 12.5px;
  color: #0f6b52;
  font-weight: 600;
}
.sh a {
  font-size: 12px;
  color: #0f6b52;
  text-decoration: underline;
}
td small.clk {
  color: #6b6b6b;
  font-size: 11.5px;
  margin-top: 3px;
}
.act {
  white-space: nowrap;
  text-align: left;
}
.act a {
  font-size: 12.5px;
  color: #0f6b52;
  margin-right: 14px;
}
.act a.del {
  color: #b3261e;
}
.n {
  white-space: nowrap;
}
.wait {
  display: inline-block;
  background: #fff6e0;
  color: #8a5a00;
  border-radius: 3px;
  padding: 1px 8px;
  font-size: 11.5px;
  margin-top: 2px;
}
.empty {
  color: #999;
  font-size: 13px;
  padding: 18px 0;
}
.builder {
  border-bottom: 1px solid #f0ece5;
  padding-bottom: 18px;
  margin-bottom: 18px;
}
h3 {
  font-size: 15px;
  margin-bottom: 10px;
}
h3 span {
  color: #999;
  font-size: 12px;
  font-weight: normal;
  margin-right: 6px;
}
.label {
  font-size: 13px;
  color: #666;
  margin: 2px 0 6px;
}
.presets {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 10px;
}
.presets span {
  border: 1.5px solid #e4e4e4;
  border-radius: 18px;
  padding: 4px 14px;
  font-size: 13px;
  cursor: pointer;
}
.presets span.on {
  border-color: #3ad4a7;
  background: #f1fcf8;
  font-weight: bold;
}
.preview {
  background: #111;
  color: #3ad4a7;
  border-radius: 6px;
  padding: 12px 14px;
  font-size: 13px;
  word-break: break-all;
  font-family: monospace;
}
.code {
  font-family: monospace;
}
</style>
