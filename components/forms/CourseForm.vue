<template>
  <div>
    <v-card class="pa-6 rounded-b-0">
      <h3>
        <span v-if="editMode">
          <span>ویرایش دوره</span>
          <span class="font-weight-regular">{{ data.header_title }}</span>
        </span>
        <span v-else>ثبت دوره جدید</span>
      </h3>
    </v-card>
    <v-form v-model="flag.isValid" @submit.prevent="onSubmit">
      <v-stepper v-model="step" class="rounded-b-xl rounded-t-0">
        <v-stepper-header>
          <v-stepper-step editable step="1">
            <span>اطلاعات پایه</span>
          </v-stepper-step>
          <v-divider />
          <v-stepper-step editable step="2">
            <span>تصاویر</span>
          </v-stepper-step>
          <v-divider />
          <v-stepper-step editable step="3">
            <span>سطح و دسته‌بندی</span>
          </v-stepper-step>
          <v-divider />
          <v-stepper-step editable step="4">
            <span>سوالات متداول</span>
          </v-stepper-step>
          <v-divider />
          <v-stepper-step editable step="5">
            <span>تکمیلی و پایان</span>
          </v-stepper-step>
          <v-divider />
        </v-stepper-header>

        <v-stepper-items>
          <v-stepper-content step="1">
            <v-subheader class="font-weight-bold">بخش تیتر</v-subheader>
            <v-row dense>
              <v-col cols="12" md="6">
                <v-row dense>
                  <v-col cols="12">
                    <v-text-field
                      v-model="model.header_title"
                      :rules="[(v) => !!v || 'تیتر الزامیست']"
                      hide-details="auto"
                      label="عنوان اصلی دوره"
                      outlined
                    />
                  </v-col>
                  <v-col cols="12">
                    <v-text-field v-model="model.meta_title" hide-details="auto" label="متای عنوان" outlined />
                  </v-col>
                  <v-col cols="12">
                    <v-text-field
                      v-model="model.seo_title"
                      :rules="[(v) => !!v || 'عنوان صفحه الزامیست']"
                      hide-details="auto"
                      label="عنوان صفحه"
                      outlined
                    />
                  </v-col>
                  <v-col cols="12">
                    <v-text-field
                      v-model="model.en_title"
                      :rules="[(v) => !!v || 'عنوان انگلیسی الزامیست']"
                      class="mb-2"
                      hide-details="auto"
                      label="عنوان انگلیسی"
                      outlined
                    />
                  </v-col>
                </v-row>
              </v-col>
              <v-col cols="12" md="6">
                <v-row dense>
                  <v-col cols="12">
                    <v-textarea
                      v-model="model.header_descriptions"
                      height="185"
                      hide-details="auto"
                      label="توضیحات دوره"
                      outlined
                    />
                  </v-col>
                  <v-col cols="12">
                    <v-text-field
                      v-model="model.meta_desc"
                      :rules="[(v) => !!v || 'متای توضیحات الزامیست']"
                      hide-details="auto"
                      label="متای توضیحات"
                      outlined
                    />
                  </v-col>
                </v-row>
              </v-col>
            </v-row>
            <v-subheader class="font-weight-bold">بخش محتوا</v-subheader>
            <v-row dense>
              <v-col cols="12" md="6">
                <v-text-field
                  v-model="model.content_title"
                  :rules="[(v) => !!v || 'عنوان محتوا الزامیست']"
                  hide-details="auto"
                  label="عنوان محتوا"
                  outlined
                />
              </v-col>
              <!--              <v-col cols="12" md="6">-->
              <!--                <v-text-field v-model="model.syllabus_title" hide-details="auto" label="عنوان سرفصل دروس" outlined />-->
              <!--              </v-col>-->
              <v-col cols="12" md="6">
                <v-textarea
                  v-model="model.content_descriptions"
                  height="120"
                  hide-details="auto"
                  label="توضیحات محتوا"
                  outlined
                />
              </v-col>
              <v-col cols="12" md="6">
                <v-textarea
                  v-model="model.syllabus_descriptions"
                  height="120"
                  hide-details="auto"
                  label="توضیحات سرفصل دروس"
                  outlined
                />
              </v-col>
              <v-col cols="12" md="6">
                <v-text-field
                  v-model="model.intro_video_arvan_uuid"
                  hide-details="auto"
                  label="UUID ویدئوی آروان"
                  outlined
                />
              </v-col>
              <v-col cols="12" md="6">
                <v-text-field
                  v-model="model.certification_desc"
                  hide-details="auto"
                  label="نام فارسی گواهینامه"
                  outlined
                />
              </v-col>
            </v-row>
            <div class="d-flex align-center justify-end mt-4">
              <v-btn class="px-8" color="primary" depressed rounded @click="step++">
                <span>مرحله بعد</span>
                <v-icon>mdi-chevron-left</v-icon>
              </v-btn>
            </div>
          </v-stepper-content>
          <v-stepper-content step="2">
            <v-row dense>
              <v-col cols="12" md="8">
                <ImageField
                  v-model="model.header_media"
                  :image-path="model.header_media ? model.header_media : null"
                  form-data="header_media"
                  height="120"
                  media-action="courseHeader"
                  required
                  title="تصویر تیتر"
                  @change="mediaChange.header_media = true"
                />
                <v-text-field
                  v-model="model.meta_header_media"
                  :rules="[(v) => !!v || 'متای تصویر بندانگشتی الزامیست']"
                  class="mt-2"
                  dense
                  label="متای تصویر تیتر"
                  outlined
                />
                <ImageField
                  v-model="model.thumbnail_media"
                  :image-path="model.thumbnail_media ? model.thumbnail_media : null"
                  class="mt-4"
                  form-data="thumbnail"
                  height="120"
                  media-action="courseThumbnail"
                  required
                  title="تصویر بندانگشتی"
                  @change="mediaChange.thumbnail_media = true"
                />
                <v-text-field
                  v-model="model.meta_thumbnail_media"
                  :rules="[(v) => !!v || 'متای تصویر بندانگشتی الزامیست']"
                  class="mt-2"
                  dense
                  label="متای تصویر بندانگشتی"
                  outlined
                />
                <ImageField
                  v-model="model.content_media"
                  :image-path="model.content_media ? model.content_media : null"
                  class="mt-4"
                  form-data="content_media"
                  height="120"
                  media-action="courseContent"
                  required
                  title="تصویر محتوا"
                  @change="mediaChange.content_media = true"
                />
                <v-text-field
                  v-model="model.meta_content_media"
                  :rules="[(v) => !!v || 'متای تصویر محتوا الزامیست']"
                  class="mt-2"
                  dense
                  label="متای تصویر محتوا"
                  outlined
                />
              </v-col>
              <v-col cols="12" md="4">
                <ImageField
                  v-model="model.mobile_header_media"
                  :image-path="model.mobile_header_media ? model.mobile_header_media : null"
                  form-data="mobile_header_media"
                  height="120"
                  media-action="courseHeaderMobile"
                  title="تصویر موبایل تیتر"
                  @change="mediaChange.mobile_header_media = true"
                />
                <v-text-field
                  v-model="model.meta_mobile_header_media"
                  :rules="[(v) => !!v || 'متای تصویر موبایل تیتر الزامیست']"
                  class="mt-2"
                  dense
                  label="متای تصویر موبایل تیتر"
                  outlined
                />
                <ImageField
                  v-model="model.mobile_thumbnail_media"
                  :image-path="model.mobile_thumbnail_media ? model.mobile_thumbnail_media : null"
                  class="mt-4"
                  form-data="mobile_thumbnail"
                  height="120"
                  media-action="courseThumbnailMobile"
                  title="تصویر موبایل بندانگشتی"
                  @change="mediaChange.mobile_thumbnail_media = true"
                />
                <v-text-field
                  v-model="model.meta_mobile_thumbnail_media"
                  :rules="[(v) => !!v || 'متای تصویر موبایل بندانگشتی الزامیست']"
                  class="mt-2"
                  dense
                  label="متای تصویر موبایل بندانگشتی"
                  outlined
                />
                <ImageField
                  v-model="model.mobile_content_media"
                  :image-path="model.mobile_content_media ? model.mobile_content_media : null"
                  class="mt-4"
                  form-data="mobile_content_media"
                  height="120"
                  media-action="courseContentMobile"
                  title="تصویر موبایل محتوا"
                  @change="mediaChange.mobile_content_media = true"
                />
                <v-text-field
                  v-model="model.meta_mobile_content_media"
                  :rules="[(v) => !!v || 'متای تصویر موبایل محتوا الزامیست']"
                  class="mt-2"
                  dense
                  label="متای تصویر موبایل محتوا"
                  outlined
                />
              </v-col>
              <v-col cols="12" md="4">
                <ImageField
                  v-model="model.syllabus_media"
                  :image-path="model.syllabus_media ? model.syllabus_media : null"
                  form-data="syllabus_media"
                  height="120"
                  media-action="courseSyllabusMedia"
                  required
                  title="تصویر سرفصل دروس"
                  @change="mediaChange.syllabus_media = true"
                />
                <v-text-field
                  v-model="model.meta_syllabus_media"
                  :rules="[(v) => !!v || 'متای تصویر سرفصل دروس الزامیست']"
                  class="mt-2"
                  dense
                  label="متای تصویر سرفصل دروس"
                  outlined
                />
              </v-col>
              <v-col cols="12" md="4">
                <ImageField
                  v-model="model.syllabus_file"
                  :image-path="model.syllabus_file ? model.syllabus_file : null"
                  form-data="syllabus_file"
                  height="170"
                  media-action="courseSyllabusFile"
                  pdf
                  required
                  title="فایل سرفصل دروس"
                  @change="mediaChange.syllabus_file = true"
                />
              </v-col>
              <v-col cols="12" md="4">
                <ImageField
                  v-model="model.certificate_by_media"
                  :image-path="model.certificate_by_media ? model.certificate_by_media : null"
                  form-data="certificate_by"
                  height="170"
                  media-action="courseCertificateBy"
                  required
                  title="تصویر مدرک"
                  @change="mediaChange.certificate_by_media = true"
                />
              </v-col>
            </v-row>
            <div class="d-flex align-center justify-end mt-4">
              <v-btn class="ml-2" outlined rounded @click="step--">
                <v-icon>mdi-chevron-right</v-icon>
                <span>مرحله قبل</span>
              </v-btn>
              <v-btn class="px-8" color="primary" depressed rounded @click="step++">
                <span>مرحله بعد</span>
                <v-icon>mdi-chevron-left</v-icon>
              </v-btn>
            </div>
          </v-stepper-content>
          <v-stepper-content step="3">
            <v-row dense>
              <v-col cols="12" md="8">
                <v-select
                  v-model="model.level"
                  :items="$store.state.course.levels"
                  :rules="[(v) => !!v || 'انتخاب سطح دوره']"
                  hide-details="auto"
                  label="سطح دوره"
                  outlined
                />
              </v-col>
              <v-col cols="12" md="4">
                <v-text-field
                  v-model="model.available_period_day"
                  hide-details="auto"
                  label="مدت دوره"
                  outlined
                  suffix="روز"
                />
              </v-col>
              <v-col cols="12" md="8">
                <v-autocomplete
                  v-model="model.category_id"
                  :items="categories"
                  :loading="flag.categoryLoading"
                  :search-input.sync="searchCategory"
                  flat
                  item-text="title"
                  item-value="id"
                  label="جستجوی دسته"
                  outlined
                  @keyup="getCategories"
                />
              </v-col>
              <v-col cols="12" md="4">
                <v-text-field
                  v-model="model.order"
                  hide-details="auto"
                  label="اولیت دوره"
                  min="0"
                  outlined
                  type="number"
                />
              </v-col>
              <v-col cols="12" md="4">
                <v-switch v-model="model.university_access" class="mt-0" inset>
                  <template #label>
                    <span class="ml-2">دسترسی دانشگاه؟</span>
                    <strong>{{ model.university_access ? 'بله' : 'خیر' }}</strong>
                  </template>
                </v-switch>
              </v-col>
              <v-col cols="12" md="4">
                <v-switch v-model="model.show_price" class="mt-0" inset>
                  <template #label>
                    <span class="ml-2">نمایش قیمت؟</span>
                    <strong>{{ model.show_price ? 'بله' : 'خیر' }}</strong>
                  </template>
                </v-switch>
              </v-col>
              <v-col cols="12" md="4">
                <v-switch v-model="model.is_published" class="mt-0" inset>
                  <template #label>
                    <span class="ml-2">انتشار یابد؟</span>
                    <strong>{{ model.is_published ? 'بله' : 'خیر' }}</strong>
                  </template>
                </v-switch>
              </v-col>
            </v-row>
            <div class="d-flex align-center justify-end mt-4">
              <v-btn class="ml-2" outlined rounded @click="step--">
                <v-icon>mdi-chevron-right</v-icon>
                <span>مرحله قبل</span>
              </v-btn>
              <v-btn class="px-8" color="primary" depressed rounded @click="step++">
                <span>مرحله بعد</span>
                <v-icon>mdi-chevron-left</v-icon>
              </v-btn>
            </div>
          </v-stepper-content>
          <v-stepper-content step="4">
            <v-row class="mb-5" dense>
              <v-col lg="4">
                <h4 class="mb-4">سوالات انتخاب شده</h4>

                <div v-if="model.faqs.length === 0" class="grey--text f-12">سوالی انتخاب نشده است</div>

                <div v-for="(fa, index) in model.faqs" :key="index" class="mb-2 d-flex align-center">
                  <span>{{ index + 1 }}- {{ fa.question }}</span>
                  <v-spacer></v-spacer>
                  <v-btn v-tippy color="error" content="حذف" icon @click="removeFAQ(index)">
                    <v-icon>mdi-trash-can-outline</v-icon>
                  </v-btn>
                </div>
              </v-col>
              <v-col lg="8">
                <Faq @update="selectFAQ" />
              </v-col>
            </v-row>

            <div class="d-flex align-center justify-end mt-4">
              <v-btn class="ml-2" outlined rounded @click="step--">
                <v-icon>mdi-chevron-right</v-icon>
                <span>مرحله قبل</span>
              </v-btn>
              <v-btn class="px-8" color="primary" depressed rounded @click="step++">
                <span>مرحله بعد</span>
                <v-icon>mdi-chevron-left</v-icon>
              </v-btn>
            </div>
          </v-stepper-content>
          <v-stepper-content step="5">
            <div class="pa-2">
              <v-expansion-panels focusable inset multiple>
                <v-expansion-panel>
                  <v-expansion-panel-header>باکس سوال‌ها</v-expansion-panel-header>
                  <v-expansion-panel-content>
                    <div class="d-flex flex-column mt-4">
                      <QuestionBoxAutocomplete
                        v-for="(item, index) in model.question_boxes"
                        :key="index"
                        v-model="model.question_boxes[index]"
                        :editMode="editMode"
                        :source="item"
                        class="mb-3"
                        @minus="removeQuestion(index)"
                        @valid="question_boxes[index] = $event"
                      />
                      <v-btn class="mt-4" color="accent" outlined rounded @click="addQuestion">
                        <v-icon class="ml-1">mdi-plus-circle</v-icon>
                        <span>افزودن باکس سوال</span>
                      </v-btn>
                    </div>
                  </v-expansion-panel-content>
                </v-expansion-panel>

                <v-expansion-panel>
                  <v-expansion-panel-header> تگ‌ها</v-expansion-panel-header>
                  <v-expansion-panel-content>
                    <div class="d-flex flex-column mt-4">
                      <TagAutocomplete
                        v-for="(item, index) in model.tags"
                        :key="index"
                        v-model="model.tags[index]"
                        :editMode="editMode"
                        :source="item"
                        class="mb-3"
                        @minus="removeTag(index)"
                        @valid="tagValidations[index] = $event"
                      />
                      <v-btn class="mt-4" color="accent" outlined rounded @click="addTag">
                        <v-icon class="ml-1">mdi-plus-circle</v-icon>
                        <span>افزودن تگ</span>
                      </v-btn>
                    </div>
                  </v-expansion-panel-content>
                </v-expansion-panel>

                <v-expansion-panel>
                  <v-expansion-panel-header> ویژگی‌ها</v-expansion-panel-header>
                  <v-expansion-panel-content>
                    <div class="d-flex flex-column mt-4">
                      <PropertyAutocomplete
                        v-for="(item, index) in model.properties"
                        :id="`properties-${index}`"
                        :key="`properties-${index}`"
                        v-model="model.properties[index]"
                        :editMode="editMode"
                        :source="item"
                        class="mb-3"
                        name="PropertyAutocomplete"
                        @minus="removeProperty(index)"
                        @valid="propertyValidations[index] = $event"
                      />
                      <v-btn class="mt-4" color="accent" outlined rounded @click="addProperty">
                        <v-icon class="ml-1">mdi-plus-circle</v-icon>
                        <span>افزودن ویژگی</span>
                      </v-btn>
                    </div>
                  </v-expansion-panel-content>
                </v-expansion-panel>

                <v-expansion-panel>
                  <v-expansion-panel-header> اساتید</v-expansion-panel-header>
                  <v-expansion-panel-content>
                    <div class="d-flex flex-column mt-4">
                      <TeacherAutocomplete
                        v-for="(teacher, index) in model.teachers"
                        :key="index"
                        v-model="model.teachers[index]"
                        :editMode="editMode"
                        :teacher="teacher"
                        class="mb-3"
                        @minus="removeTeacher(index)"
                        @valid="teacherValidations[index] = $event"
                      />
                      <v-btn class="mt-4" color="accent" outlined rounded @click="addTeacher">
                        <v-icon class="ml-1">mdi-plus-circle</v-icon>
                        <span>افزودن استاد</span>
                      </v-btn>
                    </div>
                  </v-expansion-panel-content>
                </v-expansion-panel>

                <v-expansion-panel>
                  <v-expansion-panel-header> پیش‌نیازها</v-expansion-panel-header>
                  <v-expansion-panel-content>
                    <div class="d-flex flex-column mt-4">
                      <PrerequisiteAutocomplete
                        v-for="(prerequisite, index) in model.prerequisites"
                        :key="index"
                        v-model="model.prerequisites[index]"
                        :editMode="editMode"
                        :source="prerequisite"
                        class="mb-3"
                        @minus="removePrerequisite(index)"
                        @valid="prerequisiteValidations[index] = $event"
                      />
                      <v-btn class="mt-4" color="accent" outlined rounded @click="addPrerequisite">
                        <v-icon class="ml-1">mdi-plus-circle</v-icon>
                        <span>افزودن پیش نیاز</span>
                      </v-btn>
                    </div>
                  </v-expansion-panel-content>
                </v-expansion-panel>

                <v-expansion-panel>
                  <v-expansion-panel-header> فصل‌ها</v-expansion-panel-header>
                  <v-expansion-panel-content>
                    <div class="d-flex flex-column mt-4">
                      <template v-if="!flag.isRemoving">
                        <SeasonAutocomplete
                          v-for="(season, index) in model.seasons"
                          :key="index"
                          v-model="model.seasons[index]"
                          :editMode="editMode"
                          :source="season"
                          class="mb-3"
                          @minus="removeSeason(index)"
                          @valid="seasonValidations[index] = $event"
                        />
                      </template>

                      <v-btn class="mt-4" color="accent" outlined rounded @click="addSeason">
                        <v-icon class="ml-1">mdi-plus-circle</v-icon>
                        <span>افزودن فصل</span>
                      </v-btn>
                    </div>
                  </v-expansion-panel-content>
                </v-expansion-panel>
              </v-expansion-panels>
            </div>
            <div class="d-flex align-center justify-end mt-4">
              <v-btn class="ml-2" outlined rounded @click="step--">
                <v-icon>mdi-chevron-right</v-icon>
                <span>مرحله قبل</span>
              </v-btn>
              <v-btn :loading="flag.loading" class="px-8" color="accent" depressed large rounded @click="onSubmit">
                <v-icon class="ml-1">mdi-check</v-icon>
                <span>ثبت نهایی</span>
              </v-btn>
            </div>
          </v-stepper-content>
        </v-stepper-items>
      </v-stepper>
    </v-form>
  </div>
</template>

<script>
import ImageField from '~/components/shared/ImageField';
import CategoryMixin from '~/utils/category.mixin';
import TeacherAutocomplete from '~/components/shared/TeacherAutocomplete';
import TagAutocomplete from '~/components/shared/TagAutocomplete';
import PropertyAutocomplete from '~/components/shared/PropertyAutocomplete';
import PrerequisiteAutocomplete from '~/components/shared/PrerequisiteAutocomplete';
import SeasonAutocomplete from '~/components/shared/SeasonAutocomplete';
import Faq from '~/components/faq';
import QuestionBoxAutocomplete from '~/components/shared/QuestionBoxAutocomplete';

export default {
  components: {
    QuestionBoxAutocomplete,
    Faq,
    SeasonAutocomplete,
    PrerequisiteAutocomplete,
    PropertyAutocomplete,
    TagAutocomplete,
    TeacherAutocomplete,
    ImageField
  },
  mixins: [CategoryMixin],
  props: {
    data: {
      type: Object,
      default: null
    },
    editMode: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      step: 1,
      flag: {
        isValid: true,
        loading: false,
        isRemoving: false
      },
      mediaChange: {
        header_media: false,
        thumbnail_media: false,
        content_media: false,
        mobile_header_media: false,
        mobile_thumbnail_media: false,
        mobile_content_media: false,
        syllabus_media: false,
        syllabus_file: false,
        certificate_by_media: false
      },
      model: {
        header_title: '',
        meta_title: '',
        seo_title: '',
        header_descriptions: '',
        meta_desc: '',
        content_title: '',
        content_descriptions: '',
        intro_video_arvan_uuid: '',
        certification_desc: '',
        syllabus_title: '#',
        syllabus_descriptions: '',

        header_media: '',
        meta_header_media: '',
        mobile_header_media: '',
        meta_mobile_header_media: '',
        thumbnail_media: '',
        meta_thumbnail_media: '',
        mobile_thumbnail_media: '',
        meta_mobile_thumbnail_media: '',
        content_media: '',
        meta_content_media: '',
        mobile_content_media: '',
        meta_mobile_content_media: '',
        syllabus_media: '',
        meta_syllabus_media: '',
        syllabus_file: '',
        certificate_by_media: '',

        level: null,
        available_period_day: 90,
        category_id: null,
        order: 1,
        is_published: false,
        show_price: false,
        university_access: false,

        tags: [],
        faqs: [],
        seasons: [],
        teachers: [],
        properties: [],
        prerequisites: [],
        question_boxes: []
      },
      question_boxes: [],
      tagValidations: [],
      seasonValidations: [],
      teacherValidations: [],
      propertyValidations: [],
      prerequisiteValidations: []
    };
  },
  computed: {
    isValidate() {
      return (
        this.flag.isValid &&
        this.teacherValidations.every(Boolean) &&
        this.propertyValidations.every(Boolean) &&
        this.prerequisiteValidations.every(Boolean) &&
        this.tagValidations.every(Boolean)
      );
    }
  },
  created() {
    if (this.editMode) {
      this.model = JSON.parse(JSON.stringify(this.data));
    }
  },
  methods: {
    removeFAQ(index) {
      const results = [...this.model.faqs];
      this.model.faqs = [];
      results.splice(index, 1);
      this.model.faqs = results;
    },
    selectFAQ(event) {
      const result = this.model.faqs.find((item) => item.faq_id === event.id);
      if (result) {
        this.$toast.clear();
        return this.$toast.info('قدیم انتخاب شده است');
      }

      this.model.faqs.push(event);
    },
    normalizeModel() {
      const body = { ...this.model };
      for (const [key, value] of Object.entries(this.mediaChange)) {
        if (!value && body[key]) {
          body[key] = body[key].split('/').pop();
        }
      }
      if (this.editMode && typeof this.model.category_id === 'object') body.category_id = this.model.category_id.id;
      body.order = this.toEnglishDigit(body.order);
      body.faqs = this.model.faqs.map((item, index) => ({ faq_id: item.id || item.faq_id, order: index + 1 }));
      body.question_boxes = this.model.question_boxes.map((item) => ({
        question_box_id: item.id || item.question_box_id,
        order: item.order,
        position: item.position,
        zoomable: item.zoomable
      }));

      return body;
    },
    async onSubmit() {
      if (!this.model.header_media.length) return this.$toast.error('تصویر تیتر الزامیست');
      if (!this.model.content_media.length) return this.$toast.error('تصویر محتوا الزامیست');
      if (!this.model.thumbnail_media.length) return this.$toast.error('تصویر بندانگشتی الزامیست');
      if (!this.model.mobile_header_media.length) return this.$toast.error('تصویر تیتر موبایل الزامیست');
      if (!this.model.mobile_content_media.length) return this.$toast.error('تصویر محتوا موبایل الزامیست');
      if (!this.model.mobile_thumbnail_media.length) return this.$toast.error('تصویر بندانگشتی موبایل الزامیست');

      try {
        this.flag.loading = true;
        const body = this.normalizeModel();
        if (this.editMode) {
          await this.$store.dispatch('course/update', { id: this.data.id, body });
        } else {
          await this.$store.dispatch('course/add', body);
        }
        this.$toast.success('عملیات با موفقیت انجام شد!');
        this.$emit('done');
        this.$emit('close');
      } catch (e) {
        this.errorHandler(e);
      }
      this.flag.loading = false;
    },
    addTeacher() {
      this.model.teachers.push({ teacher_profile_id: null, order: 1 });
    },
    removeTeacher(index) {
      const result = [...this.model.teachers];
      result.splice(index, 1);

      this.model.teachers = [];
      this.$nextTick(() => {
        this.model.teachers = result;
        this.teacherValidations.splice(index, 1);
      });
    },
    addTag() {
      this.model.tags.push({ tag_id: null, order: 1 });
    },
    removeTag(index) {
      const result = [...this.model.tags];
      result.splice(index, 1);

      this.model.tags = [];
      this.$nextTick(() => {
        this.model.tags = result;
        this.tagValidations.splice(index, 1);
      });
    },
    addQuestion() {
      this.model.question_boxes.push({
        order: 1,
        zoomable: false,
        position: 'down',
        question_box_id: null
      });
    },
    removeQuestion(index) {
      const result = [...this.model.question_boxes];
      result.splice(index, 1);

      this.model.question_boxes = [];
      this.$nextTick(() => {
        this.model.question_boxes = result;
        this.question_boxes.splice(index, 1);
      });
    },
    addProperty() {
      this.model.properties.push({ property_id: null, order: 1 });
    },
    removeProperty(index) {
      const result = [...this.model.properties];
      result.splice(index, 1);

      this.model.properties = [];
      this.$nextTick(() => {
        this.model.properties = result;
        this.propertyValidations.splice(index, 1);
      });
    },
    addPrerequisite() {
      this.model.prerequisites.push({ course_prerequisite_id: null, order: 1 });
    },
    removePrerequisite(index) {
      const result = [...this.model.prerequisites];
      result.splice(index, 1);

      this.model.prerequisites = [];
      this.$nextTick(() => {
        this.model.prerequisites = result;
        this.prerequisiteValidations.splice(index, 1);
      });
    },
    addSeason() {
      this.model.seasons.push({ season_id: null, order: 1 });
    },
    removeSeason(index) {
      const result = [...this.model.seasons];
      result.splice(index, 1);
      this.model.seasons = [];

      this.$nextTick(() => {
        this.model.seasons = result;
        this.seasonValidations.splice(index, 1);
      });
    }
  }
};
</script>

<style scoped></style>
