<template>
  <v-card class="pa-6">
    <h3 class="mb-6">
      <span v-if="editMode">ویرایش ویژگی</span>
      <span v-else>ثبت ویژگی جدید</span>
    </h3>
    <v-form v-model="flag.isValid" @submit.prevent="submitForm">
      <v-row dense>
        <v-col cols="12">
          <v-row dense>
            <v-col cols="12" lg="5">
              <ImageField
                v-model="model.media_url"
                :image-path="model.media_url ? model.media_url : null"
                contain
                form-data="property"
                height="180"
                media-action="property"
                title="تصویر ویژگی"
                width="180"
                @change="mediaChange.media_url = true"
              />
            </v-col>
            <v-col lg="7">
              <v-row dense>
                <v-col cols="12">
                  <v-text-field
                    v-model="model.title"
                    :rules="[(v) => !!v || 'نام الزامیست']"
                    hide-details="auto"
                    label="عنوان"
                    outlined
                  />
                </v-col>
                <v-col cols="12">
                  <v-text-field
                    v-model="model.subtitle"
                    :rules="[(v) => !!v || 'عنوان فرعی الزامیست']"
                    hide-details="auto"
                    label="عنوان فرعی"
                    outlined
                  />
                </v-col>
                <v-col cols="12">
                  <v-text-field
                    v-model="model.order"
                    hide-details="auto"
                    label="اولویت"
                    min="0"
                    outlined
                    type="number"
                  />
                </v-col>
              </v-row>
            </v-col>
          </v-row>
        </v-col>
      </v-row>

      <v-divider class="my-6" />
      <div class="d-flex align-center">
        <v-switch
          v-model="model.is_published"
          :label="`منتشر شود؟ ${model.is_published ? 'بله' : 'خیر'}`"
          class="ma-0 pa-0"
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
        media_url: false
      },
      model: {
        title: '',
        subtitle: '',
        order: 1,
        is_published: true,
        media_url: '',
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
      this.flag.loading = true;
      try {
        const body = this.normalizeModel();
        if (this.editMode) {
          await this.$store.dispatch('property/update', { id: this.data.id, body });
        } else {
          await this.$store.dispatch('property/add', body);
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
