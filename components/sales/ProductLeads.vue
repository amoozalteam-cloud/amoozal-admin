<template>
  <div class="split">
    <!-- لیست محصولات -->
    <div class="card plist-card">
      <v-text-field
        v-model="search"
        clearable
        dense
        hide-details
        outlined
        placeholder="جستجوی محصول…"
        prepend-inner-icon="mdi-magnify"
        class="mb-2"
      />
      <div class="filters">
        <span :class="{ on: !kind }" @click="kind = null">همه</span>
        <span v-for="k in kindList" :key="k.key" :class="{ on: kind === k.key }" @click="kind = k.key">{{
          k.text
        }}</span>
      </div>
      <v-progress-linear v-if="loading.products" color="primary" indeterminate rounded />
      <div class="plist">
        <div
          v-for="p in visibleProducts"
          :key="p.code"
          :class="{ on: p.code === code }"
          class="pitem"
          @click="select(p.code)"
        >
          <span class="ptxt">
            <b>{{ p.title }}</b>
            <small>{{ p.kind_label }} · آخرین لید {{ ago(p.last_at) }}</small>
            <small v-if="p.consult" class="cons">{{ fa(p.consult) }} درخواست مشاوره</small>
          </span>
          <span class="cnt">
            <i v-if="p.new" class="n">{{ fa(p.new) }} جدید</i>
            <i class="t">{{ fa(p.total) }}</i>
          </span>
        </div>
        <div v-if="!loading.products && !visibleProducts.length" class="empty">در این بازه لیدی نیست</div>
      </div>
      <div class="hint">
        {{
          since
            ? '«جدید» = از آخرین باری که این صفحه را باز کرده‌اید (' + ago(since) + ')'
            : '«جدید» از دفعه‌ی بعد که این صفحه را باز کنید نشان داده می‌شود'
        }}
      </div>
    </div>

    <!-- لیدهای محصول انتخاب‌شده -->
    <div class="card">
      <div v-if="!code" class="empty big">از ستون کنار یک محصول را انتخاب کنید تا لیدهایش را ببینید.</div>
      <template v-else>
        <div class="head">
          <div class="flex-grow-1">
            <b class="ttl">{{ current ? current.title : code }}</b>
            <div class="sum">
              {{ fa(counts.all) }} لید
              <template v-if="counts.paid">· {{ fa(counts.paid) }} ثبت‌نام کامل</template>
              <template v-if="counts.first_paid">· {{ fa(counts.first_paid) }} مرحله اول</template>
              <template v-if="counts.consult">· {{ fa(counts.consult) }} درخواست مشاوره</template>
              <template v-if="counts.unpaid">· {{ fa(counts.unpaid) }} پرداخت‌نکرده</template>
              <template v-if="counts.abandoned">· {{ fa(counts.abandoned) }} سبد رهاشده</template>
            </div>
          </div>
          <v-btn :loading="loading.mobiles" depressed outlined rounded small @click="copyMobiles">
            <v-icon small>mdi-content-copy</v-icon> کپی همه‌ی شماره‌ها
          </v-btn>
          <v-btn v-if="isAdmin" :loading="loading.export" color="primary" depressed rounded small @click="exportExcel">
            <v-icon small>mdi-download</v-icon> اکسل همین لیست
          </v-btn>
        </div>
        <div class="filters">
          <span
            v-for="s in statusChips"
            :key="s.key || 'all'"
            :class="{ on: status === s.key }"
            @click="setStatus(s.key)"
            >{{ s.text }} {{ fa(s.count) }}</span
          >
          <v-text-field
            v-model="q"
            class="qbox"
            clearable
            dense
            hide-details
            outlined
            placeholder="نام یا موبایل"
            prepend-inner-icon="mdi-magnify"
            @keyup.enter="reload"
            @click:clear="
              q = '';
              reload();
            "
          />
          <span class="lock"><v-icon x-small>mdi-lock</v-icon> فقط مشاهده</span>
        </div>

        <v-data-table
          :headers="headers"
          :items="list.items"
          :loading="loading.list"
          :item-class="(it) => (isNew(it) ? 'new' : '')"
          disable-pagination
          disable-sort
          hide-default-footer
          no-data-text="لیدی با این فیلتر نیست"
          loading-text="در حال بارگذاری…"
        >
          <template #[`item.name`]="{ item }">
            <b>{{ item.name || '—' }}</b>
          </template>
          <template #[`item.mobile_number`]="{ item }">
            <span class="tel" dir="ltr">{{ item.mobile_number }}</span>
            <v-btn v-if="item.mobile_number" icon x-small color="primary" @click="copy(item.mobile_number)">
              <v-icon x-small>mdi-content-copy</v-icon>
            </v-btn>
          </template>
          <template #[`item.title`]="{ item }">
            <span class="ftitle" :title="item.title">{{ item.kind === 'purchase' ? 'خرید آنلاین' : item.title }}</span>
          </template>
          <template #[`item.status_label`]="{ item }">
            <span :class="['chip', 's-' + chipStatus(item)]">{{ item.status_label }}</span>
          </template>
          <template #[`item.source`]="{ item }">
            <span class="grey--text text--darken-1">{{
              item.source === 'مستقیم / نامشخص' ? 'مستقیم' : item.source
            }}</span>
          </template>
          <template #[`item.at`]="{ item }">
            <span class="grey--text">{{ ago(item.at) }}</span>
          </template>
          <template #[`item.answers`]="{ item }">
            <v-btn v-if="item.submission_id" x-small text color="primary" @click="openAnswers(item)">پاسخ‌ها</v-btn>
          </template>
        </v-data-table>
        <div class="d-flex align-center justify-space-between mt-3">
          <span class="grey--text text-caption">{{ fa(list.meta.total || 0) }} مورد</span>
          <v-pagination
            v-if="list.meta.last_page > 1"
            v-model="page"
            :length="list.meta.last_page"
            total-visible="7"
            @input="fetchLeads"
          />
        </div>
      </template>
    </div>

    <v-dialog v-model="answers.open" max-width="560" scrollable>
      <v-card class="rounded-lg">
        <v-card-title class="d-flex">
          <span>{{ answers.name || 'پاسخ‌ها' }}</span>
          <v-spacer />
          <v-btn icon small @click="answers.open = false"><v-icon>mdi-close</v-icon></v-btn>
        </v-card-title>
        <v-card-text>
          <v-progress-linear v-if="answers.loading" color="primary" indeterminate rounded />
          <template v-if="answers.data">
            <div class="grey--text text-caption mb-3">
              {{ answers.data.form }} · {{ dateTime(answers.data.created_at) }}
              <span v-if="answers.data.consult" class="chip s-consult mr-1">درخواست مشاوره</span>
            </div>
            <div v-for="(a, i) in answers.data.answers" :key="i" class="ans">
              <small>{{ a.question }}</small>
              <div>{{ a.answer }}</div>
            </div>
            <div v-if="!answers.data.answers.length" class="empty">جوابی ثبت نشده</div>
          </template>
        </v-card-text>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
// پنل فروش: لیدهای هر محصول (کارگاه، دوره‌ی حضوری، دوره‌ی آنلاین، …) — فقط مشاهده
import { SALES } from '~/api';
import { panelRole } from '~/utils/panel-roles';
import { jalaliDateTime, saveBlob } from '~/utils/form-builder';

export const SEEN_KEY = 'amz_sales_products_seen';

const norm = (s) =>
  String(s || '')
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[‌\s]+/g, ' ')
    .trim()
    .toLowerCase();

export default {
  name: 'ProductLeads',
  props: {
    from: { type: String, required: true },
    to: { type: String, required: true },
    initialCode: { type: String, default: null }
  },
  data: () => ({
    since: null,
    products: [],
    kinds: {},
    search: '',
    kind: null,
    code: null,
    status: null,
    q: '',
    page: 1,
    list: { items: [], meta: {} },
    loading: { products: false, list: false, mobiles: false, export: false },
    answers: { open: false, loading: false, data: null, name: '' },
    statusDefs: [
      { key: 'unpaid', text: 'پرداخت‌نکرده' },
      { key: 'consult', text: 'مشاوره' },
      { key: 'first_paid', text: 'مرحله اول' },
      { key: 'paid', text: 'ثبت‌نام کامل' },
      { key: 'abandoned', text: 'سبد رهاشده' },
      { key: 'none', text: 'بدون پرداخت' }
    ],
    headers: [
      { text: 'نام', value: 'name' },
      { text: 'موبایل', value: 'mobile_number' },
      { text: 'فرم', value: 'title' },
      { text: 'وضعیت', value: 'status_label' },
      { text: 'منبع', value: 'source' },
      { text: 'زمان', value: 'at' },
      { text: '', value: 'answers' }
    ]
  }),
  computed: {
    isAdmin() {
      return panelRole(this.$auth.user) === 'administrator';
    },
    kindList() {
      const used = new Set(this.products.map((p) => p.kind));
      return Object.keys(this.kinds)
        .filter((k) => used.has(k))
        .map((k) => ({ key: k, text: this.kinds[k] }));
    },
    visibleProducts() {
      const q = norm(this.search);
      return this.products.filter((p) => (!this.kind || p.kind === this.kind) && (!q || norm(p.title).includes(q)));
    },
    current() {
      return this.products.find((p) => p.code === this.code);
    },
    counts() {
      const c = { ...((this.list.meta && this.list.meta.status_counts) || {}) };
      c.all = Object.values(c).reduce((s, n) => s + Number(n || 0), 0);
      return c;
    },
    statusChips() {
      return [{ key: null, text: 'همه', count: this.counts.all }].concat(
        this.statusDefs.filter((s) => this.counts[s.key]).map((s) => ({ ...s, count: this.counts[s.key] }))
      );
    }
  },
  watch: {
    from() {
      this.refresh();
    },
    to() {
      this.refresh();
    }
  },
  created() {
    if (process.browser) {
      this.since = localStorage.getItem(SEEN_KEY);
      localStorage.setItem(SEEN_KEY, new Date().toISOString());
    }
    this.code = this.initialCode;
    this.refresh();
  },
  methods: {
    refresh() {
      this.fetchProducts();
      if (this.code) this.reload();
    },
    async fetchProducts() {
      this.loading.products = true;
      try {
        const d = (
          await this.$axios.$get(SALES('products'), {
            params: { from: this.from, to: this.to, since: this.since || undefined }
          })
        ).data;
        this.products = d.products;
        this.kinds = d.kinds;
        this.$emit('loaded', d);
        if (!this.code && this.products.length) this.select(this.products[0].code);
      } catch (e) {
        this.$toast.error('خطا در دریافت لیست محصولات');
      }
      this.loading.products = false;
    },
    select(code) {
      this.code = code;
      this.status = null;
      this.q = '';
      this.$emit('select', code);
      this.reload();
    },
    setStatus(key) {
      this.status = key;
      this.reload();
    },
    reload() {
      this.page = 1;
      this.fetchLeads();
    },
    params(extra = {}) {
      return {
        from: this.from,
        to: this.to,
        product: this.code,
        status: this.status || undefined,
        q: this.q || undefined,
        ...extra
      };
    },
    async fetchLeads() {
      const code = this.code;
      this.loading.list = true;
      try {
        const res = await this.$axios.$get(SALES('leads'), { params: this.params({ page: this.page }) });
        if (code === this.code) this.list = { items: res.data, meta: res.meta };
      } catch (e) {
        this.$toast.error('خطا در دریافت لیدها');
      }
      this.loading.list = false;
    },
    async copyMobiles() {
      this.loading.mobiles = true;
      try {
        const d = (await this.$axios.$get(SALES('leads/mobiles'), { params: this.params() })).data;
        if (!d.count) this.$toast.info('شماره‌ای در این لیست نیست');
        else {
          await navigator.clipboard.writeText(d.mobiles.join('\n'));
          this.$toast.success(`${this.fa(d.count)} شماره کپی شد`);
        }
      } catch (e) {
        this.$toast.error('کپی نشد');
      }
      this.loading.mobiles = false;
    },
    async exportExcel() {
      this.loading.export = true;
      try {
        const blob = await this.$axios.$get(SALES('leads/export'), { params: this.params(), responseType: 'blob' });
        const title = (this.current ? this.current.title : this.code).replace(/[\\/:*?"<>|]/g, ' ');
        saveBlob(blob, `لیدهای ${title} ${this.from} تا ${this.to}.xlsx`);
      } catch (e) {
        this.$toast.error('خروجی گرفته نشد');
      }
      this.loading.export = false;
    },
    async openAnswers(item) {
      this.answers = { open: true, loading: true, data: null, name: item.name };
      try {
        this.answers.data = (await this.$axios.$get(SALES(`leads/answers/${item.submission_id}`))).data;
      } catch (e) {
        this.$toast.error('پاسخ‌ها دریافت نشد');
      }
      this.answers.loading = false;
    },
    chipStatus(item) {
      if (item.kind === 'purchase') return 'failed';
      return item.status || 'none';
    },
    isNew(item) {
      return this.since && item.at && new Date(item.at) > new Date(this.since);
    },
    copy(text) {
      navigator.clipboard.writeText(text);
      this.$toast.success('کپی شد');
    },
    ago(v) {
      if (!v) return '—';
      const m = Math.round((Date.now() - new Date(v)) / 60000);
      if (m < 1) return 'همین الان';
      if (m < 60) return `${this.fa(m)} دقیقه پیش`;
      if (m < 24 * 60) return `${this.fa(Math.round(m / 60))} ساعت پیش`;
      if (m < 48 * 60) return 'دیروز';
      return jalaliDateTime(v);
    },
    dateTime: jalaliDateTime,
    fa(n) {
      return Number(n || 0).toLocaleString('fa-IR');
    }
  }
};
</script>

<style scoped>
.split {
  display: grid;
  grid-template-columns: 330px minmax(0, 1fr);
  gap: 12px;
  align-items: start;
}
.card {
  background: #fff;
  border-radius: 16px;
  padding: 16px;
}
.plist-card {
  position: sticky;
  top: 72px;
  max-height: calc(100vh - 90px);
  display: flex;
  flex-direction: column;
}
.plist {
  overflow-y: auto;
  flex: 1;
  margin: 4px -6px 0;
}
.pitem {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  padding: 9px 10px;
  border-radius: 10px;
  cursor: pointer;
  margin-bottom: 2px;
}
.pitem:hover {
  background: #f5f6f8;
}
.pitem.on {
  background: #111;
  color: #fff;
}
.ptxt {
  min-width: 0;
}
.ptxt b {
  display: block;
  font-size: 13px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.ptxt small {
  display: block;
  color: #999;
  font-size: 11px;
}
.ptxt small.cons {
  color: #b8711a;
}
.pitem.on small {
  color: #bbb;
}
.cnt {
  display: flex;
  gap: 4px;
  flex: none;
}
.cnt i {
  font-style: normal;
  font-size: 11px;
  border-radius: 20px;
  padding: 1px 8px;
}
.cnt .n {
  background: #e04848;
  color: #fff;
}
.cnt .t {
  background: #f0f2f5;
  color: #555;
}
.pitem.on .cnt .t {
  background: #3a3a3a;
  color: #fff;
}
.hint {
  color: #999;
  font-size: 11px;
  margin-top: 8px;
}
.filters {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  align-items: center;
  margin-bottom: 10px;
}
.filters > span {
  background: #f3f4f7;
  border-radius: 10px;
  padding: 5px 12px;
  color: #555;
  font-size: 12px;
  cursor: pointer;
}
.filters > span.on {
  background: #111;
  color: #fff;
}
.filters > span.lock {
  background: none;
  cursor: default;
  color: #999;
  margin-right: auto;
}
.qbox {
  max-width: 200px;
}
.head {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}
.ttl {
  font-size: 16px;
}
.sum {
  color: #888;
  font-size: 12px;
  margin-top: 2px;
}
.tel {
  font-weight: bold;
  letter-spacing: 0.5px;
}
.ftitle {
  display: inline-block;
  max-width: 140px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  vertical-align: middle;
}
::v-deep td,
::v-deep th {
  white-space: nowrap;
  padding: 0 7px !important;
}
::v-deep tr.new td {
  background: #f3fcf9;
}
.chip {
  border-radius: 14px;
  padding: 2px 10px;
  font-size: 11px;
  font-weight: bold;
  white-space: nowrap;
  background: #f1f1f1;
  color: #555;
}
.chip.s-consult {
  background: #fff3e2;
  color: #b8711a;
}
.chip.s-failed,
.chip.s-unpaid {
  background: #ffeaea;
  color: #d23c3c;
}
.chip.s-first_paid {
  background: #e8f6ff;
  color: #1b7fc4;
}
.chip.s-paid {
  background: #e3f8f1;
  color: #0f8a66;
}
.ans {
  padding: 8px 0;
  border-bottom: 1px solid #f2f2f2;
}
.ans small {
  color: #888;
}
.ans div {
  white-space: pre-wrap;
  color: #111;
}
.empty {
  color: #999;
  font-size: 12px;
  padding: 10px 0;
}
.empty.big {
  padding: 60px 0;
  text-align: center;
  font-size: 14px;
}
@media (max-width: 960px) {
  .split {
    grid-template-columns: 1fr;
  }
  .plist-card {
    position: static;
    max-height: 360px;
  }
}
</style>
