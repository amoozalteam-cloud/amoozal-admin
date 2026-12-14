<template>
  <v-card class="sb pa-2 pa-md-4 rounded-xl mh-screen" flat>
    <div class="d-flex align-center flex-wrap mb-4 px-2">
      <v-spacer />
      <v-btn :href="siteBase + '/course-list?preview=1'" class="ml-2" depressed outlined rounded target="_blank">
        <v-icon small>mdi-open-in-new</v-icon><span class="mr-1">دیدن در سایت</span>
      </v-btn>
      <v-btn :loading="saving" color="black" dark depressed rounded @click="save">
        <v-icon small>mdi-content-save</v-icon><span class="mr-1">ذخیره</span>
      </v-btn>
    </div>

    <v-alert v-if="!saved" class="mb-4" dense outlined type="info">
      هنوز چیزی ذخیره نشده؛ این‌ها بنرهای فعلی سایت‌اند. با «ذخیره» از پنل کنترل می‌شوند.
    </v-alert>

    <v-progress-linear v-if="loading" class="mb-4" color="black" indeterminate />

    <div v-if="!loading && !items.length" class="text-center grey--text py-10">
      بنری نیست؛ لیست دوره‌ها بدون بنر نشان داده می‌شود.
    </div>

    <v-card v-for="(b, i) in items" :key="b._k" :class="{ off: !b.on }" class="sb-item rounded-xl mb-4" outlined>
      <div class="d-flex align-center px-4 pt-3">
        <v-switch v-model="b.on" class="mt-0 pt-0" color="black" hide-details inset />
        <b class="mr-1">{{ b.title || 'بنر بدون عنوان' }}</b>
        <v-chip :color="state(b).color" class="mr-2" small text-color="white">{{ state(b).text }}</v-chip>
        <v-spacer />
        <v-btn :disabled="i === 0" icon small @click="move(i, -1)"><v-icon small>mdi-chevron-up</v-icon></v-btn>
        <v-btn :disabled="i === items.length - 1" icon small @click="move(i, 1)"
          ><v-icon small>mdi-chevron-down</v-icon></v-btn
        >
        <v-btn icon small title="کپی" @click="copy(i)"><v-icon small>mdi-content-copy</v-icon></v-btn>
        <v-btn color="error" icon small title="حذف" @click="remove(i)"><v-icon small>mdi-delete-outline</v-icon></v-btn>
      </div>

      <v-row class="pa-4" dense>
        <v-col cols="12" md="7">
          <div class="sb-styles mb-4">
            <button
              v-for="s in styles"
              :key="s.value"
              :class="['sb-style', s.value, { on: b.style === s.value }]"
              type="button"
              @click="b.style = s.value"
            >
              <i />
              <b>{{ s.text }}</b>
              <small>{{ s.hint }}</small>
            </button>
          </div>

          <v-row dense>
            <v-col cols="12" sm="5"
              ><v-text-field v-model="b.label" dense label="برچسب کوچک بالای عنوان" outlined
            /></v-col>
            <v-col cols="12" sm="7"><v-text-field v-model="b.title" dense label="عنوان *" outlined /></v-col>
          </v-row>
          <v-text-field v-model="b.desc" dense label="توضیح یک‌خطی" outlined />
          <v-row dense>
            <v-col cols="12" sm="4"><v-text-field v-model="b.cta" dense label="متن دکمه" outlined /></v-col>
            <v-col cols="12" sm="8">
              <v-text-field
                v-model="b.link"
                class="latin"
                dense
                hint="مثلاً /in-person/… یا https://…"
                label="لینک *"
                outlined
                persistent-hint
              />
            </v-col>
          </v-row>
          <MediaInput
            v-if="b.style === 'paper'"
            v-model="b.image"
            :site-base="siteBase"
            :upload-url="mediaUrl"
            class="mt-2"
            label="عکس (اختیاری، فقط بنر روشن)"
          />

          <h4 class="mt-4 mb-2">زمان و جای نمایش</h4>
          <v-row dense>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="b.starts_at"
                class="latin"
                clearable
                dense
                label="شروع نمایش (اختیاری)"
                outlined
                type="datetime-local"
              />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="b.ends_at"
                class="latin"
                clearable
                dense
                label="پایان نمایش (اختیاری)"
                outlined
                type="datetime-local"
              />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="b.countdown"
                class="latin"
                clearable
                dense
                hint="اگر پر باشد، شمارنده روی بنر"
                label="شمارنده تا (اختیاری)"
                outlined
                persistent-hint
                type="datetime-local"
              />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model.number="b.after_row"
                dense
                label="بعد از ردیف چندم کارت‌ها"
                min="1"
                outlined
                type="number"
              />
            </v-col>
            <v-col cols="12">
              <v-autocomplete
                v-model="b.where"
                :items="departments"
                chips
                clearable
                deletable-chips
                dense
                hint="خالی = همه‌ی لیست‌ها (همه‌ی دوره‌ها و همه‌ی دسته‌ها)"
                item-text="title"
                item-value="seo_title"
                label="فقط در این دسته‌ها"
                multiple
                outlined
                persistent-hint
                small-chips
              />
            </v-col>
          </v-row>
          <div class="caption grey--text mt-1">زمان‌ها به وقت تهران است.</div>
        </v-col>

        <v-col cols="12" md="5">
          <div class="caption grey--text mb-2">پیش‌نمایش</div>
          <div :class="['sb-prev', b.style]">
            <span
              v-if="b.style === 'paper' && b.image"
              :style="{ backgroundImage: `url(${img(b.image)})` }"
              class="sb-prev__ph"
            />
            <span class="sb-prev__tx">
              <small v-if="b.label"><template v-if="b.style !== 'amber'">● </template>{{ b.label }}</small>
              <b>{{ b.title || 'عنوان بنر' }}</b>
              <span v-if="b.desc">{{ b.desc }}</span>
            </span>
            <span v-if="b.countdown" class="sb-prev__clock">۰۲ روز : ۱۴ ساعت</span>
            <span v-if="b.cta" class="sb-prev__cta">{{ b.cta }} ←</span>
          </div>
        </v-col>
      </v-row>
    </v-card>

    <v-btn class="mt-2" depressed outlined rounded @click="add"
      ><v-icon small>mdi-plus</v-icon><span class="mr-1">بنر تازه</span></v-btn
    >
  </v-card>
</template>

<script>
import MediaInput from '~/components/in-person/MediaInput';
import { SITE_BANNERS, SITE_MEDIA, PUBLIC_DEPARTMENTS } from '~/api';
import { BANNER_DEFAULTS, BANNER_STYLES, SITE_BASE, toLocal } from '~/utils/site-home';

let seq = 0;
const blank = () => ({
  ...BANNER_DEFAULTS[0],
  on: true,
  label: '',
  title: '',
  desc: '',
  cta: 'مشاهده',
  link: '',
  where: []
});
const prep = (b) => ({
  ...blank(),
  ...b,
  _k: ++seq,
  image: b.image || '',
  countdown: toLocal(b.countdown),
  starts_at: toLocal(b.starts_at),
  ends_at: toLocal(b.ends_at),
  after_row: b.after_row || 2,
  where: b.where || []
});

export default {
  components: { MediaInput },
  data: () => ({
    loading: false,
    saving: false,
    saved: false,
    items: [],
    departments: [],
    styles: BANNER_STYLES,
    siteBase: SITE_BASE,
    mediaUrl: SITE_MEDIA()
  }),
  head: () => ({ title: 'بنرهای لیست دوره‌ها' }),
  mounted() {
    this.fetch();
    this.$axios
      .$get(PUBLIC_DEPARTMENTS())
      .then((r) => (this.departments = (r.data && (r.data.data || r.data)) || []))
      .catch(() => {});
  },
  methods: {
    img(p) {
      if (!p || /^https?:\/\//.test(p)) return p;
      if (p.startsWith('/')) return SITE_BASE + p;
      return this.$axios.defaults.baseURL.replace(/\/api.*$/, '') + '/storage/' + p;
    },
    state(b) {
      const now = Date.now();
      if (!b.on) return { text: 'خاموش', color: 'grey' };
      if (b.ends_at && new Date(b.ends_at).getTime() < now) return { text: 'تمام شده', color: 'grey darken-1' };
      if (b.starts_at && new Date(b.starts_at).getTime() > now) return { text: 'زمان‌بندی‌شده', color: 'blue-grey' };
      return { text: 'در حال نمایش', color: 'teal darken-2' };
    },
    move(i, d) {
      const v = this.items.splice(i, 1)[0];
      this.items.splice(i + d, 0, v);
    },
    add() {
      this.items.push(prep(blank()));
    },
    copy(i) {
      const { _k, ...b } = this.items[i];
      this.items.splice(i + 1, 0, prep({ ...JSON.parse(JSON.stringify(b)), on: false }));
    },
    remove(i) {
      if (confirm('این بنر حذف شود؟')) this.items.splice(i, 1);
    },
    async fetch() {
      this.loading = true;
      try {
        const { data } = await this.$axios.$get(SITE_BANNERS());
        this.saved = !!data.saved;
        const list = this.saved ? (data.value && data.value.items) || [] : BANNER_DEFAULTS;
        this.items = list.map(prep);
      } catch (e) {
        this.errorHandler(e);
      }
      this.loading = false;
    },
    async save() {
      const bad = this.items.findIndex((b) => !b.title || !b.link);
      if (bad > -1) return this.$toast.error(`بنر ${bad + 1}: عنوان و لینک لازم است`);
      this.saving = true;
      try {
        const items = this.items.map(({ _k, image_url: _u, ...b }) => ({
          ...b,
          image: b.style === 'paper' ? b.image || null : null,
          after_row: Number(b.after_row) || 2
        }));
        await this.$axios.$put(SITE_BANNERS(), { items });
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
.sb-item.off {
  opacity: 0.6;
}
.sb-styles {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}
.sb-style {
  text-align: right;
  border: 1px solid #ddd;
  border-radius: 12px;
  padding: 10px 12px;
  background: #fff;
}
.sb-style.on {
  border: 2px solid #111;
}
.sb-style i {
  display: inline-block;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  margin-left: 6px;
  vertical-align: -2px;
  border: 1px solid #ccc;
}
.sb-style.ink i {
  background: #111;
}
.sb-style.amber i {
  background: #f2a20c;
}
.sb-style.paper i {
  background: #faf8f4;
}
.sb-style b {
  font-size: 14px;
}
.sb-style small {
  display: block;
  color: #777;
}
.sb-prev {
  display: flex;
  align-items: center;
  gap: 14px;
  min-height: 110px;
  border-radius: 18px;
  padding: 18px 20px;
  overflow: hidden;
}
.sb-prev.ink {
  background: #111;
  color: #fff;
}
.sb-prev.amber {
  background: #f2a20c;
  color: #111;
}
.sb-prev.paper {
  background: #faf8f4;
  color: #111;
  border: 1px solid #e9e4dc;
}
.sb-prev__ph {
  width: 90px;
  align-self: stretch;
  border-radius: 12px;
  background-size: cover;
  background-position: center;
  flex: none;
}
.sb-prev__tx {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.sb-prev__tx small {
  font-size: 11px;
  opacity: 0.8;
}
.sb-prev.ink .sb-prev__tx small {
  color: #3ad4a7;
  opacity: 1;
}
.sb-prev__tx b {
  font-size: 17px;
}
.sb-prev__tx span {
  font-size: 12px;
  opacity: 0.75;
}
.sb-prev__clock {
  font-size: 12px;
  white-space: nowrap;
}
.sb-prev__cta {
  flex: none;
  border-radius: 999px;
  padding: 7px 14px;
  font-size: 13px;
  font-weight: 700;
  background: #3ad4a7;
  color: #111;
}
.sb-prev.amber .sb-prev__cta,
.sb-prev.paper .sb-prev__cta {
  background: #111;
  color: #fff;
}
@media (max-width: 600px) {
  .sb-styles {
    grid-template-columns: 1fr;
  }
}
</style>
