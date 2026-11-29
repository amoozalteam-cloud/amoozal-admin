<template>
  <v-card class="pa-6">
    <h3 class="mb-6">
      <span v-if="editMode">ویرایش اسلایدر</span>
      <span v-else>ثبت اسلایدر جدید</span>
    </h3>
    <v-form v-model="flag.isValid" @submit.prevent="submitForm">
      <v-row dense>
        <v-col cols="12" md="6">
          <v-row dense>
            <v-col cols="12">
              <v-text-field v-model="model.title" hide-details="auto" label="عنوان" outlined />
            </v-col>
            <v-col cols="12">
              <v-text-field v-model="model.link_url" dir="ltr" hide-details="auto" label="لینک" outlined />
            </v-col>
            <v-col cols="6" md="3">
              <v-text-field v-model="model.order" hide-details="auto" label="اولویت" min="0" outlined type="number" />
            </v-col>
            <v-col cols="6" md="5">
              <v-select
                v-model="model.logo_position"
                :items="$store.getters['slider/positions']"
                hide-details="auto"
                label="موقعیت لوگو"
                outlined
              />
            </v-col>
            <v-col cols="6" md="4">
              <v-text-field v-model="model.color" hide-details="auto" label="متن دکمه" outlined />
            </v-col>
            <v-col cols="6" md="6">
              <div class="d-flex align-center">
                <verte v-model="model.button_color" menu-position="center" model="hex" picker="square" />
                <v-text-field :value="model.button_color" class="mr-2" hide-details="auto" label="رنگ دکمه" outlined />
              </div>
            </v-col>
            <v-col cols="6" md="6">
              <div class="d-flex align-center">
                <verte v-model="model.text_color" menu-position="center" model="hex" picker="square" />
                <v-text-field
                  v-model="model.text_color"
                  class="mr-2"
                  hide-details="auto"
                  label="رنگ متن دکمه"
                  outlined
                />
              </div>
            </v-col>
            <v-col cols="6" md="6">
              <v-text-field v-model="model.meta_media_url" hide-details="auto" label="متای تصویر" outlined />
            </v-col>
            <v-col cols="6" md="6">
              <v-text-field
                v-model="model.meta_mobile_media_url"
                hide-details="auto"
                label="متای تصویر موبایل"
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
                form-data="slider"
                height="100"
                media-action="slider"
                required
                title="تصویر"
                @change="mediaChange.media_url = true"
              />
            </v-col>
            <v-col cols="12" md="4">
              <ImageField
                v-model="model.logo_media"
                :image-path="model.logo_media ? model.logo_media : null"
                accept="png"
                form-data="logo"
                height="105"
                media-action="sliderLogo"
                title="لوگو"
                @change="mediaChange.logo_media = true"
              />
            </v-col>
            <v-col cols="12" md="8">
              <ImageField
                v-model="model.mobile_media_url"
                :image-path="model.mobile_media_url ? model.mobile_media_url : null"
                form-data="mobile_slider"
                height="105"
                media-action="sliderMobile"
                title="تصویر موبایل"
                @change="mediaChange.mobile_media_url = true"
              />
            </v-col>
            <v-col cols="12">
              <v-textarea v-model="model.descriptions" height="100" hide-details="auto" label="توضیحات" outlined />
            </v-col>
          </v-row>
        </v-col>
      </v-row>
      <v-divider class="my-6" />
      <div class="d-flex align-center">
        <v-switch
          v-model="model.is_published"
          :label="`منتشر شود؟ ${model.is_published ? 'بله' : 'خیر'}`"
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
import Verte from 'verte';
import 'verte/dist/verte.css';
import ImageField from '~/components/shared/ImageField';

export default {
  components: { ImageField, Verte },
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
        logo_position: '',
        button_text: '',
        button_color: '#333333',
        button_background_color: '#02DEB1',
        order: 1,
        is_published: true,
        descriptions: '',
        link_url: '',
        media_url: '',
        logo_media: '',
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
      if (!this.model.media_url.length) return this.$toast.error('تصویر الزامیست');
      if (!this.model.mobile_media_url.length) return this.$toast.error('تصویر موبایل الزامیست');

      try {
        this.flag.loading = true;
        const body = this.normalizeModel();
        if (this.editMode) {
          await this.$store.dispatch('slider/update', { id: this.data.id, body });
        } else {
          await this.$store.dispatch('slider/add', body);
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
