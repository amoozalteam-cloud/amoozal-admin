<template>
  <v-card class="pa-6">
    <h3 class="mb-6">
      <span v-if="editMode">ویرایش پارالل</span>
      <span v-else>ثبت پارالل جدید</span>
    </h3>
    <v-form v-model="flag.isValid" @submit.prevent="submitForm">
      <v-row dense>
        <v-col cols="12" md="8">
          <ImageField
            v-model="model.media_url"
            :image-path="model.media_url ? model.media_url : null"
            form-data="parallel"
            height="100"
            media-action="parallel"
            required
            title="تصویر"
            @change="mediaChange.media_url = true"
          />
          <v-text-field v-model="model.meta_media_url" class="mt-3" hide-details="auto" label="متای تصویر" outlined />
        </v-col>
        <v-col cols="12" md="4">
          <ImageField
            v-model="model.mobile_media_url"
            :image-path="model.mobile_media_url ? model.mobile_media_url : null"
            form-data="mobile_parallel"
            height="100"
            media-action="parallelMobile"
            title="تصویر موبایل"
            @change="mediaChange.mobile_media_url = true"
          />
          <v-text-field
            v-model="model.meta_mobile_media_url"
            class="mt-3"
            hide-details="auto"
            label="متای تصویر موبایل"
            outlined
          />
        </v-col>
        <v-col cols="12" md="7">
          <v-text-field v-model="model.title" hide-details="auto" label="عنوان" outlined />
          <v-text-field :value="model.link_url" class="mt-3" dir="ltr" hide-details="auto" label="لینک" outlined />
          <v-row align="center" class="mt-2" dense>
            <v-col cols="12" md="6">
              <v-switch
                v-model="model.is_published"
                :label="`منتشر شود؟ ${model.is_published ? 'بله' : 'خیر'}`"
                class="ma-0"
                hide-details
              />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field v-model="model.order" hide-details="auto" label="اولویت" min="0" outlined type="number" />
            </v-col>
          </v-row>
        </v-col>
        <v-col cols="12" md="5">
          <v-textarea v-model="model.descriptions" height="193" hide-details="auto" label="توضیحات" outlined />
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
        mobile_media_url: false
      },
      model: {
        title: '',
        order: 1,
        is_published: true,
        descriptions: '',
        link_url: '',
        media_url: '',
        mobile_media_url: '',
        meta_media_url: '#',
        meta_mobile_media_url: '#',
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
      if (!this.model.media_url.length) {
        return this.$toast.error('تصویر الزامیست');
      }
      if (!this.model.mobile_media_url.length) {
        return this.$toast.error('تصویر موبایل الزامیست');
      }
      this.flag.loading = true;
      try {
        const body = this.normalizeModel();
        if (this.editMode) {
          await this.$store.dispatch('parallel/update', { id: this.data.id, body });
        } else {
          await this.$store.dispatch('parallel/add', body);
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
