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

    <div v-if="!loading" class="tp-online">
      <v-switch
        v-model="m.show_on_online"
        class="mt-0 pt-0"
        color="black"
        hide-details
        inset
        label="نمایش موضوع‌ها در صفحه‌ی دوره‌های آنلاین"
      />
      <div class="tp-online__note">
        هر کاشی موضوع در آن صفحه، همه‌ی دوره‌های «دسته‌ی آنلاین» همان موضوع را نشان می‌دهد. وقتی هر موضوع دسته‌ی جدای
        خودش را دارد روشن کن. صفحه‌ی خود موضوع‌ها و کارت‌های صفحه‌ی اصلی به این کلید وابسته نیستند.
      </div>
      <div v-if="sharedDept.length" class="tp-online__warn">
        <v-icon color="error" small>mdi-alert-circle-outline</v-icon>
        این موضوع‌ها دسته‌ی جدا ندارند: {{ sharedDept.join('، ') }}
      </div>
    </div>

    <div v-if="!loading" class="tp">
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
              <h3>دوره‌های آنلاین این موضوع</h3>
              <small>به همین ترتیب در صفحه‌ی موضوع</small>
            </div>
            <v-btn-toggle v-model="current.online_mode" class="tp__seg" color="black" dense mandatory rounded>
              <v-btn small value="auto">خودکار از دسته</v-btn>
              <v-btn small value="manual">انتخاب دستی</v-btn>
            </v-btn-toggle>
            <v-autocomplete
              v-model="current.department"
              :hint="
                current.online_mode === 'manual'
                  ? 'دکمه‌ی «همه‌ی دوره‌های آنلاین …» زیر بخش به این دسته می‌رود'
                  : 'دوره‌های آنلاین از همین دسته، به ترتیب سطح؛ خالی = از روی کلمه‌ها'
              "
              :items="departments"
              class="mt-4"
              clearable
              item-text="title"
              item-value="seo_title"
              label="دسته‌ی دوره‌های آنلاین"
              outlined
              persistent-hint
            />
            <template v-if="current.online_mode === 'manual'">
              <v-autocomplete
                :key="'s' + pickKey"
                :items="pickOptions"
                :loading="searching"
                :search-input.sync="searchQ"
                class="mt-4"
                hide-details
                hide-no-data
                item-text="title"
                label="جستجوی دوره یا پکیج… (اسم)"
                no-filter
                outlined
                prepend-inner-icon="mdi-magnify"
                return-object
                @change="addPick"
                @focus="search(searchQ || '')"
              >
                <template #item="{ item }">
                  <span class="tp__ph"><img v-if="item.image" :src="item.image" alt="" /></span>
                  <span class="tp__opt">
                    {{ item.title }}
                    <small v-if="item.meta && item.meta.length">دسته: {{ item.meta.join(' · ') }}</small>
                  </span>
                  <span :class="['tp__tg', item.type]">{{ item.type === 'package' ? 'پکیج' : 'دوره' }}</span>
                </template>
              </v-autocomplete>
              <div v-if="!current.picks.length" class="tp__empty">
                هنوز چیزی انتخاب نشده؛ تا وقتی خالی است صفحه‌ی موضوع بخش آنلاین ندارد.
              </div>
              <div v-for="(p, i) in current.picks" :key="p.type + p.id" :class="['tp__pick', { off: !p.published }]">
                <span class="tp__no">{{ fa(i + 1) }}</span>
                <span class="tp__ph"><img v-if="p.image" :src="p.image" alt="" /></span>
                <div class="tp__pt">
                  <b>{{ p.title }}</b>
                  <small v-if="!p.published">منتشر نیست؛ در سایت دیده نمی‌شود</small>
                  <small v-else-if="p.meta && p.meta.length">دسته: {{ p.meta.join(' · ') }}</small>
                </div>
                <span :class="['tp__tg', p.type]">{{ p.type === 'package' ? 'پکیج' : 'دوره' }}</span>
                <div class="tp__acts">
                  <v-btn :disabled="i === 0" icon x-small @click="movePick(i, -1)"
                    ><v-icon small>mdi-arrow-up</v-icon></v-btn
                  >
                  <v-btn :disabled="i === current.picks.length - 1" icon x-small @click="movePick(i, 1)"
                    ><v-icon small>mdi-arrow-down</v-icon></v-btn
                  >
                  <v-btn icon x-small @click="current.picks.splice(i, 1)"><v-icon small>mdi-close</v-icon></v-btn>
                </div>
              </div>
              <p class="cw__note mt-3">
                دوره و پکیج از هر دسته‌ای انتخاب می‌شود. دوره‌ای که از سایت برداشته شود خودکار در صفحه‌ی موضوع دیده
                نمی‌شود و اینجا با برچسب «منتشر نیست» می‌ماند.
              </p>
            </template>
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
              <h3>«پیشنهاد ما برای شروع»</h3>
              <small>کادر مشکی بالای دوره‌های آنلاین</small>
            </div>
            <v-radio-group v-model="current.start_mode" class="mt-0" hide-details row>
              <v-radio label="خودکار (اولین پکیج دسته)" value="auto" />
              <v-radio label="انتخاب پکیج" value="pick" />
              <v-radio label="هیچ‌کدام" value="none" />
            </v-radio-group>
            <v-autocomplete
              v-if="current.start_mode === 'pick'"
              :items="packageOptions"
              :loading="searching"
              :value="current.start_card"
              :search-input.sync="startQ"
              class="mt-4"
              hide-details
              item-text="title"
              label="پکیج"
              no-filter
              outlined
              return-object
              @change="setStart"
              @focus="search('')"
            >
              <template #item="{ item }">
                <span class="tp__ph"><img v-if="item.image" :src="item.image" alt="" /></span>
                <span class="tp__opt">{{ item.title }}</span>
              </template>
            </v-autocomplete>
            <p v-if="current.start_mode === 'pick' && !current.start_id" class="tp-warn mt-2 mb-0">
              پکیجی انتخاب نشده؛ تا انتخاب نشود همان حالت خودکار ذخیره می‌شود.
            </p>
          </section>

          <section class="cw__card">
            <div class="cw__ch">
              <h3>کلاس‌های حضوری این موضوع</h3>
              <small>موضوع در صفحه‌ی ویرایش خود هر کلاس انتخاب می‌شود</small>
            </div>
            <div v-if="!topicClasses(current).length" class="tp__empty">کلاسی با این موضوع نیست.</div>
            <div v-for="c in topicClasses(current)" :key="c.id" class="tp__cls">
              <nuxt-link :to="`/in-person/edit?id=${c.id}`">{{ c.title }}</nuxt-link>
              <span v-if="!c.topic" class="tp-warn">بی‌موضوع · با کلمه‌ها اینجا آمد ← تعیین موضوع</span>
              <span v-else-if="showsOnSite(c)" class="tp__ok">● {{ c.state.label }} · در صفحه</span>
              <span v-else class="tp__mute"
                >{{ c.published ? (c.state && c.state.label) || '' : 'منتشر نیست' }} · در صفحه نمی‌آید</span
              >
            </div>
            <p class="cw__note mt-3">کلاس برگزارشده، بسته یا منتشرنشده در صفحه‌ی موضوع نمی‌آید.</p>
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
import { SITE_TOPICS, SITE_HOME, SITE_HOME_SEARCH, SITE_MEDIA, PUBLIC_DEPARTMENTS, IN_PERSON } from '~/api';
import { SITE_BASE } from '~/utils/site-home';
import { TOPIC_DEFAULTS, topicFaq } from '~/utils/topics';

const clone = (x) => JSON.parse(JSON.stringify(x));
const defaults = () => ({
  items: TOPIC_DEFAULTS.map((t) => ({
    ...clone(t),
    department: '',
    faq: [],
    shared_faq: true,
    online_mode: 'auto',
    picks: [],
    start_mode: 'auto',
    start_id: null,
    start_card: null
  })),
  faq: clone(topicFaq),
  show_on_online: false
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
    searchQ: '',
    startQ: '',
    searchItems: [],
    searching: false,
    pickKey: 0,
    searchTimer: null,
    mediaUrl: SITE_MEDIA(),
    req: [(v) => !!String(v || '').trim() || 'لازم است']
  }),
  head: () => ({ title: 'موضوع‌ها' }),
  computed: {
    // موضوع‌هایی که دسته‌ی آنلاین ندارند یا دسته‌شان با موضوع دیگری مشترک است
    sharedDept() {
      const count = {};
      this.m.items.forEach((t) => {
        if (t.department) count[t.department] = (count[t.department] || 0) + 1;
      });
      return this.m.items.filter((t) => !t.department || count[t.department] > 1).map((t) => t.short || t.title);
    },
    current() {
      return this.m.items.find((t) => t.slug === this.sel) || null;
    },
    pickOptions() {
      const picked = this.current ? this.current.picks : [];
      return this.searchItems.filter(
        (x) => (x.type === 'course' || x.type === 'package') && !picked.some((p) => p.type === x.type && p.id === x.id)
      );
    },
    packageOptions() {
      const list = this.searchItems.filter((x) => x.type === 'package');
      const c = this.current && this.current.start_card;
      return c && !list.some((x) => x.id === c.id) ? [c, ...list] : list;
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
        changes: this.current
          ? ['عنوان، متن و عکس بالای صفحه', 'دوره‌های آنلاین (خودکار یا دستی)', '«پیشنهاد ما برای شروع»', 'سؤالات']
          : [],
        sizes: this.current ? ['عکس عمودی ۴:۵ (۱۰۸۰×۱۳۵۰)'] : [],
        note: 'کارت‌های صفحه‌ی اصلی (عکس و ترتیب) از «صفحه‌ی اصلی ← مسیرهای فشن» می‌آیند.'
      };
    }
  },
  watch: {
    searchQ(q) {
      clearTimeout(this.searchTimer);
      this.searchTimer = setTimeout(() => this.search(q || ''), 300);
    },
    // the start package box searches by what is typed in it too
    startQ(q) {
      if (this.current && this.current.start_card && q === this.current.start_card.title) return;
      clearTimeout(this.searchTimer);
      this.searchTimer = setTimeout(() => this.search(q || ''), 300);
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
    // «/images/…» = picture of the site itself; «site/…» = uploaded in the panel (API storage)
    img(p) {
      if (!p) return '';
      if (/^https?:/.test(p)) return p;
      return p.startsWith('/') ? SITE_BASE + p : `${this.$baseUrl}/storage/${p}`;
    },
    deptOf(t) {
      return t.department ? this.departments.find((d) => d.seo_title === t.department) || null : null;
    },
    topicClasses(t) {
      const words = t.match || [];
      return this.classes.filter((c) =>
        c.topic ? c.topic === t.slug : words.some((w) => String(c.title || '').includes(w))
      );
    },
    classCount(t) {
      return this.topicClasses(t).length;
    },
    showsOnSite(c) {
      return c.published !== false && !!(c.state && c.state.can_register);
    },
    async search(q) {
      this.searching = true;
      try {
        const { data } = await this.$axios.$get(SITE_HOME_SEARCH(), { params: { q } });
        this.searchItems = data || [];
      } catch (e) {}
      this.searching = false;
    },
    addPick(item) {
      if (item && !this.current.picks.some((p) => p.type === item.type && p.id === item.id)) {
        this.current.picks.push({ ...item, published: true });
      }
      this.searchQ = '';
      this.pickKey++;
    },
    movePick(i, d) {
      const list = this.current.picks;
      list.splice(i + d, 0, list.splice(i, 1)[0]);
    },
    setStart(item) {
      this.current.start_card = item || null;
      this.current.start_id = item ? item.id : null;
    },
    async fetch() {
      this.loading = true;
      try {
        const { data } = await this.$axios.$get(SITE_TOPICS());
        const v = (data && data.value) || null;
        this.saved = !!(data && data.saved);
        const base = defaults();
        if (v) {
          base.items = base.items.map((d) => {
            const x = (v.items || []).find((y) => y.slug === d.slug) || {};
            const { pick_cards: cards, picks, ...rest } = x;
            return {
              ...d,
              ...rest,
              picks: cards || [],
              online_mode: x.online_mode || 'auto',
              start_mode: x.start_mode || 'auto'
            };
          });
          if (Array.isArray(v.faq)) base.faq = v.faq;
          base.show_on_online = !!v.show_on_online;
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
            shared_faq: !!t.shared_faq,
            online_mode: t.online_mode === 'manual' ? 'manual' : 'auto',
            picks: (t.picks || []).map((p) => ({ type: p.type, id: p.id, title: p.title || null })),
            start_mode: t.start_mode === 'pick' && !t.start_id ? 'auto' : t.start_mode || 'auto',
            start_id: t.start_mode === 'pick' ? t.start_id : null
          })),
          faq: clean(this.m.faq),
          show_on_online: !!this.m.show_on_online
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
.tp-online {
  background: #fff;
  border: 1px solid #e6e6e6;
  border-radius: 12px;
  padding: 14px 16px;
  margin-bottom: 16px;
  &__note {
    font-size: 12px;
    color: #777;
    margin-top: 6px;
    line-height: 1.9;
  }
  &__warn {
    font-size: 12px;
    color: #c62828;
    margin-top: 6px;
  }
}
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
  &__seg {
    .v-btn {
      font-size: 12.5px;
      letter-spacing: 0;
    }
  }
  &__ph {
    width: 32px;
    height: 32px;
    border-radius: 7px;
    overflow: hidden;
    background: #f1eee8;
    flex: none;
    margin-left: 10px;
    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }
  &__opt {
    display: flex;
    flex-direction: column;
    flex: 1;
    font-size: 13px;
    small {
      color: $amz-mute;
      font-size: 11px;
    }
  }
  &__tg {
    font-size: 11px;
    border-radius: 20px;
    padding: 1px 9px;
    border: 1px solid $amz-stone;
    flex: none;
    &.package {
      background: #111;
      color: #fff;
      border-color: #111;
    }
  }
  &__empty {
    margin-top: 12px;
    border: 1px dashed $amz-stone;
    border-radius: 12px;
    padding: 12px 14px;
    font-size: 12.5px;
    color: $amz-mute;
  }
  &__pick {
    display: flex;
    align-items: center;
    gap: 8px;
    border: 1px solid $amz-stone;
    border-radius: 12px;
    padding: 7px 10px;
    margin-top: 8px;
    background: #fff;
    &.off {
      border-style: dashed;
      opacity: 0.7;
      small {
        color: #a86400;
      }
    }
    .tp__ph {
      margin-left: 0;
    }
  }
  &__no {
    width: 20px;
    text-align: center;
    font-size: 12px;
    color: $amz-mute;
  }
  &__pt {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    b {
      font-size: 13px;
    }
    small {
      font-size: 11.5px;
      color: $amz-mute;
    }
  }
  &__acts {
    display: flex;
    flex: none;
  }
  &__cls {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 9px 0;
    border-bottom: 1px solid #f1eee8;
    font-size: 13px;
    a {
      color: #111;
      text-decoration: none;
    }
    span {
      font-size: 11.5px;
      flex: none;
    }
  }
  &__ok {
    color: #0f6b52;
  }
  &__mute {
    color: $amz-mute;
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
