<template>
  <v-card class="sh pa-2 pa-md-4 rounded-xl mh-screen" flat>
    <div class="d-flex align-center flex-wrap mb-4 px-2">
      <v-spacer />
      <v-btn :href="siteBase + '/?preview=1'" class="ml-2" depressed outlined rounded target="_blank">
        <v-icon small>mdi-open-in-new</v-icon><span class="mr-1">دیدن در سایت</span>
      </v-btn>
      <v-btn :loading="saving" color="black" dark depressed rounded @click="save">
        <v-icon small>mdi-content-save</v-icon><span class="mr-1">ذخیره</span>
      </v-btn>
    </div>

    <v-alert v-if="!saved" class="mb-4" dense outlined type="info">
      هنوز چیزی ذخیره نشده؛ فرم با محتوای فعلی سایت پر شده است. با «ذخیره» این‌ها از پنل کنترل می‌شوند.
    </v-alert>

    <v-card :loading="loading" class="rounded-xl" outlined>
      <v-tabs v-model="tab" color="black" show-arrows>
        <v-tab>هیرو</v-tab>
        <v-tab>آمار</v-tab>
        <v-tab>مسیرهای فشن</v-tab>
        <v-tab>مینی‌مستر</v-tab>
        <v-tab>ترتیب بخش‌ها</v-tab>
        <v-tab>مشاوره</v-tab>
        <v-tab>مدرس‌ها</v-tab>
        <v-tab>سؤالات پرتکرار</v-tab>
      </v-tabs>
      <v-divider />

      <v-tabs-items v-model="tab" class="pa-5">
        <!-- hero -->
        <v-tab-item>
          <v-row>
            <v-col cols="12" md="8">
              <h4 class="mb-3">شکل بالای صفحه</h4>
              <div class="sh-modes mb-6">
                <button
                  v-for="o in heroModes"
                  :key="o.value"
                  type="button"
                  :class="['sh-mode', { on: m.hero.mode === o.value }]"
                  @click="m.hero.mode = o.value"
                >
                  <b>{{ o.text }}</b
                  ><small>{{ o.hint }}</small>
                </button>
              </div>

              <template v-if="m.hero.mode === 'slider'">
                <h4 class="mb-1">پوسترهای اسلایدر</h4>
                <div class="caption grey--text mb-4">
                  هر پوستر ۳ ثانیه می‌ماند و روی آن متن یا دکمه‌ای اضافه نمی‌شود؛ با زدن پوستر لینکش باز می‌شود. دسکتاپ:
                  افقی ۵ به ۲ (مثلاً ۱۹۲۰×۷۶۸). موبایل: ۱۶ به ۹ (۱۰۸۰×۶۰۸) (اگر نگذارید، همان پوستر دسکتاپ). بدون پوستر،
                  پوستر مربعی کلاس‌های با ثبت‌نام باز خودکار نشان داده می‌شود. با خاموش کردن «نمایش در سایت» پوستر در
                  پنل می‌ماند ولی در سایت دیده نمی‌شود.
                </div>
                <div
                  v-for="(sl, i) in m.hero.slides"
                  :key="sl._k"
                  :class="{ 'sh-slide--off': !sl.on }"
                  class="sh-slide mb-4"
                >
                  <div class="d-flex align-center mb-2">
                    <b class="ml-2">پوستر {{ i + 1 }}</b>
                    <span v-if="!sl.on" class="sh-slide__badge">در سایت دیده نمی‌شود</span>
                    <v-spacer />
                    <v-switch
                      v-model="sl.on"
                      class="sh-slide__sw mt-0 pt-0 ml-2"
                      color="success"
                      dense
                      hide-details
                      inset
                      label="نمایش در سایت"
                    />
                    <v-btn :disabled="i === 0" icon small @click="move(m.hero.slides, i, -1)"
                      ><v-icon small>mdi-arrow-up</v-icon></v-btn
                    >
                    <v-btn :disabled="i === m.hero.slides.length - 1" icon small @click="move(m.hero.slides, i, 1)"
                      ><v-icon small>mdi-arrow-down</v-icon></v-btn
                    >
                    <v-btn color="error" icon small @click="m.hero.slides.splice(i, 1)"
                      ><v-icon small>mdi-close</v-icon></v-btn
                    >
                  </div>
                  <v-row dense>
                    <v-col cols="12" sm="6">
                      <MediaInput
                        v-model="sl.image"
                        :site-base="siteBase"
                        :upload-url="mediaUrl"
                        label="پوستر دسکتاپ (۵:۲)"
                      />
                    </v-col>
                    <v-col cols="12" sm="6">
                      <MediaInput
                        v-model="sl.image_mobile"
                        :site-base="siteBase"
                        :upload-url="mediaUrl"
                        label="پوستر موبایل (۳:۲، اختیاری)"
                      />
                    </v-col>
                    <v-col cols="12" sm="6"
                      ><v-text-field
                        v-model="sl.url"
                        class="latin"
                        dense
                        hint="مثلاً ‎/in-person/workshop-fashion-styling-closet"
                        label="لینک"
                        outlined
                        persistent-hint
                    /></v-col>
                    <v-col cols="12" sm="6"
                      ><v-text-field v-model="sl.title" dense label="نام پوستر (برای گوگل و نابینایان)" outlined
                    /></v-col>
                  </v-row>
                </div>
                <v-btn
                  v-if="m.hero.slides.length < 10"
                  class="mb-6"
                  depressed
                  rounded
                  small
                  @click="m.hero.slides.push({ _k: nk(), on: true, image: '', image_mobile: '', url: '', title: '' })"
                >
                  <v-icon small>mdi-image-plus</v-icon><span class="mr-1">افزودن پوستر</span>
                </v-btn>
              </template>

              <template v-else>
                <h4 class="mb-3">متن بالای صفحه</h4>
                <v-text-field v-model="m.hero.kicker" dense label="برچسب کوچک بالای تیتر" outlined />
                <v-row dense>
                  <v-col cols="12" sm="4"
                    ><v-text-field v-model="m.hero.line1" dense label="خط اول تیتر" outlined
                  /></v-col>
                  <v-col cols="12" sm="4"
                    ><v-text-field v-model="m.hero.line2_light" dense label="خط دوم: کلمه‌ی نازک" outlined
                  /></v-col>
                  <v-col cols="12" sm="4"
                    ><v-text-field v-model="m.hero.line2" dense label="خط دوم: بقیه (پررنگ)" outlined
                  /></v-col>
                </v-row>
                <v-textarea v-model="m.hero.lead" auto-grow dense label="توضیح" outlined rows="2" />
                <v-row dense>
                  <v-col cols="12" sm="6"
                    ><v-text-field v-model="m.hero.cta1_text" dense label="دکمه‌ی اول: متن" outlined
                  /></v-col>
                  <v-col cols="12" sm="6"
                    ><v-text-field v-model="m.hero.cta1_url" class="latin" dense label="دکمه‌ی اول: لینک" outlined
                  /></v-col>
                  <v-col cols="12" sm="6"
                    ><v-text-field v-model="m.hero.cta2_text" dense label="دکمه‌ی دوم: متن" outlined
                  /></v-col>
                  <v-col cols="12" sm="6"
                    ><v-text-field v-model="m.hero.cta2_url" class="latin" dense label="دکمه‌ی دوم: لینک" outlined
                  /></v-col>
                </v-row>
                <div class="caption grey--text mt-n2 mb-4">
                  لینک دکمه‌ی اول «#fh-paths» یعنی پایین رفتن تا «مسیرهای فشن».
                </div>

                <v-divider class="mb-4" />
                <h4 class="mb-1">عکس داخل فلش</h4>
                <div class="caption grey--text mb-3">
                  ۴:۵، حداقل ۱۲۰۰×۱۵۰۰، بدون چهره و نوشته. اگر چند عکس باشد، هر روز یکی نشان داده می‌شود.
                </div>
                <div v-for="(img, i) in m.hero.images" :key="'h' + i + img" class="d-flex align-start mb-3">
                  <MediaInput
                    v-model="m.hero.images[i]"
                    :site-base="siteBase"
                    :upload-url="mediaUrl"
                    class="flex-grow-1"
                    :label="'عکس ' + (i + 1)"
                  />
                  <v-btn class="mt-6" color="error" icon small @click="m.hero.images.splice(i, 1)"
                    ><v-icon small>mdi-close</v-icon></v-btn
                  >
                </div>
                <v-btn class="mb-6" depressed rounded small @click="m.hero.images.push('')">
                  <v-icon small>mdi-image-plus</v-icon><span class="mr-1">افزودن عکس</span>
                </v-btn>

                <v-divider class="mb-4" />
                <h4 class="mb-3">کارت روی عکس</h4>
                <div class="sh-modes mb-4">
                  <button
                    v-for="o in cardModes"
                    :key="o.value"
                    type="button"
                    :class="['sh-mode', { on: m.hero.card.mode === o.value }]"
                    @click="m.hero.card.mode = o.value"
                  >
                    <b>{{ o.text }}</b
                    ><small>{{ o.hint }}</small>
                  </button>
                </div>
                <template v-if="m.hero.card.mode === 'manual'">
                  <v-autocomplete
                    v-model="cardPick"
                    :items="cardItems"
                    :loading="searching"
                    :search-input.sync="cardSearch"
                    dense
                    hide-no-data
                    item-text="title"
                    label="جستجو در دوره‌ها، پکیج‌ها و کلاس‌های حضوری"
                    no-filter
                    outlined
                    prepend-inner-icon="mdi-magnify"
                    return-object
                  >
                    <template #item="{ item }">
                      <div class="d-flex align-center py-1">
                        <img v-if="item.image" :src="item.image" alt="" class="sh-thumb ml-2" />
                        <div>
                          <div>{{ item.title }}</div>
                          <div class="caption grey--text">
                            {{ typeLabel(item.type)
                            }}<template v-if="item.meta && item.meta.length"> · {{ item.meta.join(' · ') }}</template>
                          </div>
                        </div>
                      </div>
                    </template>
                  </v-autocomplete>
                  <div v-if="cardItem" class="sh-pick mb-4">
                    <img v-if="cardItem.image" :src="cardItem.image" alt="" />
                    <div>
                      <b>{{ cardItem.title }}</b>
                      <small>{{ typeLabel(cardItem.type) }} · {{ (cardItem.meta || []).join(' · ') }}</small>
                    </div>
                    <v-spacer />
                    <v-chip
                      v-if="cardItem.type === 'in_person'"
                      :color="cardItem.open ? 'teal' : 'grey'"
                      outlined
                      small
                      >{{ cardItem.label }}</v-chip
                    >
                  </div>
                  <v-row dense>
                    <v-col cols="12" sm="6">
                      <v-text-field
                        v-model="m.hero.card.label"
                        dense
                        hint="خالی = خودکار (مثلاً وضعیت ثبت‌نام کلاس)"
                        label="برچسب کارت"
                        outlined
                        persistent-hint
                      />
                    </v-col>
                    <v-col cols="12" sm="6">
                      <v-text-field
                        v-model="m.hero.card.until"
                        class="latin"
                        dense
                        hint="مثلاً 2026-12-16 — بعدش کارت خودکار می‌شود"
                        label="نمایش تا تاریخ (میلادی، اختیاری)"
                        outlined
                        persistent-hint
                        placeholder="YYYY-MM-DD"
                      />
                    </v-col>
                  </v-row>
                </template>
              </template>
            </v-col>

            <v-col v-if="m.hero.mode !== 'slider'" cols="12" md="4">
              <div class="sh-prev">
                <div class="caption grey--text mb-2">پیش‌نمایش</div>
                <div class="sh-prev__k">{{ m.hero.kicker || defaults.hero.kicker }}</div>
                <div class="sh-prev__h">
                  {{ m.hero.line1 || defaults.hero.line1 }}<br /><em>{{
                    m.hero.line2_light || defaults.hero.line2_light
                  }}</em>
                  {{ m.hero.line2 || defaults.hero.line2 }}
                </div>
                <div class="sh-prev__img" :style="prevImage ? { backgroundImage: `url(${prevImage})` } : null">
                  <div v-if="prevCard" class="sh-prev__cap">
                    <span>● {{ prevCard.label }}</span>
                    <b>{{ prevCard.title }}</b>
                    <small>{{ prevCard.meta }}</small>
                  </div>
                </div>
              </div>
            </v-col>
          </v-row>
        </v-tab-item>

        <!-- stats -->
        <v-tab-item>
          <div class="caption grey--text mb-4">
            عددهای زیر هیرو (عدد فروش این‌جا نگذارید). همین‌ها در «درباره‌ی ما» هم نشان داده می‌شوند.
          </div>
          <div v-for="(s, i) in m.stats" :key="'s' + i" class="d-flex align-center mb-2" style="max-width: 560px">
            <v-text-field
              v-model="s.value"
              class="ml-2"
              dense
              hide-details
              label="عدد"
              outlined
              style="max-width: 140px"
            />
            <v-text-field v-model="s.label" dense hide-details label="عنوان" outlined />
            <v-btn :disabled="i === 0" icon small @click="move(m.stats, i, -1)"
              ><v-icon small>mdi-chevron-up</v-icon></v-btn
            >
            <v-btn color="error" icon small @click="m.stats.splice(i, 1)"><v-icon small>mdi-close</v-icon></v-btn>
          </div>
          <v-btn v-if="m.stats.length < 6" depressed rounded small @click="m.stats.push({ value: '', label: '' })">
            <v-icon small>mdi-plus</v-icon><span class="mr-1">افزودن</span>
          </v-btn>
        </v-tab-item>

        <!-- paths -->
        <v-tab-item>
          <div class="caption grey--text mb-4">
            همین لیست در فوتر سایت هم هست. اگر دسته انتخاب نشود، سایت از روی عنوان دسته‌ی مناسب را پیدا می‌کند.
          </div>
          <div v-for="(p, i) in m.paths" :key="p._k" class="sh-row">
            <div class="sh-row__num">{{ i + 1 }}</div>
            <div class="flex-grow-1">
              <v-row dense>
                <v-col cols="12" sm="6"
                  ><v-text-field v-model="p.title" dense hide-details label="عنوان" outlined
                /></v-col>
                <v-col cols="12" sm="6">
                  <v-autocomplete
                    v-model="p.department"
                    :items="departments"
                    clearable
                    dense
                    hide-details
                    item-text="title"
                    item-value="seo_title"
                    label="لینک به دسته"
                    outlined
                  />
                </v-col>
              </v-row>
              <MediaInput v-model="p.image" :site-base="siteBase" :upload-url="mediaUrl" class="mt-2" label="عکس" />
              <MediaInput
                v-model="p.image_mobile"
                :site-base="siteBase"
                :upload-url="mediaUrl"
                class="mt-2"
                label="عکس موبایل (اختیاری، مربع ۱۰۸۰×۱۰۸۰)"
              />
              <div class="caption grey--text">اگر خالی باشد، موبایل همان عکس بالا را بریده نشان می‌دهد.</div>
            </div>
            <div class="d-flex flex-column mr-2">
              <v-btn :disabled="i === 0" icon small @click="move(m.paths, i, -1)"
                ><v-icon small>mdi-chevron-up</v-icon></v-btn
              >
              <v-btn :disabled="i === m.paths.length - 1" icon small @click="move(m.paths, i, 1)"
                ><v-icon small>mdi-chevron-down</v-icon></v-btn
              >
              <v-btn color="error" icon small @click="m.paths.splice(i, 1)"><v-icon small>mdi-close</v-icon></v-btn>
            </div>
          </div>
          <v-btn
            depressed
            rounded
            small
            @click="m.paths.push({ _k: nk(), title: '', image: '', image_mobile: '', department: '' })"
          >
            <v-icon small>mdi-plus</v-icon><span class="mr-1">مسیر تازه</span>
          </v-btn>
        </v-tab-item>

        <!-- mini master -->
        <v-tab-item>
          <div style="max-width: 720px">
            <v-autocomplete
              v-model="m.mini_master.in_person_id"
              :items="classes"
              clearable
              dense
              hint="دکمه‌ی نوار به صفحه‌ی همین کلاس می‌رود"
              item-text="title"
              item-value="id"
              label="کلاس حضوری مینی‌مستر"
              outlined
              persistent-hint
            />
            <v-row class="mt-2" dense>
              <v-col cols="12" sm="6"
                ><v-text-field v-model="m.mini_master.title" dense label="عنوان" outlined
              /></v-col>
              <v-col cols="12" sm="6"
                ><v-text-field v-model="m.mini_master.en" class="latin" dense label="عنوان انگلیسی" outlined
              /></v-col>
            </v-row>
            <v-textarea v-model="m.mini_master.text" auto-grow dense label="توضیح" outlined rows="2" />
            <v-text-field v-model="m.mini_master.partner" dense label="همکار (زیر عنوان)" outlined />
            <MediaInput
              v-model="m.mini_master.image"
              :site-base="siteBase"
              :upload-url="mediaUrl"
              label="عکس نوار (خالی = عکس خود کلاس)"
            />
          </div>
        </v-tab-item>

        <!-- sections -->
        <v-tab-item>
          <div class="caption grey--text mb-4">
            ترتیب بخش‌های صفحه‌ی اصلی. بخش خاموش در سایت نشان داده نمی‌شود. «۴تایی / یک ردیف» فقط چیدمان کارت‌ها روی
            کامپیوتر است (موبایل همیشه یک ردیف کشویی).
          </div>
          <div style="max-width: 560px">
            <div v-for="(s, i) in sections" :key="s.key" :class="['sh-sec', { off: !s.on }]">
              <div class="d-flex flex-column ml-2">
                <v-btn :disabled="i === 0" icon x-small @click="move(sections, i, -1)"
                  ><v-icon small>mdi-chevron-up</v-icon></v-btn
                >
                <v-btn :disabled="i === sections.length - 1" icon x-small @click="move(sections, i, 1)"
                  ><v-icon small>mdi-chevron-down</v-icon></v-btn
                >
              </div>
              <b>{{ sectionNames[s.key] || s.key }}</b>
              <v-spacer />
              <!-- کارت‌ها روی دسکتاپ: ۴تایی در چند سطر، یا همه در یک ردیف -->
              <v-btn-toggle
                v-if="['open', 'online'].includes(s.key)"
                :value="s.layout || 'grid'"
                class="ml-3"
                dense
                mandatory
                rounded
                @change="$set(s, 'layout', $event)"
              >
                <v-btn small value="grid">۴تایی</v-btn>
                <v-btn small value="row">یک ردیف</v-btn>
              </v-btn-toggle>
              <v-switch v-model="s.on" class="mt-0" color="teal" dense hide-details inset />
            </div>
          </div>
        </v-tab-item>

        <!-- consult -->
        <v-tab-item>
          <div style="max-width: 720px">
            <v-text-field v-model="m.consult.title" dense label="عنوان کادر مشاوره" outlined />
            <v-textarea v-model="m.consult.text" auto-grow dense label="توضیح" outlined rows="2" />
            <v-divider class="my-5" />
            <FormPicker
              v-model="consult.id"
              :initial="consult.form"
              hint="همین فرم پشت دکمه‌ی «مشاوره‌ی رایگان» کل سایت است: هدر (کنار منو)، همین کادر، صفحه‌ی کلاس‌های حضوری و صفحه‌ی دوره‌ها. خالی = پرتکرارترین فرم مشاوره‌ی کلاس‌ها"
              label="فرم مشاوره‌ی سایت"
              @picked="consult.form = $event"
            />
            <v-alert
              v-if="consult.form && consult.form.status !== 'published'"
              class="mt-3 mb-0"
              dense
              text
              type="warning"
            >
              این فرم {{ consult.form.status === 'closed' ? 'بسته' : 'پیش‌نویس' }} است و تا وقتی «منتشرشده» نشود، دکمه‌ی
              مشاوره در سایت دیده نمی‌شود. از منوی «فرم‌ها» وضعیتش را «منتشرشده» کنید.
            </v-alert>
          </div>
        </v-tab-item>

        <!-- teachers (stored with the in-person hub settings: in-person-hub.teacher_ids) -->
        <v-tab-item>
          <div class="pa-4">
            <h4 class="mb-1">مدرس‌های صفحه‌ی اصلی و صفحه‌ی کلاس‌های حضوری</h4>
            <v-radio-group v-model="teachers.mode" class="mt-1" dense hide-details row>
              <v-radio label="خودکار (مدرس‌های کلاس‌ها، جدیدترین اول)" value="auto" />
              <v-radio label="انتخاب دستی" value="manual" />
            </v-radio-group>
            <div v-if="teachers.mode === 'manual'" class="mt-3">
              <div class="caption grey--text mb-2">
                به همین ترتیب نشان داده می‌شوند (تا ۱۲ نفر). صفحه‌ی اصلی در دسکتاپ ۶ نفر را نشان می‌دهد و بقیه با فلش
                دیده می‌شوند؛ در موبایل با کشیدن.
              </div>
              <TeacherPicker v-model="teachers.list" />
            </div>
          </div>
        </v-tab-item>

        <!-- faq -->
        <v-tab-item>
          <div class="caption grey--text mb-4">
            سؤال‌ها از «پرسش‌های متداول» انتخاب می‌شوند. اگر هیچ سؤالی انتخاب نشود، سؤال‌های فعلی سایت می‌مانند.
          </div>
          <v-autocomplete
            v-model="m.faq_ids"
            :items="faqs"
            chips
            deletable-chips
            item-text="question"
            item-value="id"
            label="سؤال‌های صفحه‌ی اصلی (به ترتیب انتخاب)"
            multiple
            outlined
            small-chips
            style="max-width: 820px"
          />
        </v-tab-item>
      </v-tabs-items>
    </v-card>
  </v-card>
</template>

<script>
import FormPicker from '~/components/in-person/FormPicker';
import TeacherPicker from '~/components/in-person/TeacherPicker';
import MediaInput from '~/components/in-person/MediaInput';
import { SITE_HOME, SITE_HOME_SEARCH, SITE_MEDIA, PUBLIC_DEPARTMENTS, IN_PERSON, IN_PERSON_HUB } from '~/api';
import { HOME_DEFAULTS, SITE_BASE, CARD_TYPES } from '~/utils/site-home';

const TAB_KEYS = ['hero', 'stats', 'paths', 'mini', 'sections', 'consult', 'teachers', 'faq'];

const clone = (v) => JSON.parse(JSON.stringify(v));
// کلید ثابت هر ردیف (ذخیره نمی‌شود) تا بعد از حذف/جابه‌جایی، عکس ردیف قبلی روی ردیف بعدی نماند
let uid = 0;
const nk = () => ++uid;

export default {
  components: { FormPicker, MediaInput, TeacherPicker },
  data: () => ({
    tab: 0,
    // فرم مشاوره‌ی کل سایت (در API کنار تنظیمات صفحه‌ی حضوری ذخیره می‌شود: in-person-hub.consult_form_id)
    consult: { id: null, form: null, was: null },
    teachers: { mode: 'auto', list: [], was: '' },
    loading: false,
    saving: false,
    saved: false,
    m: clone(HOME_DEFAULTS),
    defaults: HOME_DEFAULTS,
    sections: [],
    sectionNames: {},
    faqs: [],
    departments: [],
    classes: [],
    cardItem: null,
    cardItems: [],
    cardSearch: '',
    searching: false,
    siteBase: SITE_BASE,
    mediaUrl: SITE_MEDIA(),
    heroModes: [
      { value: 'flash', text: 'فلش', hint: 'متن و دکمه + عکس داخل فلش' },
      { value: 'slider', text: 'اسلایدی', hint: 'فقط پوسترها، هر کدام ۳ ثانیه' }
    ],
    cardModes: [
      { value: 'auto', text: 'خودکار', hint: 'نزدیک‌ترین کلاس با ثبت‌نام باز' },
      { value: 'manual', text: 'انتخاب دستی', hint: 'یک دوره‌ی آنلاین، پکیج یا کلاس' },
      { value: 'none', text: 'هیچ', hint: 'کارت نشان داده نشود' }
    ]
  }),
  head: () => ({ title: 'صفحه‌ی اصلی سایت' }),
  computed: {
    cardPick: {
      get() {
        return this.cardItem;
      },
      set(v) {
        this.cardItem = v || null;
        this.m.hero.card.type = v ? v.type : null;
        this.m.hero.card.id = v ? v.id : null;
      }
    },
    prevImage() {
      const p = (this.m.hero.images || []).find((x) => x) || '';
      if (!p) return '';
      if (/^https?:\/\//.test(p)) return p;
      if (p.startsWith('/')) return SITE_BASE + p;
      return this.$baseUrl + '/storage/' + p;
    },
    prevCard() {
      const c = this.m.hero.card;
      if (c.mode === 'none') return null;
      if (c.mode === 'manual' && this.cardItem) {
        return {
          label: c.label || this.cardItem.label,
          title: this.cardItem.title,
          meta: (this.cardItem.meta || []).join(' · ')
        };
      }
      return { label: 'خودکار', title: 'نزدیک‌ترین کلاس با ثبت‌نام باز', meta: '' };
    }
  },
  watch: {
    // راهنمای کنار صفحه همراه تب عوض می‌شود؛ منوی «موضوع‌ها» با ?tab=paths همین صفحه را روی تب مسیرها باز می‌کند
    tab(v) {
      this.$nuxt.$emit('page-tab', v);
      const key = v ? TAB_KEYS[v] : undefined;
      if ((this.$route.query.tab || undefined) !== key) {
        this.$router.replace({ query: { ...this.$route.query, tab: key } });
      }
    },
    '$route.query.tab'(t) {
      this.tab = Math.max(0, TAB_KEYS.indexOf(t));
    },
    cardSearch(q) {
      clearTimeout(this._t);
      this._t = setTimeout(() => this.search(q || ''), 300);
    }
  },
  created() {
    this.tab = Math.max(0, TAB_KEYS.indexOf(this.$route.query.tab));
  },
  mounted() {
    this.$nuxt.$emit('page-tab', this.tab);
    this.fetch();
    this.search('');
    this.$axios
      .$get(PUBLIC_DEPARTMENTS())
      .then((r) => (this.departments = (r.data && (r.data.data || r.data)) || []))
      .catch(() => {});
    this.$axios
      .$get(IN_PERSON())
      .then((r) => {
        const d = r.data && (r.data.data || r.data);
        this.classes = (Array.isArray(d) ? d : []).map((c) => ({ id: c.id, title: c.title }));
      })
      .catch(() => {});
  },
  methods: {
    nk,
    typeLabel(t) {
      return CARD_TYPES[t] || '';
    },
    move(list, i, d) {
      const v = list.splice(i, 1)[0];
      list.splice(i + d, 0, v);
    },
    teachersKey() {
      return JSON.stringify([this.teachers.mode, this.teacherIds()]);
    },
    teacherIds() {
      return this.teachers.list
        .map((t) => t.teacher_id)
        .filter(Boolean)
        .slice(0, 12);
    },
    async loadConsult() {
      try {
        const { data } = await this.$axios.$get(IN_PERSON_HUB());
        this.consult = {
          id: data.consult_form_id || null,
          form: data.consult_form || null,
          was: data.consult_form_id || null
        };
        const list = (data.teacher_cards || []).map((t) => ({
          teacher_id: t.id,
          name: t.name,
          role: t.role || '',
          bio: ''
        }));
        this.teachers = { mode: data.teachers_mode || 'auto', list, was: '' };
        this.teachers.was = this.teachersKey();
      } catch (e) {}
    },
    async fetch() {
      this.loading = true;
      try {
        this.loadConsult();
        const { data } = await this.$axios.$get(SITE_HOME());
        const h = data.home || {};
        this.saved = Object.keys(h).length > 0;
        const d = clone(HOME_DEFAULTS);
        this.m = {
          hero: { ...d.hero, ...(h.hero || {}), card: { ...d.hero.card, ...((h.hero && h.hero.card) || {}) } },
          stats: h.stats || d.stats,
          paths: (h.paths || d.paths).map((p) => ({
            _k: nk(),
            title: p.title,
            image: p.image || '',
            image_mobile: p.image_mobile || '',
            department: p.department || ''
          })),
          mini_master: { ...d.mini_master, ...(h.mini_master || {}) },
          consult: { ...d.consult, ...(h.consult || {}) },
          faq_ids: h.faq_ids || []
        };
        if (!this.m.hero.images || !this.m.hero.images.length) this.m.hero.images = d.hero.images;
        if (this.m.hero.mode !== 'slider') this.m.hero.mode = 'flash';
        this.m.hero.slides = (this.m.hero.slides || []).map((x) => ({
          _k: nk(),
          on: x.on !== false,
          image: x.image || '',
          image_mobile: x.image_mobile || '',
          url: x.url || '',
          title: x.title || ''
        }));
        delete this.m.hero.image_urls;
        delete this.m.hero.card_item;
        this.cardItem = (h.hero && h.hero.card_item) || null;
        if (this.cardItem) this.cardItems = [this.cardItem, ...this.cardItems];
        this.sectionNames = data.sections || {};
        const saved = h.sections || [];
        const keys = Object.keys(this.sectionNames);
        this.sections = [
          ...saved.filter((s) => keys.includes(s.key)),
          ...keys.filter((k) => !saved.some((s) => s.key === k)).map((k) => ({ key: k, on: true }))
        ];
        this.faqs = data.faqs || [];
      } catch (e) {
        this.errorHandler(e);
      }
      this.loading = false;
    },
    async search(q) {
      this.searching = true;
      try {
        const { data } = await this.$axios.$get(SITE_HOME_SEARCH(), { params: { q } });
        const list = data || [];
        if (this.cardItem && !list.some((x) => x.type === this.cardItem.type && x.id === this.cardItem.id)) {
          list.unshift(this.cardItem);
        }
        this.cardItems = list;
      } catch (e) {}
      this.searching = false;
    },
    payload() {
      const h = this.m.hero;
      return {
        hero: {
          ...h,
          images: (h.images || []).filter((x) => x),
          slides: (h.slides || [])
            .filter((x) => x.image)
            .map((x) => ({
              image: x.image,
              image_mobile: x.image_mobile || null,
              url: x.url || null,
              title: x.title || null,
              on: x.on !== false
            })),
          card:
            h.card.mode === 'manual'
              ? {
                  mode: 'manual',
                  type: h.card.type,
                  id: h.card.id,
                  label: h.card.label || null,
                  until: h.card.until || null
                }
              : { mode: h.card.mode }
        },
        stats: this.m.stats.filter((s) => s.value && s.label),
        paths: this.m.paths
          .filter((p) => p.title)
          .map(({ _k, ...p }) => ({ ...p, image_mobile: p.image_mobile || null, department: p.department || null })),
        mini_master: this.m.mini_master,
        consult: this.m.consult,
        sections: this.sections,
        faq_ids: this.m.faq_ids
      };
    },
    async save() {
      if (
        this.m.hero.mode === 'slider' &&
        (this.m.hero.slides || []).some((x) => !x.image && (x.url || x.image_mobile))
      ) {
        this.tab = 0;
        return this.$toast.error('هر پوستر اسلایدر عکس دسکتاپ لازم دارد');
      }
      if (this.m.hero.card.mode === 'manual' && !this.m.hero.card.id) {
        this.tab = 0;
        return this.$toast.error('برای کارت روی عکس یک دوره یا کلاس انتخاب کنید');
      }
      this.saving = true;
      try {
        await this.$axios.$put(SITE_HOME(), this.payload());
        if ((this.consult.id || null) !== this.consult.was) {
          await this.$axios.$put(IN_PERSON_HUB(), { consult_form_id: this.consult.id || null });
        }
        if (this.teachersKey() !== this.teachers.was) {
          await this.$axios.$put(IN_PERSON_HUB(), {
            teachers_mode: this.teachers.mode,
            teacher_ids: this.teacherIds()
          });
          this.teachers.was = this.teachersKey();
        }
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
.sh-slide {
  border: 1px solid #e9e4dc;
  border-radius: 12px;
  padding: 12px 14px 4px;
  transition: background 0.2s;
}
.sh-slide--off {
  background: #faf8f4;
  border-style: dashed;
}
.sh-slide--off .row {
  opacity: 0.45;
}
.sh-slide__badge {
  background: #111;
  color: #fff;
  border-radius: 999px;
  font-size: 11px;
  padding: 2px 10px;
}
.sh-slide__sw ::v-deep .v-label {
  font-size: 13px;
}
.sh-modes {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}
.sh-mode {
  text-align: right;
  border: 1px solid #ddd;
  border-radius: 12px;
  padding: 10px 12px;
  background: #fff;
}
.sh-mode.on {
  border: 2px solid #111;
}
.sh-mode b {
  display: block;
  font-size: 14px;
}
.sh-mode small {
  color: #777;
}
.sh-thumb {
  width: 36px;
  height: 36px;
  object-fit: cover;
  border-radius: 6px;
}
.sh-pick {
  display: flex;
  align-items: center;
  gap: 12px;
  border: 1px solid #e3e3e3;
  border-radius: 12px;
  padding: 8px;
}
.sh-pick img {
  width: 48px;
  height: 48px;
  object-fit: cover;
  border-radius: 8px;
}
.sh-pick b {
  display: block;
}
.sh-pick small {
  color: #777;
}
.sh-prev {
  position: sticky;
  top: 80px;
  background: #faf8f4;
  border: 1px solid #eee;
  border-radius: 14px;
  padding: 14px;
}
.sh-prev__k {
  font-size: 11px;
  color: #777;
}
.sh-prev__h {
  font-size: 22px;
  font-weight: 800;
  line-height: 1.45;
  margin: 8px 0 12px;
}
.sh-prev__h em {
  font-weight: 300;
  font-style: normal;
}
.sh-prev__img {
  position: relative;
  height: 320px;
  border-radius: 12px;
  background: #e9e4dc center / cover;
}
.sh-prev__cap {
  position: absolute;
  bottom: 12px;
  right: 12px;
  left: 12px;
  background: #fff;
  border-radius: 10px;
  padding: 10px 12px;
}
.sh-prev__cap span {
  font-size: 11px;
  color: #a86400;
  font-weight: 700;
}
.sh-prev__cap b {
  display: block;
  font-size: 14px;
  margin: 2px 0;
}
.sh-prev__cap small {
  color: #777;
}
.sh-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  border: 1px solid #eee;
  border-radius: 12px;
  padding: 12px;
  margin-bottom: 10px;
}
.sh-row__num {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: #111;
  color: #fff;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
}
.sh-sec {
  display: flex;
  align-items: center;
  border: 1px solid #eee;
  border-radius: 10px;
  padding: 6px 12px;
  margin-bottom: 8px;
}
.sh-sec.off b {
  color: #aaa;
}
</style>
