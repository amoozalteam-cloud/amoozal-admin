<template>
  <div class="cw">
    <!-- سربرگ پکیج -->
    <div class="cw__head">
      <div class="cw__crumb">
        <nuxt-link to="/package">دوره‌های آنلاین / پکیج‌ها</nuxt-link>
        <v-icon x-small>mdi-chevron-left</v-icon>
        <span>{{ isNew ? 'پکیج تازه' : model.header_title || '…' }}</span>
      </div>
      <div class="cw__hrow">
        <div class="cw__poster">
          <img v-if="posterSrc" :src="posterSrc" alt="" />
          <v-icon v-else color="#b8b2a8">mdi-package-variant-closed</v-icon>
        </div>
        <div class="cw__ht">
          <h1>{{ isNew ? 'پکیج تازه' : model.header_title || 'بدون عنوان' }}</h1>
          <div class="cw__meta">
            <span :class="['cw__st', { on: model.is_published }]">
              <i />{{ model.is_published ? 'منتشرشده' : 'پیش‌نویس (روی سایت نیست)' }}
            </span>
            <span v-for="m in metaLine" :key="m">{{ m }}</span>
          </div>
        </div>
        <v-spacer />
        <v-btn v-if="siteUrl" :href="siteUrl" class="ml-2" depressed outlined rounded target="_blank">
          <v-icon small>mdi-eye-outline</v-icon><span class="mr-1">دیدن در سایت</span>
        </v-btn>
        <v-btn v-if="formTab" :loading="saving" color="black" dark depressed rounded @click="save">
          <v-icon small>mdi-content-save-outline</v-icon><span class="mr-1">{{ isNew ? 'ساخت پکیج' : 'ذخیره' }}</span>
        </v-btn>
      </div>
      <div class="cw__tabs">
        <button
          v-for="t in tabs"
          :key="t.key"
          :class="{ on: tab === t.key, off: isNew && t.needsId }"
          :disabled="isNew && t.needsId"
          type="button"
          @click="setTab(t.key)"
        >
          {{ t.title }}
          <em v-if="t.dot" />
        </button>
      </div>
    </div>

    <v-progress-linear v-if="loading" class="mb-4" color="black" indeterminate rounded />

    <div v-else :class="['cw__body', { 'cw__body--full': !formTab }]">
      <div class="cw__main">
        <v-form ref="form" @submit.prevent="save">
          <!-- اطلاعات اصلی -->
          <template v-if="tab === 'info'">
            <section class="cw__card">
              <div class="cw__ch">
                <h3>معرفی</h3>
                <small>همان چیزی که روی کارت پکیج و بالای صفحه‌ی پکیج دیده می‌شود</small>
              </div>
              <v-row dense>
                <v-col cols="12" md="6">
                  <v-text-field v-model="model.header_title" :rules="req" label="عنوان فارسی" outlined />
                </v-col>
                <v-col cols="12" md="6">
                  <v-text-field v-model="model.en_title" :rules="req" dir="ltr" label="عنوان انگلیسی" outlined />
                </v-col>
                <v-col cols="12" md="6">
                  <v-autocomplete
                    v-model="model.category_id"
                    :items="categoryItems"
                    :loading="flag.categoryLoading"
                    :rules="req"
                    :search-input.sync="searchCategory"
                    hint="پکیج در صفحه‌ی موضوع همین دسته «پیشنهاد ما برای شروع» می‌شود"
                    item-text="title"
                    item-value="id"
                    label="دسته"
                    outlined
                    persistent-hint
                    @keyup="getCategories"
                  />
                </v-col>
                <v-col cols="12" md="3">
                  <v-text-field
                    v-model="model.available_period_day"
                    :rules="req"
                    hint="مدت دسترسی دانشجو"
                    label="مدت دسترسی"
                    outlined
                    persistent-hint
                    suffix="روز"
                    type="number"
                  />
                </v-col>
                <v-col cols="12" md="3">
                  <v-text-field
                    v-model="model.discount"
                    :rules="req"
                    hint="نسبت به جمع قیمت دوره‌ها"
                    label="تخفیف پکیج"
                    outlined
                    persistent-hint
                    suffix="درصد"
                    type="number"
                  />
                </v-col>
                <v-col cols="12">
                  <v-textarea
                    v-model="model.header_descriptions"
                    :rules="req"
                    auto-grow
                    label="توضیح کوتاه (زیر عنوان)"
                    outlined
                    rows="2"
                  />
                </v-col>
              </v-row>
            </section>

            <section class="cw__card">
              <div class="cw__ch">
                <h3>تصویرها و ویدیوی معرفی</h3>
                <small>به‌جای ۶ تصویر قبلی، فقط دو عکس؛ پنل بقیه را خودش می‌سازد</small>
              </div>
              <div class="cw__imgs">
                <CwImage
                  :min-width="800"
                  :ratio="1"
                  :targets="posterTargets"
                  :value="model.thumbnail_media"
                  hint="کارت پکیج در لیست‌ها و کادر «پیشنهاد ما برای شروع»"
                  spec="مربع · بهتر از ۱۰۸۰×۱۰۸۰ · بدون متن ریز"
                  title="پوستر مربعی"
                  @uploaded="setMedia"
                />
                <CwImage
                  :min-width="1200"
                  :ratio="16 / 9"
                  :targets="coverTargets"
                  :value="model.header_media"
                  hint="بالای صفحه‌ی پکیج و بخش «درباره‌ی پکیج»"
                  spec="افقی ۱۶:۹ · بهتر از ۱۶۰۰×۹۰۰"
                  title="کاور صفحه‌ی پکیج"
                  wide
                  @uploaded="setMedia"
                />
              </div>
              <v-text-field
                v-model="model.intro_video_arvan_uuid"
                :rules="req"
                class="mt-4"
                dir="ltr"
                hint="شناسه‌ی ویدیو در آروان؛ بالای صفحه‌ی پکیج پخش می‌شود"
                label="ویدیوی معرفی (UUID آروان)"
                outlined
                persistent-hint
              />
              <v-expansion-panels class="mt-4" flat>
                <v-expansion-panel class="cw__adv">
                  <v-expansion-panel-header
                    >عکس‌های جدا برای موبایل و ظاهر قدیمی سایت (اختیاری)</v-expansion-panel-header
                  >
                  <v-expansion-panel-content>
                    <p class="cw__note">
                      با انتخاب پوستر و کاور، این‌ها خودکار پر می‌شوند. فقط اگر برای موبایل یا بخش «درباره‌ی پکیج» عکس
                      جدا می‌خواهی، این‌جا عوض کن.
                    </p>
                    <div class="cw__imgs cw__imgs--3">
                      <CwImage
                        v-for="x in extraImages"
                        :key="x.field"
                        :spec="x.spec"
                        :targets="[x]"
                        :title="x.title"
                        :value="model[x.field]"
                        @uploaded="setMedia"
                      />
                    </div>
                  </v-expansion-panel-content>
                </v-expansion-panel>
              </v-expansion-panels>
            </section>

            <section class="cw__card">
              <div class="cw__ch">
                <h3>مدرس‌ها</h3>
                <small>عکس و معرفی هر مدرس از «مدرس‌ها» می‌آید</small>
              </div>
              <TeacherAutocomplete
                v-for="(t, i) in model.teachers"
                :key="'t' + i + listKey"
                v-model="model.teachers[i]"
                :editMode="!isNew"
                :teacher="t"
                class="mb-3"
                @minus="removeAt('teachers', i)"
              />
              <v-btn
                depressed
                rounded
                small
                @click="model.teachers.push({ teacher_profile_id: null, order: model.teachers.length + 1 })"
              >
                <v-icon left small>mdi-plus</v-icon>افزودن مدرس
              </v-btn>
            </section>

            <section class="cw__card">
              <div class="cw__ch"><h3>انتشار و نمایش</h3></div>
              <v-row dense>
                <v-col cols="12" md="4">
                  <v-switch
                    v-model="model.is_published"
                    class="mt-0"
                    hint="خاموش = روی سایت دیده نمی‌شود"
                    inset
                    label="منتشر شود"
                    persistent-hint
                  />
                </v-col>
                <v-col cols="12" md="4">
                  <v-switch v-model="model.has_degree" class="mt-0" inset label="گواهی دارد" />
                </v-col>
                <v-col cols="12" md="4">
                  <v-text-field
                    v-model="model.order"
                    :rules="req"
                    hint="عدد کوچک‌تر = جلوتر در لیست"
                    label="اولویت"
                    outlined
                    persistent-hint
                    type="number"
                  />
                </v-col>
              </v-row>
            </section>
          </template>

          <!-- متن صفحه -->
          <template v-if="tab === 'text'">
            <section class="cw__card">
              <div class="cw__ch"><h3>درباره‌ی پکیج</h3></div>
              <v-text-field v-model="model.content_title" :rules="req" label="عنوان بخش «درباره‌ی پکیج»" outlined />
              <v-textarea
                v-model="model.content_descriptions"
                :rules="req"
                auto-grow
                label="متن درباره‌ی پکیج"
                outlined
                rows="5"
              />
              <v-text-field
                v-model="model.certification_desc"
                :rules="req"
                hint="روی گواهی دانشجو چاپ می‌شود"
                label="نام فارسی گواهی"
                outlined
                persistent-hint
              />
            </section>
            <section class="cw__card">
              <div class="cw__ch">
                <h3>ویژگی‌ها</h3>
                <small>خانه‌های کوچک بالای صفحه (مدت، تعداد دوره، …)؛ آیکن هر کدام خودکار انتخاب می‌شود</small>
              </div>
              <PropertyAutocomplete
                v-for="(p, i) in model.properties"
                :key="'p' + i + listKey"
                v-model="model.properties[i]"
                :editMode="!isNew"
                :source="p"
                class="mb-3"
                @minus="removeAt('properties', i)"
              />
              <v-btn
                depressed
                rounded
                small
                @click="model.properties.push({ property_id: null, order: model.properties.length + 1 })"
              >
                <v-icon left small>mdi-plus</v-icon>افزودن ویژگی
              </v-btn>
            </section>
            <section class="cw__card">
              <div class="cw__ch">
                <h3>باکس‌های «چه فرقی…»</h3>
                <small>کادرهای توضیحی صفحه‌ی پکیج؛ ساخت باکس تازه از «بانک محتوا»</small>
              </div>
              <QuestionBoxAutocomplete
                v-for="(q, i) in model.question_boxes"
                :key="'q' + i + listKey"
                v-model="model.question_boxes[i]"
                :editMode="!isNew"
                :source="q"
                class="mb-3"
                @minus="removeAt('question_boxes', i)"
              />
              <v-btn
                depressed
                rounded
                small
                @click="
                  model.question_boxes.push({
                    order: model.question_boxes.length + 1,
                    zoomable: false,
                    position: 'down',
                    question_box_id: null
                  })
                "
              >
                <v-icon left small>mdi-plus</v-icon>افزودن باکس
              </v-btn>
            </section>
          </template>

          <!-- ثبت‌نام و قیمت -->
          <template v-if="tab === 'register'">
            <section class="cw__card">
              <div class="cw__ch">
                <h3>دوره‌ها و نوع ثبت‌نام</h3>
                <small>هر ردیف یک دوره و نوع ثبت‌نامش؛ قیمت پکیج = جمع این‌ها منهای تخفیف پکیج</small>
              </div>
              <CourseSellTypeAutocomplete
                v-for="(s, i) in model.course_sell_types"
                :key="'s' + i + listKey"
                v-model="model.course_sell_types[i]"
                :editMode="!isNew"
                :source="s"
                class="mb-3"
                @minus="removeAt('course_sell_types', i)"
              />
              <v-btn
                depressed
                rounded
                small
                @click="
                  model.course_sell_types.push({
                    course_sell_type_id: null,
                    course_id: null,
                    order: model.course_sell_types.length + 1
                  })
                "
              >
                <v-icon left small>mdi-plus</v-icon>افزودن دوره
              </v-btn>
            </section>
            <section class="cw__card">
              <div class="cw__ch"><h3>متن کنار قیمت</h3></div>
              <v-textarea
                v-model="model.sell_type_descriptions"
                :rules="req"
                auto-grow
                label="توضیح نوع ثبت‌نام"
                outlined
                rows="3"
              />
            </section>
          </template>

          <!-- سئو -->
          <template v-if="tab === 'seo'">
            <section class="cw__card">
              <div class="cw__ch">
                <h3>آدرس و گوگل</h3>
                <small>عوض کردن آدرس یک پکیج منتشرشده لینک‌های قبلی را خراب می‌کند</small>
              </div>
              <v-text-field
                v-model="model.seo_title"
                :prefix="'/course-list/…/'"
                :rules="req"
                dir="ltr"
                hint="فقط حروف انگلیسی و خط تیره؛ مثل fashion-design-package"
                label="آدرس صفحه"
                outlined
                persistent-hint
              />
              <v-text-field v-model="model.meta_title" class="mt-4" counter="60" label="عنوان در گوگل" outlined />
              <v-textarea v-model="model.meta_desc" auto-grow counter="160" label="توضیح در گوگل" outlined rows="2" />
              <div class="cw__serp">
                <small dir="ltr">amoozal.com › course-list › {{ model.seo_title || '…' }}</small>
                <b>{{ model.meta_title || model.header_title || 'عنوان پکیج' }}</b>
                <span>{{ model.meta_desc || model.header_descriptions || 'توضیح پکیج…' }}</span>
              </div>
            </section>
            <section class="cw__card">
              <div class="cw__ch">
                <h3>متن جایگزین عکس‌ها</h3>
                <small>برای گوگل و نابینایان؛ اگر خالی بماند عنوان پکیج گذاشته می‌شود</small>
              </div>
              <v-row dense>
                <v-col v-for="m in metaFields" :key="m.k" cols="12" md="6">
                  <v-text-field v-model="model[m.k]" :label="m.t" :placeholder="model.header_title" dense outlined />
                </v-col>
              </v-row>
            </section>
          </template>
        </v-form>

        <!-- تب‌هایی که همان صفحه‌های قبلی‌اند -->
        <div v-if="!formTab && !isNew" :key="tab" class="cw__embed">
          <component :is="embedded" embedded />
        </div>
      </div>

      <aside v-if="formTab" class="cw__side">
        <section class="cw__card cw__ready">
          <div class="cw__ch">
            <h3>آماده‌ی انتشار؟</h3>
            <span :class="['cw__chip', { ok: readyCount === ready.length }]"
              >{{ fa(readyCount) }} از {{ fa(ready.length) }}</span
            >
          </div>
          <ul>
            <li v-for="r in ready" :key="r.t" :class="{ ok: r.ok, opt: r.optional }">
              <span>{{ r.ok ? '✓' : r.optional ? '–' : '!' }}</span>
              <button type="button" @click="setTab(r.tab)">{{ r.t }}</button>
            </li>
          </ul>
        </section>
        <GuidePanel v-if="!guideOff" :guide="guide" class="cw__guide" @close="guideOff = true" />
      </aside>
    </div>
  </div>
</template>

<script>
import CwImage from '~/components/course/CwImage';
import GuidePanel from '~/components/panel/GuidePanel';
import TeacherAutocomplete from '~/components/shared/TeacherAutocomplete';
import PropertyAutocomplete from '~/components/shared/PropertyAutocomplete';
import QuestionBoxAutocomplete from '~/components/shared/QuestionBoxAutocomplete';
import CourseSellTypeAutocomplete from '~/components/shared/CourseSellTypeAutocomplete';
import CategoryMixin from '~/utils/category.mixin';
import { mediaName } from '~/utils/image-fit';
import { SITE_BASE } from '~/utils/site-home';
import StepsPage from '~/pages/package/steps';
import VideoPage from '~/pages/package/video';

const MEDIA = [
  'header_media',
  'mobile_header_media',
  'thumbnail_media',
  'mobile_thumbnail_media',
  'content_media',
  'mobile_content_media'
];
const META = [
  { k: 'meta_thumbnail_media', t: 'پوستر' },
  { k: 'meta_mobile_thumbnail_media', t: 'پوستر موبایل' },
  { k: 'meta_header_media', t: 'کاور' },
  { k: 'meta_mobile_header_media', t: 'کاور موبایل' },
  { k: 'meta_content_media', t: 'عکس درباره‌ی پکیج' },
  { k: 'meta_mobile_content_media', t: 'عکس درباره‌ی پکیج (موبایل)' }
];
const EMPTY = () => ({
  header_title: '',
  en_title: '',
  seo_title: '',
  meta_title: '',
  meta_desc: '',
  header_descriptions: '',
  content_title: 'درباره‌ی این پکیج',
  content_descriptions: '',
  intro_video_arvan_uuid: '',
  certification_desc: '',
  sell_type_descriptions: '',
  ...Object.fromEntries(MEDIA.map((k) => [k, ''])),
  ...Object.fromEntries(META.map((m) => [m.k, ''])),
  available_period_day: 730,
  discount: 0,
  category_id: null,
  order: 1,
  is_published: false,
  has_degree: false,
  teachers: [],
  properties: [],
  question_boxes: [],
  course_sell_types: []
});

// راهنمای کنار هر تب (کدام بخش صفحه‌ی پکیج)
const TAB_GUIDE = {
  info: {
    hl: ['hero'],
    where: 'بالای صفحه‌ی پکیج، کارت پکیج در لیست‌ها و کادر «پیشنهاد ما برای شروع» صفحه‌ی موضوع.',
    changes: ['عنوان، دسته، تخفیف و مدرس', 'پوستر کارت و کاور صفحه', 'ویدیوی معرفی'],
    note: 'تغییرها بعد از «ذخیره» حداکثر یک دقیقه بعد روی سایت دیده می‌شوند.'
  },
  text: { hl: ['about'], where: 'بخش «درباره‌ی پکیج»، خانه‌های ویژگی بالای صفحه و باکس‌های «چه فرقی…».' },
  register: {
    hl: ['register'],
    where: 'کادر قیمت و دکمه‌ی ثبت‌نام صفحه‌ی پکیج.',
    note: 'دوره‌های پکیج و ترتیبشان از همین لیست می‌آید؛ «مسیر یادگیری» فقط متن و عکس هر گام است.'
  },
  seo: { hl: [], where: 'در نتیجه‌ی جستجوی گوگل و پیش‌نمایش لینک در شبکه‌های اجتماعی.' }
};

const toInt = (v, d) => Number(String(v == null ? '' : v).replace(/[۰-۹]/g, (x) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(x))) || d;

export default {
  components: {
    CwImage,
    GuidePanel,
    TeacherAutocomplete,
    PropertyAutocomplete,
    QuestionBoxAutocomplete,
    CourseSellTypeAutocomplete
  },
  mixins: [CategoryMixin],
  data: () => ({
    loading: false,
    saving: false,
    model: EMPTY(),
    listKey: 0,
    guideOff: false,
    req: [(v) => (v !== null && v !== undefined && String(v).trim() !== '') || 'لازم است'],
    metaFields: META,
    posterTargets: [
      { field: 'thumbnail_media', action: 'packageThumbnail', form: 'thumbnail_media', max: 1080 },
      { field: 'mobile_thumbnail_media', action: 'packageThumbnailMobile', form: 'mobile_thumbnail_media', max: 1080 }
    ],
    coverTargets: [
      { field: 'header_media', action: 'packageHeader', form: 'header_media', max: 1920 },
      { field: 'mobile_header_media', action: 'packageHeaderMobile', form: 'mobile_header_media', max: 1080 },
      { field: 'content_media', action: 'packageContent', form: 'content_media', max: 1600 },
      { field: 'mobile_content_media', action: 'packageContentMobile', form: 'mobile_content_media', max: 1080 }
    ],
    extraImages: [
      {
        field: 'mobile_thumbnail_media',
        action: 'packageThumbnailMobile',
        form: 'mobile_thumbnail_media',
        max: 1080,
        title: 'پوستر موبایل',
        spec: 'مربع'
      },
      {
        field: 'mobile_header_media',
        action: 'packageHeaderMobile',
        form: 'mobile_header_media',
        max: 1080,
        title: 'کاور موبایل',
        spec: 'مربع یا ۴:۵'
      },
      {
        field: 'content_media',
        action: 'packageContent',
        form: 'content_media',
        max: 1600,
        title: 'عکس «درباره‌ی پکیج»',
        spec: 'افقی'
      },
      {
        field: 'mobile_content_media',
        action: 'packageContentMobile',
        form: 'mobile_content_media',
        max: 1080,
        title: 'عکس «درباره‌ی پکیج» موبایل',
        spec: 'مربع یا افقی'
      }
    ]
  }),
  head() {
    return { title: this.model.header_title || 'پکیج' };
  },
  computed: {
    id() {
      return this.$route.query.package_id || '';
    },
    isNew() {
      return !this.id;
    },
    tab() {
      const t = this.$route.query.tab;
      return this.tabs.some((x) => x.key === t) ? t : 'info';
    },
    tabs() {
      return [
        { key: 'info', title: 'اطلاعات اصلی' },
        { key: 'text', title: 'متن صفحه' },
        { key: 'register', title: 'دوره‌ها و قیمت', dot: !this.isNew && !this.model.course_sell_types.length },
        { key: 'steps', title: 'مسیر یادگیری', needsId: true },
        { key: 'samples', title: 'ویدیوهای نمونه', needsId: true },
        { key: 'seo', title: 'سئو' }
      ];
    },
    formTab() {
      return ['info', 'text', 'register', 'seo'].includes(this.tab);
    },
    embedded() {
      return { steps: StepsPage, samples: VideoPage }[this.tab];
    },
    categoryItems() {
      const c = this.model.category_id;
      const list = [...this.categories];
      if (c && typeof c === 'object' && !list.some((x) => x.id === c.id)) list.unshift(c);
      return list;
    },
    categoryObj() {
      const c = this.model.category_id;
      if (c && typeof c === 'object') return c;
      return this.categories.find((x) => x.id === c) || null;
    },
    posterSrc() {
      return this.hasMedia('thumbnail_media') ? this.model.thumbnail_media : '';
    },
    metaLine() {
      const out = [];
      if (this.categoryObj) out.push(this.categoryObj.title);
      const n = this.model.course_sell_types.length;
      if (n) out.push(`${this.fa(n)} دوره`);
      if (Number(this.model.discount)) out.push(`${this.fa(this.model.discount)}٪ تخفیف`);
      if (this.model.teachers.length) {
        const t = this.model.teachers.map((x) => x.name || (x.teacher && x.teacher.name)).filter(Boolean);
        if (t.length) out.push(t.join('، '));
      }
      return out;
    },
    siteUrl() {
      if (this.isNew || !this.model.seo_title) return '';
      const term = (this.categoryObj && this.categoryObj.seo_title) || 'package';
      return `${SITE_BASE}/course-list/${term}/${this.model.seo_title}?preview=1`;
    },
    ready() {
      const m = this.model;
      return [
        { t: 'عنوان و دسته', ok: !!(m.header_title && m.category_id), tab: 'info' },
        { t: 'پوستر مربعی', ok: this.hasMedia('thumbnail_media'), tab: 'info' },
        { t: 'کاور صفحه', ok: this.hasMedia('header_media'), tab: 'info' },
        { t: 'ویدیوی معرفی', ok: !!m.intro_video_arvan_uuid, tab: 'info' },
        { t: 'مدرس', ok: m.teachers.some((t) => t.teacher_profile_id || t.id), tab: 'info' },
        { t: 'متن درباره‌ی پکیج', ok: !!(m.content_descriptions || '').trim(), tab: 'text' },
        {
          t: `دوره‌های پکیج${m.course_sell_types.length ? ` (${this.fa(m.course_sell_types.length)})` : ''}`,
          ok: m.course_sell_types.length > 1,
          tab: 'register'
        },
        { t: 'مسیر یادگیری (اختیاری)', ok: false, optional: true, tab: 'steps' }
      ];
    },
    readyCount() {
      return this.ready.filter((r) => r.ok).length;
    },
    guide() {
      return { sketch: 'course', url: '', ...(TAB_GUIDE[this.tab] || {}) };
    }
  },
  watch: {
    id() {
      this.load();
    }
  },
  created() {
    this.load();
  },
  methods: {
    fa(n) {
      return Number(n).toLocaleString('fa-IR');
    },
    hasMedia(k) {
      return !!mediaName(this.model[k]);
    },
    setTab(key) {
      const t = this.tabs.find((x) => x.key === key);
      if (!t || (this.isNew && t.needsId)) return;
      this.$router.replace({ query: { ...this.$route.query, tab: key === 'info' ? undefined : key } });
    },
    async load() {
      if (this.isNew) {
        this.model = EMPTY();
        return;
      }
      this.loading = true;
      try {
        const { data } = await this.$store.dispatch('package/single', this.id);
        const { teacher, ...d } = JSON.parse(JSON.stringify(data));
        this.model = {
          ...EMPTY(),
          ...d,
          teachers: teacher || d.teachers || [],
          question_boxes: (d.question_boxes || []).map((q) => ({ ...q, question_box_id: q.question_box_id || q.id })),
          course_sell_types: d.course_sell_types || [],
          properties: d.properties || [],
          is_published: !!d.is_published,
          has_degree: !!d.has_degree
        };
        this.listKey++;
      } catch (e) {
        this.errorHandler(e);
      }
      this.loading = false;
    },
    setMedia(out) {
      Object.assign(this.model, out);
    },
    removeAt(key, i) {
      this.model[key].splice(i, 1);
      this.listKey++;
    },
    body() {
      const m = this.model;
      const b = { ...m };
      MEDIA.forEach((k) => (b[k] = mediaName(m[k])));
      META.forEach((x) => (b[x.k] = (m[x.k] || '').trim() || m.header_title));
      b.meta_title = (m.meta_title || '').trim() || m.header_title;
      b.meta_desc = (m.meta_desc || '').trim() || m.header_descriptions;
      if (m.category_id && typeof m.category_id === 'object') b.category_id = m.category_id.id;
      b.order = toInt(m.order, 1);
      b.available_period_day = toInt(m.available_period_day, 730);
      b.discount = toInt(m.discount, 0);
      b.is_published = !!m.is_published;
      b.has_degree = !!m.has_degree;
      b.question_boxes = m.question_boxes.map((q, i) => ({
        question_box_id: q.question_box_id || q.id,
        order: q.order || i + 1,
        position: q.position || 'down',
        zoomable: !!q.zoomable
      }));
      return b;
    },
    async save() {
      const okForm = this.$refs.form ? this.$refs.form.validate() : true;
      const m = this.model;
      const empty = [
        [m.header_title, 'عنوان فارسی'],
        [m.en_title, 'عنوان انگلیسی'],
        [m.category_id, 'دسته'],
        [m.header_descriptions, 'توضیح کوتاه'],
        [m.intro_video_arvan_uuid, 'ویدیوی معرفی'],
        [m.content_descriptions, 'متن درباره‌ی پکیج (تب متن صفحه)'],
        [m.certification_desc, 'نام گواهی (تب متن صفحه)'],
        [m.sell_type_descriptions, 'متن کنار قیمت (تب دوره‌ها و قیمت)'],
        [m.seo_title, 'آدرس صفحه (تب سئو)']
      ]
        .filter(([v]) => !v || !String(typeof v === 'object' ? 'x' : v).trim())
        .map(([, t]) => t)
        .concat(
          [
            ['thumbnail_media', 'پوستر مربعی'],
            ['header_media', 'کاور صفحه']
          ]
            .filter(([k]) => !this.hasMedia(k))
            .map(([, t]) => t)
        );
      if (empty.length) return this.$toast.error('این‌ها هنوز خالی است: ' + empty.join('، '));
      if (!okForm) return this.$toast.error('چند خانه در همین تب درست پر نشده');
      this.saving = true;
      try {
        if (this.isNew) {
          const { data } = await this.$store.dispatch('package/add', this.body());
          this.$toast.success('پکیج ساخته شد؛ حالا مسیر یادگیری را بچین');
          this.$router.replace({ query: { package_id: data.id, tab: 'steps' } });
        } else {
          await this.$store.dispatch('package/update', { id: Number(this.id), body: this.body() });
          this.$toast.success('ذخیره شد');
          await this.load();
        }
      } catch (e) {
        this.errorHandler(e);
      }
      this.saving = false;
    }
  }
};
</script>

<style lang="scss" scoped>
@import '~/assets/scss/variables';

.cw {
  &__head {
    margin-bottom: 18px;
  }
  &__crumb {
    font-size: 12px;
    color: $amz-mute;
    display: flex;
    align-items: center;
    gap: 2px;
    margin-bottom: 8px;
    a {
      color: $amz-mute !important;
      text-decoration: none;
    }
    span {
      color: $amz-ink;
      font-weight: 600;
    }
  }
  &__hrow {
    display: flex;
    align-items: center;
    gap: 14px;
    flex-wrap: wrap;
  }
  &__poster {
    width: 64px;
    height: 64px;
    border-radius: 14px;
    overflow: hidden;
    background: $amz-paper;
    border: 1px solid $amz-stone;
    display: grid;
    place-items: center;
    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }
  &__ht h1 {
    font-size: 24px;
    font-weight: 800;
    margin: 0;
    line-height: 1.5;
  }
  &__meta {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 12px;
    font-size: 12.5px;
    color: $amz-mute;
  }
  &__st {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-weight: 700;
    color: $amz-amber-dark;
    i {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: $amz-amber;
    }
    &.on {
      color: $amz-emerald;
      i {
        background: $amz-mint;
      }
    }
  }
  &__tabs {
    display: flex;
    gap: 4px;
    margin-top: 16px;
    border-bottom: 1px solid $amz-stone;
    overflow-x: auto;
    button {
      position: relative;
      padding: 10px 14px;
      font-size: 13.5px;
      font-weight: 600;
      color: $amz-mute;
      white-space: nowrap;
      border-bottom: 2px solid transparent;
      margin-bottom: -1px;
      &:hover {
        color: $amz-ink;
      }
      &.on {
        color: $amz-ink;
        border-bottom-color: $amz-ink;
      }
      &.off {
        opacity: 0.4;
        cursor: not-allowed;
      }
      em {
        position: absolute;
        top: 8px;
        left: 4px;
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: $amz-amber;
      }
    }
  }
  &__body {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 320px;
    gap: 18px;
    align-items: start;
    &--full {
      grid-template-columns: minmax(0, 1fr);
    }
  }
  &__main {
    display: flex;
    flex-direction: column;
    gap: 18px;
    min-width: 0;
    form {
      display: flex;
      flex-direction: column;
      gap: 18px;
    }
  }
  &__card {
    background: #fff;
    border: 1px solid $amz-stone;
    border-radius: 20px;
    padding: 16px 18px 18px;
  }
  &__ch {
    display: flex;
    align-items: baseline;
    gap: 10px;
    flex-wrap: wrap;
    margin-bottom: 14px;
    h3 {
      font-size: 16px;
      font-weight: 800;
      margin: 0;
    }
    small {
      color: $amz-mute;
      font-size: 12px;
    }
  }
  &__sub {
    font-size: 13px;
    font-weight: 700;
    margin-bottom: 8px;
  }
  &__note {
    font-size: 12.5px;
    color: $amz-mute;
  }
  &__imgs {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 18px;
    &--3 {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  &__adv {
    border: 1px solid $amz-stone;
    border-radius: 14px !important;
    &::before {
      box-shadow: none !important;
    }
  }
  &__file {
    display: flex;
    align-items: center;
    gap: 12px;
    border: 1px dashed $amz-stone;
    border-radius: 14px;
    padding: 12px 14px;
    b {
      display: block;
      font-size: 13.5px;
    }
    small {
      color: $amz-mute;
      font-size: 12px;
    }
    a {
      font-size: 12.5px;
      color: $amz-emerald !important;
    }
  }
  &__pick {
    border: 1px solid $amz-stone;
    border-radius: 20px;
    padding: 3px 14px;
    font-size: 12.5px;
    font-weight: 700;
    cursor: pointer;
    input {
      display: none;
    }
  }
  &__empty {
    color: $amz-mute;
    font-size: 13px;
    padding: 6px 0;
  }
  &__faq {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 6px 0;
    border-bottom: 1px solid $amz-paper;
    font-size: 13.5px;
  }
  &__serp {
    margin-top: 8px;
    border: 1px solid $amz-stone;
    border-radius: 14px;
    padding: 12px 14px;
    display: flex;
    flex-direction: column;
    gap: 2px;
    small {
      color: #4d5156;
      font-family: roboto, sans-serif;
      text-align: left;
    }
    b {
      color: #1a0dab;
      font-size: 16px;
      font-weight: 500;
    }
    span {
      color: #4d5156;
      font-size: 13px;
    }
  }
  &__side {
    display: flex;
    flex-direction: column;
    gap: 18px;
    position: sticky;
    top: 76px;
  }
  &__chip {
    background: #fff4dc;
    color: $amz-amber-dark;
    font-size: 11.5px;
    font-weight: 700;
    border-radius: 20px;
    padding: 1px 10px;
    &.ok {
      background: #e6f7f1;
      color: $amz-emerald;
    }
  }
  &__ready ul {
    list-style: none;
    padding: 0;
    margin: 0;
    li {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 5px 0;
      font-size: 13px;
      span {
        width: 20px;
        height: 20px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        font-size: 11px;
        font-weight: 800;
        background: #fff4dc;
        color: $amz-amber-dark;
        flex: none;
      }
      &.ok span {
        background: #e6f7f1;
        color: $amz-emerald;
      }
      &.opt:not(.ok) span {
        background: $amz-paper;
        color: $amz-mute;
      }
      button {
        text-align: right;
        &:hover {
          text-decoration: underline;
        }
      }
    }
  }
  // صفحه‌های قبلی داخل تب: عنوان و انتخاب دوره‌ی خودشان لازم نیست
  &__embed ::v-deep {
    h4.mb-3,
    .filters .v-autocomplete {
      display: none;
    }
    .mh-screen {
      min-height: 0 !important;
    }
  }
}
@media (max-width: 1263px) {
  .cw__body {
    grid-template-columns: minmax(0, 1fr);
  }
  .cw__side {
    position: static;
    order: -1;
  }
  .cw__guide {
    display: none;
  }
}
@media (max-width: 700px) {
  .cw__imgs {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
