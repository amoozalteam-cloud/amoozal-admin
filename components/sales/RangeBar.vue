<template>
  <div class="range-bar">
    <div class="ranges">
      <span v-for="r in ranges" :key="r.key" :class="{ on: range === r.key }" @click="set(r.key)">{{ r.text }}</span>
      <span :class="{ on: range === 'custom' }" @click="range = 'custom'">بازه‌ی دلخواه</span>
    </div>
    <div v-if="range === 'custom'" class="custom">
      <datePicker
        v-model="custom"
        color="#3AD4A7"
        display-format="jD jMMMM jYYYY"
        format="YYYY-MM-DD"
        placeholder="انتخاب از تا (شمسی)"
        range
        type="date"
      />
      <v-btn color="primary" depressed rounded small @click="applyCustom">نمایش</v-btn>
    </div>
  </div>
</template>

<script>
// انتخاب بازه (امروز، دیروز، ۷/۳۰ روز، ماه شمسی، دلخواه شمسی) — رویداد change با { from, to } به وقت تهران
import datePicker from 'vue-persian-datetime-picker';

const TZ = 'Asia/Tehran';
const ymd = (d) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(d);

export default {
  components: { datePicker },
  props: { initial: { type: String, default: '30' } },
  data: () => ({
    range: '',
    custom: [],
    ranges: [
      { key: 'today', text: 'امروز' },
      { key: 'yesterday', text: 'دیروز' },
      { key: '7', text: '۷ روز' },
      { key: '30', text: '۳۰ روز' },
      { key: 'month', text: 'این ماه' },
      { key: 'lastmonth', text: 'ماه قبل' }
    ]
  }),
  created() {
    this.set(this.initial);
  },
  methods: {
    set(key) {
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
      if (key === 'lastmonth') {
        // روز آخر ماه شمسی قبل، و برگشت تا روز اول همان ماه
        const jday = (d) =>
          Number(
            new Intl.DateTimeFormat('en-US-u-ca-persian', { timeZone: TZ, day: 'numeric' }).format(d).replace(/\D/g, '')
          );
        to = new Date(now - jday(now) * day);
        from = new Date(to - (jday(to) - 1) * day);
      }
      this.range = key;
      this.$emit('change', { from: ymd(from), to: ymd(to) });
    },
    applyCustom() {
      const r = this.custom || [];
      if (r.length < 2) return this.$toast.error('روز شروع و پایان را در تقویم انتخاب کنید');
      this.$emit('change', { from: r[0], to: r[r.length - 1] });
    }
  }
};
</script>

<style scoped>
.range-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.ranges {
  display: flex;
  background: #fff;
  border-radius: 24px;
  padding: 4px;
}
.ranges span {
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
</style>
