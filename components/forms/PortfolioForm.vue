<template>
  <v-card class="pa-6">
    <h3 class="mb-6">
      <span v-if="editMode">ویرایش نمونه‌کار</span>
      <span v-else>ثبت نمونه‌کار جدید</span>
    </h3>
    <v-form v-model="flag.isValid" @submit.prevent="submitForm">
      <v-row dense>
        <v-col cols="12" md="8">
          <ImageField
            v-model="model.user_image"
            :image-path="model.user_image ? model.user_image : null"
            form-data="user_image"
            height="100"
            media-action="courseUserPortfolio"
            required
            title="تصویر کاربر"
            @change="mediaChange.user_image = true"
          />
        </v-col>
        <v-col cols="12" md="4">
          <ImageField
            v-model="model.mobile_user_image"
            :image-path="model.mobile_user_image ? model.mobile_user_image : null"
            form-data="mobile_user_image"
            height="100"
            media-action="courseUserPortfolioMobile"
            title="تصویر موبایل کاربر"
            @change="mediaChange.mobile_user_image = true"
          />
        </v-col>
        <v-col cols="12" md="8">
          <ImageField
            v-model="model.media_url"
            :image-path="model.media_url ? model.media_url : null"
            form-data="user_sample"
            height="100"
            media-action="coursePortfolio"
            required
            title="تصویر"
            @change="mediaChange.media_url = true"
          />
          <v-text-field v-model="model.meta_media_url" class="mt-3" hide-details="auto" label="متای تصویر" outlined />
        </v-col>
        <v-col cols="12" md="4">
          <ImageField
            v-model="model.media_url_mobile"
            :image-path="model.media_url_mobile ? model.media_url_mobile : null"
            form-data="user_sample_mobile"
            height="100"
            media-action="coursePortfolioMobile"
            title="تصویر موبایل"
            @change="mediaChange.media_url_mobile = true"
          />
          <v-text-field
            v-model="model.meta_mobile_media_url"
            class="mt-3"
            hide-details="auto"
            label="متای تصویر موبایل"
            outlined
          />
        </v-col>
        <v-col cols="12" md="9">
          <v-text-field v-model="model.title" hide-details="auto" label="عنوان" outlined />
        </v-col>
        <v-col cols="12" md="3">
          <v-text-field v-model="model.order" hide-details="auto" label="اولویت" min="0" outlined type="number" />
        </v-col>
        <v-col cols="12" md="4">
          <v-text-field v-model="model.name" hide-details="auto" label="نام" outlined />
        </v-col>
        <v-col cols="12" md="4">
          <v-text-field v-model="model.family" hide-details="auto" label="نام خانوادگی" outlined />
        </v-col>
        <v-col cols="12" md="4">
          <v-text-field
            id="date-picker-from"
            :disabled="flag.loading"
            :value="$options.filters.persianDate(model.finished_at, { type: 'slash' })"
            append-icon="mdi-calendar"
            hide-details
            label="تاریخ اتمام"
            outlined
            style="max-width: 200px"
          />
          <datePicker
            v-model="model.finished_at"
            append-to="#app"
            auto-submit
            color="#3AD4A7"
            element="date-picker-from"
            format="YYYY/MM/DD"
            type="date"
          />
        </v-col>
      </v-row>
      <v-divider class="my-6" />
      <div class="d-flex align-center">
        <v-spacer />
        <v-btn class="px-6 ml-2" large rounded text @click="$emit('close')"> انصراف</v-btn>
        <v-btn
          :disabled="!flag.isValid"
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
import datePicker from 'vue-persian-datetime-picker';
import ImageField from '~/components/shared/ImageField';

export default {
  components: { ImageField, datePicker },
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
        media_url: false,
        media_url_mobile: false,
        user_image: false,
        mobile_user_image: false
      },
      model: {
        title: '',
        name: '',
        family: '',
        order: 1,
        user_image: '',
        mobile_user_image: '',
        media_url: '',
        media_url_mobile: '',
        meta_media_url: '',
        meta_mobile_media_url: '',
        finished_at: null,
        ...this.data
      }
    };
  },
  computed: {
    today() {
      const now = new Date();
      return now.toISOString();
    }
  },
  created() {
    if (!this.$route.query.course_id) {
      this.$toast.error('لطفا از لیست دوره وارد شود');
      this.$emit('close');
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
      body.order = this.toEnglishDigit(body.order);
      return body;
    },
    async submitForm() {
      if (!this.model.media_url.length) return this.$toast.error('تصویر الزامیست');
      if (!this.model.media_url_mobile.length) return this.$toast.error('تصویر موبایل الزامیست');

      try {
        this.flag.loading = true;
        const body = this.normalizeModel();
        if (this.editMode) {
          await this.$store.dispatch('course/updatePortfolio', { id: this.$route.query.course_id, body });
        } else {
          await this.$store.dispatch('course/addPortfolio', { id: this.$route.query.course_id, body });
        }
        this.$toast.success('عملیات با موفقیت انجام شد!');
        this.$emit('done');
        this.$emit('close');
      } catch (e) {
        this.errorHandler(e);
      }
      this.flag.loading = false;
    }
  }
};
</script>

<style scoped></style>
