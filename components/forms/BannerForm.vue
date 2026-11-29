<template>
  <v-card class="pa-6">
    <h3 class="mb-6">
      <span v-if="editMode">ویرایش بنر</span>
      <span v-else>ثبت بنر جدید</span>
    </h3>
    <v-form v-model="flag.isValid" @submit.prevent="submitForm">
      <v-row dense>
        <v-col cols="12" md="6">
          <v-row dense>
            <v-col cols="12">
              <v-text-field
                v-model="model.title"
                :rules="[(v) => !!v || 'عنوان الزامیست']"
                hide-details="auto"
                label="عنوان"
                outlined
              />
            </v-col>
            <v-col cols="12">
              <v-text-field
                v-model="model.sub_title"
                :rules="[(v) => !!v || 'عنوان فرعی الزامیست']"
                hide-details="auto"
                label="عنوان فرعی"
                outlined
              />
            </v-col>
            <v-col cols="12">
              <v-text-field
                v-model="model.order"
                :rules="[(v) => !!v || 'اولویت الزامیست']"
                hide-details="auto"
                label="اولویت"
                min="0"
                outlined
                type="number"
              />
            </v-col>
            <v-col cols="12">
              <v-text-field
                v-model="model.url"
                :rules="[(v) => !!v || 'لینک الزامیست']"
                dir="ltr"
                hide-details="auto"
                label="لینک"
                outlined
              />
            </v-col>
            <v-col cols="12">
              <v-textarea
                v-model="model.descriptions"
                :rules="[(v) => !!v || 'توضیحات الزامیست']"
                hide-details="auto"
                label="توضیحات"
                outlined
              />
            </v-col>
          </v-row>
        </v-col>
        <v-col cols="12" md="6">
          <v-row dense>
            <v-col cols="12">
              <ImageField
                v-model="model.media_url"
                :image-path="model.media_url ? model.media_url : null"
                form-data="media_url"
                height="190"
                media-action="banner"
                required
                title="تصویر"
                @change="mediaChange.media_url = true"
              />
            </v-col>
            <v-col cols="12">
              <ImageField
                v-model="model.mobile_media_url"
                :image-path="model.mobile_media_url ? model.mobile_media_url : null"
                form-data="mobile_media_url"
                height="190"
                media-action="bannerMobile"
                title="تصویر موبایل"
                @change="mediaChange.mobile_media_url = true"
              />
            </v-col>
          </v-row>
        </v-col>
      </v-row>
      <v-divider class="my-6" />
      <div class="d-flex align-center">
        <v-switch
          v-model="model.published_at"
          :label="`منتشر شود؟ ${model.published_at ? 'بله' : 'خیر'}`"
          class="mt-0"
          hide-details
        />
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
import ImageField from '~/components/shared/ImageField';

export default {
  components: { ImageField },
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
        logo_media: false,
        mobile_media_url: false
      },
      model: {
        title: '',
        sub_title: '',
        url: '',
        descriptions: '',
        order: '',
        media_url: '',
        mobile_media_url: '',
        published_at: false,
        ...this.data
      }
    };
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
      if (!this.model.mobile_media_url.length) return this.$toast.error('تصویر موبایل الزامیست');

      try {
        this.flag.loading = true;
        const body = this.normalizeModel();
        if (this.editMode) {
          await this.$store.dispatch('banner/update', { id: this.data.id, body });
        } else {
          await this.$store.dispatch('banner/add', body);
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
