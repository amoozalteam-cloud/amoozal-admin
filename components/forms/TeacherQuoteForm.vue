<template>
  <v-card class="pa-6">
    <h3 class="mb-6">
      <template v-if="editMode"> ویرایش سخن</template>
      <template v-else> افزودن سخن</template>
    </h3>

    <v-form v-model="flag.isValid" @submit.prevent="submitForm">
      <v-row dense>
        <v-col cols="12" md="6">
          <ImageField
            v-model="model.image_url"
            :image-path="model.image_url ? model.image_url : null"
            form-data="teacher_quote"
            height="230"
            media-action="teacherQuote"
            required
            title="تصویر"
            @change="mediaChange.image_url = true"
          />
        </v-col>
        <v-col cols="12" md="6">
          <ImageField
            v-model="model.mobile_image_url"
            :image-path="model.mobile_image_url ? model.mobile_image_url : null"
            form-data="mobile_teacher_quote"
            height="230"
            media-action="teacherQuoteMobile"
            title="تصویر موبایل"
            @change="mediaChange.mobile_image_url = true"
          />
        </v-col>
        <v-col cols="12">
          <v-row dense>
            <v-col cols="12" md="6">
              <v-text-field
                v-model="model.meta_image_url"
                :rules="[(v) => !!v || 'متای تصویر الزامیست']"
                hide-details="auto"
                label="متای تصویر"
                outlined
              />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field
                v-model="model.meta_mobile_iamge_url"
                :rules="[(v) => !!v || 'متای تصویر موبایل الزامیست']"
                hide-details="auto"
                label="متای تصویر موبایل"
                outlined
              />
            </v-col>
          </v-row>
        </v-col>
        <v-col cols="12">
          <v-text-field
            v-model="model.name"
            :rules="[(v) => !!v || 'نام الزامیست']"
            hide-details="auto"
            label="نام شخص"
            outlined
          />
        </v-col>
        <v-col cols="12">
          <v-row dense>
            <v-col cols="12" md="8">
              <v-text-field
                v-model="model.role"
                :rules="[(v) => !!v || 'سمت الزامیست']"
                hide-details="auto"
                label="سمت"
                outlined
              />
            </v-col>
            <v-col cols="12" md="4">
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
          </v-row>
        </v-col>
        <v-col cols="12">
          <v-textarea
            v-model="model.quote"
            :rules="[(v) => !!v || 'سخن الزامیست']"
            counter
            hide-details="auto"
            label="سخن"
            outlined
          />
        </v-col>
      </v-row>

      <v-divider class="my-6" />
      <div class="d-flex align-center">
        <v-switch v-model="model.is_published" class="ma-0 pa-0" hide-details>
          <template #label>
            <span class="ml-2">انتشار یابد؟</span>
            <strong>{{ model.is_published ? 'بله' : 'خیر' }}</strong>
          </template>
        </v-switch>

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
        image_url: false,
        mobile_image_url: false
      },
      model: {
        name: '',
        role: '',
        meta_image_url: '',
        meta_mobile_iamge_url: '',
        image_url: '',
        mobile_image_url: '',
        order: '',
        quote: '',
        is_published: true,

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
      if (!this.model.image_url.length) return this.$toast.error('تصویر الزامیست');
      if (!this.model.mobile_image_url.length) return this.$toast.error('تصویر موبایل الزامیست');

      try {
        this.flag.loading = true;
        const body = this.normalizeModel();
        if (this.editMode) {
          await this.$store.dispatch('teacherQuote/update', { id: this.data.id, body });
        } else {
          await this.$store.dispatch('teacherQuote/add', body);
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
