<template>
  <div class="cw">
    <!-- سربرگ دوره -->
    <div class="cw__head">
      <div class="cw__crumb">
        <nuxt-link to="/course">دوره‌های آنلاین / دوره‌ها</nuxt-link>
        <v-icon x-small>mdi-chevron-left</v-icon>
        <span>{{ isNew ? 'دوره‌ی تازه' : model.header_title || '…' }}</span>
      </div>
      <div class="cw__hrow">
        <div class="cw__poster">
          <img v-if="posterSrc" :src="posterSrc" alt="" />
          <v-icon v-else color="#b8b2a8">mdi-image-outline</v-icon>
        </div>
        <div class="cw__ht">
          <h1>{{ isNew ? 'دوره‌ی تازه' : model.header_title || 'بدون عنوان' }}</h1>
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
          <v-icon small>mdi-content-save-outline</v-icon><span class="mr-1">{{ isNew ? 'ساخت دوره' : 'ذخیره' }}</span>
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
          <!-- ۱. اطلاعات اصلی -->
          <template v-if="tab === 'info'">
            <section class="cw__card">
              <div class="cw__ch">
                <h3>معرفی</h3>
                <small>همان چیزی که روی کارت دوره و بالای صفحه‌ی دوره دیده می‌شود</small>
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
                    hint="دوره در فیلتر همین دسته و صفحه‌ی موضوع مربوطش دیده می‌شود"
                    item-text="title"
                    item-value="id"
                    label="دسته"
                    outlined
                    persistent-hint
                    @keyup="getCategories"
                  />
                </v-col>
                <v-col cols="12" md="3">
                  <v-select
                    v-model="model.level"
                    :items="$store.state.course.levels"
                    :rules="req"
                    hint="ترتیب دوره‌ها در صفحه‌ی موضوع"
                    label="سطح"
                    outlined
                    persistent-hint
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
                <small>به‌جای ۹ تصویر قبلی، فقط دو عکس؛ پنل بقیه را خودش می‌سازد</small>
              </div>
              <div class="cw__imgs">
                <CwImage
                  :min-width="800"
                  :ratio="1"
                  :targets="posterTargets"
                  :value="model.thumbnail_media"
                  hint="کارت دوره در همه‌ی لیست‌ها، صفحه‌ی اصلی و «دوره‌های من»"
                  spec="مربع · بهتر از ۱۰۸۰×۱۰۸۰ · بدون متن ریز"
                  title="پوستر مربعی"
                  @uploaded="setMedia"
                />
                <CwImage
                  :min-width="1200"
                  :ratio="16 / 9"
                  :targets="coverTargets"
                  :value="model.header_media"
                  hint="بالای صفحه‌ی دوره و بخش «درباره‌ی دوره»"
                  spec="افقی ۱۶:۹ · بهتر از ۱۶۰۰×۹۰۰"
                  title="کاور صفحه‌ی دوره"
                  wide
                  @uploaded="setMedia"
                />
              </div>
              <v-text-field
                v-model="model.intro_video_arvan_uuid"
                :rules="req"
                class="mt-4"
                dir="ltr"
                hint="شناسه‌ی ویدیو در آروان؛ بالای صفحه‌ی دوره پخش می‌شود"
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
                      با انتخاب پوستر و کاور، این‌ها خودکار پر می‌شوند. فقط اگر برای موبایل یا بخش «درباره‌ی دوره» عکس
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
                  <v-switch v-model="model.show_price" class="mt-0" inset label="قیمت نشان داده شود" />
                </v-col>
                <v-col cols="12" md="4">
                  <v-switch v-model="model.university_access" class="mt-0" inset label="دسترسی دانشگاه" />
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

          <!-- ۲. متن صفحه -->
          <template v-if="tab === 'text'">
            <section class="cw__card">
              <div class="cw__ch"><h3>درباره‌ی دوره</h3></div>
              <v-text-field v-model="model.content_title" :rules="req" label="عنوان بخش «درباره‌ی دوره»" outlined />
              <v-textarea
                v-model="model.content_descriptions"
                :rules="req"
                auto-grow
                label="متن درباره‌ی دوره"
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
                <small>خانه‌های کوچک بالای صفحه (مدت، پروژه، …)؛ آیکن هر کدام خودکار انتخاب می‌شود</small>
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
                <small>کادرهای توضیحی صفحه‌ی دوره؛ ساخت باکس تازه از «بانک محتوا»</small>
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
            <section class="cw__card">
              <div class="cw__ch"><h3>پیش‌نیازها و تگ‌ها</h3></div>
              <div class="cw__sub">پیش‌نیاز (دوره‌هایی که بهتر است قبلش دیده شوند)</div>
              <PrerequisiteAutocomplete
                v-for="(p, i) in model.prerequisites"
                :key="'r' + i + listKey"
                v-model="model.prerequisites[i]"
                :editMode="!isNew"
                :source="p"
                class="mb-3"
                @minus="removeAt('prerequisites', i)"
              />
              <v-btn
                class="mb-5"
                depressed
                rounded
                small
                @click="
                  model.prerequisites.push({ course_prerequisite_id: null, order: model.prerequisites.length + 1 })
                "
              >
                <v-icon left small>mdi-plus</v-icon>افزودن پیش‌نیاز
              </v-btn>
              <div class="cw__sub">تگ‌ها (فقط برای جستجوی سایت)</div>
              <TagAutocomplete
                v-for="(t, i) in model.tags"
                :key="'g' + i + listKey"
                v-model="model.tags[i]"
                :editMode="!isNew"
                :source="t"
                class="mb-3"
                @minus="removeAt('tags', i)"
              />
              <v-btn depressed rounded small @click="model.tags.push({ tag_id: null, order: model.tags.length + 1 })">
                <v-icon left small>mdi-plus</v-icon>افزودن تگ
              </v-btn>
            </section>
          </template>

          <!-- ۳. سرفصل‌ها -->
          <template v-if="tab === 'syllabus'">
            <section class="cw__card">
              <div class="cw__ch">
                <h3>فصل‌ها</h3>
                <small>به ترتیب؛ ویدیو، مطالعه و امتحان هر فصل در «بانک محتوا ← فصل‌ها» ساخته می‌شود</small>
              </div>
              <SeasonAutocomplete
                v-for="(s, i) in model.seasons"
                :key="'s' + i + listKey"
                v-model="model.seasons[i]"
                :editMode="!isNew"
                :source="s"
                class="mb-3"
                @minus="removeAt('seasons', i)"
              />
              <v-btn
                depressed
                rounded
                small
                @click="model.seasons.push({ season_id: null, order: model.seasons.length + 1 })"
              >
                <v-icon left small>mdi-plus</v-icon>افزودن فصل
              </v-btn>
              <v-btn class="mr-2" depressed rounded small text to="/learn/season">
                <v-icon left small>mdi-open-in-new</v-icon>ساخت فصل تازه
              </v-btn>
            </section>
            <section class="cw__card">
              <div class="cw__ch"><h3>متن و فایل سرفصل</h3></div>
              <v-textarea
                v-model="model.syllabus_descriptions"
                :rules="req"
                auto-grow
                label="توضیح بالای سرفصل‌ها"
                outlined
                rows="3"
              />
              <div class="cw__file">
                <v-icon color="#0f6b52">mdi-file-pdf-box</v-icon>
                <div>
                  <b>فایل PDF سرفصل</b>
                  <small>دکمه‌ی «دانلود سرفصل» صفحه‌ی دوره · حداکثر ۲ مگابایت</small>
                </div>
                <v-spacer />
                <a v-if="hasMedia('syllabus_file')" :href="model.syllabus_file" class="ml-3" target="_blank"
                  >دیدن فایل فعلی</a
                >
                <label class="cw__pick">
                  {{ hasMedia('syllabus_file') ? 'عوض کردن' : 'انتخاب فایل' }}
                  <input accept="application/pdf" type="file" @change="uploadPdf" />
                </label>
              </div>
            </section>
          </template>

          <!-- ۷. سؤالات -->
          <template v-if="tab === 'faq'">
            <section class="cw__card">
              <div class="cw__ch">
                <h3>سؤالات این دوره</h3>
                <small>از بانک «سؤالات پرتکرار دوره» انتخاب کن؛ به همین ترتیب در صفحه می‌آیند</small>
              </div>
              <div v-if="!model.faqs.length" class="cw__empty">هنوز سؤالی انتخاب نشده</div>
              <div v-for="(f, i) in model.faqs" :key="'f' + i" class="cw__faq">
                <span>{{ fa(i + 1) }}. {{ f.question }}</span>
                <v-btn color="error" icon small @click="removeAt('faqs', i)"><v-icon small>mdi-close</v-icon></v-btn>
              </div>
            </section>
            <section class="cw__card">
              <div class="cw__ch"><h3>افزودن از بانک سؤالات</h3></div>
              <Faq @update="addFaq" />
            </section>
          </template>

          <!-- ۹. سئو -->
          <template v-if="tab === 'seo'">
            <section class="cw__card">
              <div class="cw__ch">
                <h3>آدرس و گوگل</h3>
                <small>عوض کردن آدرس یک دوره‌ی منتشرشده لینک‌های قبلی را خراب می‌کند</small>
              </div>
              <v-text-field
                v-model="model.seo_title"
                :prefix="'/course-list/…/'"
                :rules="req"
                dir="ltr"
                hint="فقط حروف انگلیسی و خط تیره؛ مثل fashion-illustration-markers"
                label="آدرس صفحه"
                outlined
                persistent-hint
              />
              <v-text-field v-model="model.meta_title" class="mt-4" counter="60" label="عنوان در گوگل" outlined />
              <v-textarea v-model="model.meta_desc" auto-grow counter="160" label="توضیح در گوگل" outlined rows="2" />
              <div class="cw__serp">
                <small dir="ltr">amoozal.com › course-list › {{ model.seo_title || '…' }}</small>
                <b>{{ model.meta_title || model.header_title || 'عنوان دوره' }}</b>
                <span>{{ model.meta_desc || model.header_descriptions || 'توضیح دوره…' }}</span>
              </div>
            </section>
            <section class="cw__card">
              <div class="cw__ch">
                <h3>متن جایگزین عکس‌ها</h3>
                <small>برای گوگل و نابینایان؛ اگر خالی بماند عنوان دوره گذاشته می‌شود</small>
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
          <InviteList v-if="tab === 'students'" class="mt-4" embedded />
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
import TagAutocomplete from '~/components/shared/TagAutocomplete';
import PropertyAutocomplete from '~/components/shared/PropertyAutocomplete';
import PrerequisiteAutocomplete from '~/components/shared/PrerequisiteAutocomplete';
import SeasonAutocomplete from '~/components/shared/SeasonAutocomplete';
import QuestionBoxAutocomplete from '~/components/shared/QuestionBoxAutocomplete';
import Faq from '~/components/faq';
import CategoryMixin from '~/utils/category.mixin';
import { mediaName } from '~/utils/image-fit';
import { SITE_BASE } from '~/utils/site-home';
import SellTypePage from '~/pages/course/sell-type';
import VideoPage from '~/pages/course/video';
import PortfolioPage from '~/pages/course/portfolio';
import StudentPage from '~/pages/course/student';
import InviteList from '~/pages/course/invite';

const MEDIA = [
  'header_media',
  'mobile_header_media',
  'thumbnail_media',
  'mobile_thumbnail_media',
  'content_media',
  'mobile_content_media',
  'syllabus_media',
  'syllabus_file',
  'certificate_by_media'
];
const META = [
  { k: 'meta_thumbnail_media', t: 'پوستر' },
  { k: 'meta_mobile_thumbnail_media', t: 'پوستر موبایل' },
  { k: 'meta_header_media', t: 'کاور' },
  { k: 'meta_mobile_header_media', t: 'کاور موبایل' },
  { k: 'meta_content_media', t: 'عکس درباره‌ی دوره' },
  { k: 'meta_mobile_content_media', t: 'عکس درباره‌ی دوره (موبایل)' },
  { k: 'meta_syllabus_media', t: 'عکس سرفصل' }
];
const EMPTY = () => ({
  header_title: '',
  en_title: '',
  seo_title: '',
  meta_title: '',
  meta_desc: '',
  header_descriptions: '',
  content_title: 'درباره‌ی این دوره',
  content_descriptions: '',
  intro_video_arvan_uuid: '',
  certification_desc: '',
  syllabus_title: '#',
  syllabus_descriptions: '',
  ...Object.fromEntries(MEDIA.map((k) => [k, ''])),
  ...Object.fromEntries(META.map((m) => [m.k, ''])),
  level: 'basic',
  available_period_day: 730,
  category_id: null,
  order: 1,
  is_published: false,
  show_price: true,
  university_access: false,
  tags: [],
  faqs: [],
  seasons: [],
  teachers: [],
  properties: [],
  prerequisites: [],
  question_boxes: [],
  course_sell_types: []
});

// راهنمای کنار هر تب (کدام بخش صفحه‌ی دوره)
const TAB_GUIDE = {
  info: {
    hl: ['hero'],
    where: 'بالای صفحه‌ی دوره و کارت دوره در همه‌ی لیست‌ها.',
    changes: ['عنوان، دسته، سطح و مدرس', 'پوستر کارت و کاور صفحه', 'ویدیوی معرفی'],
    note: 'تغییرها بعد از «ذخیره» حداکثر یک دقیقه بعد روی سایت دیده می‌شوند.'
  },
  text: { hl: ['about'], where: 'بخش «درباره‌ی دوره»، خانه‌های ویژگی بالای صفحه و باکس‌های «چه فرقی…».' },
  syllabus: { hl: ['syllabus'], where: 'بخش «سرفصل‌ها» و دکمه‌ی دانلود سرفصل.' },
  faq: { hl: ['faq'], where: 'بخش «سؤالات» پایین صفحه‌ی دوره.' },
  seo: { hl: [], where: 'در نتیجه‌ی جستجوی گوگل و پیش‌نمایش لینک در شبکه‌های اجتماعی.' }
};

export default {
  components: {
    CwImage,
    GuidePanel,
    TeacherAutocomplete,
    TagAutocomplete,
    PropertyAutocomplete,
    PrerequisiteAutocomplete,
    SeasonAutocomplete,
    QuestionBoxAutocomplete,
    Faq,
    InviteList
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
      { field: 'thumbnail_media', action: 'courseThumbnail', form: 'thumbnail', max: 1024 },
      { field: 'mobile_thumbnail_media', action: 'courseThumbnailMobile', form: 'mobile_thumbnail', max: 1024 }
    ],
    coverTargets: [
      { field: 'header_media', action: 'courseHeader', form: 'header_media', max: 1920 },
      { field: 'mobile_header_media', action: 'courseHeaderMobile', form: 'mobile_header_media', max: 1080 },
      { field: 'content_media', action: 'courseContent', form: 'content_media', max: 1024 },
      { field: 'mobile_content_media', action: 'courseContentMobile', form: 'mobile_content_media', max: 1024 },
      { field: 'syllabus_media', action: 'courseSyllabusMedia', form: 'syllabus_media', max: 1024 }
    ],
    extraImages: [
      {
        field: 'mobile_thumbnail_media',
        action: 'courseThumbnailMobile',
        form: 'mobile_thumbnail',
        max: 1024,
        title: 'پوستر موبایل',
        spec: 'مربع'
      },
      {
        field: 'mobile_header_media',
        action: 'courseHeaderMobile',
        form: 'mobile_header_media',
        max: 1080,
        title: 'کاور موبایل',
        spec: 'مربع یا ۴:۵'
      },
      {
        field: 'content_media',
        action: 'courseContent',
        form: 'content_media',
        max: 1024,
        title: 'عکس «درباره‌ی دوره»',
        spec: 'حداکثر ۱۰۲۴px'
      },
      {
        field: 'mobile_content_media',
        action: 'courseContentMobile',
        form: 'mobile_content_media',
        max: 1024,
        title: 'عکس «درباره‌ی دوره» موبایل',
        spec: 'حداکثر ۱۰۲۴px'
      },
      {
        field: 'syllabus_media',
        action: 'courseSyllabusMedia',
        form: 'syllabus_media',
        max: 1024,
        title: 'عکس سرفصل (ظاهر قدیمی)',
        spec: 'حداکثر ۱۰۲۴px'
      },
      {
        field: 'certificate_by_media',
        action: 'courseCertificateBy',
        form: 'certificate_by',
        max: 1024,
        title: 'لوگوی صادرکننده‌ی گواهی',
        spec: 'اختیاری'
      }
    ]
  }),
  head() {
    return { title: this.model.header_title || 'دوره' };
  },
  computed: {
    id() {
      return this.$route.query.course_id || '';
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
        { key: 'syllabus', title: 'سرفصل‌ها' },
        {
          key: 'register',
          title: 'ثبت‌نام و قیمت',
          needsId: true,
          dot: !this.isNew && !this.model.course_sell_types.length
        },
        { key: 'samples', title: 'ویدیوهای نمونه', needsId: true },
        { key: 'works', title: 'کار هنرجوها', needsId: true },
        { key: 'faq', title: 'سؤالات' },
        { key: 'students', title: 'دانشجویان', needsId: true },
        { key: 'seo', title: 'سئو' }
      ];
    },
    formTab() {
      return ['info', 'text', 'syllabus', 'faq', 'seo'].includes(this.tab);
    },
    embedded() {
      return { register: SellTypePage, samples: VideoPage, works: PortfolioPage, students: StudentPage }[this.tab];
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
      const lv = this.$store.state.course.levels.find((l) => l.value === this.model.level);
      if (lv) out.push(lv.text);
      if (this.model.teachers.length) {
        const n = this.model.teachers.map((t) => t.name || (t.teacher && t.teacher.name)).filter(Boolean);
        if (n.length) out.push(n.join('، '));
      }
      if (this.model.seasons.length) out.push(`${this.fa(this.model.seasons.length)} فصل`);
      return out;
    },
    siteUrl() {
      if (this.isNew || !this.model.seo_title) return '';
      const term = (this.categoryObj && this.categoryObj.seo_title) || 'course';
      return `${SITE_BASE}/course-list/${term}/${this.model.seo_title}?preview=1`;
    },
    ready() {
      const m = this.model;
      return [
        { t: 'عنوان، دسته و سطح', ok: !!(m.header_title && m.category_id && m.level), tab: 'info' },
        { t: 'پوستر مربعی', ok: this.hasMedia('thumbnail_media'), tab: 'info' },
        { t: 'کاور صفحه', ok: this.hasMedia('header_media'), tab: 'info' },
        { t: 'ویدیوی معرفی', ok: !!m.intro_video_arvan_uuid, tab: 'info' },
        { t: 'مدرس', ok: m.teachers.some((t) => t.teacher_profile_id || t.id), tab: 'info' },
        { t: 'متن درباره‌ی دوره', ok: !!(m.content_descriptions || '').trim(), tab: 'text' },
        {
          t: `سرفصل‌ها${m.seasons.length ? ` (${this.fa(m.seasons.length)} فصل)` : ''}`,
          ok: m.seasons.length > 0,
          tab: 'syllabus'
        },
        { t: 'نوع ثبت‌نام و قیمت', ok: m.course_sell_types.length > 0, tab: 'register' },
        { t: 'سؤالات (اختیاری)', ok: m.faqs.length > 0, optional: true, tab: 'faq' }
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
        const { data } = await this.$store.dispatch('course/single', this.id);
        this.model = { ...EMPTY(), ...JSON.parse(JSON.stringify(data)), is_published: !!data.is_published };
        this.listKey++;
      } catch (e) {
        this.errorHandler(e);
      }
      this.loading = false;
    },
    setMedia(out) {
      Object.assign(this.model, out);
    },
    async uploadPdf(e) {
      const file = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!file) return;
      try {
        const fd = new FormData();
        fd.append('syllabus_file', file);
        const { data } = await this.$store.dispatch('media/courseSyllabusFile', fd);
        this.model.syllabus_file = data.file;
        this.$toast.success('فایل سرفصل بارگذاری شد؛ «ذخیره» را بزن');
      } catch (err) {
        this.errorHandler(err);
      }
    },
    removeAt(key, i) {
      this.model[key].splice(i, 1);
      this.listKey++;
    },
    addFaq(f) {
      if (this.model.faqs.some((x) => (x.faq_id || x.id) === f.id))
        return this.$toast.info('این سؤال قبلاً انتخاب شده');
      this.model.faqs.push(f);
    },
    body() {
      const m = this.model;
      const b = { ...m };
      MEDIA.forEach((k) => (b[k] = mediaName(m[k])));
      META.forEach((x) => (b[x.k] = (m[x.k] || '').trim() || m.header_title));
      b.meta_title = (m.meta_title || '').trim() || m.header_title;
      b.meta_desc = (m.meta_desc || '').trim() || m.header_descriptions;
      if (m.category_id && typeof m.category_id === 'object') b.category_id = m.category_id.id;
      b.order = Number(String(m.order).replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))) || 1;
      b.available_period_day = Number(m.available_period_day) || 730;
      b.is_published = !!m.is_published;
      b.show_price = !!m.show_price;
      b.university_access = !!m.university_access;
      b.faqs = m.faqs.map((f, i) => ({ faq_id: f.faq_id || f.id, order: i + 1 }));
      b.question_boxes = m.question_boxes.map((q, i) => ({
        question_box_id: q.question_box_id || q.id,
        order: q.order || i + 1,
        position: q.position || 'down',
        zoomable: !!q.zoomable
      }));
      delete b.course_sell_types;
      delete b.recom_course;
      return b;
    },
    missingMedia() {
      const need = [
        ['thumbnail_media', 'پوستر مربعی'],
        ['header_media', 'کاور صفحه'],
        ['syllabus_file', 'فایل PDF سرفصل (تب سرفصل‌ها)']
      ];
      return need.filter(([k]) => !this.hasMedia(k)).map(([, t]) => t);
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
        [m.content_descriptions, 'متن درباره‌ی دوره (تب متن صفحه)'],
        [m.certification_desc, 'نام گواهی (تب متن صفحه)'],
        [m.syllabus_descriptions, 'توضیح سرفصل (تب سرفصل‌ها)'],
        [m.seo_title, 'آدرس صفحه (تب سئو)']
      ]
        .filter(([v]) => !v || !String(typeof v === 'object' ? 'x' : v).trim())
        .map(([, t]) => t)
        .concat(this.missingMedia());
      if (empty.length) return this.$toast.error('این‌ها هنوز خالی است: ' + empty.join('، '));
      if (!okForm) return this.$toast.error('چند خانه در همین تب درست پر نشده');
      this.saving = true;
      try {
        if (this.isNew) {
          const { data } = await this.$store.dispatch('course/add', this.body());
          this.$toast.success('دوره ساخته شد؛ حالا نوع ثبت‌نام و قیمت را اضافه کن');
          this.$router.replace({ query: { course_id: data.id, tab: 'register' } });
        } else {
          await this.$store.dispatch('course/update', { id: this.id, body: this.body() });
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
