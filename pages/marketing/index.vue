<template>
  <div class="mk">
    <div class="top">
      <h2>داشبورد مارکتینگ</h2>
      <RangeBar @change="onRange" />
    </div>
    <div class="period">{{ periodText }} · فقط آمار (بدون نام و شماره)</div>
    <v-progress-linear v-if="loading" color="primary" indeterminate rounded />

    <template v-if="d">
      <div class="kpis">
        <div class="kpi dark">
          <small>همه‌ی لیدها</small>
          <b>{{ fa(d.totals.leads) }}</b>
          <div class="sub">فرم {{ fa(d.totals.form_leads) }} · خرید ناموفق {{ fa(d.totals.purchase_leads) }}</div>
        </div>
        <div class="kpi dark">
          <small>خرید موفق</small>
          <b>{{ fa(d.totals.purchases) }}</b>
          <div class="sub">دوره، پکیج و فرم‌ها</div>
        </div>
        <div class="kpi">
          <small>لید با منبع مشخص (utm)</small>
          <b>{{ fa(trackedPct) }}٪</b>
          <div class="sub">{{ fa(d.totals.tracked_leads) }} از {{ fa(d.totals.leads) }} لید</div>
        </div>
        <div class="kpi">
          <small>کاربر جدید سایت</small>
          <b>{{ fa(d.totals.new_users) }}</b>
          <div class="sub">ثبت‌نام در این بازه</div>
        </div>
      </div>

      <div class="grid">
        <div class="card">
          <h3>منبع ورود <span>از لینک‌های utm و سایت‌های ارجاع‌دهنده</span></h3>
          <table>
            <tr>
              <th>منبع</th>
              <th>نوع</th>
              <th>لید</th>
              <th>خرید</th>
              <th />
            </tr>
            <tr v-for="(r, i) in d.sources" :key="i">
              <td>
                <b>{{ r.source || 'مستقیم / نامشخص' }}</b>
              </td>
              <td class="grey--text">{{ r.medium || '—' }}</td>
              <td>{{ fa(r.leads) }}</td>
              <td>{{ fa(r.purchases) }}</td>
              <td class="barcell">
                <div class="bar"><u :style="{ width: pct(r.leads + r.purchases, maxSource) }" /></div>
              </td>
            </tr>
          </table>
          <div v-if="!d.sources.length" class="empty">داده‌ای در این بازه نیست</div>
        </div>

        <div class="card">
          <h3>کمپین‌ها <span>utm_campaign</span></h3>
          <table>
            <tr>
              <th>کمپین</th>
              <th>منبع</th>
              <th>لید</th>
              <th>خرید</th>
            </tr>
            <tr v-for="(r, i) in d.campaigns" :key="i">
              <td>
                <b>{{ r.campaign }}</b>
              </td>
              <td class="grey--text">{{ r.source }}</td>
              <td>{{ fa(r.leads) }}</td>
              <td>{{ fa(r.purchases) }}</td>
            </tr>
          </table>
          <div v-if="!d.campaigns.length" class="empty">
            هنوز لید یا خریدی با کمپین utm ثبت نشده. لینک‌ها را از
            <nuxt-link to="/utm">لینک‌ساز utm</nuxt-link> بسازید.
          </div>
        </div>

        <div class="card">
          <h3>لید و خرید بر اساس موضوع</h3>
          <table>
            <tr>
              <th>موضوع</th>
              <th>لید</th>
              <th>خرید</th>
            </tr>
            <tr v-for="(r, i) in d.topics" :key="i">
              <td>
                <span :class="['chip', r.group]">{{ r.label }}</span> {{ r.title || '—' }}
              </td>
              <td>{{ fa(r.leads) }}</td>
              <td>{{ fa(r.purchases) }}</td>
            </tr>
          </table>
          <div v-if="!d.topics.length" class="empty">داده‌ای در این بازه نیست</div>
        </div>

        <div class="card">
          <h3>جستجوهای سایت <span>کلمه‌هایی که در این بازه جستجو شده‌اند · تعداد کل</span></h3>
          <div class="tags">
            <span v-for="(s, i) in d.searches" :key="i" class="tag"
              >{{ s.keyword }} <small>{{ fa(s.count) }}</small></span
            >
          </div>
          <div v-if="!d.searches.length" class="empty">جستجویی در این بازه نیست</div>
        </div>
      </div>
    </template>
  </div>
</template>

<script>
import RangeBar from '~/components/sales/RangeBar';
import { MARKETING } from '~/api';

export default {
  components: { RangeBar },
  data: () => ({ d: null, loading: false, from: '', to: '' }),
  computed: {
    trackedPct() {
      return this.d.totals.leads ? Math.round((this.d.totals.tracked_leads * 100) / this.d.totals.leads) : 0;
    },
    maxSource() {
      return Math.max(1, ...this.d.sources.map((r) => r.leads + r.purchases));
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
  methods: {
    onRange({ from, to }) {
      this.from = from;
      this.to = to;
      this.fetch();
    },
    async fetch() {
      this.loading = true;
      try {
        this.d = (await this.$axios.$get(MARKETING('summary'), { params: { from: this.from, to: this.to } })).data;
      } catch (e) {
        this.$toast.error('خطا در دریافت اطلاعات');
      }
      this.loading = false;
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
  margin: 6px 4px 14px;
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
.kpi.dark {
  background: #111;
  color: #fff;
}
.kpi small,
.kpi .sub {
  color: #999;
  font-size: 12px;
}
.kpi b {
  display: block;
  font-size: 26px;
  margin: 6px 0 4px;
}
.grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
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
  padding: 6px 4px;
}
td {
  padding: 8px 4px;
  border-top: 1px solid #f2f2f2;
}
.barcell {
  width: 30%;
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
.chip {
  border-radius: 14px;
  padding: 2px 10px;
  font-size: 11px;
  font-weight: bold;
  background: #eef0ff;
  color: #4a55c8;
}
.chip.form {
  background: #e3f8f1;
  color: #0f8a66;
}
.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.tag {
  background: #f4f4f4;
  border-radius: 16px;
  padding: 4px 12px;
  font-size: 13px;
}
.tag small {
  color: #0f9d74;
  margin-right: 4px;
}
.code {
  font-family: monospace;
}
.empty {
  color: #999;
  font-size: 12px;
  padding: 10px 0;
}
@media (max-width: 960px) {
  .kpis {
    grid-template-columns: 1fr 1fr;
  }
  .grid {
    grid-template-columns: 1fr;
  }
}
</style>
