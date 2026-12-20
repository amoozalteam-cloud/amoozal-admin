<template>
  <v-card class="pa-6">
    <h3 class="mb-6">
      <span v-if="editMode">ویرایش مدرس</span>
      <span v-else>مدرس جدید</span>
    </h3>
    <v-form v-model="flag.isValid" @submit.prevent="submitForm">
      <v-row dense>
        <v-col cols="12" md="4">
          <ImageField
            v-model="model.profile_media"
            :image-path="model.profile_media ? model.profile_media : null"
            form-data="profile_media"
            media-action="teacher"
            title="تصویر پروفایل (مربع)"
            @change="mediaChange.profile_media = true"
          />
        </v-col>
        <v-col cols="12" md="8">
          <v-text-field v-model="model.name" class="mb-3" hide-details="auto" label="نام - نام خانوادگی" outlined />
          <v-text-field
            v-model="model.mobile_number"
            hide-details="auto"
            hint="اختیاری؛ مدرس بدون شماره هم ثبت می‌شود"
            label="شماره موبایل (اختیاری)"
            maxlength="13"
            outlined
            persistent-hint
          />
        </v-col>
        <v-col cols="12" md="8">
          <v-textarea v-model="model.bio" height="200" hide-details="auto" label="معرفی مدرس (اختیاری)" outlined />
        </v-col>
        <v-col cols="12" md="4">
          <v-text-field
            v-model="model.role"
            class="mb-3"
            hide-details="auto"
            label="عنوان (مثلاً استایلیست)"
            outlined
          />
          <ImageField
            v-model="model.mobile_profile_media"
            :image-path="model.mobile_profile_media ? model.mobile_profile_media : null"
            dense
            form-data="mobile_profile_media"
            height="120"
            media-action="teacherMobile"
            title="تصویر موبایل (اختیاری)"
            @change="mediaChange.mobile_profile_media = true"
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
        profile_media: false,
        mobile_profile_media: false
      },
      model: {
        name: '',
        mobile_number: '',
        bio: '',
        role: '',
        profile_media: '',
        mobile_profile_media: '',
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
      body.mobile_number = body.mobile_number ? this.toEnglishDigit(String(body.mobile_number)).trim() : null;
      ['profile_media', 'mobile_profile_media'].forEach((k) => (body[k] = body[k] || null));
      return body;
    },
    async submitForm() {
      this.flag.loading = true;
      try {
        const body = this.normalizeModel();
        if (this.editMode) {
          await this.$store.dispatch('teacher/update', { id: this.data.id, body });
        } else {
          await this.$store.dispatch('teacher/add', body);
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
