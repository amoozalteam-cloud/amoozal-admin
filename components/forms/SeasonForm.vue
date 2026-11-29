<template>
  <v-card class="pa-6">
    <h3 class="mb-6">
      <span v-if="editMode">ویرایش فصل</span>
      <span v-else>ثبت فصل جدید</span>
    </h3>
    <v-form v-model="flag.isValid" @submit.prevent="submitForm">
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
        <v-col cols="12" md="4">
          <v-switch v-model="model.is_published" hide-details>
            <template #label>
              <span class="ml-2">انتشار یابد؟</span>
              <strong>{{ model.is_published ? 'بله' : 'خیر' }}</strong>
            </template>
          </v-switch>
          <v-switch v-model="model.lockable" hide-details>
            <template #label>
              <span class="ml-2">قفل باشد ؟</span>
              <strong>{{ model.lockable ? 'بله' : 'خیر' }}</strong>
            </template>
          </v-switch>
        </v-col>
        <v-col cols="12" md="8">
          <v-textarea
            v-model="model.descriptions"
            :rules="[(v) => !!v || 'توضیحات الزامیست']"
            height="100"
            hide-details="auto"
            label="توضیحات"
            outlined
          />
        </v-col>
        <v-col v-for="(lesson, index) in model.lessons" :key="index" cols="12">
          <LessonForm
            :key="index"
            v-model="model.lessons[index]"
            :data="lesson"
            :editMode="editMode"
            @minus="removeLesson(index)"
            @valid="flag.validAll = flag.isValid && $event"
          />
        </v-col>
        <v-col>
          <v-btn color="secondary" outlined rounded small @click="addLesson">
            <v-icon class="ml-2" small>mdi-plus-circle</v-icon>
            <span>افزودن درس</span>
          </v-btn>
        </v-col>
      </v-row>

      <v-divider class="my-6" />
      <div class="d-flex align-center">
        <v-spacer />
        <v-btn class="px-6 ml-2" large rounded text @click="$emit('close')"> انصراف</v-btn>
        <v-btn
          :disabled="!flag.validAll"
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
import { LessonModel } from '~/models';
import LessonForm from '~/components/forms/LessonForm';

export default {
  name: 'SeasonForm',
  components: { LessonForm },
  props: {
    season: {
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
        validAll: false,
        loading: false
      },
      model: {
        title: '',
        descriptions: '',
        is_published: true,
        lockable: false,
        lessons: [],
        ...this.season
      }
    };
  },
  created() {
    if (this.editMode) {
      this.model = JSON.parse(JSON.stringify(this.season));
    } else {
      this.addLesson();
    }
  },
  methods: {
    normalizeModel() {
      const body = { ...this.model };
      delete body.row;
      return body;
    },
    async submitForm() {
      this.flag.loading = true;
      try {
        const body = this.normalizeModel();
        if (this.editMode) {
          await this.$store.dispatch('season/update', { id: this.season.id, body });
        } else {
          await this.$store.dispatch('season/add', body);
        }
        this.$toast.success('عملیات با موفقیت انجام شد!');
        this.$emit('done');
        this.$emit('close');
      } catch (e) {
        this.errorHandler(e);
      }
      this.flag.loading = false;
    },
    addLesson() {
      const nextOrder = this.model.lessons.reduce(
        (max, lesson) => Math.max(max, Number(lesson.order) || 0),
        0
      ) + 1;

      const lesson = new LessonModel();
      lesson.type = 'VIDEO';
      lesson.order = nextOrder;
      this.model.lessons.push(lesson);
    },
    removeLesson(index) {
      this.model.lessons.splice(index, 1);
      this.model.lessons.forEach((lesson, lessonIndex) => {
        lesson.order = lessonIndex + 1;
      });
    }
  }
};
</script>

<style scoped></style>
