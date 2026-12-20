<template>
  <div class="sales">
    <div class="top">
      <div class="ranges">
        <span v-for="r in ranges" :key="r.key" :class="{ on: range === r.key }" @click="setRange(r.key)">{{
          r.text
        }}</span>
        <span :class="{ on: range === 'custom' }" @click="range = 'custom'">بازه‌ی دلخواه</span>
      </div>
      <div v-if="range === 'custom'" class="custom">
        <datePicker
          v-model="custom.range"
          color="#3AD4A7"
          display-format="jD jMMMM jYYYY"
          format="YYYY-MM-DD"
          placeholder="انتخاب از تا (شمسی)"
          range
          type="date"
        />
        <v-btn color="primary" depressed rounded small @click="applyCustom">نمایش</v-btn>
      </div>
      <v-menu left offset-y max-width="380">
        <template #activator="{ on }">
          <v-btn class="bell" icon v-on="on" @click="openBell">
            <v-badge :content="faNum(unread)" :value="unread > 0" color="red" overlap>
              <v-icon>mdi-bell-outline</v-icon>
            </v-badge>
          </v-btn>
        </template>
        <v-card class="pa-3 rounded-lg">
          <div class="d-flex align-center mb-2">
            <b>اعلان‌ها</b>
            <v-spacer />
            <v-btn v-if="canNotify" x-small text color="primary" @click="askPermission">روشن کردن اعلان مرورگر</v-btn>
          </div>
          <div v-if="!feed.length" class="grey--text text-caption">
            هنوز مورد جدیدی نیامده (هر یک دقیقه بررسی می‌شود)
          </div>
          <div v-for="(it, i) in feed" :key="i" class="feed-item">
            <b>{{ it.type === 'purchase' ? '💰 خرید موفق' : '🔔 ' + it.label }}</b>
            {{ it.name }} — {{ it.title }}
            <small>{{ ago(it.at) }}</small>
          </div>
        </v-card>
      </v-menu>
    </div>
    <div class="period">{{ periodText }}</div>
    <div v-if="tab === 'summary' || tab === 'purchases'" class="srcs">
      <span
        v-for="o in sourceOpts"
        :key="o.text"
        :class="{ on: filter.source === o.value }"
        @click="setSource(o.value)"
        >{{ o.text }}</span
      >
    </div>

    <div class="tabs">
      <span v-for="t in tabs" :key="t.key" :class="{ on: tab === t.key }" @click="setTab(t.key)"
        >{{ t.text
        }}<i v-if="t.key === 'products' && newLeads && tab !== 'products'" class="tbadge">{{
          faNum(newLeads)
        }}</i></span
      >
    </div>

    <!-- خلاصه -->
    <div v-if="tab === 'summary'">
      <v-progress-linear v-if="loading.summary" color="primary" indeterminate rounded />
      <template v-if="summary">
        <div class="kpis dark">
          <div class="kpi">
            <small>مبلغ فروش</small>
            <b>{{ money(summary.sales.revenue) }} <span>تومان</span></b>
            <div :class="['d', delta(summary.sales.revenue, summary.sales.previous.revenue).cls]">
              {{ delta(summary.sales.revenue, summary.sales.previous.revenue).text }}
            </div>
            <div v-if="srcSplit" class="split">{{ srcSplit.amount }}</div>
          </div>
          <div class="kpi">
            <small>خرید موفق</small>
            <b>{{ faNum(summary.sales.count) }}</b>
            <div :class="['d', delta(summary.sales.count, summary.sales.previous.count).cls]">
              {{ delta(summary.sales.count, summary.sales.previous.count).text }}
            </div>
            <div v-if="srcSplit" class="split">{{ srcSplit.count }}</div>
          </div>
          <div class="kpi">
            <small>روش پرداخت</small>
            <b class="small">{{ gatewayText }}</b>
            <div class="d">{{ gatewayAmounts }}</div>
          </div>
          <div class="kpi">
            <small>کاربر جدید سایت</small>
            <b>{{ faNum(summary.users.new) }}</b>
            <div class="d">از {{ faNum(summary.users.total) }} کاربر</div>
          </div>
        </div>
        <div class="kpis">
          <div class="kpi click" @click="goLeads({})">
            <small>همه‌ی لیدها</small>
            <b>{{ faNum(summary.leads.total) }}</b>
            <div :class="['d', delta(summary.leads.total, summary.leads.previous).cls]">
              {{ delta(summary.leads.total, summary.leads.previous).text }}
            </div>
          </div>
          <div class="kpi click" @click="goLeads({ kind: 'form' })">
            <small>پاسخ فرم‌ها</small>
            <b>{{ faNum(summary.leads.form) }}</b>
            <div class="d">پیش‌ثبت‌نام و کارگاه‌ها</div>
          </div>
          <div class="kpi click" @click="goLeads({ status: 'consult' })">
            <small>درخواست مشاوره</small>
            <b>{{ faNum(summary.leads.consult) }}</b>
            <div class="d">پرداخت نکرده‌اند</div>
          </div>
          <div class="kpi click" @click="goLeads({ kind: 'purchase' })">
            <small>خرید ناموفق دوره‌ی آنلاین</small>
            <b>{{ faNum(summary.leads.purchase) }}</b>
            <div class="d">بدون تکرار؛ بعداً هم نخریده‌اند</div>
          </div>
        </div>

        <div class="row2">
          <div class="card">
            <h3>روند {{ summary.range.days > 62 ? 'ماهانه' : 'روزانه' }} <span>لید و خرید موفق</span></h3>
            <svg :viewBox="`0 0 ${summary.series.length * 10} 100`" class="chart" preserveAspectRatio="none">
              <g v-for="(b, i) in summary.series" :key="i">
                <title>{{ barTitle(b) }}</title>
                <rect :height="h(b.leads)" :x="i * 10 + 1.5" :y="100 - h(b.leads)" class="l" rx="0.8" width="3.3" />
                <rect
                  :height="h(b.purchases)"
                  :x="i * 10 + 5.2"
                  :y="100 - h(b.purchases)"
                  class="p"
                  rx="0.8"
                  width="3.3"
                />
              </g>
            </svg>
            <div class="xlabels">
              <span v-for="(b, i) in summary.series" :key="'x' + i">{{ showLabel(i) ? b.label : '' }}</span>
            </div>
            <div class="lg">
              <span><i class="l" />لید</span><span><i class="p" />خرید موفق</span>
            </div>
          </div>
          <div class="card">
            <h3>فروش بر اساس نوع <span>تومان</span></h3>
            <div v-for="k in summary.sales.kinds" :key="k.key" class="topic">
              <span
                >{{ k.label }} <small>({{ faNum(k.count) }} خرید)</small></span
              >
              <div class="bar">
                <u :style="{ width: pct(k.amount - (k.didar || 0), maxKind) }" /><u
                  v-if="k.didar"
                  class="dd"
                  :style="{ width: pct(k.didar, maxKind) }"
                />
              </div>
              <b>{{ money(k.amount) }}</b>
            </div>
            <div v-if="hasDidar" class="lg mt-1">
              <span><i class="p" />سایت</span><span><i class="dd" />دیدار</span>
            </div>
            <template v-if="summary.didar">
              <h3 class="mt-5">نیاز به بررسی در دیدار <span>در جمع فروش نیست</span></h3>
              <div
                v-for="f in summary.didar.review"
                :key="f.key"
                :class="['topic', { click: f.count }]"
                @click="f.count && goFlag(f.key)"
              >
                <span
                  ><span :class="['tg', 'f-' + f.key]">{{ f.label }}</span></span
                >
                <b>{{ faNum(f.count) }}</b>
              </div>
              <div class="grey--text text-caption mt-1">
                معامله‌های موفق کارشناسان در دیدار هر ۱۰ دقیقه خوانده می‌شود<template v-if="summary.didar.synced_at">
                  · آخرین بار {{ ago(summary.didar.synced_at) }}</template
                >. «احتمالاً تکراری» = همان مخاطب و همان محصول تا ۱۴ روز بعد از پرداخت در سایت.
              </div>
            </template>
            <h3 class="mt-5">بیشترین لید <span>بر اساس موضوع</span></h3>
            <div
              v-for="(t, i) in summary.leads.top"
              :key="'t' + i"
              class="topic click"
              @click="goLeads({ title: t.title })"
            >
              <span
                ><span :class="['chip', t.kind]">{{ t.label }}</span> {{ t.title || '—' }}</span
              >
              <b>{{ faNum(t.count) }}</b>
            </div>
            <div v-if="!summary.leads.top.length" class="grey--text text-caption">لیدی در این بازه نیست</div>
          </div>
        </div>
      </template>
    </div>

    <!-- لیدها بر اساس محصول -->
    <ProductLeads
      v-else-if="tab === 'products'"
      :from="from"
      :to="to"
      :initial-code="$route.query.product || null"
      @select="onProductSelect"
      @loaded="newLeads = 0"
    />

    <!-- لیست‌ها -->
    <div v-else class="card">
      <div class="filters">
        <template v-if="tab === 'leads'">
          <v-select v-model="filter.kind" :items="leadKinds" dense hide-details outlined label="نوع" @change="reload" />
          <v-select
            v-model="filter.status"
            :items="leadStatuses"
            dense
            hide-details
            outlined
            label="وضعیت"
            @change="reload"
          />
          <v-autocomplete
            v-model="filter.product"
            :items="catalog"
            class="pfilter"
            clearable
            dense
            hide-details
            item-text="title"
            item-value="code"
            label="محصول (دوره، کارگاه، …)"
            no-data-text="پیدا نشد"
            outlined
            @change="reload"
          />
        </template>
        <template v-if="tab === 'purchases'">
          <v-select
            v-model="filter.kind"
            :items="purchaseKinds"
            dense
            hide-details
            outlined
            label="نوع"
            @change="reload"
          />
          <v-select
            v-model="filter.gateway"
            :items="gateways"
            dense
            hide-details
            outlined
            label="درگاه"
            @change="reload"
          />
          <v-select
            v-model="filter.flag"
            :items="flagOpts"
            dense
            hide-details
            outlined
            label="بررسی دیدار"
            @change="reload"
          />
        </template>
        <template v-if="tab === 'followup'">
          <v-btn-toggle v-model="filter.mode" color="primary" dense mandatory rounded @change="reload">
            <v-btn small value="expire">پایان دسترسی (تمدید)</v-btn>
            <v-btn small value="invite">لینک دعوت تلگرام</v-btn>
          </v-btn-toggle>
        </template>
        <v-text-field
          v-model="filter.q"
          clearable
          dense
          hide-details
          outlined
          label="جستجوی نام، موبایل یا عنوان"
          prepend-inner-icon="mdi-magnify"
          @keyup.enter="reload"
          @click:clear="
            filter.q = '';
            reload();
          "
        />
        <v-chip
          v-if="filter.title"
          close
          small
          @click:close="
            filter.title = '';
            reload();
          "
        >
          {{ filter.title }}
        </v-chip>
        <v-spacer />
        <span class="lock"><v-icon x-small>mdi-lock</v-icon> فقط مشاهده</span>
        <v-btn
          v-if="isAdmin && tab !== 'followup'"
          :loading="loading.export"
          color="primary"
          depressed
          rounded
          small
          @click="exportExcel"
        >
          <v-icon small>mdi-download</v-icon> خروجی اکسل
        </v-btn>
      </div>
      <div v-if="tab === 'followup' && list.meta.from" class="grey--text text-caption mb-2">
        {{ filter.mode === 'expire' ? 'دسترسی‌هایی که' : 'ثبت‌نام‌های' }} {{ dateOnly(list.meta.from) }} تا
        {{ dateOnly(list.meta.to) }} {{ filter.mode === 'expire' ? 'تمام می‌شوند' : '' }}
      </div>

      <v-data-table
        :headers="headers"
        :items="list.items"
        :loading="loading.list"
        disable-pagination
        disable-sort
        hide-default-footer
        no-data-text="موردی در این بازه نیست"
        loading-text="در حال بارگذاری…"
      >
        <template #[`item.name`]="{ item }">
          <b>{{ item.name || '—' }}</b>
        </template>
        <template #[`item.mobile_number`]="{ item }">
          <span dir="ltr">{{ item.mobile_number }}</span>
        </template>
        <template #[`item.title`]="{ item }">
          <span v-if="item.label" :class="['chip', item.kind]">{{ item.label }}</span> {{ item.title }}
        </template>
        <template #[`item.status_label`]="{ item }">
          <span :class="['chip', 's-' + (item.status || 'none')]">{{ item.status_label }}</span>
        </template>
        <template #[`item.source`]="{ item }">
          <span class="grey--text text--darken-1">{{ item.source }}</span>
        </template>
        <template #[`item.amount`]="{ item }">
          <span v-if="item.flag" :class="{ strike: item.flag === 'duplicate' }">{{
            item.raw_amount ? money(item.raw_amount) : '—'
          }}</span>
          <template v-else>{{ item.amount ? money(item.amount) : '' }}</template>
        </template>
        <template #[`item.source_label`]="{ item }">
          <span :class="['tg', item.source === 'didar' ? 'src-d' : 'src-s']">{{ item.source_label }}</span>
          <span v-if="item.flag" :class="['tg', 'f-' + item.flag]" :title="item.flag_note">{{ item.flag_label }}</span>
          <div v-if="item.flag_note" class="grey--text text-caption">{{ item.flag_note }}</div>
        </template>
        <template #[`item.gateway_label`]="{ item }">
          <template v-if="item.source === 'didar'"
            >{{ item.owner || 'کارشناس' }} <small class="grey--text">(دیدار)</small></template
          >
          <template v-else>{{ item.gateway_label }}</template>
        </template>
        <template #[`item.at`]="{ item }">
          <span class="grey--text">{{ dateTime(item.at) }}</span>
        </template>
        <template #[`item.expired_at`]="{ item }">
          {{ dateOnly(item.expired_at) }}
        </template>
        <template #[`item.created_at`]="{ item }">
          <span class="grey--text">{{ dateOnly(item.created_at) }}</span>
        </template>
        <template #[`item.percentage`]="{ item }">
          {{ item.percentage === null ? '' : faNum(item.percentage) + '٪' }}
        </template>
        <template #[`item.invite_link`]="{ item }">
          <v-btn v-if="item.invite_link" x-small text color="primary" @click="copy(item.invite_link)">کپی لینک</v-btn>
        </template>
      </v-data-table>
      <div class="d-flex align-center justify-space-between mt-3">
        <span class="grey--text text-caption">{{ faNum(list.meta.total || 0) }} مورد</span>
        <v-pagination
          v-if="list.meta.last_page > 1"
          v-model="page"
          :length="list.meta.last_page"
          total-visible="7"
          @input="fetchList"
        />
      </div>
    </div>
  </div>
</template>

<script>
import datePicker from 'vue-persian-datetime-picker';
import ProductLeads, { SEEN_KEY } from '~/components/sales/ProductLeads';
import { SALES } from '~/api';
import { panelRole } from '~/utils/panel-roles';
import { jalaliDateTime, saveBlob } from '~/utils/form-builder';

const TZ = 'Asia/Tehran';
function ymd(d) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(d);
}

export default {
  components: { datePicker, ProductLeads },
  data: () => ({
    tab: 'summary',
    range: '30',
    custom: { range: [] },
    from: '',
    to: '',
    summary: null,
    list: { items: [], meta: {} },
    page: 1,
    filter: {
      kind: null,
      status: null,
      gateway: null,
      mode: 'expire',
      q: '',
      title: '',
      product: null,
      source: null,
      flag: null
    },
    catalog: [],
    newLeads: 0,
    loading: { summary: false, list: false, export: false },
    tabs: [
      { key: 'summary', text: 'خلاصه' },
      { key: 'products', text: 'لیدها بر اساس محصول' },
      { key: 'leads', text: 'همه‌ی لیدها' },
      { key: 'purchases', text: 'خریدهای موفق' },
      { key: 'followup', text: 'پیگیری' }
    ],
    ranges: [
      { key: 'today', text: 'امروز' },
      { key: 'yesterday', text: 'دیروز' },
      { key: '7', text: '۷ روز' },
      { key: '30', text: '۳۰ روز' },
      { key: 'month', text: 'این ماه' }
    ],
    leadKinds: [
      { text: 'همه', value: null },
      { text: 'پاسخ فرم', value: 'form' },
      { text: 'خرید ناموفق', value: 'purchase' }
    ],
    leadStatuses: [
      { text: 'همه', value: null },
      { text: 'درخواست مشاوره', value: 'consult' },
      { text: 'پرداخت‌نشده (فرم)', value: 'unpaid' },
      { text: 'پرداخت مرحله اول', value: 'first_paid' },
      { text: 'پرداخت کامل', value: 'paid' },
      { text: 'پرداخت ناموفق', value: 'failed' },
      { text: 'رها کرده (درگاه)', value: 'init' }
    ],
    purchaseKinds: [
      { text: 'همه', value: null },
      { text: 'دوره آنلاین', value: 'course' },
      { text: 'تمدید با مدرک', value: 'extended' },
      { text: 'پکیج', value: 'package' },
      { text: 'فرم / کارگاه', value: 'form' },
      { text: 'کارگاه (قدیمی)', value: 'workshop' },
      { text: 'مینی‌مستر (دیدار)', value: 'mini' },
      { text: 'سایر (دیدار)', value: 'other' }
    ],
    sourceOpts: [
      { text: 'همه', value: null },
      { text: 'سایت', value: 'site' },
      { text: 'دیدار', value: 'didar' }
    ],
    flagOpts: [
      { text: 'همه', value: null },
      { text: 'احتمالاً تکراری', value: 'duplicate' },
      { text: 'بدون مبلغ', value: 'no_amount' },
      { text: 'مبلغ مشکوک', value: 'suspect' }
    ],
    gateways: [
      { text: 'همه', value: null },
      { text: 'بانکی', value: 'bank' },
      { text: 'اسنپ‌پی', value: 'snappay' },
      { text: 'ثبت دستی', value: 'manual' },
      { text: 'دیدار (کارشناس)', value: 'didar' }
    ]
  }),
  computed: {
    // خروجی اکسل فقط برای ادمین کامل (خواسته‌ی ۲۰۲۶-۱۲-۰۸)
    isAdmin() {
      return panelRole(this.$auth.user) === 'administrator';
    },
    feed() {
      return this.$store.state.salesFeed.items;
    },
    unread() {
      return this.$store.state.salesFeed.unread;
    },
    canNotify() {
      return process.browser && window.Notification && Notification.permission === 'default';
    },
    periodText() {
      if (!this.from) return '';
      return this.from === this.to
        ? this.dateOnly(this.from)
        : `${this.dateOnly(this.from)} تا ${this.dateOnly(this.to)}`;
    },
    headers() {
      const h = (text, value, extra = {}) => ({ text, value, ...extra });
      if (this.tab === 'leads') {
        return [
          h('نام', 'name'),
          h('موبایل', 'mobile_number'),
          h('موضوع', 'title'),
          h('وضعیت', 'status_label'),
          h('مبلغ (تومان)', 'amount'),
          h('منبع', 'source'),
          h('زمان', 'at')
        ];
      }
      if (this.tab === 'purchases') {
        return [
          h('نام', 'name'),
          h('موبایل', 'mobile_number'),
          h('عنوان', 'title'),
          h('منبع', 'source_label'),
          h('درگاه / کارشناس', 'gateway_label'),
          h('کد تخفیف', 'discount_code'),
          h('مبلغ (تومان)', 'amount'),
          h('زمان', 'at')
        ];
      }
      return this.filter.mode === 'invite'
        ? [
            h('نام', 'name'),
            h('موبایل', 'mobile_number'),
            h('دوره', 'title'),
            h('تاریخ ثبت‌نام', 'created_at'),
            h('لینک دعوت', 'invite_link')
          ]
        : [
            h('نام', 'name'),
            h('موبایل', 'mobile_number'),
            h('دوره', 'title'),
            h('پیشرفت', 'percentage'),
            h('پایان دسترسی', 'expired_at')
          ];
    },
    gatewayText() {
      const g = this.summary.sales.gateways;
      const total = g.reduce((s, x) => s + x.amount, 0);
      if (!total) return '—';
      return g
        .filter((x) => x.amount)
        .map((x) => `${x.label} ${this.faNum(Math.round((x.amount * 100) / total))}٪`)
        .join('  |  ');
    },
    gatewayAmounts() {
      return this.summary.sales.gateways.map((x) => `${x.label}: ${this.faNum(x.count)} خرید`).join('، ');
    },
    maxLeads() {
      return Math.max(1, ...this.summary.series.map((b) => Math.max(b.leads, b.purchases)));
    },
    hasDidar() {
      return this.summary && this.summary.sales.kinds.some((k) => k.didar);
    },
    srcSplit() {
      const src = this.summary && this.summary.sales.sources;
      if (!src || this.filter.source) return null;
      const s = src.find((x) => x.key === 'site') || {};
      const d = src.find((x) => x.key === 'didar') || {};
      if (!d.count) return null;
      return {
        amount: `سایت ${this.money(s.amount || 0)} · دیدار ${this.money(d.amount || 0)}`,
        count: `سایت ${this.faNum(s.count || 0)} · دیدار ${this.faNum(d.count || 0)}`
      };
    },
    maxKind() {
      return Math.max(1, ...this.summary.sales.kinds.map((k) => k.amount));
    }
  },
  created() {
    const q = this.$route.query;
    if (q.tab && this.tabs.some((t) => t.key === q.tab)) this.tab = q.tab;
    this.setRange(this.range, false);
    this.load();
    this.fetchProductsMeta();
  },
  methods: {
    setRange(key, load = true) {
      const now = new Date();
      const day = 86400000;
      let from = now;
      let to = now;
      if (key === 'yesterday') from = to = new Date(now - day);
      if (key === '7') from = new Date(now - 6 * day);
      if (key === '30') from = new Date(now - 29 * day);
      if (key === 'month') {
        const jd = Number(
          new Intl.DateTimeFormat('en-US-u-ca-persian', { timeZone: TZ, day: 'numeric' }).format(now).replace(/\D/g, '')
        );
        from = new Date(now - (jd - 1) * day);
      }
      this.range = key;
      this.from = ymd(from);
      this.to = ymd(to);
      if (load) this.load();
    },
    applyCustom() {
      const r = this.custom.range || [];
      if (r.length < 2) return this.$toast.error('روز شروع و پایان را در تقویم انتخاب کنید');
      this.from = r[0];
      this.to = r[r.length - 1];
      this.load();
    },
    setTab(key) {
      if (this.tab === key) return;
      this.tab = key;
      this.filter = {
        kind: null,
        status: null,
        gateway: null,
        mode: 'expire',
        q: '',
        title: '',
        product: null,
        source: this.filter.source,
        flag: null
      };
      this.$router.replace({ query: key === 'summary' ? {} : { tab: key } });
      this.load();
    },
    setSource(v) {
      this.filter.source = v;
      this.load();
    },
    goFlag(flag) {
      this.setTab('purchases');
      this.filter.source = 'didar';
      this.filter.flag = flag;
      this.reload();
    },
    goLeads(f) {
      this.setTab('leads');
      Object.assign(this.filter, f);
      this.reload();
    },
    load() {
      if (this.tab === 'summary') this.fetchSummary();
      else if (this.tab !== 'products') this.reload();
    },
    onProductSelect(code) {
      this.$router.replace({ query: { tab: 'products', product: code } });
    },
    // کاتالوگ برای فیلتر محصول + تعداد لید جدید از آخرین بازدید تب «بر اساس محصول»
    async fetchProductsMeta() {
      try {
        const since = process.browser ? localStorage.getItem(SEEN_KEY) : null;
        const d = (
          await this.$axios.$get(SALES('products'), {
            params: { from: this.from, to: this.to, since: since || undefined }
          })
        ).data;
        this.catalog = [...d.products, ...d.catalog].filter(
          (p, i, all) => all.findIndex((x) => x.code === p.code) === i
        );
        if (since && this.tab !== 'products') this.newLeads = d.products.reduce((s, p) => s + p.new, 0);
      } catch (e) {}
    },
    reload() {
      this.page = 1;
      this.fetchList();
    },
    params(extra = {}) {
      const p = { from: this.from, to: this.to, q: this.filter.q || undefined, ...extra };
      if (this.tab === 'leads')
        Object.assign(p, {
          kind: this.filter.kind,
          status: this.filter.status,
          title: this.filter.title || undefined,
          product: this.filter.product || undefined
        });
      if (this.tab === 'purchases')
        Object.assign(p, {
          kind: this.filter.kind,
          gateway: this.filter.gateway,
          source: this.filter.source || undefined,
          flag: this.filter.flag || undefined
        });
      if (this.tab === 'followup') {
        p.mode = this.filter.mode;
        // پایان دسترسی: پیش‌فرض ۳۰ روز آینده (مگر بازه‌ی دلخواه)
        if (this.filter.mode === 'expire' && this.range !== 'custom') {
          delete p.from;
          delete p.to;
        }
      }
      return p;
    },
    async fetchSummary() {
      this.loading.summary = true;
      try {
        this.summary = (
          await this.$axios.$get(SALES('summary'), {
            params: { from: this.from, to: this.to, source: this.filter.source || undefined }
          })
        ).data;
      } catch (e) {
        this.error(e);
      }
      this.loading.summary = false;
    },
    async fetchList() {
      this.loading.list = true;
      const path = { leads: 'leads', purchases: 'purchases', followup: 'followup' }[this.tab];
      try {
        const res = await this.$axios.$get(SALES(path), { params: this.params({ page: this.page }) });
        this.list = { items: res.data, meta: res.meta };
      } catch (e) {
        this.error(e);
      }
      this.loading.list = false;
    },
    async exportExcel() {
      this.loading.export = true;
      try {
        const blob = await this.$axios.$get(SALES(`${this.tab}/export`), {
          params: this.params(),
          responseType: 'blob'
        });
        saveBlob(blob, `${this.tab === 'leads' ? 'لیدها' : 'خریدها'} ${this.from} تا ${this.to}.xlsx`);
      } catch (e) {
        this.$toast.error('خروجی گرفته نشد');
      }
      this.loading.export = false;
    },
    openBell() {
      this.$store.commit('salesFeed/READ');
    },
    async askPermission() {
      const r = await Notification.requestPermission();
      this.$toast[r === 'granted' ? 'success' : 'info'](r === 'granted' ? 'اعلان مرورگر روشن شد' : 'اجازه داده نشد');
    },
    copy(text) {
      navigator.clipboard.writeText(text);
      this.$toast.success('کپی شد');
    },
    delta(now, prev) {
      if (!prev && !now) return { text: 'بدون تغییر نسبت به دوره‌ی قبل', cls: '' };
      if (!prev) return { text: 'دوره‌ی قبل: صفر', cls: 'up' };
      const p = Math.round(((now - prev) * 100) / prev);
      if (p === 0) return { text: 'مثل دوره‌ی قبل', cls: '' };
      return { text: `${p > 0 ? '▲' : '▼'} ${this.faNum(Math.abs(p))}٪ نسبت به دوره‌ی قبل`, cls: p > 0 ? 'up' : 'dn' };
    },
    h(v) {
      return v ? Math.max(2, (v * 96) / this.maxLeads) : 0;
    },
    pct(v, max) {
      return `${Math.max(v ? 3 : 0, Math.round((v * 100) / max))}%`;
    },
    showLabel(i) {
      const n = this.summary.series.length;
      const step = n > 16 ? Math.ceil(n / 10) : 1;
      return i % step === 0 || i === n - 1;
    },
    barTitle(b) {
      return `${b.label}\nلید: ${this.faNum(b.leads)}\nخرید موفق: ${this.faNum(b.purchases)}\nمبلغ: ${this.money(
        b.revenue
      )} تومان`;
    },
    faNum(n) {
      return Number(n || 0).toLocaleString('fa-IR');
    },
    money(n) {
      return Number(n || 0).toLocaleString('fa-IR');
    },
    dateTime: jalaliDateTime,
    dateOnly(v) {
      if (!v) return '';
      const d = v.length === 10 ? new Date(v + 'T12:00:00+03:30') : new Date(v);
      return new Intl.DateTimeFormat('fa-IR', { timeZone: TZ, year: 'numeric', month: 'long', day: 'numeric' }).format(
        d
      );
    },
    ago(v) {
      const m = Math.round((Date.now() - new Date(v)) / 60000);
      if (m < 1) return 'همین الان';
      if (m < 60) return `${this.faNum(m)} دقیقه پیش`;
      return jalaliDateTime(v);
    },
    error(e) {
      const d = e.response && e.response.data;
      this.$toast.error((d && (d.message || (d.meta && d.meta.error_message))) || 'خطا در دریافت اطلاعات');
    }
  }
};
</script>

<style scoped>
.sales {
  padding: 4px 8px;
}
.top {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
}
.top h2 {
  margin-left: 8px;
}
.ranges {
  display: flex;
  background: #fff;
  border-radius: 24px;
  padding: 4px;
}
.ranges span,
.tabs span {
  padding: 6px 14px;
  border-radius: 20px;
  cursor: pointer;
  font-size: 13px;
  color: #555;
}
.ranges span.on {
  background: #111;
  color: #fff;
}
.custom {
  display: flex;
  align-items: center;
  gap: 6px;
}
.custom ::v-deep .vpd-input-group input {
  background: #fff;
  border-radius: 10px;
  min-width: 230px;
}
.bell {
  margin-right: auto;
  background: #fff;
}
.period {
  color: #888;
  font-size: 12px;
  margin: 6px 4px 10px;
}
.tabs {
  display: flex;
  gap: 4px;
  margin-bottom: 14px;
  border-bottom: 1px solid #ddd;
}
.tabs span {
  border-radius: 0;
  padding: 10px 16px;
}
.tabs .tbadge {
  font-style: normal;
  background: #e04848;
  color: #fff;
  border-radius: 20px;
  font-size: 10px;
  padding: 1px 7px;
  margin-right: 6px;
}
.filters .v-select.pfilter {
  max-width: 280px;
}
.tabs span.on {
  color: #111;
  font-weight: bold;
  border-bottom: 3px solid #3ad4a7;
}
.kpis {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-bottom: 12px;
}
.kpi {
  background: #fff;
  border-radius: 16px;
  padding: 16px 18px;
}
.kpi.click {
  cursor: pointer;
}
.kpi.click:hover {
  box-shadow: 0 0 0 2px #3ad4a7 inset;
}
.kpi small {
  color: #888;
}
.kpi b {
  display: block;
  font-size: 26px;
  margin: 6px 0 4px;
}
.kpi b.small {
  font-size: 16px;
  line-height: 32px;
}
.kpi b span {
  font-size: 13px;
  font-weight: normal;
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
.kpis.dark .kpi {
  background: #111;
  color: #fff;
}
.kpis.dark .kpi small,
.kpis.dark .kpi .d {
  color: #aaa;
}
.kpis.dark .kpi .d.up {
  color: #3ad4a7;
}
.kpis.dark .kpi .d.dn {
  color: #ff7b7b;
}
.row2 {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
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
  margin-bottom: 14px;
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
  height: 220px;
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
  overflow: visible;
}
i.l {
  background: #3ad4a7;
}
i.p {
  background: #111;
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
.topic {
  display: grid;
  grid-template-columns: 1.3fr 1fr auto;
  align-items: center;
  gap: 10px;
  font-size: 13px;
  padding: 6px 0;
}
.topic.click {
  grid-template-columns: 1fr auto;
  cursor: pointer;
  border-bottom: 1px solid #f2f2f2;
}
.topic small {
  color: #999;
}
.topic .bar {
  background: #f1f1f1;
  border-radius: 6px;
  height: 8px;
}
.topic .bar {
  display: flex;
  overflow: hidden;
}
.topic .bar u {
  display: block;
  height: 8px;
  background: #111;
}
.topic .bar u.dd,
.lg i.dd {
  background: #3ad4a7;
}
.srcs {
  display: flex;
  gap: 6px;
  margin: -4px 0 12px;
}
.srcs span {
  cursor: pointer;
  font-size: 12px;
  padding: 3px 12px;
  border-radius: 99px;
  border: 1px solid #ddd;
  color: #555;
}
.srcs span.on {
  background: #111;
  border-color: #111;
  color: #fff;
}
.kpi .split {
  font-size: 11px;
  opacity: 0.75;
  margin-top: 4px;
}
.tg {
  display: inline-block;
  font-size: 11px;
  padding: 1px 9px;
  border-radius: 99px;
  white-space: nowrap;
  margin-left: 4px;
}
.tg.src-s {
  background: #111;
  color: #fff;
}
.tg.src-d {
  background: #3ad4a7;
  color: #111;
}
.tg.f-duplicate,
.tg.f-suspect {
  background: #fff6e0;
  color: #8a5a00;
  border: 1px solid #f0dca8;
}
.tg.f-no_amount {
  background: #eee;
  color: #666;
}
.strike {
  text-decoration: line-through;
  color: #aaa;
}
.filters {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}
.filters .v-select {
  max-width: 180px;
}
.filters .v-text-field:not(.v-select) {
  max-width: 280px;
}
.lock {
  color: #999;
  font-size: 12px;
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
.chip.form {
  background: #e3f8f1;
  color: #0f8a66;
}
.chip.purchase,
.chip.course,
.chip.extended,
.chip.package {
  background: #eef0ff;
  color: #4a55c8;
}
.chip.s-consult {
  background: #fff3e2;
  color: #b8711a;
}
.chip.s-failed,
.chip.s-init,
.chip.s-unpaid {
  background: #ffeaea;
  color: #d23c3c;
}
.chip.s-paid,
.chip.s-first_paid {
  background: #e3f8f1;
  color: #0f8a66;
}
.feed-item {
  font-size: 12px;
  padding: 6px 0;
  border-bottom: 1px solid #f2f2f2;
}
.feed-item small {
  display: block;
  color: #999;
}
@media (max-width: 960px) {
  .kpis,
  .row2 {
    grid-template-columns: 1fr 1fr;
  }
  .row2 {
    grid-template-columns: 1fr;
  }
}
</style>
