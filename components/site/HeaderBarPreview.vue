<template>
  <!-- پیش‌نمایش نوار بالای سایت؛ همان شکل components/fashion-home/FhTopBar.vue سایت -->
  <div :class="['hbp', { 'hbp--m': mobile }]">
    <div v-if="bar.kind === 'image_only'" class="hbp-pic">
      <img v-if="picSrc" :src="picSrc" alt="" />
      <div v-else class="hbp-empty">عکس نوار را آپلود کنید</div>
      <span class="hbp__x">×</span>
    </div>
    <div
      v-else
      :class="[
        'hbp-bar',
        { 'hbp-bar--img': bar.kind === 'image' && bg, 'hbp-bar--st': bar.stitch, 'hbp-bar--c': !bar.show_clock }
      ]"
      :style="vars"
    >
      <div class="hbp__in">
        <span v-if="bar.logo" class="hbp__logo"><img :src="img(bar.logo)" alt="" /></span>
        <span class="hbp__t">
          <b>{{ bar.title || 'عنوان نوار' }}</b>
          <template v-if="bar.subtitle"
            ><i class="hbp__dot" /><span class="hbp__sub"
              ><template v-for="(part, i) in subParts"
                ><i v-if="i" :key="'d' + i" class="hbp__dot hbp__dot--in" /><span :key="i">{{ part }}</span></template
              ></span
            ></template
          >
        </span>
        <span v-if="bar.show_clock" class="hbp__clock">
          <small v-if="!mobile">{{ bar.clock_label }}</small>
          <span v-for="p in clock" :key="p.l" class="hbp__n"
            ><em>{{ p.v }}</em
            ><i>{{ p.l }}</i></span
          >
        </span>
        <span v-if="bar.button" class="hbp__btn">{{ bar.button }}</span>
      </div>
      <span class="hbp__x">×</span>
    </div>
    <div class="hbp-nav">
      <img src="/images/logo-needle.svg" alt="" />
      <template v-if="!mobile"><span>دوره‌های آنلاین</span><span>کلاس‌های حضوری</span><span>مسیرها</span></template>
      <span class="sp" /><span class="c">مشاوره</span>
    </div>
  </div>
</template>

<script>
const fa = (x) =>
  String(x)
    .padStart(2, '0')
    .replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);

export default {
  props: {
    bar: { type: Object, required: true },
    mobile: { type: Boolean, default: false },
    img: { type: Function, required: true }
  },
  data: () => ({ now: Date.now(), timer: null }),
  computed: {
    // «·» looks like a zero in the FaNum font (as on the site): drawn dots instead
    subParts() {
      return String(this.bar.subtitle || '')
        .split(/\s*[·•]\s*/)
        .filter(Boolean);
    },
    bg() {
      return this.bar.image ? this.img(this.bar.image) : '';
    },
    picSrc() {
      const p = this.mobile && this.bar.image_mobile ? this.bar.image_mobile : this.bar.image;
      return p ? this.img(p) : '';
    },
    vars() {
      const c = this.bar.colors || {};
      const v = { '--tb-bg': c.bg, '--tb-fg': c.fg, '--tb-btn': c.btn_bg, '--tb-btn-fg': c.btn_fg };
      if (this.bar.kind === 'image' && this.bg) v['--tb-img'] = `url("${this.bg}")`;
      return v;
    },
    clock() {
      const end = this.bar.ends_at ? new Date(this.bar.ends_at).getTime() : 0;
      const s = Math.max(0, Math.floor(((end || this.now + 3 * 86400000) - this.now) / 1000));
      const d = Math.floor(s / 86400);
      const out = [
        { v: fa(d), l: 'روز' },
        { v: fa(Math.floor((s % 86400) / 3600)), l: 'ساعت' },
        { v: fa(Math.floor((s % 3600) / 60)), l: 'دقیقه' }
      ];
      if (!d) out.push({ v: fa(s % 60), l: 'ثانیه' });
      return d ? out : out.slice(1);
    }
  },
  mounted() {
    this.timer = setInterval(() => (this.now = Date.now()), 1000);
  },
  beforeDestroy() {
    clearInterval(this.timer);
  }
};
</script>

<style scoped>
.hbp {
  background: #faf8f4;
  border: 1px solid #e2ddd3;
  border-radius: 12px;
  overflow: hidden;
}
.hbp--m {
  width: 320px;
  max-width: 100%;
  border-radius: 22px;
}
.hbp-bar {
  --tb-bg: #111;
  --tb-fg: #fff;
  --tb-btn: #3ad4a7;
  --tb-btn-fg: #111;
  position: relative;
  background: var(--tb-bg);
  color: var(--tb-fg);
  overflow: hidden;
}
.hbp-bar--img {
  background: #111 var(--tb-img) center / cover no-repeat;
  color: #fff;
}
.hbp-bar--img::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, rgba(0, 0, 0, 0.66), rgba(0, 0, 0, 0.4) 40%, rgba(0, 0, 0, 0.55));
}
.hbp-bar--img .hbp__btn {
  background: #fff;
  color: #111;
}
.hbp-bar--st::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 5px;
  border-bottom: 1.5px dashed currentColor;
  opacity: 0.28;
}
.hbp__in {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  min-height: 46px;
  padding: 6px 44px;
}
.hbp__logo {
  display: inline-flex;
  align-items: center;
  height: 28px;
  padding: 2px 6px;
  background: #fff;
  border-radius: 5px;
  flex: none;
}
.hbp__logo img {
  height: 22px;
  max-width: 90px;
  object-fit: contain;
}
.hbp__t {
  display: inline-flex;
  align-items: center;
  min-width: 0;
  font-size: 13px;
}
.hbp__t b {
  font-size: 14.5px;
  font-weight: 800;
  white-space: nowrap;
}
.hbp__dot {
  width: 4px;
  height: 4px;
  margin: 0 8px;
  border-radius: 50%;
  background: currentColor;
  opacity: 0.5;
  flex: none;
}
.hbp__dot--in {
  display: inline-block;
  vertical-align: middle;
  margin: 0 6px;
}
.hbp__sub {
  opacity: 0.8;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.hbp__clock {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  flex: none;
}
.hbp__clock small {
  font-size: 11px;
  opacity: 0.72;
  margin-left: 4px;
}
.hbp__n {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-width: 36px;
  height: 31px;
  border-radius: 7px;
  background: rgba(128, 128, 128, 0.2);
  background: color-mix(in srgb, var(--tb-fg) 14%, transparent);
  line-height: 1;
}
.hbp__n em {
  font-style: normal;
  font-size: 13.5px;
  font-weight: 700;
}
.hbp__n i {
  font-style: normal;
  font-size: 8.5px;
  opacity: 0.72;
  margin-top: 3px;
}
.hbp__btn {
  flex: none;
  padding: 5px 15px;
  border-radius: 999px;
  background: var(--tb-btn);
  color: var(--tb-btn-fg);
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
}
.hbp__x {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 18px;
  opacity: 0.6;
  color: inherit;
}
.hbp-pic {
  position: relative;
}
.hbp-pic img {
  display: block;
  width: 100%;
  height: auto;
}
.hbp-pic .hbp__x {
  color: #fff;
  text-shadow: 0 0 4px rgba(0, 0, 0, 0.6);
}
.hbp-empty {
  height: 46px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: #888;
  background: #eee;
}
.hbp-nav {
  height: 56px;
  display: flex;
  align-items: center;
  gap: 22px;
  padding: 0 22px;
  background: #fff;
  font-size: 13px;
  color: #333;
}
.hbp-nav img {
  height: 24px;
}
.hbp-nav .sp {
  flex: 1;
}
.hbp-nav .c {
  border: 1px solid #111;
  border-radius: 99px;
  padding: 4px 14px;
  font-size: 12px;
}
/* موبایل: دو خط فشرده */
.hbp--m .hbp__in {
  flex-wrap: wrap;
  justify-content: flex-start;
  gap: 6px 10px;
  padding: 9px 14px 9px 36px;
}
.hbp--m .hbp__t {
  flex: 1 1 100%;
  font-size: 11.5px;
}
.hbp--m .hbp__logo + .hbp__t {
  flex: 1 1 0;
}
.hbp--m .hbp__t b {
  font-size: 13px;
}
.hbp--m .hbp__n {
  min-width: 31px;
  height: 27px;
}
.hbp--m .hbp__x {
  left: 9px;
  top: 8px;
  transform: none;
}
/* بدون شمارنده: وسط‌چین (مثل سایت) */
.hbp--m .hbp-bar--c .hbp__in {
  justify-content: center;
  padding-right: 36px;
  text-align: center;
}
.hbp--m .hbp-bar--c .hbp__t {
  flex-wrap: wrap;
  justify-content: center;
}
.hbp--m .hbp-bar--c .hbp__logo + .hbp__t {
  flex: 0 1 auto;
}
.hbp--m .hbp-nav {
  height: 48px;
  padding: 0 14px;
}
</style>
