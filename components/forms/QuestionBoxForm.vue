<template>
  <v-card class="pa-6">
    <h3 class="mb-6">
      <template v-if="editMode"> ویرایش باکس</template>
      <template v-else> افزودن باکس جدید</template>
    </h3>

    <v-form v-model="flag.isValid" @submit.prevent="submitForm">
      <v-row dense>
        <v-col cols="12" md="6">
          <ImageField
            v-model="model.media_url"
            :image-path="model.media_url ? model.media_url : null"
            form-data="media_url"
            height="230"
            media-action="questionBox"
            required
            title="تصویر"
            @change="mediaChange.media_url = true"
          />
        </v-col>
        <v-col cols="12" md="6">
          <ImageField
            v-model="model.mobile_media_url"
            :image-path="model.mobile_media_url ? model.mobile_media_url : null"
            form-data="mobile_media_url"
            height="230"
            media-action="questionBoxMobile"
            title="تصویر موبایل"
            @change="mediaChange.mobile_media_url = true"
          />
        </v-col>
        <v-col cols="12" md="6">
          <v-text-field
            v-model="model.title"
            :rules="[(v) => !!v || 'عنوان الزامیست']"
            hide-details="auto"
            label="عنوان"
            outlined
          />
        </v-col>
        <v-col cols="12" md="6">
          <v-text-field
            v-model="model.meta_search"
            :rules="[(v) => !!v || 'متای سرچ الزامیست']"
            hide-details="auto"
            label="متای سرچ"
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

      <v-divider class="my-6" />
      <div class="d-flex align-center">
        <v-spacer />

        <v-btn class="px-6 ml-2" depressed large rounded text @click="$emit('close')">
          <span>انصراف</span>
        </v-btn>
        <v-btn
          :disabled="!flag.isValid"
          :loading="flag.loading"
          class="px-12 text-h6"
          color="success"
          depressed
          large
          rounded
          @click="submitForm"
        >
          <span>ذخیره</span>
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
        meta_search: '',
        descriptions: '',
        order: 1,
        media_url: '',
        mobile_media_url: '',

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
      return body;
    },
    async submitForm() {
      if (!this.model.media_url.length) return this.$toast.error('تصویر الزامیست');
      if (!this.model.mobile_media_url.length) return this.$toast.error('تصویر موبایل الزامیست');

      try {
        this.flag.loading = true;
        const body = this.normalizeModel();
        if (this.editMode) {
          await this.$store.dispatch('questionBox/update', { id: this.data.id, body });
        } else {
          await this.$store.dispatch('questionBox/add', { body });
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
