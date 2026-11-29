<template>
  <v-card class="pa-6">
    <h3 class="mb-6">
      <span v-if="editMode">ویرایش دپارتمان</span>
      <span v-else>ثبت دپارتمان جدید</span>
    </h3>
    <v-form v-model="flag.isValid" @submit.prevent="submitForm">
      <v-row dense>
        <v-col cols="12" md="6">
          <v-row align="center" dense>
            <v-col cols="12">
              <v-text-field
                v-model="model.title"
                :rules="[(v) => !!v || 'عنوان الزامیست']"
                hide-details="auto"
                label="عنوان"
                outlined
              />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field v-model="model.seo_title" hide-details="auto" label="عنوان صفحه" outlined />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field v-model="model.meta_title" hide-details="auto" label="متای عنوان" outlined />
            </v-col>
            <v-col cols="12">
              <v-text-field v-model="model.meta_desc" hide-details="auto" label="متای توضیحات" outlined />
            </v-col>
            <v-col cols="12">
              <v-text-field v-model="model.order" hide-details="auto" label="اولویت" min="0" outlined type="number" />
            </v-col>
            <v-col cols="12">
              <v-textarea
                v-model="model.descriptions"
                :rules="[(v) => !!v || 'توضیحات الزامیست']"
                hide-details="auto"
                label="توضیحات دپارتمان"
                outlined
                rows="8"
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
                form-data="department"
                height="200"
                media-action="department"
                required
                title="تصویر"
                @change="mediaChange.media_url = true"
              />
            </v-col>
            <v-col cols="12">
              <v-text-field
                v-model="model.meta_media_url"
                :rules="[(v) => !!v || 'متای تصویر الزامیست']"
                hide-details="auto"
                label="متای تصویر"
                outlined
              />
            </v-col>
            <v-col cols="12">
              <ImageField
                v-model="model.mobile_media_url"
                :image-path="model.mobile_media_url ? model.mobile_media_url : null"
                form-data="mobile_department"
                height="125"
                media-action="departmentMobile"
                title="تصویر موبایل"
                @change="mediaChange.mobile_media_url = true"
              />
            </v-col>
            <v-col cols="12">
              <v-text-field
                v-model="model.meta_mobile_media_url"
                :rules="[(v) => !!v || 'متای تصویر موبایل الزامیست']"
                hide-details="auto"
                label="متای تصویر موبایل"
                outlined
              />
            </v-col>
          </v-row>
        </v-col>
      </v-row>
      <v-row>
        <template v-if="model.models.length">
          <v-col v-for="(source, index) in model.models" :key="index" cols="12">
            <TypeSelectsWithAutocomplete
              :key="index"
              v-model="model.models[index]"
              :editMode="editMode"
              :source="source"
              :types="[
                { text: 'پکیج', value: 'PACKAGE' },
                { text: 'دوره', value: 'COURSE' },
                { text: 'تبلیغات', value: 'ADVERTISEMENT_BANNER' }
              ]"
              source-key="departmentables_id"
              with-order
              @minus="removeSource(index)"
              @valid="modelValidations[index] = $event"
            />
          </v-col>
        </template>
        <v-col cols="12">
          <v-btn color="secondary" outlined rounded @click="addDepartmentField">
            <v-icon>mdi-plus</v-icon>
            <span>افزودن فیلد</span>
          </v-btn>
        </v-col>
      </v-row>
      <v-divider class="my-6" />
      <div class="d-flex align-center">
        <v-switch
          v-model="model.is_published"
          :label="`منتشر شود؟ ${model.is_published ? 'بله' : 'خیر'}`"
          class="ma-0"
          hide-details
        />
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
import TypeSelectsWithAutocomplete from '~/components/shared/TypeSelectsWithAutocomplete';
import { SourceModel } from '~/models';

export default {
  components: { TypeSelectsWithAutocomplete, ImageField },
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
      modelValidations: [],
      model: {
        title: '',
        order: 1,
        descriptions: '',
        is_published: true,
        meta_desc: '',
        meta_title: '',
        media_url: '',
        meta_media_url: '',
        mobile_media_url: '',
        meta_mobile_media_url: '',
        models: []
      }
    };
  },
  computed: {
    isValidate() {
      return this.flag.isValid && this.modelValidations.every(Boolean);
    }
  },
  created() {
    if (this.editMode) this.model = JSON.parse(JSON.stringify(this.data));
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
          await this.$store.dispatch('department/update', { id: this.data.id, body });
        } else {
          await this.$store.dispatch('department/add', body);
        }
        this.$toast.success('عملیات با موفقیت انجام شد!');
        this.$emit('done');
        this.$emit('close');
      } catch (e) {
        this.errorHandler(e);
      }
      this.flag.loading = false;
    },
    addDepartmentField() {
      this.model.models.push({
        departmentables_id: null,
        ...new SourceModel()
      });
    },
    removeSource(index) {
      const newData = [...this.model.models];
      newData.splice(index, 1);
      this.model.models = [];

      this.$nextTick(() => {
        this.model.models = newData;
        this.modelValidations.splice(index, 1);
      });
    }
  }
};
</script>

<style scoped></style>
