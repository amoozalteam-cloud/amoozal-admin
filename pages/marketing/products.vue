<template>
  <div class="mk">
    <div class="top">
      <h2>گزارش محصول</h2>
      <RangeBar @change="onRange" />
    </div>
    <div class="period">{{ periodText }} · فقط آمار (بدون نام و شماره)</div>

    <div class="picker-row">
      <v-autocomplete
        v-model="code"
        :items="pickerItems"
        :filter="pickerFilter"
        class="picker"
        clearable
        dense
        hide-details
        item-text="title"
        item-value="code"
        no-data-text="محصولی با این اسم پیدا نشد"
        outlined
        placeholder="اسم دوره، پکیج یا کارگاه را بنویسید…"
        prepend-inner-icon="mdi-magnify"
        @change="selectProduct"
      >
        <template #item="{ item }">
          <span :class="['chip', 'k-' + item.kind]">{{ kinds[item.kind] || '' }}</span>
          <span class="mr-2">{{ item.title }}</span>
        </template>
      </v-autocomplete>
      <span class="hint">همه‌ی فرم‌های یک کارگاه (ثبت‌نام، پیش‌ثبت‌نام، مشاوره، زودهنگام) یکجا شمرده می‌شوند</span>
    </div>

    <v-progress-linear v-if="loading.table || loading.detail" color="primary" indeterminate rounded class="mb-2" />

    <!-- جزئیات محصول انتخاب‌شده -->
    <template v-if="detail && code">
      <h3 class="ptitle">
        <span :class="['chip', 'k-' + detail.product.kind]">{{ detail.product.kind_label }}</span>
        {{ detail.product.title }}
      </h3>
      <div class="kpis">
        <div class="kpi dark">
          <small>کل لید</small>
          <b>{{ fa(detail.totals.leads) }}</b>
          <div :class="['d', delta(detail.totals.leads, detail.previous.leads).cls]">
            {{ delta(detail.totals.leads, detail.previous.leads).text }}
          </div>
        </div>
        <div class="kpi">
          <small>{{ detail.product.kind === 'online' ? 'سبد رهاشده' : 'پرکردن فرم' }}</small>
          <b>{{ fa(detail.product.kind === 'online' ? detail.totals.abandoned : detail.totals.form) }}</b>
          <div class="d">
            {{ detail.product.kind === 'online' ? 'خرید ناموفق، بعداً هم نخریده' : 'فرم ثبت‌نام و پیش‌ثبت‌نام' }}
          </div>
        </div>
        <div class="kpi">
          <small>درخواست مشاوره</small>
          <b>{{ fa(detail.totals.consult) }}</b>
          <div :class="['d', diff(detail.totals.consult, detail.previous.consult).cls]">
            {{ diff(detail.totals.consult, detail.previous.consult).text }}
          </div>
        </div>
        <div class="kpi">
          <small>لید با منبع مشخص (utm)</small>
          <b>{{ fa(trackedPct) }}٪</b>
          <div class="d">{{ fa(trackedLeads) }} از {{ fa(detail.totals.leads) }} لید</div>
        </div>
      </div>

      <div class="grid">
        <div class="card">
          <h3>
            روند {{ detail.range.days > 62 ? 'ماهانه' : 'روزانه' }}ی همین محصول
            <span>تعداد لید</span>
          </h3>
          <svg :viewBox="`0 0 ${detail.series.length * 10} 100`" class="chart" preserveAspectRatio="none">
            <g v-for="(b, i) in detail.series" :key="i">
              <title>{{ b.label }}&#10;لید: {{ fa(b.leads) }}</title>
              <rect :height="bh(b.leads)" :x="i * 10 + 2" :y="100 - bh(b.leads)" class="l" rx="0.8" width="6" />
            </g>
          </svg>
          <div class="xlabels">
            <span v-for="(b, i) in detail.series" :key="'x' + i">{{ showLabel(i) ? b.label : '' }}</span>
          </div>
        </div>

        <div class="card">
          <h3>این لیدها از کجا آمده‌اند <span>utm و سایت ارجاع‌دهنده</span></h3>
          <div v-for="(r, i) in detail.sources" :key="'s' + i" class="topic">
            <span :title="sourceText(r)">{{ sourceText(r) }}</span>
            <div class="bar"><u :style="{ width: pct(r.leads, maxSource) }" /></div>
            <b>{{ fa(r.leads) }}</b>
          </div>
          <div v-if="!detail.sources.length" class="empty">داده‌ای در این بازه نیست</div>
          <h3 class="mt-4">کمپین‌ها <span>utm_campaign</span></h3>
          <div v-for="(r, i) in detail.campaigns" :key="'c' + i" class="topic">
            <span :title="r.campaign"
              >{{ r.campaign }} <small>· {{ r.source }}</small></span
            >
            <div class="bar"><u class="dk" :style="{ width: pct(r.leads, maxCampaign) }" /></div>
            <b>{{ fa(r.leads) }}</b>
          </div>
          <div v-if="!detail.campaigns.length" class="empty">برای این محصول کمپین utm ثبت نشده</div>
        </div>
      </div>
    </template>

    <!-- جدول همه‌ی محصولات -->
    <div v-if="table" class="card mt-3">
      <h3>
        همه‌ی محصولات در این بازه
        <span>روی هر ردیف بزنید تا جزئیاتش بالا بیاید · مرتب‌سازی با کلیک روی ستون</span>
        <span v-if="since">· «جدید» = از آخرین باری که این صفحه را باز کرده‌اید</span>
      </h3>
      <div class="filters">
        <span :class="{ on: !kind }" @click="kind = null">همه ({{ fa(table.products.length) }})</span>
        <span v-for="k in kindList" :key="k.key" :class="{ on: kind === k.key }" @click="kind = k.key"
          >{{ k.text }} ({{ fa(k.count) }})</span
        >
      </div>
      <div class="scroll">
        <table>
          <tr>
            <th
              v-for="c in columns"
              :key="c.key"
              :class="{ s: sort.key === c.key, sortable: c.sort }"
              @click="sortBy(c)"
            >
              {{ c.text }}<i v-if="sort.key === c.key">{{ sort.desc ? ' ▼' : ' ▲' }}</i>
            </th>
          </tr>
          <tr
            v-for="r in rows"
            :key="r.code"
            :class="{ on: r.code === code, fresh: r.new }"
            class="click"
            @click="selectProduct(r.code, true)"
          >
            <td>
              <b>{{ r.title }}</b>
              <span v-if="r.new" class="nchip">{{ fa(r.new) }} جدید</span>
            </td>
            <td>
              <span :class="['chip', 'k-' + r.kind]">{{ r.kind_label }}</span>
            </td>
            <td>
              <b>{{ fa(r.leads) }}</b>
            </td>
            <td>{{ r.form ? fa(r.form) : '—' }}</td>
            <td>{{ r.abandoned ? fa(r.abandoned) : '—' }}</td>
            <td>{{ r.consult ? fa(r.consult) : '—' }}</td>
            <td :class="change(r).cls">{{ change(r).text }}</td>
          </tr>
        </table>
      </div>
      <div v-if="!rows.length" class="empty">در این بازه لیدی نیست</div>
    </div>
  </div>
</template>

<script>
import RangeBar from '~/components/sales/RangeBar';
import { MARKETING } from '~/api';
import { MK_SEEN_KEY } from '~/utils/panel-roles';

const norm = (s) =>
  String(s || '')
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[‌\s]+/g, ' ')
    .trim()
    .toLowerCase();

export default {
  components: { RangeBar },
  data: () => ({
    from: '',
    to: '',
    since: null,
    code: null,
    kind: null,
    table: null,
    detail: null,
    loading: { table: false, detail: false },
    sort: { key: 'leads', desc: true },
    columns: [
      { key: 'title', text: 'محصول', sort: true },
      { key: 'kind', text: 'نوع', sort: true },
      { key: 'leads', text: 'لید', sort: true },
      { key: 'form', text: 'فرم', sort: true },
      { key: 'abandoned', text: 'سبد رهاشده', sort: true },
      { key: 'consult', text: 'مشاوره', sort: true },
      { key: 'change', text: 'لید نسبت به دوره‌ی قبل', sort: true }
    ]
  }),
  computed: {
    kinds() {
      return (this.table && this.table.kinds) || {};
    },
    pickerItems() {
      if (!this.table) return [];
      const seen = {};
      const out = [];
      // اول محصولاتی که در این بازه لید دارند، بعد بقیه‌ی کاتالوگ
      for (const p of [...this.table.products, ...this.table.catalog]) {
        if (seen[p.code]) continue;
        seen[p.code] = 1;
        out.push({ code: p.code, title: p.title, kind: p.kind });
      }
      return out;
    },
    kindList() {
      if (!this.table) return [];
      return Object.keys(this.kinds)
        .map((k) => ({ key: k, text: this.kinds[k], count: this.table.products.filter((p) => p.kind === k).length }))
        .filter((k) => k.count);
    },
    rows() {
      if (!this.table) return [];
      const list = this.table.products.filter((p) => !this.kind || p.kind === this.kind);
      const { key, desc } = this.sort;
      const val = (r) => {
        if (key === 'change') return r.prev_leads ? (r.leads - r.prev_leads) / r.prev_leads : r.leads ? 9999 : 0;
        return r[key];
      };
      return [...list].sort((a, b) => {
        const x = val(a);
        const y = val(b);
        const c = typeof x === 'string' ? x.localeCompare(y, 'fa') : x - y;
        return desc ? -c : c;
      });
    },
    maxSource() {
      return Math.max(1, ...this.detail.sources.map((r) => r.leads));
    },
    maxCampaign() {
      return Math.max(1, ...this.detail.campaigns.map((r) => r.leads));
    },
    maxBar() {
      return Math.max(1, ...this.detail.series.map((b) => b.leads));
    },
    trackedLeads() {
      return this.detail.sources.filter((r) => r.source).reduce((s, r) => s + r.leads, 0);
    },
    trackedPct() {
      return this.detail.totals.leads ? Math.round((this.trackedLeads * 100) / this.detail.totals.leads) : 0;
    },
    periodText() {
      if (!this.from) return '';
      const f = (v) =>
        new Intl.DateTimeFormat('fa-IR', {
          timeZone: 'Asia/Tehran',
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        }).format(new Date(v + 'T12:00:00+03:30'));
      return this.from === this.to ? f(this.from) : `${f(this.from)} تا ${f(this.to)}`;
    }
  },
  created() {
    if (this.$route.query.code) this.code = String(this.$route.query.code);
    if (process.browser) {
      this.since = localStorage.getItem(MK_SEEN_KEY);
      localStorage.setItem(MK_SEEN_KEY, new Date().toISOString());
      this.$nuxt.$emit('mk-products-seen');
    }
  },
  methods: {
    onRange({ from, to }) {
      this.from = from;
      this.to = to;
      this.fetchTable();
      if (this.code) this.fetchDetail();
    },
    selectProduct(code, scroll = false) {
      this.code = code || null;
      this.$router.replace({ query: this.code ? { code: this.code } : {} });
      if (!this.code) {
        this.detail = null;
        return;
      }
      this.fetchDetail();
      if (scroll && process.browser) window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    pickerFilter(item, query) {
      const q = norm(query);
      return !q || norm(item.title).includes(q);
    },
    params(extra = {}) {
      return { from: this.from, to: this.to, ...extra };
    },
    async fetchTable() {
      this.loading.table = true;
      try {
        this.table = (
          await this.$axios.$get(MARKETING('products'), { params: this.params({ since: this.since || undefined }) })
        ).data;
      } catch (e) {
        this.$toast.error('خطا در دریافت اطلاعات');
      }
      this.loading.table = false;
    },
    async fetchDetail() {
      const code = this.code;
      this.loading.detail = true;
      try {
        const d = (await this.$axios.$get(MARKETING('product'), { params: this.params({ code }) })).data;
        if (code === this.code) this.detail = d;
      } catch (e) {
        this.$toast.error('خطا در دریافت اطلاعات محصول');
      }
      this.loading.detail = false;
    },
    sortBy(c) {
      if (!c.sort) return;
      if (this.sort.key === c.key) this.sort.desc = !this.sort.desc;
      else this.sort = { key: c.key, desc: c.key !== 'title' && c.key !== 'kind' };
    },
    sourceText(r) {
      if (!r.source) return 'مستقیم / نامشخص';
      return r.medium ? `${r.source} · ${r.medium}` : r.source;
    },
    delta(now, prev) {
      if (!prev && !now) return { text: 'بدون تغییر نسبت به دوره‌ی قبل', cls: '' };
      if (!prev) return { text: 'دوره‌ی قبل: صفر', cls: 'up' };
      const p = Math.round(((now - prev) * 100) / prev);
      if (p === 0) return { text: 'مثل دوره‌ی قبل', cls: '' };
      return { text: `${p > 0 ? '▲' : '▼'} ${this.fa(Math.abs(p))}٪ نسبت به دوره‌ی قبل`, cls: p > 0 ? 'up' : 'dn' };
    },
    diff(now, prev) {
      const d = now - prev;
      if (!d) return { text: 'مثل دوره‌ی قبل', cls: '' };
      return { text: `${d > 0 ? '▲' : '▼'} ${this.fa(Math.abs(d))} نفر نسبت به دوره‌ی قبل`, cls: d > 0 ? 'up' : 'dn' };
    },
    change(r) {
      if (!r.prev_leads) return r.leads ? { text: 'جدید', cls: 'up' } : { text: '—', cls: '' };
      const p = Math.round(((r.leads - r.prev_leads) * 100) / r.prev_leads);
      if (!p) return { text: '—', cls: '' };
      return { text: `${p > 0 ? '▲' : '▼'} ${this.fa(Math.abs(p))}٪`, cls: p > 0 ? 'up' : 'dn' };
    },
    bh(v) {
      return v ? Math.max(2, (v * 96) / this.maxBar) : 0;
    },
    showLabel(i) {
      const n = this.detail.series.length;
      const step = n > 16 ? Math.ceil(n / 10) : 1;
      return i % step === 0 || i === n - 1;
    },
    fa(n) {
      return Number(n || 0).toLocaleString('fa-IR');
    },
    pct(v, max) {
      return `${Math.max(v ? 3 : 0, Math.round((v * 100) / max))}%`;
    }
  }
};
</script>

<style scoped>
.mk {
  padding: 4px 8px;
}
.top {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
}
.period {
  color: #888;
  font-size: 12px;
  margin: 6px 4px 12px;
}
.picker-row {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 14px;
}
.picker {
  max-width: 520px;
  background: #fff;
  border-radius: 12px;
}
.picker ::v-deep fieldset {
  border: 2px solid #3ad4a7 !important;
  border-radius: 12px;
}
.hint {
  color: #999;
  font-size: 12px;
}
.ptitle {
  font-size: 16px;
  margin: 4px 4px 10px;
}
.kpis {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-bottom: 12px;
}
.kpis.five {
  grid-template-columns: repeat(5, 1fr);
}
.kpi {
  background: #fff;
  border-radius: 16px;
  padding: 16px 18px;
}
.kpi.dark {
  background: #111;
  color: #fff;
}
.kpi small {
  color: #999;
  font-size: 12px;
}
.kpi b {
  display: block;
  font-size: 26px;
  margin: 6px 0 4px;
}
.kpi .d {
  font-size: 12px;
  color: #999;
}
.kpi .d.up {
  color: #0f9d74;
}
.kpi .d.dn {
  color: #e04848;
}
.kpi.dark .d.up {
  color: #3ad4a7;
}
.kpi.dark .d.dn {
  color: #ff7b7b;
}
.grid {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
  gap: 12px;
  align-items: start;
}
.card {
  background: #fff;
  border-radius: 16px;
  padding: 18px;
}
.card h3 {
  font-size: 15px;
  margin-bottom: 12px;
}
.card h3 span {
  color: #999;
  font-size: 12px;
  font-weight: normal;
  margin-right: 6px;
}
.chart {
  display: block;
  width: 100%;
  height: 200px;
  transform: scaleX(-1);
}
.chart rect.l {
  fill: #3ad4a7;
}
.chart rect.p {
  fill: #111;
}
.xlabels {
  display: flex;
  direction: rtl;
  margin-top: 4px;
}
.xlabels span {
  flex: 1;
  min-width: 0;
  font-size: 10px;
  color: #999;
  text-align: center;
  white-space: nowrap;
}
.lg {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #666;
  margin-top: 10px;
}
.lg i {
  display: inline-block;
  width: 10px;
  height: 10px;
  border-radius: 3px;
  margin-left: 4px;
}
i.l {
  background: #3ad4a7;
}
i.p {
  background: #111;
}
.topic {
  display: grid;
  grid-template-columns: 150px 1fr 40px;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  padding: 4px 0;
}
.topic span {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.topic small {
  color: #999;
}
.topic b {
  text-align: left;
}
.bar {
  background: #f1f1f1;
  border-radius: 6px;
  height: 8px;
}
.bar u {
  display: block;
  height: 8px;
  border-radius: 6px;
  background: #3ad4a7;
}
.bar u.dk {
  background: #111;
}
.filters {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  margin-bottom: 10px;
}
.filters span {
  background: #f3f4f7;
  border-radius: 10px;
  padding: 6px 12px;
  color: #555;
  font-size: 12px;
  cursor: pointer;
}
.filters span.on {
  background: #111;
  color: #fff;
}
.scroll {
  overflow-x: auto;
}
table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}
th {
  text-align: right;
  color: #999;
  font-weight: normal;
  font-size: 12px;
  padding: 8px 6px;
  white-space: nowrap;
  user-select: none;
}
th.sortable {
  cursor: pointer;
}
th.s {
  color: #111;
  font-weight: bold;
}
th i {
  font-style: normal;
  font-size: 9px;
}
td {
  padding: 9px 6px;
  border-top: 1px solid #f2f2f2;
}
tr.click {
  cursor: pointer;
}
tr.click:hover td {
  background: #fafafa;
}
tr.fresh td {
  background: #f6fcfa;
}
.nchip {
  background: #e04848;
  color: #fff;
  border-radius: 20px;
  font-size: 10px;
  padding: 1px 7px;
  margin-right: 6px;
  white-space: nowrap;
}
tr.on td {
  background: #effbf7 !important;
}
.up {
  color: #0f9d74;
}
.dn {
  color: #e04848;
}
.chip {
  display: inline-block;
  border-radius: 14px;
  padding: 2px 10px;
  font-size: 11px;
  font-weight: bold;
  white-space: nowrap;
  background: #f1f1f1;
  color: #555;
}
.chip.k-online {
  background: #e8f6ff;
  color: #1b7fc4;
}
.chip.k-workshop {
  background: #eef0ff;
  color: #4a55c8;
}
.chip.k-termic {
  background: #fff4dc;
  color: #b07a00;
}
.chip.k-mini {
  background: #e3f8f1;
  color: #0f8a66;
}
.empty {
  color: #999;
  font-size: 12px;
  padding: 10px 0;
}
@media (max-width: 960px) {
  .kpis,
  .kpis.five {
    grid-template-columns: 1fr 1fr;
  }
  .grid {
    grid-template-columns: 1fr;
  }
}
</style>
