<template>
  <div v-if="model" class="cw">
    <div class="cw__head">
      <div class="cw__crumb">
        <nuxt-link to="/in-person">کلاس‌های حضوری / کلاس‌ها و کارگاه‌ها</nuxt-link>
        <v-icon x-small>mdi-chevron-left</v-icon>
        <span>{{ model.title || '…' }}</span>
      </div>
      <div class="cw__hrow">
        <div class="cw__poster">
          <img v-if="model.card_image_url" :src="model.card_image_url" alt="" />
          <v-icon v-else color="#b8b2a8">mdi-calendar-blank-outline</v-icon>
        </div>
        <div class="cw__ht">
          <h1>{{ model.title || 'بدون عنوان' }}</h1>
          <div class="cw__meta">
            <span :class="['cw__st', { on: model.published }]">
              <i />{{ model.published ? 'منتشرشده' : 'پیش‌نویس (روی سایت نیست)' }}
            </span>
            <v-chip v-if="preview" :color="colors[preview.state.key]" dark x-small>{{ preview.state.label }}</v-chip>
            <span v-for="m in metaLine" :key="m">{{ m }}</span>
          </div>
        </div>
        <v-spacer />
        <v-btn :href="site + '/in-person/' + model.slug" class="ml-2" depressed outlined rounded target="_blank">
          <v-icon small>mdi-eye-outline</v-icon><span class="mr-1">دیدن در سایت</span>
        </v-btn>
        <v-btn :loading="flag.saving" color="black" dark depressed rounded @click="save">
          <v-icon small>mdi-content-save-outline</v-icon><span class="mr-1">ذخیره</span>
        </v-btn>
      </div>
      <div class="cw__tabs">
        <button v-for="(t, i) in tabList" :key="t.key" :class="{ on: tab === i }" type="button" @click="setTab(i)">
          {{ t.title }}
          <em v-if="t.dot" />
        </button>
      </div>
    </div>

    <div class="cw__body">
      <div class="cw__main">
        <v-tabs-items v-model="tab" class="transparent">
          <!-- ۱. اطلاعات و زمان‌بندی -->
          <v-tab-item>
            <section class="cw__card mb-4">
              <h3 class="mb-4">اطلاعات اصلی</h3>
              <v-row dense>
                <v-col cols="12" md="6"><v-text-field v-model="model.title" label="عنوان فارسی" outlined /></v-col>
                <v-col cols="12" md="6"
                  ><v-text-field v-model="model.title_en" class="latin" label="عنوان انگلیسی (اختیاری)" outlined
                /></v-col>
                <v-col cols="12" md="6">
                  <v-text-field
                    v-model="model.slug"
                    class="latin"
                    dir="ltr"
                    label="آدرس صفحه"
                    outlined
                    :prefix="site.replace('https://', '') + '/in-person/'"
                  />
                </v-col>
                <v-col cols="12" md="6">
                  <v-select v-model="model.format" :items="formats" label="نوع برگزاری" outlined />
                </v-col>
                <v-col cols="12" md="6">
                  <v-select
                    v-model="model.topic"
                    :items="topics"
                    clearable
                    label="موضوع"
                    hint="کلاس در صفحه‌ی همین موضوع در سایت، کنار دوره‌های آنلاین آن نشان داده می‌شود"
                    persistent-hint
                    outlined
                  />
                </v-col>
                <v-col cols="12">
                  <div class="caption mb-1">نوع</div>
                  <v-chip-group v-model="model.kind" active-class="ip-chip-on" mandatory>
                    <v-chip v-for="k in kinds" :key="k.value" :value="k.value" outlined>{{ k.text }}</v-chip>
                  </v-chip-group>
                </v-col>
                <v-col cols="12"
                  ><v-textarea v-model="model.summary" auto-grow label="توضیح کوتاه (روی کارت)" outlined rows="2"
                /></v-col>
                <v-col cols="12" md="6"
                  ><v-text-field v-model="model.duration_text" label="مدت (مثلاً ۲ روز · ۲۲ ساعت)" outlined
                /></v-col>
                <v-col cols="12" md="6">
                  <v-switch v-model="model.published" class="mt-2" inset label="منتشر شود (در سایت دیده شود)" />
                </v-col>
              </v-row>
            </section>

            <section class="cw__card mb-4">
              <div class="d-flex align-center mb-2">
                <h3>جلسه‌ها</h3>
                <v-spacer />
                <span class="caption grey--text"
                  >وضعیت، تایم‌لاین صفحه‌ی اصلی و تقویم از همین تاریخ‌ها ساخته می‌شود</span
                >
              </div>
              <!-- زمان برگزاری: تاریخ دقیق یا فقط ماه (owner, 2026-12-19) -->
              <v-radio-group v-model="model.date_mode" class="mt-0 mb-2" dense hide-details row>
                <v-radio label="تاریخ دقیق جلسه‌ها" value="days" />
                <v-radio label="فقط ماه برگزاری (روزها هنوز معلوم نیست)" value="month" />
              </v-radio-group>
              <div v-if="model.date_mode === 'month'" class="mb-2">
                <div class="d-flex align-center flex-wrap" style="gap: 8px">
                  <v-select
                    v-model="monthPick.m"
                    :items="monthItems"
                    dense
                    hide-details
                    label="ماه"
                    outlined
                    style="max-width: 160px"
                  />
                  <v-select
                    v-model="monthPick.y"
                    :items="yearItems"
                    dense
                    hide-details
                    label="سال"
                    outlined
                    style="max-width: 120px"
                  />
                </div>
                <p class="caption grey--text mt-2 mb-0">
                  روی سایت به‌جای تاریخ، فقط «{{ monthLabel }}» نوشته می‌شود و کلاس در تقویم «ماهانه» دیده می‌شود. مهلت
                  ثبت‌نام خودکار ندارد (اگر خواستید در «ظرفیت، مهلت و محل» دستی بگذارید). بعد از پایان ماه، «برگزار شد».
                  وقتی روزها معلوم شد، «تاریخ دقیق جلسه‌ها» را بزنید.
                </p>
              </div>
              <template v-else>
                <div v-for="(s, i) in model.sessions" :key="i" class="d-flex align-center flex-wrap mb-2">
                  <span class="ml-2 grey--text">{{ i + 1 }}</span>
                  <div class="ml-2" style="width: 220px">
                    <date-picker
                      v-model="s.date"
                      color="#3AD4A7"
                      display-format="dddd jD jMMMM jYYYY"
                      format="YYYY-MM-DD"
                      input-class="ip-date"
                      placeholder="تاریخ"
                      auto-submit
                    />
                  </div>
                  <v-text-field
                    v-model="s.start_time"
                    class="ml-2 latin"
                    dense
                    hide-details
                    outlined
                    placeholder="10:00"
                    style="max-width: 90px"
                  />
                  <span class="ml-2">تا</span>
                  <v-text-field
                    v-model="s.end_time"
                    class="ml-2 latin"
                    dense
                    hide-details
                    outlined
                    placeholder="14:00"
                    style="max-width: 90px"
                  />
                  <v-text-field
                    v-model="s.title"
                    class="ml-2"
                    dense
                    hide-details
                    outlined
                    placeholder="موضوع جلسه (اختیاری)"
                  />
                  <v-btn color="error" icon small @click="model.sessions.splice(i, 1)"
                    ><v-icon small>mdi-close</v-icon></v-btn
                  >
                </div>
                <v-btn color="primary" depressed rounded small text @click="addSession"
                  ><v-icon small>mdi-plus</v-icon>افزودن جلسه</v-btn
                >
                <v-btn v-if="model.sessions.length" depressed rounded small text @click="repeatWeekly"
                  >تکرار هفتگی جلسه‌ی آخر</v-btn
                >
                <v-text-field
                  v-if="!model.sessions.length"
                  v-model="model.start_label"
                  class="mt-3"
                  hint="فقط وقتی تاریخ دقیق معلوم نیست؛ تا تاریخ وارد نشود کلاس خودکار به آرشیو نمی‌رود."
                  label="شروع (متن)، مثلاً «شروع ترم: آذر ۱۴۰۵»"
                  outlined
                  persistent-hint
                />
              </template>
            </section>

            <section class="cw__card mb-4">
              <h3 class="mb-4">ظرفیت، مهلت و محل</h3>
              <v-row dense>
                <v-col cols="6" md="3"
                  ><v-text-field v-model.number="model.capacity" label="ظرفیت کل" outlined suffix="نفر" type="number"
                /></v-col>
                <v-col cols="6" md="3">
                  <v-text-field
                    v-model.number="model.seats_taken_manual"
                    hint="ثبت‌نام‌هایی که خارج از فرم انجام شده"
                    label="ثبت‌نام دستی"
                    outlined
                    persistent-hint
                    type="number"
                  />
                </v-col>
                <v-col cols="12" md="6">
                  <date-picker
                    v-model="model.registration_deadline"
                    clearable
                    color="#3AD4A7"
                    display-format="jYYYY/jMM/jDD HH:mm"
                    format="YYYY-MM-DD HH:mm"
                    label="پایان ثبت‌نام (خالی = شب قبل از جلسه‌ی اول)"
                    type="datetime"
                  />
                  <div class="caption grey--text mt-1">پایان ثبت‌نام — خالی بماند: شب قبل از جلسه‌ی اول</div>
                </v-col>
                <v-col cols="12">
                  <div class="body-2 mb-2">در صفحه و کارت کلاس نشان داده شود</div>
                  <v-btn-toggle v-model="model.urgency" color="primary" dense mandatory>
                    <v-btn value="both" small>صندلی باقی‌مانده + مهلت ثبت‌نام</v-btn>
                    <v-btn value="seats" small>فقط صندلی باقی‌مانده</v-btn>
                    <v-btn value="deadline" small>فقط مهلت ثبت‌نام</v-btn>
                    <v-btn value="none" small>هیچ‌کدام</v-btn>
                  </v-btn-toggle>
                </v-col>
                <v-col cols="12" md="6">
                  <v-select
                    v-model="model.location_id"
                    :items="locations"
                    clearable
                    item-text="name"
                    item-value="id"
                    label="محل برگزاری (از لیست)"
                    outlined
                    :disabled="model.format === 'online'"
                  >
                    <template #append-outer>
                      <v-btn icon small @click="flag.locations = true"><v-icon small>mdi-pencil</v-icon></v-btn>
                    </template>
                  </v-select>
                </v-col>
                <v-col cols="12" md="6">
                  <v-text-field
                    v-if="model.format === 'online'"
                    v-model="model.location_text"
                    label="محل (مثلاً آنلاین در گوگل میت)"
                    outlined
                  />
                  <v-text-field v-else v-model="model.map_url" class="latin" label="لینک نقشه (اختیاری)" outlined />
                </v-col>
                <v-col cols="12" md="6"
                  ><v-select v-model="model.registration_mode" :items="modes" label="وضعیت ثبت‌نام" outlined
                /></v-col>
                <v-col cols="12" md="6">
                  <v-text-field
                    v-model.number="model.sort"
                    hint="برای کلاس‌های بدون تاریخ؛ عدد کمتر = اول"
                    label="ترتیب"
                    outlined
                    persistent-hint
                    type="number"
                  />
                </v-col>
              </v-row>
            </section>

            <section class="cw__card mb-4">
              <div class="d-flex align-center mb-1">
                <h3>مدرس</h3>
              </div>
              <div class="caption grey--text mb-3">
                از «لیست مدرس‌ها» انتخاب کنید؛ اسم، عنوان، معرفی و عکس از همان لیست می‌آید و با ویرایش آن‌جا همه‌جا عوض
                می‌شود. ترتیب با فلش‌ها.
              </div>
              <TeacherPicker v-model="model.teachers" />
            </section>

            <section class="cw__card mb-4">
              <h3 class="mb-1">
                {{ model.kind === 'mini' ? 'اساتید مهمان و اعضای پنل' : 'گروه‌های افراد (اختیاری)' }}
              </h3>
              <div class="caption grey--text mb-3">
                در صفحه‌ی کلاس بعد از «با چه کسی یاد می‌گیری؟» می‌آیند؛ افراد از «لیست مدرس‌ها» انتخاب می‌شوند و کلیک
                روی هر نفر پنجره‌ی معرفی او را باز می‌کند. «کارت عکس» برای مهمان‌ها، «عکس گرد کوچک» برای فهرست‌های بلند
                (مثل داوران). گروه خالی روی سایت نشان داده نمی‌شود.
              </div>
              <PeopleGroups v-model="model.content.people_groups" />
            </section>
          </v-tab-item>

          <!-- ۲. ثبت‌نام و فرم -->
          <v-tab-item>
            <section class="cw__card mb-4">
              <h3 class="mb-1">فرم ثبت‌نام</h3>
              <div class="caption grey--text mb-4">
                دکمه‌ی «ثبت‌نام» در کارت، تایم‌لاین و صفحه‌ی کلاس به این فرم می‌رود. قیمت، پرداخت دومرحله‌ای و کد تخفیف
                از تنظیمات پرداخت همین فرم خوانده می‌شود؛ صندلی باقی‌مانده = ظرفیت − پرداخت‌های موفق این فرم.
              </div>
              <FormPicker
                v-model="model.form_id"
                :initial="model.form"
                label="فرم ثبت‌نام"
                @picked="model.form = $event"
              />
              <v-alert v-if="model.form && model.form.status === 'draft'" class="mt-3" dense text type="warning">
                این فرم هنوز پیش‌نویس است؛ تا منتشر نشود دکمه‌ی ثبت‌نام کار نمی‌کند.
              </v-alert>
              <div v-if="model.form" class="mt-3">
                <nuxt-link :to="{ path: '/form/edit', query: { id: model.form.id } }"
                  >ویرایش فرم و تنظیمات پرداخت ←</nuxt-link
                >
              </div>
              <FormPicker
                v-model="model.consult_form_id"
                :initial="model.consult_form"
                class="mt-6"
                hint="دکمه‌ی «مشاوره» به این فرم می‌رود؛ خالی = دکمه‌ی مشاوره نشان داده نمی‌شود."
                label="فرم مشاوره (اختیاری)"
                @picked="model.consult_form = $event"
              />
              <v-text-field
                v-model.number="model.content.price_before"
                class="mt-6"
                hint="اگر پر شود، کنار شهریه‌ی فعلی خط‌خورده نشان داده می‌شود (فقط وقتی بیشتر از شهریه باشد)."
                label="قیمت قبل از تخفیف (تومان، اختیاری)"
                outlined
                persistent-hint
                type="number"
              />
            </section>
            <section class="cw__card mb-4">
              <h3 class="mb-1">وقتی فرم پرداخت ندارد</h3>
              <div class="caption grey--text mb-4">فقط اگر فرم وصل نیست یا پرداخت آن خاموش است استفاده می‌شود.</div>
              <v-text-field v-model="model.price_text" label="متن شهریه (مثلاً ۱۱ میلیون / ترم یا رایگان)" outlined />
              <v-text-field
                v-model="model.register_url"
                class="latin"
                hint="لینک قدیمی ثبت‌نام (مثلاً پرسلاین) — بهتر است به‌جایش فرم آموزال وصل شود"
                label="لینک ثبت‌نام جایگزین"
                outlined
                persistent-hint
              />
            </section>
          </v-tab-item>

          <!-- ۳. محتوای صفحه -->
          <v-tab-item>
            <section class="cw__card mb-4">
              <v-textarea v-model="model.content.about" auto-grow label="درباره‌ی این کلاس" outlined rows="4" />
              <ListEditor
                v-model="model.content.for_whom"
                :fields="[
                  { key: 'text', label: 'متن' },
                  { key: 'image', label: 'آدرس عکس (اختیاری)' }
                ]"
                class="mb-6"
                label="برای چه کسانی مناسب است؟"
              />
              <ListEditor v-model="model.content.outcomes" class="mb-6" label="دستاوردها (در پایان این کلاس…)" />
              <ListEditor
                v-model="model.content.syllabus"
                :fields="[...pair('عنوان بخش/جلسه', 'توضیح'), { key: 'image', label: 'عکس (اختیاری)', type: 'image' }]"
                class="mb-6"
                label="سرفصل‌ها"
              />
              <ListEditor
                v-model="model.content.features"
                :fields="[...pair('عنوان', 'توضیح'), { key: 'image', label: 'آیکون/عکس (اختیاری)', type: 'image' }]"
                class="mb-6"
                label="امکانات (گواهی، عکاسی، …)"
              />
              <ListEditor
                v-model="model.content.includes"
                class="mb-6"
                label="شهریه شامل چه چیزهایی است؟ (مثلاً: پارچه و ابزار، گواهی، پذیرایی)"
              />
              <ListEditor
                v-model="model.content.quotes"
                :fields="[
                  { key: 'name', label: 'نام هنرجو' },
                  { key: 'text', label: 'متن نظر', type: 'textarea' },
                  { key: 'role', label: 'عنوان (مثلاً طراح لباس، اختیاری)' },
                  { key: 'photo', label: 'عکس (اختیاری)', type: 'image' }
                ]"
                class="mb-6"
                label="نظر نوشتاری هنرجوها"
              />
              <ListEditor
                v-model="model.content.partners"
                :fields="[
                  { key: 'name', label: 'نام همکار' },
                  { key: 'logo', label: 'لوگو', type: 'image' }
                ]"
                class="mb-6"
                label="همکاران (نوار «با همکاری»)"
              />
              <ListEditor
                v-model="model.content.faq"
                :fields="[
                  { key: 'q', label: 'سؤال' },
                  { key: 'a', label: 'جواب' }
                ]"
                label="سؤال‌های پرتکرار"
              />
            </section>
          </v-tab-item>

          <!-- ۴. عکس‌ها و ویدیوها -->
          <v-tab-item>
            <section class="cw__card mb-4">
              <v-row>
                <v-col cols="12" md="6"
                  ><MediaInput
                    v-model="model.cover_image"
                    :preview-url="model.cover_image_url"
                    label="عکس افقی (اختیاری؛ پیش‌نمایش لینک در شبکه‌های اجتماعی)"
                /></v-col>
                <v-col cols="12" md="6"
                  ><MediaInput
                    v-model="model.card_image"
                    :preview-url="model.card_image_url"
                    label="پوستر مربعی (کارت، تقویم و بالای صفحه‌ی کلاس) · ۱۰۸۰×۱۰۸۰"
                /></v-col>
                <v-col cols="12" md="6"
                  ><MediaInput
                    v-model="model.intro_video"
                    :preview-url="model.intro_video_url"
                    label="ویدیوی معرفی"
                    video
                /></v-col>
              </v-row>
            </section>
            <section class="cw__card mb-4">
              <GalleryEditor v-model="model.gallery" label="خروجی هنرجوها (گالری)" />
            </section>
            <section class="cw__card mb-4">
              <GalleryEditor v-model="model.testimonials" label="ویدیوهای نظر هنرجوها" video />
            </section>
          </v-tab-item>

          <!-- ۵. سئو -->
          <v-tab-item>
            <section class="cw__card mb-4">
              <v-text-field v-model="model.seo.title" counter="60" label="عنوان در گوگل (خالی = عنوان کلاس)" outlined />
              <v-textarea
                v-model="model.seo.description"
                auto-grow
                counter="160"
                label="توضیح در گوگل (خالی = توضیح کوتاه)"
                outlined
                rows="2"
              />
              <div class="ip-google">
                <div class="latin caption green--text text--darken-2">
                  {{ site.replace('https://', '') }} › in-person › {{ model.slug }}
                </div>
                <div class="ip-google__t">{{ model.seo.title || model.title + ' | آموزال' }}</div>
                <div class="caption grey--text text--darken-1">{{ model.seo.description || model.summary }}</div>
              </div>
            </section>
          </v-tab-item>

          <!-- ۶. کلاس آنلاین دانشجوها (ضبط جلسه‌ها، لینک آنلاین، فایل، لیست دستی دانشجوها) -->
          <v-tab-item>
            <CohortPanel v-if="model.id" :class-id="model.id" />
            <section v-else class="cw__card mb-4">اول کلاس را ذخیره کنید.</section>
          </v-tab-item>
        </v-tabs-items>
      </div>

      <aside class="cw__side">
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
        <section class="cw__card">
          <h3 class="mb-3">ثبت‌نام به این فرم وصل است</h3>
          <div v-if="model.form" class="ip-form">
            <span class="ip-form__ic">ف</span>
            <div class="flex-grow-1">
              <b>{{ model.form.title }}</b>
              <div class="caption grey--text">{{ priceLine }}</div>
            </div>
            <a class="primary--text" @click="setTab(1)">تغییر</a>
          </div>
          <v-alert v-else dense text type="error" class="mb-0">
            فرم ثبت‌نام وصل نیست. <a @click="setTab(1)">انتخاب فرم</a>
          </v-alert>
        </section>

        <section v-if="preview" class="cw__card">
          <h3 class="mb-3">وضعیت <span class="caption grey--text">(بعد از ذخیره به‌روز می‌شود)</span></h3>
          <div
            v-for="s in stateSteps"
            :key="s.key"
            :class="{ 'font-weight-bold': s.key === preview.state.key }"
            class="d-flex align-center mb-2"
          >
            <span :class="s.key === preview.state.key ? 'black' : 'grey lighten-2'" class="ip-dot ml-2" />
            {{ s.text }}
            <span v-if="s.key === preview.state.key && preview.seats" class="mr-1"
              >— {{ preview.seats.taken }} از {{ preview.seats.capacity }} نفر</span
            >
          </div>
          <div class="caption grey--text mt-3">
            این فهرست فقط نشان می‌دهد. برای تغییر:
            <a href="#" @click.prevent="tab = 0">تب «اطلاعات و زمان‌بندی» ← «وضعیت ثبت‌نام»</a>
            (مثلاً «پیش‌ثبت‌نام دوره‌ی بعد» برای کلاسی که تاریخش گذشته)، بعد ذخیره.
          </div>
        </section>

        <section v-if="preview" class="cw__card">
          <div class="pa-4 pb-2"><h3>پیش‌نمایش کارت</h3></div>
          <div class="ip-card">
            <div
              :style="preview.card_image ? { backgroundImage: `url(${preview.card_image})` } : {}"
              class="ip-card__img"
            />
            <div class="ip-card__b">
              <div v-if="preview.big">
                <b class="ip-card__day">{{ preview.big.top }}</b>
                <span class="grey--text"
                  >{{ preview.big.bottom }}
                  <template v-if="preview.first_date">· {{ preview.first_date.weekday }}</template></span
                >
              </div>
              <div class="font-weight-bold my-1">{{ preview.title }}</div>
              <div class="caption grey--text">
                <span v-if="preview.location">📍 {{ preview.location }}</span>
                <span v-if="preview.price.label"> · {{ preview.price.label }}</span>
              </div>
              <v-chip class="mt-2" :color="colors[preview.state.key]" dark x-small>{{ preview.state.label }}</v-chip>
            </div>
          </div>
        </section>
        <GuidePanel v-if="!guideOff" :guide="guide" class="cw__guide" @close="guideOff = true" />
      </aside>
    </div>

    <LocationsDialog v-model="flag.locations" @changed="fetchLocations" />
  </div>
  <div v-else class="pa-10 text-center"><v-progress-circular color="primary" indeterminate /></div>
</template>

<script>
import datePicker from 'vue-persian-datetime-picker';
import { IN_PERSON, IN_PERSON_LOCATION } from '~/api';
import { KINDS, MODES, STATE_COLORS, TOPICS, emptyClass, JALALI_MONTHS, MINI_GROUPS } from '~/utils/in-person';
import PeopleGroups from '~/components/in-person/PeopleGroups';
import { SITE_BASE } from '~/utils/form-builder';
import MediaInput from '~/components/in-person/MediaInput';
import ListEditor from '~/components/in-person/ListEditor';
import GalleryEditor from '~/components/in-person/GalleryEditor';
import FormPicker from '~/components/in-person/FormPicker';
import LocationsDialog from '~/components/in-person/LocationsDialog';
import TeacherPicker from '~/components/in-person/TeacherPicker';
import GuidePanel from '~/components/panel/GuidePanel';
import CohortPanel from '~/components/in-person/CohortPanel';

const TAB_KEYS = ['info', 'register', 'content', 'media', 'seo'];
// راهنمای کنار هر تب (کدام بخش سایت)
const TAB_GUIDE = {
  info: {
    hl: ['calendar', 'cards'],
    where: 'کارت کلاس، تقویم صفحه‌ی حضوری‌ها و بالای صفحه‌ی همین کلاس.',
    changes: ['تاریخ و ساعت جلسه‌ها', 'موضوع (صفحه‌ی موضوع در سایت)', 'ظرفیت، مهلت و محل', 'مدرس'],
    note: 'وضعیت کلاس (باز، رو به اتمام، تکمیل) از تاریخ‌ها و پرداخت‌های فرم خودکار حساب می‌شود.'
  },
  register: {
    hl: ['cards'],
    where: 'دکمه‌ی ثبت‌نام کارت و صفحه‌ی کلاس.',
    note: 'قیمت از تنظیمات پرداخت همان فرم می‌آید؛ کلاس بدون فرم «ثبت‌نام به‌زودی» نشان می‌دهد.'
  },
  content: { hl: [], where: 'بخش‌های صفحه‌ی خود کلاس: برای چه کسانی، سرفصل، ویژگی‌ها، مدرس و سؤالات.' },
  media: {
    hl: ['cards', 'videos'],
    where: 'پوستر روی کارت، تقویم و بالای صفحه‌ی کلاس؛ گالری و ویدیوها پایین صفحه‌ی کلاس.',
    sizes: ['پوستر مربع ۱۰۸۰×۱۰۸۰']
  },
  seo: { hl: [], where: 'در نتیجه‌ی جستجوی گوگل و پیش‌نمایش لینک در شبکه‌های اجتماعی.' }
};

export default {
  components: {
    CohortPanel,
    datePicker,
    MediaInput,
    ListEditor,
    GalleryEditor,
    FormPicker,
    LocationsDialog,
    GuidePanel,
    TeacherPicker,
    PeopleGroups
  },
  data: () => ({
    model: null,
    preview: null,
    tab: 0,
    guideOff: false,
    locations: [],
    flag: { saving: false, locations: false },
    // «فقط ماه برگزاری»: picked Jalali month / year
    monthPick: { m: null, y: null },
    kinds: KINDS,
    topics: TOPICS,
    modes: MODES,
    colors: STATE_COLORS,
    site: SITE_BASE,
    formats: [
      { value: 'in_person', text: 'حضوری' },
      { value: 'online', text: 'آنلاین زنده' }
    ],
    stateSteps: [
      { key: 'next', text: 'پیش‌ثبت‌نام دوره‌ی بعد' },
      { key: 'pre', text: 'پیش‌ثبت‌نام' },
      { key: 'early', text: 'ثبت‌نام زودهنگام' },
      { key: 'open', text: 'ثبت‌نام باز' },
      { key: 'few', text: 'ظرفیت رو به اتمام' },
      { key: 'full', text: 'تکمیل ظرفیت' },
      { key: 'closed', text: 'ثبت‌نام بسته شد' },
      { key: 'running', text: 'در حال برگزاری' },
      { key: 'done', text: 'برگزار شد (آرشیو)' }
    ]
  }),
  head() {
    return { title: this.model ? this.model.title : 'کلاس حضوری' };
  },
  computed: {
    tabList() {
      const m = this.model;
      return [
        { key: 'info', title: 'اطلاعات و زمان‌بندی' },
        { key: 'register', title: 'ثبت‌نام و فرم', dot: !m.form_id && !m.register_url },
        { key: 'content', title: 'محتوای صفحه' },
        { key: 'media', title: 'عکس‌ها و ویدیوها', dot: !m.card_image },
        { key: 'seo', title: 'سئو' },
        { key: 'cohort', title: 'کلاس آنلاین دانشجوها' }
      ];
    },
    monthItems() {
      return JALALI_MONTHS.map((t, i) => ({ text: t, value: i + 1 }));
    },
    // this Jalali year and the next two
    yearItems() {
      const y = Number(
        new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn', { year: 'numeric' }).format(new Date()).replace(/\D/g, '')
      );
      return [y, y + 1, y + 2].map((v) => ({ text: this.fa(v), value: v }));
    },
    monthLabel() {
      const p = this.monthPick;
      return p.m && p.y ? `${JALALI_MONTHS[p.m - 1]} ${this.fa(p.y)}` : 'ماه و سال';
    },
    metaLine() {
      const m = this.model;
      const out = [];
      const k = this.kinds.find((x) => x.value === m.kind);
      if (k) out.push(k.text);
      const t = this.topics.find((x) => x.value === m.topic);
      if (t) out.push(t.text);
      const n = (m.sessions || []).filter((x) => x.date).length;
      if (n) out.push(`${this.fa(n)} جلسه`);
      if (this.preview && this.preview.location) out.push(this.preview.location);
      return out;
    },
    ready() {
      const m = this.model;
      return [
        { t: 'عنوان و آدرس صفحه', ok: !!(m.title && m.slug), tab: 0 },
        { t: 'موضوع', ok: !!m.topic, tab: 0 },
        {
          t: 'تاریخ جلسه‌ها',
          ok: m.date_mode === 'month' ? !!m.month : (m.sessions || []).some((x) => x.date),
          tab: 0
        },
        { t: 'محل برگزاری', ok: !!(m.location_id || (m.location_text || '').trim()), tab: 0 },
        { t: 'مدرس', ok: (m.teachers || []).some((x) => (x.name || '').trim()), tab: 0 },
        { t: 'فرم ثبت‌نام', ok: !!(m.form_id || m.register_url), tab: 1 },
        { t: 'توضیح کوتاه', ok: !!(m.summary || '').trim(), tab: 0 },
        { t: 'پوستر مربعی', ok: !!m.card_image, tab: 3 },
        { t: 'گالری و ویدیوی نظرات (اختیاری)', ok: (m.gallery || []).length > 0, optional: true, tab: 3 }
      ];
    },
    readyCount() {
      return this.ready.filter((r) => r.ok).length;
    },
    guide() {
      const g = TAB_GUIDE[this.tabList[this.tab].key] || {};
      return { sketch: 'inperson', url: this.model.slug ? '/in-person/' + this.model.slug : '', ...g };
    },
    priceLine() {
      const p = this.model.form && this.model.form.payment;
      if (!p || !p.enabled) return 'پرداخت این فرم خاموش است';
      let s = this.toCurrency(p.price) + ' تومان';
      if (p.two_stage) s += ' · دومرحله‌ای';
      return s;
    }
  },
  watch: {
    '$route.query.tab'() {
      this.tab = this.tabFromQuery();
    },
    // مینی‌مستر: «اساتید مهمان» و «اعضای پنل» آماده
    'model.kind'(k) {
      if (k === 'mini' && this.model.content && !(this.model.content.people_groups || []).length)
        this.model.content.people_groups = MINI_GROUPS();
    }
  },
  created() {
    this.tab = this.tabFromQuery();
    this.fetch();
    this.fetchLocations();
  },
  methods: {
    fa(n) {
      return Number(n).toLocaleString('fa-IR');
    },
    tabFromQuery() {
      const i = TAB_KEYS.indexOf(this.$route.query.tab);
      return i < 0 ? 0 : i;
    },
    setTab(i) {
      this.tab = i;
      const key = TAB_KEYS[i];
      if ((this.$route.query.tab || 'info') !== key)
        this.$router.replace({ query: { ...this.$route.query, tab: i ? key : undefined } });
    },
    pair(a, b) {
      return [
        { key: 'title', label: a },
        { key: 'desc', label: b }
      ];
    },
    normalize(d) {
      const m = Object.assign(emptyClass(), d);
      m.content = Object.assign(emptyClass().content, d.content || {});
      if (!Array.isArray(m.content.people_groups)) m.content.people_groups = [];
      if (m.kind === 'mini' && !m.content.people_groups.length) m.content.people_groups = MINI_GROUPS();
      m.seo = Object.assign({ title: '', description: '' }, d.seo || {});
      // «برای چه کسانی»: متن ساده یا {text, image} ← در ویرایشگر همیشه {text, image}
      m.content.for_whom = (m.content.for_whom || []).map((x) =>
        typeof x === 'string' ? { text: x, image: '' } : { text: x.text || '', image: x.image || '' }
      );
      ['teachers', 'gallery', 'testimonials', 'sessions'].forEach((k) => (m[k] = m[k] || []));
      m.date_mode = m.date_mode || 'days';
      const mm = /^(\d{4})-(\d{2})$/.exec(m.month || '');
      this.monthPick = mm ? { y: Number(mm[1]), m: Number(mm[2]) } : { m: null, y: null };
      return m;
    },
    async fetch() {
      try {
        const { data } = await this.$axios.$get(IN_PERSON(this.$route.query.id));
        this.model = this.normalize(data);
        this.preview = data.preview;
      } catch (e) {
        this.errorHandler(e);
      }
    },
    async fetchLocations() {
      try {
        this.locations = (await this.$axios.$get(IN_PERSON_LOCATION())).data;
      } catch (e) {}
    },
    addSession() {
      this.model.sessions.push({ date: null, start_time: '', end_time: '', title: '' });
    },
    repeatWeekly() {
      const last = this.model.sessions[this.model.sessions.length - 1];
      if (!last.date) return;
      const d = new Date(last.date + 'T00:00:00');
      d.setDate(d.getDate() + 7);
      const iso =
        d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      this.model.sessions.push({ ...last, date: iso, title: '' });
    },
    async save() {
      this.flag.saving = true;
      try {
        const body = { ...this.model };
        [
          'form',
          'consult_form',
          'preview',
          'cover_image_url',
          'card_image_url',
          'intro_video_url',
          'gallery_urls',
          'id',
          'wp_id',
          'wp_slug'
        ].forEach((k) => delete body[k]);
        body.sessions = this.model.sessions.filter((s) => s.date);
        if (body.date_mode === 'month') {
          if (!this.monthPick.m || !this.monthPick.y) {
            this.$toast.error('ماه و سال برگزاری را انتخاب کنید');
            this.flag.saving = false;
            return;
          }
          body.month = `${this.monthPick.y}-${String(this.monthPick.m).padStart(2, '0')}`;
        }
        body.content = {
          ...this.model.content,
          for_whom: this.model.content.for_whom
            .filter((x) => (x.text || '').trim())
            .map((x) => (x.image ? { text: x.text, image: x.image } : x.text))
        };
        if (body.capacity === '') body.capacity = null;
        const { data } = await this.$axios.$put(IN_PERSON(this.model.id), body);
        this.model = this.normalize(data);
        this.preview = data.preview;
        this.$toast.success('ذخیره شد');
      } catch (e) {
        this.errorHandler(e);
      }
      this.flag.saving = false;
    }
  }
};
</script>

<style lang="scss" scoped>
@import '~/assets/scss/workspace';
</style>

<style scoped>
.v-chip.v-chip.v-chip--outlined.ip-chip-on {
  background: #111 !important;
  border-color: #111 !important;
  color: #fff !important;
}
.ip-form {
  display: flex;
  align-items: center;
  gap: 12px;
  border: 1.5px solid #3ad4a7;
  background: #f0fbf7;
  border-radius: 14px;
  padding: 12px;
}
.ip-form__ic {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: #111;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  flex: none;
}
.ip-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  display: inline-block;
}
.ip-card__img {
  height: 180px;
  background: linear-gradient(160deg, #e6dccd, #b49c80) center/cover;
}
.ip-card__b {
  background: #151515;
  color: #fff;
  padding: 14px 16px 18px;
}
.ip-card__day {
  font-size: 26px;
}
.ip-teacher {
  border: 1px solid #eee;
  border-radius: 14px;
  padding: 10px;
}
.ip-google {
  border: 1px solid #eee;
  border-radius: 12px;
  padding: 14px;
}
.ip-google__t {
  color: #1a0dab;
  font-size: 17px;
}
</style>
