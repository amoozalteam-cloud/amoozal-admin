<template>
  <div class="cw">
    <div class="cw__head">
      <div class="cw__crumb">
        <span>محتوای سایت</span>
        <v-icon x-small>mdi-chevron-left</v-icon>
        <span>موضوع‌ها</span>
      </div>
      <div class="cw__hrow">
        <div class="cw__ht">
          <h1>موضوع‌ها</h1>
          <div class="cw__meta">
            <span>صفحه‌ی هر موضوع در سایت: کلاس‌های حضوری و دوره‌های آنلاین همان موضوع، کنار هم</span>
            <span v-if="!saved" class="tp-warn">هنوز ذخیره نشده؛ سایت متن‌های پیش‌فرض را نشان می‌دهد</span>
          </div>
        </div>
        <v-spacer />
        <v-btn v-if="current" :href="pageUrl" class="ml-2" depressed outlined rounded target="_blank">
          <v-icon small>mdi-eye-outline</v-icon><span class="mr-1">دیدن صفحه در سایت</span>
        </v-btn>
        <v-btn :loading="saving" color="black" dark depressed rounded @click="save">
          <v-icon small>mdi-content-save-outline</v-icon><span class="mr-1">ذخیره</span>
        </v-btn>
      </div>
    </div>

    <v-progress-linear v-if="loading" class="mb-4" color="black" indeterminate rounded />

    <div v-else class="tp">
      <!-- لیست موضوع‌ها -->
      <nav class="tp__list">
        <button
          v-for="t in m.items"
          :key="t.slug"
          :class="['tp__item', { on: sel === t.slug }]"
          type="button"
          @click="sel = t.slug"
        >
          <span class="tp__thumb"><img v-if="img(t.image)" :src="img(t.image)" alt="" /></span>
          <span class="tp__it">
            <b>{{ t.title }}</b>
            <small
              ><i :class="['tp__dot', { ok: !!deptOf(t) }]" />{{
                deptOf(t) ? deptOf(t).title : 'دسته‌ی آنلاین: خودکار'
              }}</small
            >
            <small>{{ fa(classCount(t)) }} کلاس حضوری</small>
          </span>
        </button>
        <button :class="['tp__item tp__item--faq', { on: sel === '_faq' }]" type="button" @click="sel = '_faq'">
          <span class="tp__thumb tp__thumb--ic"><v-icon small>mdi-help-circle-outline</v-icon></span>
          <span class="tp__it">
            <b>سؤالات مشترک</b>
            <small>پایین صفحه‌ی همه‌ی موضوع‌ها · {{ fa(m.faq.length) }} سؤال</small>
          </span>
        </button>
      </nav>

      <!-- ویرایش موضوع -->
      <div class="cw__main">
        <template v-if="current">
          <section class="cw__card">
            <div class="cw__ch">
              <h3>بالای صفحه</h3>
              <small>عنوان، متن کوتاه و «مناسب برای»</small>
            </div>
            <div class="tp__hero">
              <div class="tp__fields">
                <v-row dense>
                  <v-col cols="12" md="7">
                    <v-text-field v-model="current.title" :rules="req" label="عنوان کامل" outlined />
                  </v-col>
                  <v-col cols="12" md="5">
                    <v-text-field
                      v-model="current.short"
                      hint="در دکمه‌ها و سؤالات؛ مثل «استایلینگ»"
                      label="عنوان کوتاه"
                      outlined
                      persistent-hint
                    />
                  </v-col>
                  <v-col cols="12">
                    <v-textarea
                      v-model="current.lead"
                      :rules="req"
                      auto-grow
                      counter="220"
                      hint="زیر عنوان؛ همین متن توضیح صفحه در گوگل هم هست"
                      label="متن معرفی"
                      outlined
                      persistent-hint
                      rows="3"
                    />
                  </v-col>
                  <v-col cols="12">
                    <v-combobox
                      v-model="current.audience"
                      chips
                      deletable-chips
                      hint="هر کدام را بنویس و Enter بزن؛ بهتر است ۲ تا ۴ مورد"
                      label="مناسب برای"
                      multiple
                      outlined
                      persistent-hint
                      small-chips
                    />
                  </v-col>
                </v-row>
              </div>
              <div class="tp__img">
                <MediaInput
                  v-model="current.image"
                  :site-base="siteBase"
                  :upload-url="mediaUrl"
                  label="عکس موضوع · عمودی ۴:۵ (۱۰۸۰×۱۳۵۰)"
                />
              </div>
            </div>
          </section>

          <section class="cw__card">
            <div class="cw__ch">
              <h3>دوره‌ها و کلاس‌های این موضوع</h3>
              <small>سایت این‌ها را خودش در صفحه می‌چیند</small>
            </div>
            <v-row dense>
              <v-col cols="12" md="6">
                <v-autocomplete
                  v-model="current.department"
                  :items="departments"
                  clearable
                  hint="دوره‌های آنلاین و پکیج «پیشنهاد ما برای شروع» از همین دسته؛ خالی = از روی کلمه‌ها"
                  item-text="title"
                  item-value="seo_title"
                  label="دسته‌ی دوره‌های آنلاین"
                  outlined
                  persistent-hint
                />
              </v-col>
              <v-col cols="12" md="6">
                <div class="tp__classes">
                  <b>{{ fa(classCount(current)) }} کلاس حضوری با این موضوع</b>
                  <small>موضوع هر کلاس در صفحه‌ی ویرایش همان کلاس انتخاب می‌شود</small>
                  <nuxt-link to="/in-person">کلاس‌های حضوری ←</nuxt-link>
                </div>
              </v-col>
            </v-row>
            <v-expansion-panels class="mt-3" flat>
              <v-expansion-panel class="cw__adv">
                <v-expansion-panel-header>کلمه‌های شناسایی (پیشرفته)</v-expansion-panel-header>
                <v-expansion-panel-content>
                  <p class="cw__note">
                    اگر دسته انتخاب نشود، یا کلاسی موضوع نداشته باشد، سایت با این کلمه‌ها در اسم دسته یا کلاس آن را به
                    همین موضوع وصل می‌کند.
                  </p>
                  <v-combobox v-model="current.match" chips deletable-chips multiple outlined small-chips />
                </v-expansion-panel-content>
              </v-expansion-panel>
            </v-expansion-panels>
          </section>

          <section class="cw__card">
            <div class="cw__ch">
              <h3>سؤالات این موضوع</h3>
              <small>اول این‌ها، بعد سؤالات مشترک می‌آیند</small>
            </div>
            <FaqRows v-model="current.faq" />
            <v-switch
              v-model="current.shared_faq"
              class="mt-2"
              hide-details
              inset
              label="سؤالات مشترک هم در این صفحه نشان داده شود"
            />
          </section>
        </template>

        <section v-else class="cw__card">
          <div class="cw__ch">
            <h3>سؤالات مشترک همه‌ی موضوع‌ها</h3>
            <small>{t} در متن سؤال = عنوان کوتاه همان موضوع</small>
          </div>
          <FaqRows v-model="m.faq" />
        </section>
      </div>

      <aside class="cw__side">
        <GuidePanel :guide="guide" class="cw__guide" />
      </aside>
    </div>
  </div>
</template>

<script>
import MediaInput from '~/components/in-person/MediaInput';
import GuidePanel from '~/components/panel/GuidePanel';
import FaqRows from '~/components/panel/FaqRows';
import { SITE_TOPICS, SITE_HOME, SITE_MEDIA, PUBLIC_DEPARTMENTS, IN_PERSON } from '~/api';
import { SITE_BASE } from '~/utils/site-home';
import { TOPIC_DEFAULTS, topicFaq } from '~/utils/topics';

const clone = (x) => JSON.parse(JSON.stringify(x));
const defaults = () => ({
  items: TOPIC_DEFAULTS.map((t) => ({ ...clone(t), department: '', faq: [], shared_faq: true })),
  faq: clone(topicFaq)
});

export default {
  components: { MediaInput, GuidePanel, FaqRows },
  data: () => ({
    loading: true,
    saving: false,
    saved: false,
    m: defaults(),
    sel: 'design',
    departments: [],
    classes: [],
    siteBase: SITE_BASE,
    mediaUrl: SITE_MEDIA(),
    req: [(v) => !!String(v || '').trim() || 'لازم است']
  }),
  head: () => ({ title: 'موضوع‌ها' }),
  computed: {
    current() {
      return this.m.items.find((t) => t.slug === this.sel) || null;
    },
    pageUrl() {
      return `${SITE_BASE}/path/${this.sel}?preview=1`;
    },
    guide() {
      return {
        sketch: 'topic',
        url: this.current ? `/path/${this.sel}?preview=1` : '',
        hl: this.current ? ['hero', 'inperson', 'start', 'cards'] : ['faq'],
        where: this.current
          ? `صفحه‌ی «${this.current.title}» در سایت؛ کارت‌های «از کجا شروع کنی؟» صفحه‌ی اصلی و فوتر به این صفحه می‌روند.`
          : 'بخش «سؤالات» پایین صفحه‌ی همه‌ی موضوع‌ها.',
        changes: this.current ? ['عنوان، متن و عکس بالای صفحه', 'دسته‌ی دوره‌های آنلاین', 'سؤالات'] : [],
        sizes: this.current ? ['عکس عمودی ۴:۵ (۱۰۸۰×۱۳۵۰)'] : [],
        note: 'کارت‌های صفحه‌ی اصلی (عکس و ترتیب) از «صفحه‌ی اصلی ← مسیرهای فشن» می‌آیند.'
      };
    }
  },
  mounted() {
    this.fetch();
    this.$axios
      .$get(PUBLIC_DEPARTMENTS())
      .then((r) => (this.departments = (r.data && (r.data.data || r.data)) || []))
      .catch(() => {});
    this.$axios
      .$get(IN_PERSON())
      .then((r) => (this.classes = r.data || []))
      .catch(() => {});
  },
  methods: {
    fa(n) {
      return Number(n || 0).toLocaleString('fa-IR');
    },
    img(p) {
      if (!p) return '';
      return /^https?:/.test(p) ? p : SITE_BASE + p;
    },
    deptOf(t) {
      return t.department ? this.departments.find((d) => d.seo_title === t.department) || null : null;
    },
    classCount(t) {
      const words = t.match || [];
      return this.classes.filter((c) =>
        c.topic ? c.topic === t.slug : words.some((w) => String(c.title || '').includes(w))
      ).length;
    },
    async fetch() {
      this.loading = true;
      try {
        const { data } = await this.$axios.$get(SITE_TOPICS());
        const v = (data && data.value) || null;
        this.saved = !!(data && data.saved);
        const base = defaults();
        if (v) {
          base.items = base.items.map((d) => ({ ...d, ...((v.items || []).find((x) => x.slug === d.slug) || {}) }));
          if (Array.isArray(v.faq)) base.faq = v.faq;
        } else {
          // بار اول: دسته‌ای که قبلاً برای کارت همین موضوع در صفحه‌ی اصلی انتخاب شده
          try {
            const home = ((await this.$axios.$get(SITE_HOME())).data || {}).home || {};
            base.items.forEach((t) => {
              const p = (home.paths || []).find(
                (x) => x && x.department && (t.match || []).some((w) => String(x.title || '').includes(w))
              );
              if (p) t.department = p.department;
            });
          } catch (e) {}
        }
        this.m = base;
      } catch (e) {
        this.errorHandler(e);
      }
      this.loading = false;
    },
    async save() {
      const empty = this.m.items.filter((t) => !String(t.title || '').trim() || !String(t.lead || '').trim());
      if (empty.length) return this.$toast.error('عنوان و متن معرفی خالی است: ' + empty.map((t) => t.slug).join('، '));
      this.saving = true;
      try {
        const clean = (list) => (list || []).filter((f) => String(f.q || '').trim() && String(f.a || '').trim());
        const body = {
          items: this.m.items.map((t) => ({
            slug: t.slug,
            title: t.title.trim(),
            short: (t.short || '').trim() || t.title.trim(),
            lead: t.lead.trim(),
            audience: (t.audience || []).map((a) => String(a).trim()).filter(Boolean),
            image: t.image || '',
            department: t.department || null,
            match: (t.match || []).map((a) => String(a).trim()).filter(Boolean),
            faq: clean(t.faq),
            shared_faq: !!t.shared_faq
          })),
          faq: clean(this.m.faq)
        };
        await this.$axios.$put(SITE_TOPICS(), body);
        this.saved = true;
        this.$toast.success('ذخیره شد؛ حداکثر یک دقیقه بعد روی سایت دیده می‌شود');
      } catch (e) {
        this.errorHandler(e);
      }
      this.saving = false;
    }
  }
};
</script>

<style lang="scss" scoped>
@import '~/assets/scss/workspace';

.tp {
  display: grid;
  grid-template-columns: 260px minmax(0, 1fr) 320px;
  gap: 18px;
  align-items: start;
  &__list {
    display: flex;
    flex-direction: column;
    gap: 6px;
    position: sticky;
    top: 76px;
  }
  &__item {
    display: flex;
    align-items: center;
    gap: 10px;
    text-align: right;
    background: #fff;
    border: 1px solid $amz-stone;
    border-radius: 14px;
    padding: 8px;
    transition: border-color 0.15s;
    &.on {
      border-color: #111;
      box-shadow: 0 0 0 1px #111;
    }
    &--faq {
      margin-top: 8px;
    }
  }
  &__thumb {
    width: 44px;
    height: 55px;
    border-radius: 9px;
    overflow: hidden;
    background: #f1eee8;
    flex: none;
    display: flex;
    align-items: center;
    justify-content: center;
    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    &--ic {
      height: 44px;
    }
  }
  &__it {
    display: flex;
    flex-direction: column;
    min-width: 0;
    b {
      font-size: 13.5px;
    }
    small {
      font-size: 11.5px;
      color: $amz-mute;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }
  &__dot {
    display: inline-block;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #c9c3b8;
    margin-left: 5px;
    vertical-align: middle;
    &.ok {
      background: #3ad4a7;
    }
  }
  &__hero {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 210px;
    gap: 16px;
    align-items: start;
  }
  &__classes {
    border: 1px dashed $amz-stone;
    border-radius: 12px;
    padding: 10px 14px;
    display: flex;
    flex-direction: column;
    gap: 2px;
    small {
      color: $amz-mute;
      font-size: 11.5px;
    }
    a {
      font-size: 12.5px;
      color: #0f6b52;
      text-decoration: none;
    }
  }
}
.tp-warn {
  color: #b26a00;
}
@media (max-width: 1499px) {
  .tp {
    grid-template-columns: 230px minmax(0, 1fr);
    .cw__side {
      display: none;
    }
  }
}
@media (max-width: 800px) {
  .tp {
    grid-template-columns: minmax(0, 1fr);
    &__list {
      position: static;
      flex-direction: row;
      overflow-x: auto;
    }
    &__item {
      flex: none;
      width: 220px;
    }
    &__hero {
      grid-template-columns: minmax(0, 1fr);
    }
  }
}
</style>
