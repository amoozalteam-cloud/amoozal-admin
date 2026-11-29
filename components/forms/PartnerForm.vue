<template>
  <v-card class="pa-6">
    <h3 class="mb-6">
      <span v-if="editMode">ویرایش همکار</span>
      <span v-else>ثبت همکار جدید</span>
    </h3>
    <v-form v-model="flag.isValid" @submit.prevent="submitForm">
      <v-row class="mt-4" dense>
        <v-col cols="12" md="6">
          <ImageField
            v-model="model.media_url"
            :image-path="model.media_url ? model.media_url : null"
            form-data="media_url"
            height="230"
            media-action="partner"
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
            media-action="partnerMobile"
            title="تصویر موبایل"
            @change="mediaChange.mobile_media_url = true"
          />
        </v-col>
        <v-col cols="12" md="5">
          <v-text-field
            v-model="model.name"
            :rules="[(v) => !!v || 'نام الزامیست']"
            hide-details="auto"
            label="نام"
            outlined
          />
        </v-col>
        <v-col cols="12" md="5">
          <v-text-field
            v-model="model.role"
            :rules="[(v) => !!v || 'نقش الزامیست']"
            hide-details="auto"
            label="نقش"
            outlined
          />
        </v-col>
        <v-col cols="12" md="2">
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
          <v-textarea
            v-model="model.descriptions"
            :rules="[(v) => !!v || 'توضیحات الزامیست']"
            height="100"
            hide-details="auto"
            label="توضیحات"
            outlined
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
        name: '',
        descriptions: '',
        order: '',
        role: '',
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
          await this.$store.dispatch('partners/update', { id: this.data.id, body });
        } else {
          await this.$store.dispatch('partners/add', body);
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
