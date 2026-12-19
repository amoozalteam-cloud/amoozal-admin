<template>
  <div class="hm">
    <div class="bar">
      <select v-model="path" class="sel" @change="choosePage()">
        <option v-if="!pages.find((p) => p.path === path)" :value="path">{{ pageName(path) }}</option>
        <option v-for="p in pages" :key="p.path" :value="p.path">{{ pageName(p.path) }} — {{ fa(p.views) }}</option>
      </select>
      <div class="seg">
        <span :class="{ on: mode === 'click' }" @click="mode = 'click'">کلیک‌ها</span>
        <span :class="{ on: mode === 'scroll' }" @click="mode = 'scroll'">اسکرول</span>
      </div>
      <div class="seg">
        <span :class="{ on: device === 'm' }" @click="setDevice('m')">موبایل</span>
        <span :class="{ on: device === 'd' }" @click="setDevice('d')">دسکتاپ</span>
      </div>
      <range-bar initial="7" @change="setRange" />
    </div>

    <div class="stats">
      <div class="st">
        <small>بازدید این صفحه</small><b>{{ fa(d.views) }}</b
        ><i>{{ fa(d.mobile_share) }}٪ موبایل</i>
      </div>
      <div class="st">
        <small>کلیک‌ها</small><b>{{ fa(d.clicks) }}</b
        ><i>میانگین {{ fa(d.per_view) }} کلیک در هر بازدید</i>
      </div>
      <div class="st">
        <small>میانگین عمق اسکرول</small><b>{{ fa(d.depth) }}٪</b><i>{{ halfText }}</i>
      </div>
      <div class="st">
        <small>کلیک روی جاهای غیرقابل‌کلیک</small><b>{{ fa(d.dead_pct) }}٪</b>
        <i>یعنی کاربر انتظار داشته چیزی باز شود</i>
      </div>
    </div>

    <div class="main">
      <div class="side">
        <div class="card">
          <h3>پربازدیدترین صفحه‌ها</h3>
          <div v-if="!pages.length" class="empty">هنوز بازدیدی ثبت نشده</div>
          <div
            v-for="p in pages.slice(0, 12)"
            :key="p.path"
            :class="['row', { on: p.path === path }]"
            @click="choosePage(p.path)"
          >
            <span
              >{{ pageName(p.path) }}<em dir="ltr">{{ p.path }}</em></span
            ><b>{{ fa(p.views) }}</b>
          </div>
        </div>
        <div class="card">
          <h3>بیشترین کلیک‌ها در این صفحه</h3>
          <div v-if="!d.targets || !d.targets.length" class="empty">هنوز کلیکی ثبت نشده</div>
          <div v-for="(t, i) in d.targets" :key="i" class="el">
            <s>{{ fa(i + 1) }}</s>
            <span :class="{ dead: t.dead }">{{ t.label }}<small v-if="t.dead"> (غیرقابل‌کلیک)</small></span>
            <b>{{ fa(t.pct) }}٪</b>
            <div class="p">
              <i :style="{ width: (t.pct / maxPct) * 100 + '%' }" :class="{ dead: t.dead }"></i>
            </div>
          </div>
          <div class="note">اسم هر مورد از متن همان دکمه یا لینک برداشته می‌شود.</div>
        </div>
      </div>

      <div class="stage">
        <div ref="frame" class="frame" :class="device === 'm' ? 'mob' : 'desk'">
          <div class="url" dir="ltr">{{ siteHost }}{{ path }}</div>
          <div class="view" :style="viewStyle">
            <div class="scaled" :style="scaledStyle">
              <iframe :key="src" :src="src" :style="{ width: vw + 'px', height: vh + 'px' }" title="پیش‌نمایش صفحه" />
              <div class="layer" :style="{ width: vw + 'px', height: vh + 'px' }">
                <div class="move" :style="{ transform: `translateY(${-scrollY}px)`, height: pageH + 'px' }">
                  <canvas ref="canvas" :width="vw" :height="canvasH" />
                  <div class="fold" :style="{ top: foldY + 'px' }">
                    <span :style="labelStyle">پایان صفحه‌ی اول نمایش (۱۰۰٪ دیده‌اند)</span>
                  </div>
                  <div v-if="halfY" class="fold gray" :style="{ top: halfY + 'px' }">
                    <span :style="labelStyle">۵۰٪ کاربران تا اینجا آمده‌اند</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div v-if="loading" class="wait">در حال دریافت…</div>
          <div v-else-if="!d.views" class="wait">
            {{ device === 'm' ? 'برای موبایل' : 'برای دسکتاپ' }} در این بازه هنوز بازدیدی از این صفحه ثبت نشده
          </div>
        </div>
        <div class="scroll">
          <h4>نقشه‌ی اسکرول</h4>
          <small>چند درصد کاربران به هر بخش صفحه رسیده‌اند</small>
          <div class="sb">
            <div
              v-for="(s, i) in d.scroll || []"
              :key="s.at"
              class="band"
              :style="{ height: 100 / 11 + '%', background: heat(s.pct / 100, 0.9), top: (i * 100) / 11 + '%' }"
            >
              <span>{{ fa(s.pct) }}٪</span>
            </div>
          </div>
          <div class="legend"><span>کم</span><i></i><span>زیاد</span></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { HEATMAP } from '~/api';
import { SITE_BASE } from '~/utils/site-home';
import RangeBar from '~/components/sales/RangeBar';

const fa = (n) => Number(n || 0).toLocaleString('fa-IR');
const NAMES = [
  [/^\/$/, 'صفحه‌ی اصلی'],
  [/^\/course-list$/, 'دوره‌های آنلاین'],
  [/^\/course-list\/[^/]+$/, 'دسته‌ی آنلاین'],
  [/^\/course-list\/[^/]+\/[^/]+$/, 'صفحه‌ی دوره'],
  [/^\/in-person$/, 'کلاس‌های حضوری'],
  [/^\/in-person\/.+/, 'صفحه‌ی کلاس'],
  [/^\/path\/.+/, 'صفحه‌ی موضوع'],
  [/^\/my\/course\/.+/, 'صفحه‌ی تماشای جلسه'],
  [/^\/my$|^\/my\/course$/, 'دوره‌های من'],
  [/^\/form\/.+/, 'فرم'],
  [/^\/about$/, 'درباره‌ی ما'],
  [/^\/contact$/, 'تماس با ما']
];
// رنگ هیت‌مپ: آبی کم‌رنگ ← سبز ← زرد ← قرمز
const STOPS = [
  [0, [207, 227, 243]],
  [0.35, [159, 211, 168]],
  [0.6, [244, 197, 66]],
  [0.8, [240, 138, 60]],
  [1, [224, 72, 62]]
];
function color(t) {
  t = Math.max(0, Math.min(1, t));
  for (let i = 1; i < STOPS.length; i++) {
    if (t <= STOPS[i][0]) {
      const [a, ca] = STOPS[i - 1];
      const [b, cb] = STOPS[i];
      const k = (t - a) / (b - a || 1);
      return ca.map((v, j) => Math.round(v + (cb[j] - v) * k));
    }
  }
  return STOPS[STOPS.length - 1][1];
}

export default {
  components: { RangeBar },
  data: () => ({
    pages: [],
    path: '/',
    device: 'm',
    mode: 'click',
    from: '',
    to: '',
    d: {},
    loading: false,
    pageH: 2000,
    scrollY: 0,
    frameW: 800
  }),
  computed: {
    siteHost() {
      return SITE_BASE.replace(/^https?:\/\//, '');
    },
    src() {
      return `${SITE_BASE}${this.path}${this.path.includes('?') ? '&' : '?'}amz_heat=1&preview=1`;
    },
    vw() {
      return this.device === 'm' ? 390 : 1280;
    },
    scale() {
      return this.device === 'm' ? 1 : Math.min(1, this.frameW / 1280);
    },
    vh() {
      // ارتفاع نمایش ثابت (۹۰۰ پیکسل در پنل)؛ صفحه داخل آن اسکرول می‌شود
      return this.device === 'm' ? 780 : Math.round(900 / this.scale);
    },
    viewStyle() {
      return { height: Math.round(this.vh * this.scale) + 'px', width: Math.round(this.vw * this.scale) + 'px' };
    },
    scaledStyle() {
      return { transform: `scale(${this.scale})`, width: this.vw + 'px', height: this.vh + 'px' };
    },
    // برچسب‌ها با کوچک شدن پیش‌نمایش ریز نشوند
    labelStyle() {
      return { fontSize: 12 / this.scale + 'px', top: -12 / this.scale + 'px' };
    },
    // پایان صفحه‌ی اول نمایش برای یک گوشی/لپ‌تاپ معمولی
    foldY() {
      return this.device === 'm' ? 700 : 820;
    },
    canvasH() {
      return Math.min(16000, Math.max(this.vh, this.pageH));
    },
    maxPct() {
      return Math.max(1, ...(this.d.targets || []).map((t) => t.pct));
    },
    halfDepth() {
      const s = (this.d.scroll || []).filter((x) => x.pct >= 50);
      return s.length ? s[s.length - 1].at : 0;
    },
    halfY() {
      if (!this.halfDepth || this.halfDepth >= 100) return 0;
      const y = Math.round((this.halfDepth / 100) * this.pageH);
      return y > this.foldY + 40 ? y : 0;
    },
    halfText() {
      if (!this.d.views) return '';
      return this.halfDepth >= 100
        ? 'بیشتر کاربران تا پایین صفحه می‌روند'
        : `نیمی از کاربران تا ${fa(this.halfDepth)}٪ صفحه می‌رسند`;
    }
  },
  watch: {
    mode() {
      this.draw();
    }
  },
  mounted() {
    window.addEventListener('message', this.onMessage);
    window.addEventListener('resize', this.measure);
    this.measure();
  },
  beforeDestroy() {
    window.removeEventListener('message', this.onMessage);
    window.removeEventListener('resize', this.measure);
  },
  methods: {
    fa,
    heat(t, a = 1) {
      const c = color(t);
      return `rgba(${c[0]},${c[1]},${c[2]},${a})`;
    },
    pageName(p) {
      const n = NAMES.find(([r]) => r.test(p));
      return n ? n[1] : p;
    },
    measure() {
      const el = this.$refs.frame;
      if (el) this.frameW = el.clientWidth - 2;
    },
    setDevice(v) {
      this.device = v;
      this.scrollY = 0;
      this.$nextTick(this.measure);
      this.load();
    },
    setRange({ from, to }) {
      this.from = from;
      this.to = to;
      this.loadPages();
    },
    // دستگاهی که این صفحه برایش بازدید دارد (اگر فقط یکی داشته باشد)
    pickDevice() {
      const p = this.pages.find((x) => x.path === this.path);
      if (!p || !p.views) return;
      if (this.device === 'm' && !p.mobile) this.device = 'd';
      else if (this.device === 'd' && p.mobile === p.views) this.device = 'm';
    },
    async loadPages() {
      try {
        const { data } = await this.$axios.$get(HEATMAP('/pages'), { params: { from: this.from, to: this.to } });
        this.pages = data.pages || [];
        if (this.pages.length && !this.pages.find((p) => p.path === this.path)) this.path = this.pages[0].path;
        this.pickDevice();
      } catch (e) {}
      this.load();
    },
    choosePage(path) {
      if (path) this.path = path;
      this.pickDevice();
      this.load();
    },
    async load() {
      this.loading = true;
      try {
        const { data } = await this.$axios.$get(HEATMAP(), {
          params: { path: this.path, device: this.device, from: this.from, to: this.to }
        });
        this.d = data;
        if (data.height) this.pageH = data.height;
      } catch (e) {
        this.d = {};
      }
      this.loading = false;
      this.$nextTick(this.draw);
    },
    onMessage(e) {
      if (!e.data || e.data.type !== 'amz-heat-size') return;
      if (SITE_BASE.indexOf(e.origin) !== 0 && !/staging\.amoozal|amoozal\.com/.test(e.origin)) return;
      this.scrollY = Number(e.data.y) || 0;
      const h = Number(e.data.h) || 0;
      if (h && Math.abs(h - this.pageH) > 20) {
        this.pageH = h;
        this.$nextTick(this.draw);
      }
    },
    draw() {
      const cv = this.$refs.canvas;
      if (!cv) return;
      const ctx = cv.getContext('2d');
      const W = cv.width;
      const H = cv.height;
      ctx.clearRect(0, 0, W, H);
      if (this.mode === 'scroll') return this.drawScroll(ctx, W, H);
      const pts = this.d.points || [];
      if (!pts.length) return;
      // جای کلیک‌ها در صفحه‌ی امروز: x درصد عرض، y پیکسل از بالا (با ارتفاع امروز صفحه نسبت گرفته می‌شود)
      const ratio = this.d.height && this.pageH ? this.pageH / this.d.height : 1;
      const row = this.d.row || 20;
      const max = Math.max(...pts.map((p) => p[2]));
      const r = this.device === 'm' ? 22 : 30;
      // ۱) شدت در کانال آلفا ۲) رنگ‌آمیزی
      const shadow = document.createElement('canvas');
      shadow.width = W;
      shadow.height = H;
      const s = shadow.getContext('2d');
      pts.forEach(([gx, gy, n]) => {
        const x = ((gx + 0.5) / 100) * W;
        const y = (gy + 0.5) * row * ratio;
        if (y > H) return;
        const g = s.createRadialGradient(x, y, 0, x, y, r);
        const a = Math.min(1, 0.15 + (n / max) * 0.85);
        g.addColorStop(0, `rgba(0,0,0,${a})`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        s.fillStyle = g;
        s.fillRect(x - r, y - r, r * 2, r * 2);
      });
      const img = s.getImageData(0, 0, W, H);
      const px = img.data;
      for (let i = 3; i < px.length; i += 4) {
        const a = px[i];
        if (!a) continue;
        const c = color(a / 255);
        px[i - 3] = c[0];
        px[i - 2] = c[1];
        px[i - 1] = c[2];
        px[i] = Math.min(220, 60 + a);
      }
      ctx.putImageData(img, 0, 0);
    },
    drawScroll(ctx, W, H) {
      const sc = this.d.scroll || [];
      if (!sc.length) return;
      sc.forEach(({ at, pct }) => {
        const y0 = (at / 100) * this.pageH;
        const y1 = Math.min(H, ((at + 10) / 100) * this.pageH);
        ctx.fillStyle = this.heat(pct / 100, 0.38);
        ctx.fillRect(0, y0, W, y1 - y0);
      });
    }
  }
};
</script>

<style scoped>
.hm {
  padding: 4px 8px;
}
.bar {
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
  margin-bottom: 16px;
}
.sel {
  background: #fff;
  border: 1px solid #dfe2e7;
  border-radius: 10px;
  padding: 8px 12px;
  font-size: 13px;
  min-width: 280px;
  max-width: 380px;
  font-family: inherit;
}
.seg {
  display: flex;
  background: #fff;
  border: 1px solid #dfe2e7;
  border-radius: 10px;
  padding: 3px;
}
.seg span {
  padding: 5px 14px;
  font-size: 13px;
  border-radius: 8px;
  color: #555;
  cursor: pointer;
}
.seg span.on {
  background: #111;
  color: #fff;
}
.stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 16px;
}
.st {
  background: #fff;
  border: 1px solid #e9e4dc;
  border-radius: 6px;
  padding: 14px 16px;
}
.st small {
  color: #6b6b6b;
  font-size: 12.5px;
}
.st b {
  display: block;
  font-size: 24px;
  margin: 4px 0 2px;
}
.st i {
  font-style: normal;
  font-size: 11.5px;
  color: #0f6b52;
}
.main {
  display: grid;
  grid-template-columns: 320px minmax(0, 1fr);
  gap: 16px;
  align-items: start;
}
/* جای کم (مثلاً با راهنمای باز): پیش‌نمایش تمام‌عرض، کارت‌ها زیرش کنار هم */
@media (max-width: 1700px) {
  .main {
    grid-template-columns: 1fr;
  }
  .side {
    order: 2;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
  }
  .side .card {
    margin: 0;
  }
}
.card {
  background: #fff;
  border: 1px solid #e9e4dc;
  border-radius: 6px;
  padding: 16px;
  margin-bottom: 16px;
}
.card h3 {
  font-size: 15px;
  margin: 0 0 10px;
}
.empty {
  color: #8a8f98;
  font-size: 13px;
  padding: 8px 0;
}
.row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 60px;
  gap: 8px;
  padding: 8px;
  margin: 0 -8px;
  border-radius: 6px;
  font-size: 13px;
  cursor: pointer;
}
.row:hover,
.row.on {
  background: #f4f2ee;
}
.row b {
  text-align: left;
}
.row em {
  display: block;
  font-style: normal;
  color: #8a8f98;
  font-size: 11px;
  text-align: right;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.el {
  display: grid;
  grid-template-columns: 22px minmax(0, 1fr) 42px;
  gap: 6px 8px;
  align-items: center;
  padding: 6px 0;
  font-size: 13px;
}
.el s {
  text-decoration: none;
  width: 22px;
  height: 22px;
  border-radius: 6px;
  background: #f1f2f4;
  display: grid;
  place-items: center;
  font-size: 11px;
}
.el span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.el span.dead,
.el small {
  color: #8a8f98;
}
.el b {
  text-align: left;
}
.el .p {
  grid-column: 2 / 4;
  height: 5px;
  background: #f1f2f4;
  border-radius: 3px;
  overflow: hidden;
}
.el .p i {
  display: block;
  height: 100%;
  background: #e0483e;
  border-radius: 3px;
}
.el .p i.dead {
  background: #b9bdc4;
}
.note {
  font-size: 12px;
  color: #6b6b6b;
  margin-top: 8px;
}
.stage {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 130px;
  gap: 14px;
}
.frame {
  position: relative;
  background: #fff;
  border: 1px solid #e9e4dc;
  border-radius: 6px;
  overflow: hidden;
}
.frame.mob {
  background: #f4f2ee;
}
.url {
  padding: 9px 14px;
  border-bottom: 1px solid #eee;
  font-size: 12px;
  color: #8a8f98;
  background: #fff;
}
.view {
  position: relative;
  overflow: hidden;
  margin: 0 auto;
}
.mob .view {
  margin: 16px auto;
  border-radius: 18px;
  box-shadow: 0 0 0 8px #111;
}
.scaled {
  position: absolute;
  top: 0;
  right: 0;
  transform-origin: top right;
}
.scaled iframe {
  border: 0;
  display: block;
  background: #fff;
}
.layer {
  position: absolute;
  top: 0;
  right: 0;
  overflow: hidden;
  pointer-events: none;
}
.move {
  position: absolute;
  top: 0;
  right: 0;
  left: 0;
}
.move canvas {
  position: absolute;
  top: 0;
  left: 0;
}
.fold {
  position: absolute;
  left: 0;
  right: 0;
  border-top: 2px dashed #111;
  font-size: 12px;
}
.fold span {
  position: absolute;
  left: 12px;
  top: -12px;
  background: #111;
  color: #fff;
  padding: 2px 10px;
  border-radius: 99px;
}
.fold.gray {
  border-color: #888;
}
.fold.gray span {
  background: #888;
}
.wait {
  position: absolute;
  top: 46px;
  left: 14px;
  background: #fff;
  border: 1px solid #e9e4dc;
  border-radius: 99px;
  padding: 3px 12px;
  font-size: 12px;
}
.scroll {
  background: #fff;
  border: 1px solid #e9e4dc;
  border-radius: 6px;
  padding: 14px 12px;
  display: flex;
  flex-direction: column;
  min-height: 560px;
}
.scroll h4 {
  font-size: 13.5px;
  margin: 0 0 4px;
}
.scroll small {
  font-size: 11px;
  color: #8a8f98;
  line-height: 1.7;
}
.sb {
  flex: 1;
  margin-top: 12px;
  border-radius: 6px;
  position: relative;
  overflow: hidden;
  background: #f4f2ee;
}
.band {
  position: absolute;
  right: 0;
  left: 0;
  border-top: 1px solid rgba(255, 255, 255, 0.9);
}
.band span {
  font-size: 11.5px;
  font-weight: 700;
  padding: 3px 6px;
  display: block;
}
.legend {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: #6b6b6b;
  margin-top: 10px;
}
.legend i {
  flex: 1;
  height: 8px;
  border-radius: 4px;
  background: linear-gradient(270deg, #cfe3f3, #9fd3a8, #f4c542, #f08a3c, #e0483e);
}
@media (max-width: 1100px) {
  .side {
    grid-template-columns: 1fr;
  }
  .stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
