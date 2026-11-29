<template>
  <v-card class="pa-6">
    <h3 class="mb-6">
      <span v-if="editMode">
        ویرایش
        <strong>{{ data.header_title }}</strong>
      </span>
      <span v-else>ثبت پکیج جدید</span>
    </h3>
    <v-form v-model="flag.isValid" @submit.prevent="submitForm">
      <v-expansion-panels focusable>
        <!-- thumbnail -->
        <v-expansion-panel>
          <v-expansion-panel-header> اولیه</v-expansion-panel-header>
          <v-expansion-panel-content>
            <v-row class="pt-4" dense>
              <v-col cols="12" md="8">
                <ImageField
                  v-model="model.thumbnail_media"
                  :image-path="model.thumbnail_media ? model.thumbnail_media : null"
                  form-data="thumbnail_media"
                  height="120"
                  media-action="packageThumbnail"
                  required
                  title="تصویر بندانگشتی"
                  @change="mediaChange.thumbnail_media = true"
                />
                <v-text-field
                  v-model="model.meta_thumbnail_media"
                  :rules="[(v) => !!v || 'متای تصویر بندانگشتی الزامیست']"
                  class="mt-3"
                  hide-details="auto"
                  label="متای تصویر بندانگشتی"
                  outlined
                />
              </v-col>
              <v-col cols="12" md="4">
                <ImageField
                  v-model="model.mobile_thumbnail_media"
                  :image-path="model.mobile_thumbnail_media ? model.mobile_thumbnail_media : null"
                  form-data="mobile_thumbnail_media"
                  height="120"
                  media-action="packageThumbnailMobile"
                  title="تصویر موبایل بندانگشتی"
                  @change="mediaChange.mobile_thumbnail_media = true"
                />
                <v-text-field
                  v-model="model.meta_mobile_thumbnail_media"
                  :rules="[(v) => !!v || 'متای تصویر موبایل بندانگشتی الزامیست']"
                  class="mt-3"
                  hide-details="auto"
                  label="متای تصویر موبایل بندانگشتی"
                  outlined
                />
              </v-col>
              <v-col cols="12">
                <v-text-field
                  v-model="model.meta_title"
                  :rules="[(v) => !!v || 'متای عنوان پکیج الزامیست']"
                  hide-details="auto"
                  label="متای عنوان"
                  outlined
                />
              </v-col>
              <v-col cols="12">
                <v-textarea
                  v-model="model.meta_desc"
                  :rules="[(v) => !!v || 'متای توضیحات الزامیست']"
                  hide-details="auto"
                  label="متای توضیحات"
                  outlined
                />
              </v-col>
            </v-row>
          </v-expansion-panel-content>
        </v-expansion-panel>
        <!-- header -->
        <v-expansion-panel>
          <v-expansion-panel-header> تیتر</v-expansion-panel-header>
          <v-expansion-panel-content>
            <v-row class="pt-4" dense>
              <v-col cols="12" md="8">
                <ImageField
                  v-model="model.header_media"
                  :image-path="model.header_media ? model.header_media : null"
                  form-data="header_media"
                  height="120"
                  media-action="packageHeader"
                  required
                  title="تصویر تیتر"
                  @change="mediaChange.header_media = true"
                />
                <v-text-field
                  v-model="model.meta_header_media"
                  :rules="[(v) => !!v || 'متای تصویر تیتر الزامیست']"
                  class="mt-3"
                  hide-details="auto"
                  label="متای تصویر تیتر"
                  outlined
                />
              </v-col>
              <v-col cols="12" md="4">
                <ImageField
                  v-model="model.mobile_header_media"
                  :image-path="model.mobile_header_media ? model.mobile_header_media : null"
                  form-data="mobile_header_media"
                  height="120"
                  media-action="packageHeaderMobile"
                  title="تصویر موبایل تیتر"
                  @change="mediaChange.mobile_header_media = true"
                />
                <v-text-field
                  v-model="model.meta_mobile_header_media"
                  :rules="[(v) => !!v || 'متای تصویر موبایل تیتر الزامیست']"
                  class="mt-3"
                  hide-details="auto"
                  label="متای تصویر موبایل تیتر"
                  outlined
                />
              </v-col>
              <v-col cols="12">
                <v-text-field
                  v-model="model.header_title"
                  :rules="[(v) => !!v || 'تیتر الزامیست']"
                  hide-details="auto"
                  label="تیتر"
                  outlined
                />
              </v-col>
              <v-col cols="12" md="6">
                <v-text-field
                  v-model="model.en_title"
                  :rules="[(v) => !!v || 'تیتر انگلیسی الزامیست']"
                  class="mb-2"
                  hide-details="auto"
                  label="تیتر انگلیسی"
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
              <v-col cols="12">
                <v-textarea
                  v-model="model.header_descriptions"
                  :rules="[(v) => !!v || 'توضیحات تیتر الزامیست']"
                  hide-details="auto"
                  label="توضیحات تیتر"
                  outlined
                />
              </v-col>
            </v-row>
          </v-expansion-panel-content>
        </v-expansion-panel>
        <!-- content -->
        <v-expansion-panel>
          <v-expansion-panel-header> محتوا</v-expansion-panel-header>
          <v-expansion-panel-content>
            <v-row class="pt-4" dense>
              <v-col cols="12" md="8">
                <ImageField
                  v-model="model.content_media"
                  :image-path="model.content_media ? model.content_media : null"
                  form-data="content_media"
                  height="120"
                  media-action="packageContent"
                  required
                  title="تصویر محتوا"
                  @change="mediaChange.content_media = true"
                />
                <v-text-field
                  v-model="model.meta_content_media"
                  :rules="[(v) => !!v || 'متای تصویر محتوا الزامیست']"
                  class="mt-3"
                  hide-details="auto"
                  label="متای تصویر محتوا"
                  outlined
                />
              </v-col>
              <v-col cols="12" md="4">
                <ImageField
                  v-model="model.mobile_content_media"
                  :image-path="model.mobile_content_media ? model.mobile_content_media : null"
                  form-data="mobile_content_media"
                  height="120"
                  media-action="packageContentMobile"
                  title="تصویر موبایل محتوا"
                  @change="mediaChange.mobile_content_media = true"
                />
                <v-text-field
                  v-model="model.meta_mobile_content_media"
                  :rules="[(v) => !!v || 'متای تصویر موبایل محتوا الزامیست']"
                  class="mt-3"
                  hide-details="auto"
                  label="متای تصویر موبایل محتوا"
                  outlined
                />
              </v-col>
              <v-col cols="12">
                <v-text-field
                  v-model="model.content_title"
                  :rules="[(v) => !!v || 'محتوا الزامیست']"
                  hide-details="auto"
                  label="عنوان محتوا"
                  outlined
                />
              </v-col>
              <v-col cols="12">
                <v-textarea
                  v-model="model.content_descriptions"
                  :rules="[(v) => !!v || 'توضیحات محتوا الزامیست']"
                  hide-details="auto"
                  label="توضیحات محتوا"
                  outlined
                />
              </v-col>
            </v-row>
          </v-expansion-panel-content>
        </v-expansion-panel>

        <v-expansion-panel>
          <v-expansion-panel-header> تکمیلی</v-expansion-panel-header>
          <v-expansion-panel-content>
            <v-row align="center" class="mt-4" dense>
              <v-col cols="12" md="5">
                <v-text-field
                  v-model="model.seo_title"
                  :rules="[(v) => !!v || 'عنوان صفحه الزامیست']"
                  hide-details="auto"
                  label="عنوان صفحه"
                  outlined
                />
              </v-col>
              <v-col cols="12" md="5">
                <v-text-field
                  v-model="model.intro_video_arvan_uuid"
                  :rules="[(v) => !!v || 'آدرس آروان الزامیست']"
                  class="latin-input"
                  dir="ltr"
                  hide-details="auto"
                  label="آدرس آروان"
                  outlined
                />
              </v-col>
              <v-col cols="12" md="2">
                <v-text-field v-model="model.order" hide-details="auto" label="اولویت" min="0" outlined type="number" />
              </v-col>
              <v-col cols="12" md="4">
                <v-autocomplete
                  v-model="model.category_id"
                  :items="categories"
                  :loading="flag.categoryLoading"
                  :search-input.sync="searchCategory"
                  flat
                  hide-details="auto"
                  item-text="title"
                  item-value="id"
                  label="جستجوی دسته"
                  outlined
                  @keyup="getCategories"
                />
              </v-col>
              <v-col cols="12" md="4">
                <v-text-field
                  v-model="model.available_period_day"
                  hide-details="auto"
                  label="زمان مجاز"
                  outlined
                  suffix="روز"
                  type="tel"
                />
              </v-col>
              <v-col cols="12" md="4">
                <v-text-field
                  v-model="model.discount"
                  hide-details="auto"
                  label="تخفیف"
                  outlined
                  suffix="درصد"
                  type="tel"
                />
              </v-col>
              <v-col cols="12" md="6">
                <v-switch
                  v-model="model.has_degree"
                  :label="`دارای مدرک؟ ${model.has_degree ? 'بله' : 'خیر'}`"
                  class="mt-0"
                  hide-details="auto"
                />
              </v-col>
              <v-col cols="12" md="6">
                <v-switch
                  v-model="model.is_published"
                  :label="`منتشر شود؟ ${model.is_published ? 'بله' : 'خیر'}`"
                  class="mt-0"
                  hide-details
                />
              </v-col>
            </v-row>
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
                @valid="teachersValidations[index] = $event"
              />
              <v-btn class="mt-4" color="accent" outlined rounded @click="addTeacher">
                <v-icon class="ml-1">mdi-plus-circle</v-icon>
                <span>افزودن استاد</span>
              </v-btn>
            </div>
          </v-expansion-panel-content>
        </v-expansion-panel>

        <v-expansion-panel>
          <v-expansion-panel-header> نوع فروش</v-expansion-panel-header>
          <v-expansion-panel-content>
            <div class="d-flex flex-column mt-4">
              <v-textarea v-model="model.sell_type_descriptions" height="90" label="توضیحات نوع فروش" outlined />
              <CourseSellTypeAutocomplete
                v-for="(source, index) in model.course_sell_types"
                :key="index"
                v-model="model.course_sell_types[index]"
                :editMode="editMode"
                :source="source"
                class="mb-3"
                @minus="removeSellType(index)"
                @valid="sellTypeValidations[index] = $event"
              />
              <v-btn class="mt-4" color="accent" outlined rounded @click="addSellType">
                <v-icon class="ml-1">mdi-plus-circle</v-icon>
                <span>افزودن نوع فروش</span>
              </v-btn>
            </div>
          </v-expansion-panel-content>
        </v-expansion-panel>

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
          <v-expansion-panel-header> ویژگی‌ها</v-expansion-panel-header>
          <v-expansion-panel-content>
            <div class="d-flex flex-column mt-4">
              <PropertyAutocomplete
                v-for="(item, index) in model.properties"
                :key="index"
                v-model="model.properties[index]"
                :editMode="editMode"
                :source="item"
                class="mb-3"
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
      </v-expansion-panels>

      <v-divider class="my-6" />
      <div class="d-flex align-center">
        <v-spacer />
        <v-btn class="px-6 ml-2" large rounded text @click="$emit('close')"> انصراف</v-btn>
        <v-btn
          :disabled="!isValidate"
          :loading="flag.loading"
          class="px-12 text-h6"
          color="success"
          depressed
          large
          rounded
          type="submit"
        >
          ثبت
        </v-btn>
      </div>
    </v-form>
  </v-card>
</template>

<script>
import ImageField from '~/components/shared/ImageField';
import CategoryMixin from '~/utils/category.mixin';
import TeacherAutocomplete from '~/components/shared/TeacherAutocomplete';
import CourseSellTypeAutocomplete from '~/components/shared/CourseSellTypeAutocomplete';
import QuestionBoxAutocomplete from '~/components/shared/QuestionBoxAutocomplete';
import PropertyAutocomplete from '~/components/shared/PropertyAutocomplete';

export default {
  components: {
    PropertyAutocomplete,
    QuestionBoxAutocomplete,
    CourseSellTypeAutocomplete,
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
      flag: {
        isValid: false,
        loading: false
      },
      mediaChange: {
        header_media: false,
        mobile_header_media: false,
        content_media: false,
        mobile_content_media: false,
        thumbnail_media: false,
        mobile_thumbnail_media: false
      },
      question_boxes: [],
      teachersValidations: [],
      sellTypeValidations: [],
      propertyValidations: [],

      model: {
        // header
        header_title: '',
        header_descriptions: '',
        header_media: '',
        mobile_header_media: '',
        meta_header_media: '',
        meta_mobile_header_media: '',

        // content
        content_title: '',
        content_descriptions: '',
        content_media: '',
        mobile_content_media: '',
        meta_content_media: '',
        meta_mobile_content_media: '',

        // thumbnail
        thumbnail_media: '',
        mobile_thumbnail_media: '',
        meta_thumbnail_media: '',
        meta_mobile_thumbnail_media: '',

        // other
        meta_title: '',
        en_title: '',
        meta_desc: '',
        order: 1,
        category_id: null,
        intro_video_arvan_uuid: '',
        is_published: true,
        has_degree: false,
        available_period_day: 10,
        discount: null,
        certification_desc: '',
        sell_type_descriptions: '',

        teachers: [],
        properties: [],
        question_boxes: [],
        course_sell_types: []
      }
    };
  },
  computed: {
    isValidate() {
      return (
        this.flag.isValid &&
        this.question_boxes.every(Boolean) &&
        this.teachersValidations.every(Boolean) &&
        this.propertyValidations.every(Boolean) &&
        this.sellTypeValidations.every(Boolean)
      );
    }
  },
  created() {
    if (this.editMode) {
      const { teacher, ...data } = JSON.parse(JSON.stringify(this.data));
      data.question_boxes = data.question_boxes.map((item) => {
        return {
          ...item,
          question_box_id: item.id
        };
      });
      this.model = { ...data, teachers: [...(teacher || [])] };
    }
  },
  methods: {
    normalizeModel() {
      const body = { ...this.model };
      for (const [key, value] of Object.entries(this.mediaChange)) {
        if (!value && body[key]) {
          body[key] = body[key].split('/').pop();
        }
      }
      if (this.editMode && typeof this.model.category_id === 'object') {
        body.category_id = this.model.category_id.id;
      }
      body.order = this.toEnglishDigit(body.order);
      return body;
    },
    async submitForm() {
      if (!this.model.header_media.length) return this.$toast.error('تصویر تیتر الزامیست');
      if (!this.model.mobile_header_media.length) return this.$toast.error('تصویر تیتر موبایل الزامیست');
      if (!this.model.content_media.length) return this.$toast.error('تصویر محتوا الزامیست');
      if (!this.model.mobile_content_media.length) return this.$toast.error('تصویر محتوا موبایل الزامیست');
      if (!this.model.thumbnail_media.length) return this.$toast.error('تصویر بندانگشتی الزامیست');
      if (!this.model.mobile_thumbnail_media.length) return this.$toast.error('تصویر بندانگشتی موبایل الزامیست');

      try {
        this.flag.loading = true;
        const body = this.normalizeModel();
        if (this.editMode) {
          await this.$store.dispatch('package/update', { id: Number(this.data.id), body });
        } else {
          await this.$store.dispatch('package/add', body);
        }
        this.$toast.success('عملیات با موفقیت انجام شد!');
        this.$emit('done');
        this.$emit('close');
      } catch (e) {
        this.errorHandler(e);
      }
      this.flag.loading = false;
    },
    addSellType() {
      if (this.model.course_sell_types) {
        this.model.course_sell_types = [
          ...this.model.course_sell_types,
          { course_sell_type_id: null, course_id: null, order: 1 }
        ];
      } else {
        this.model.course_sell_types = [{ course_sell_type_id: null, course_id: null, order: 1 }];
      }
    },
    addTeacher() {
      if (this.model.teachers) {
        this.model.teachers = [...this.model.teachers, { teacher_profile_id: null, order: 1 }];
      } else {
        this.model.teachers = [{ teacher_profile_id: null, order: 1 }];
      }
    },
    removeTeacher(index) {
      const result = [...this.model.teachers];
      result.splice(index, 1);

      this.model.teachers = [];
      this.$nextTick(() => {
        this.model.teachers = result;
        this.teachersValidations.splice(index - 1, 1);
      });
    },
    removeSellType(index) {
      const result = [...this.model.course_sell_types];
      result.splice(index, 1);

      this.model.course_sell_types = [];
      this.$nextTick(() => {
        this.model.course_sell_types = result;
        this.sellTypeValidations.splice(index - 1, 1);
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
        this.propertyValidations.splice(index - 1, 1);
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
      const copy = [...this.model.question_boxes];
      this.model.question_boxes = [];
      copy.splice(index, 1);
      this.$nextTick(() => {
        this.model.question_boxes = copy;
        this.question_boxes.splice(index, 1);
      });
    }
  }
};
</script>

<style scoped></style>
