<template>
  <v-card class="pa-6">
    <h3 class="mb-6">
      <span v-if="editMode">ویرایش سوال</span>
      <span v-else>ثبت سوال جدید</span>
    </h3>
    <v-form v-model="flag.isValid" @submit.prevent="submitForm">
      <v-row dense>
        <v-col cols="12">
          <div class="d-flex justify-center">
            <ImageField
              v-model="model.question_media"
              :image-path="model.question_media ? model.question_media : null"
              contain
              form-data="question_media"
              height="180"
              media-action="question"
              title="تصویر سوال"
              width="180"
              @change="mediaChange.question_media = true"
            />
          </div>
        </v-col>
        <v-col cols="12">
          <v-text-field
            v-model="model.question"
            :rules="[(v) => !!v || 'عنوان الزامیست']"
            hide-details="auto"
            label="عنوان"
            outlined
          />
        </v-col>
        <v-col cols="12">
          <OptionForm v-for="(option, i) in model.options" :key="i" v-model="model.options[i]" :option="option" />
          <v-btn :class="{ 'mt-4': model.options.length }" color="primary" outlined rounded @click="addOption">
            <v-icon class="ml-1" small>mdi-plus</v-icon>
            <span>افزودن گزینه</span>
          </v-btn>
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
import ImageField from '~/components/shared/ImageField';
import OptionForm from '~/components/shared/OptionForm';

export default {
  components: { OptionForm, ImageField },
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
        question_media: false
      },
      model: {
        order: 1,
        question: '',
        is_published: true,
        question_media: '',
        options: [],
        ...this.data
      }
    };
  },
  methods: {
    addOption() {
      this.model.options.push({
        option: '',
        is_correct: false
      });
    },
    normalizeModel() {
      const body = { ...this.model };
      for (const [key, value] of Object.entries(this.mediaChange)) {
        if (!value && body[key]) {
          body[key] = body[key].split('/').pop();
        }
      }
      delete body.row;
      body.order = this.toEnglishDigit(body.order);
      return body;
    },
    async submitForm() {
      this.flag.loading = true;
      try {
        const body = this.normalizeModel();
        if (this.editMode) {
          await this.$store.dispatch('question/update', { id: this.data.id, body });
        } else {
          await this.$store.dispatch('question/add', body);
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
