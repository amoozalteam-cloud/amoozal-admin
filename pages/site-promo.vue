<template>
  <v-card class="hb pa-2 pa-md-4 rounded-xl mh-screen" flat>
    <div class="d-flex align-center flex-wrap mb-4 px-2">
      <div class="caption grey--text text--darken-1">
        هر زمان فقط یک نوار روی سایت است: اولین نوارِ روشنِ فهرست که وقتش رسیده. ترتیب را با فلش‌ها عوض کنید.
      </div>
      <v-spacer />
      <v-btn class="ml-2" depressed outlined rounded @click="add">
        <v-icon small>mdi-plus</v-icon><span class="mr-1">نوار تازه</span>
      </v-btn>
      <v-btn :href="siteBase + '/?preview=1'" class="ml-2" depressed outlined rounded target="_blank">
        <v-icon small>mdi-open-in-new</v-icon><span class="mr-1">دیدن در سایت</span>
      </v-btn>
      <v-btn :loading="saving" color="black" dark depressed rounded @click="save">
        <v-icon small>mdi-content-save</v-icon><span class="mr-1">ذخیره</span>
      </v-btn>
    </div>

    <v-alert v-if="!saved && !loading" class="mb-4" dense outlined type="info">
      هنوز از «هدرساز» چیزی ذخیره نشده و سایت نوار قبلی را نشان می‌دهد. با اولین «ذخیره»، نوار بالای سایت فقط از همین
      صفحه می‌آید و بنر عکسی قدیمی دیگر نشان داده نمی‌شود.
    </v-alert>

    <v-row>
      <!-- فهرست نوارها -->
      <v-col cols="12" md="4">
        <v-card :loading="loading" class="rounded-xl pa-4" outlined>
          <div class="font-weight-bold mb-3">نوارها</div>
          <div v-if="!items.length" class="caption grey--text py-4 text-center">
            نواری نیست؛ بالای سایت چیزی نشان داده نمی‌شود.
          </div>
          <div v-for="(b, i) in items" :key="b.id" :class="['hb-row', { on: i === sel }]" @click="sel = i">
            <span :class="['hb-chip', statusOf(b, i).cls]">{{ statusOf(b, i).text }}</span>
            <div class="hb-row__t">
              <b>{{ b.title || (b.kind === 'image_only' ? 'نوار عکسی' : 'بدون عنوان') }}</b>
              <small>{{ rangeText(b) }}</small>
            </div>
            <v-btn :disabled="i === 0" icon x-small @click.stop="move(i, -1)"
              ><v-icon small>mdi-arrow-up</v-icon></v-btn
            >
            <v-btn :disabled="i === items.length - 1" icon x-small @click.stop="move(i, 1)"
              ><v-icon small>mdi-arrow-down</v-icon></v-btn
            >
          </div>
        </v-card>
      </v-col>

      <!-- ساخت نوار -->
      <v-col v-if="bar" cols="12" md="8">
        <div class="caption grey--text mb-2">پیش‌نمایش</div>
        <HeaderBarPreview :bar="bar" :img="img" class="mb-3" />
        <HeaderBarPreview :bar="bar" :img="img" class="mb-5" mobile />

        <v-card class="rounded-xl pa-5" outlined>
          <div class="d-flex align-center flex-wrap mb-4">
            <v-switch v-model="bar.on" class="mt-0 pt-0 ml-4" color="black" hide-details inset label="روشن" />
            <v-btn-toggle v-model="bar.kind" class="hb-kinds" dense mandatory rounded>
              <v-btn v-for="k in kinds" :key="k.value" :value="k.value" small>{{ k.text }}</v-btn>
            </v-btn-toggle>
            <v-spacer />
            <v-btn depressed rounded small text @click="duplicate"
              ><v-icon small>mdi-content-copy</v-icon><span class="mr-1">کپی</span></v-btn
            >
            <v-btn color="error" depressed rounded small text @click="remove"
              ><v-icon small>mdi-delete-outline</v-icon><span class="mr-1">حذف</span></v-btn
            >
          </div>

          <v-row dense>
            <v-col cols="12"
              ><v-text-field
                v-model="bar.title"
                :label="bar.kind === 'image_only' ? 'عنوان (برای گوگل و نابینایان)' : 'عنوان *'"
                counter="120"
                dense
                outlined
            /></v-col>
            <template v-if="bar.kind !== 'image_only'">
              <v-col cols="12" sm="7"
                ><v-text-field v-model="bar.subtitle" dense label="زیرعنوان (مثلاً ادیشن زمستان · ۲۶ و ۲۷ دی)" outlined
              /></v-col>
              <v-col cols="12" sm="5"><v-text-field v-model="bar.button" dense label="متن دکمه" outlined /></v-col>
            </template>
            <v-col cols="12">
              <v-text-field
                v-model="bar.url"
                class="latin"
                dense
                hint="کل نوار به این لینک می‌رود؛ مثلاً ‎/in-person/workshop-fashion-styling"
                label="لینک"
                outlined
                persistent-hint
              />
            </v-col>
          </v-row>

          <v-row class="mt-2" dense>
            <v-col v-if="bar.kind !== 'image_only'" cols="12" sm="6">
              <MediaInput
                v-model="bar.logo"
                :site-base="siteBase"
                :upload-url="mediaUrl"
                label="لوگو (اختیاری) — PNG شفاف"
              />
            </v-col>
            <template v-if="bar.kind !== 'text'">
              <v-col cols="12" sm="6">
                <MediaInput
                  v-model="bar.image"
                  :site-base="siteBase"
                  :upload-url="mediaUrl"
                  :label="
                    bar.kind === 'image_only' ? 'عکس نوار دسکتاپ * (۱۹۲۰×۶۴)' : 'عکس پشت نوار * (افقی، حداقل ۱۹۲۰ عرض)'
                  "
                />
              </v-col>
              <v-col v-if="bar.kind === 'image_only'" cols="12" sm="6">
                <MediaInput
                  v-model="bar.image_mobile"
                  :site-base="siteBase"
                  :upload-url="mediaUrl"
                  label="عکس نوار موبایل (۷۵۰×۱۲۰؛ اختیاری)"
                />
              </v-col>
            </template>
          </v-row>

          <template v-if="bar.kind !== 'image_only'">
            <div class="d-flex align-center flex-wrap mt-4">
              <v-switch
                v-model="bar.show_clock"
                class="mt-0 pt-0 ml-4"
                color="black"
                hide-details
                inset
                label="شمارنده‌ی معکوس (تا «پایان نمایش»)"
              />
              <v-text-field
                v-if="bar.show_clock"
                v-model="bar.clock_label"
                class="hb-clock"
                dense
                hide-details
                label="متن کنار شمارنده"
                outlined
              />
            </div>
          </template>

          <h4 class="mt-5 mb-2">زمان نمایش</h4>
          <v-row dense>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="bar.starts_at"
                class="latin"
                clearable
                dense
                hint="خالی = از همین حالا"
                label="شروع نمایش"
                outlined
                persistent-hint
                type="datetime-local"
              />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="bar.ends_at"
                class="latin"
                clearable
                dense
                :hint="
                  bar.show_clock ? 'شمارنده تا این لحظه می‌شمارد؛ بعد نوار پنهان می‌شود' : 'خالی = تا وقتی خاموشش کنید'
                "
                :label="bar.show_clock ? 'پایان نمایش *' : 'پایان نمایش'"
                outlined
                persistent-hint
                type="datetime-local"
              />
            </v-col>
          </v-row>
          <div class="caption grey--text mt-1">زمان‌ها به وقت تهران است.</div>

          <template v-if="bar.kind === 'text'">
            <h4 class="mt-5 mb-2">رنگ‌ها</h4>
            <div class="hb-pal mb-3">
              <span
                v-for="p in palettes"
                :key="p.key"
                :class="{ on: bar.palette === p.key }"
                :title="p.name"
                @click="usePalette(p)"
                ><i :style="{ background: p.bg }" /><i :style="{ background: p.btn_bg }"
              /></span>
              <span v-if="bar.palette === 'logo'" class="on" title="از رنگ لوگو"
                ><i :style="{ background: bar.colors.bg }" /><i :style="{ background: bar.colors.btn_bg }"
              /></span>
            </div>
            <v-btn class="ml-2 mb-2" depressed outlined rounded small @click="nextPalette"
              ><v-icon small>mdi-autorenew</v-icon><span class="mr-1">یک ترکیب دیگر</span></v-btn
            >
            <v-btn
              :disabled="!bar.logo"
              :loading="logoBusy"
              class="ml-2 mb-2"
              depressed
              outlined
              rounded
              small
              @click="fromLogo"
              ><v-icon small>mdi-eyedropper</v-icon><span class="mr-1">از رنگ لوگو</span></v-btn
            >
            <v-btn
              :color="bar.stitch ? 'black' : ''"
              :dark="bar.stitch"
              :outlined="!bar.stitch"
              class="mb-2"
              depressed
              rounded
              small
              @click="bar.stitch = !bar.stitch"
              ><v-icon small>mdi-needle</v-icon><span class="mr-1">خط دوخت</span></v-btn
            >
          </template>
          <div v-else-if="bar.kind === 'image'" class="caption grey--text mt-4">
            روی عکس یک سایه‌ی تیره می‌افتد تا نوشته‌ی سفید خوانا بماند. (رنگ‌ها فقط در نوار متنی انتخاب می‌شوند.)
          </div>
        </v-card>
      </v-col>
    </v-row>
  </v-card>
</template>

<script>
import MediaInput from '~/components/in-person/MediaInput';
import HeaderBarPreview from '~/components/site/HeaderBarPreview';
import { SITE_HEADER, SITE_HEADER_LOGO_COLOR, SITE_MEDIA } from '~/api';
import { SITE_BASE, toLocal } from '~/utils/site-home';
import { PALETTES, KINDS, colorsOf, fromLogo, newBar, newId } from '~/utils/header-bars';

const time = (v) => (v ? new Date(v).getTime() : 0);

export default {
  components: { MediaInput, HeaderBarPreview },
  data: () => ({
    loading: false,
    saving: false,
    saved: false,
    logoBusy: false,
    items: [],
    sel: 0,
    palettes: PALETTES,
    kinds: KINDS,
    siteBase: SITE_BASE,
    mediaUrl: SITE_MEDIA()
  }),
  head: () => ({ title: 'هدرساز' }),
  computed: {
    bar() {
      return this.items[this.sel] || null;
    },
    // the bar shown on the site now: the first one that is on and whose time has come
    liveIndex() {
      const now = Date.now();
      return this.items.findIndex((b) => this.isLive(b, now));
    }
  },
  mounted() {
    this.fetch();
  },
  methods: {
    img(p) {
      if (!p || /^https?:\/\//.test(p)) return p;
      if (p.startsWith('/')) return SITE_BASE + p;
      return this.$baseUrl + '/storage/' + p;
    },
    isLive(b, now) {
      if (!b.on) return false;
      const s = time(b.starts_at);
      const e = time(b.ends_at);
      if (b.show_clock && !e) return false;
      return (!s || now >= s) && (!e || now < e);
    },
    statusOf(b, i) {
      const now = Date.now();
      if (!b.on) return { text: 'خاموش', cls: 'off' };
      if (b.ends_at && time(b.ends_at) <= now) return { text: 'تمام‌شده', cls: 'done' };
      if (b.starts_at && time(b.starts_at) > now) return { text: 'زمان‌بندی‌شده', cls: 'next' };
      if (i === this.liveIndex) return { text: 'روی سایت', cls: 'live' };
      return { text: 'پشت نوار بالاتر', cls: 'next' };
    },
    rangeText(b) {
      const f = (v) => new Date(v).toLocaleDateString('fa-IR', { day: 'numeric', month: 'long' });
      if (b.starts_at && b.ends_at) return `${f(b.starts_at)} تا ${f(b.ends_at)}`;
      if (b.ends_at) return `تا ${f(b.ends_at)}`;
      if (b.starts_at) return `از ${f(b.starts_at)}`;
      return 'بدون تاریخ';
    },
    toForm(v) {
      const b = { ...newBar(), ...v };
      ['logo', 'image', 'image_mobile', 'title', 'subtitle', 'button', 'url', 'clock_label'].forEach(
        (k) => (b[k] = b[k] || '')
      );
      b.starts_at = toLocal(v.starts_at);
      b.ends_at = toLocal(v.ends_at);
      b.colors = { ...colorsOf(PALETTES[0]), ...(v.colors || {}) };
      delete b.logo_url;
      delete b.image_url;
      delete b.image_mobile_url;
      return b;
    },
    // the old single bar («نوار بالای سایت») as the first item, so the page does not start empty
    fromLegacy(o) {
      return this.toForm({
        on: !!o.enabled,
        title: o.title,
        subtitle: [o.edition, o.dates].filter((x) => x).join(' · '),
        button: o.button,
        url: o.url,
        logo: o.logo,
        show_clock: !!o.show_clock,
        clock_label: o.clock_label,
        starts_at: o.starts_at,
        ends_at: o.ends_at
      });
    },
    async fetch() {
      this.loading = true;
      try {
        const { data } = await this.$axios.$get(SITE_HEADER());
        this.saved = !!data.saved;
        const list = (data.value && data.value.items) || [];
        this.items = this.saved ? list.map(this.toForm) : data.legacy ? [this.fromLegacy(data.legacy)] : [];
        if (this.sel >= this.items.length) this.sel = 0;
      } catch (e) {
        this.errorHandler(e);
      }
      this.loading = false;
    },
    add() {
      this.items.unshift(newBar());
      this.sel = 0;
    },
    duplicate() {
      const c = JSON.parse(JSON.stringify(this.bar));
      c.id = newId();
      c.on = false;
      this.items.splice(this.sel + 1, 0, c);
      this.sel += 1;
    },
    remove() {
      if (!confirm('این نوار حذف شود؟ (بعد از «ذخیره» از سایت هم برداشته می‌شود)')) return;
      this.items.splice(this.sel, 1);
      this.sel = Math.max(0, this.sel - 1);
    },
    move(i, d) {
      const [x] = this.items.splice(i, 1);
      this.items.splice(i + d, 0, x);
      if (this.sel === i) this.sel = i + d;
      else if (this.sel === i + d) this.sel = i;
    },
    usePalette(p) {
      this.bar.palette = p.key;
      this.bar.colors = colorsOf(p);
    },
    nextPalette() {
      const i = PALETTES.findIndex((p) => p.key === this.bar.palette);
      this.usePalette(PALETTES[(i + 1) % PALETTES.length]);
    },
    async fromLogo() {
      this.logoBusy = true;
      try {
        const { data } = await this.$axios.$get(SITE_HEADER_LOGO_COLOR(), { params: { path: this.bar.logo } });
        if (!data.color) {
          this.$toast.error('رنگ مشخصی در لوگو پیدا نشد؛ یکی از ترکیب‌های آماده را انتخاب کنید');
        } else {
          this.bar.palette = 'logo';
          this.bar.colors = fromLogo(data.color);
        }
      } catch (e) {
        this.errorHandler(e);
      }
      this.logoBusy = false;
    },
    problem() {
      for (const [i, b] of this.items.entries()) {
        const n = `نوار ${i + 1}: `;
        if (b.kind !== 'image_only' && !b.title) return n + 'عنوان لازم است';
        if (b.kind !== 'text' && !b.image) return n + 'عکس لازم است';
        if (b.show_clock && b.kind !== 'image_only' && !b.ends_at) return n + 'برای شمارنده «پایان نمایش» لازم است';
        if (b.starts_at && b.ends_at && time(b.ends_at) <= time(b.starts_at)) return n + 'پایان باید بعد از شروع باشد';
      }
      return '';
    },
    async save() {
      const err = this.problem();
      if (err) return this.$toast.error(err);
      this.saving = true;
      try {
        const items = this.items.map((b) => ({
          ...b,
          show_clock: b.kind !== 'image_only' && b.show_clock,
          starts_at: b.starts_at || null,
          ends_at: b.ends_at || null
        }));
        await this.$axios.$put(SITE_HEADER(), { items });
        this.$toast.success('ذخیره شد؛ تا یکی دو دقیقه‌ی دیگر روی سایت دیده می‌شود');
        await this.fetch();
      } catch (e) {
        this.errorHandler(e);
      }
      this.saving = false;
    }
  }
};
</script>

<style scoped>
.hb-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 10px;
  border: 1px solid transparent;
  border-radius: 12px;
  cursor: pointer;
}
.hb-row:hover {
  background: #faf8f4;
}
.hb-row.on {
  border-color: #3ad4a7;
  box-shadow: 0 0 0 3px #e3f7ef;
}
.hb-row__t {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.hb-row__t b {
  font-size: 13.5px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.hb-row__t small {
  font-size: 11.5px;
  color: #888;
}
.hb-chip {
  flex: none;
  font-size: 11px;
  padding: 2px 9px;
  border-radius: 99px;
}
.hb-chip.live {
  background: #e3f7ef;
  color: #0f6b52;
  font-weight: 700;
}
.hb-chip.next {
  background: #e9e4dc;
  color: #555;
}
.hb-chip.done,
.hb-chip.off {
  background: #f4f4f4;
  color: #999;
}
.hb-pal {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.hb-pal span {
  width: 52px;
  height: 30px;
  border-radius: 8px;
  display: flex;
  overflow: hidden;
  border: 2px solid #e9e4dc;
  cursor: pointer;
}
.hb-pal span.on {
  border-color: #3ad4a7;
  box-shadow: 0 0 0 3px #e3f7ef;
}
.hb-pal i {
  flex: 1;
}
.hb-clock {
  max-width: 260px;
}
</style>
