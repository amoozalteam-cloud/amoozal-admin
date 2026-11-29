<template>
  <v-card class="pa-6">
    <h3 class="mb-6">
      <span v-if="editMode">ویرایش امتحان</span>
      <span v-else>ثبت امتحان جدید</span>
    </h3>
    <v-form v-model="flag.isValid" @submit.prevent="submitForm">
      <v-row dense>
        <v-col cols="12" md="8">
          <v-text-field
            v-model="model.title"
            :rules="[(v) => !!v || 'عنوان الزامیست']"
            hide-details="auto"
            label="عنوان"
            outlined
          />
        </v-col>
        <v-col cols="12" md="4">
          <v-text-field
            v-model="model.allowed_time"
            autofocus
            hide-details="auto"
            label="اعتبار"
            min="0"
            outlined
            type="number"
          />
        </v-col>
        <v-col cols="12" md="4">
          <v-text-field
            v-model="model.due_date"
            autofocus
            hide-details="auto"
            label="مدت زمان"
            min="0"
            outlined
            type="number"
          />
        </v-col>
        <v-col cols="12" md="4">
          <v-text-field
            v-model="model.min_req_score"
            autofocus
            hide-details="auto"
            label="کمترین نمره"
            min="0"
            outlined
            type="number"
          />
        </v-col>
        <v-col cols="12" md="4">
          <v-text-field
            v-model="model.max_score"
            autofocus
            hide-details="auto"
            label="بیشترین نمره"
            min="0"
            outlined
            type="number"
          />
        </v-col>
        <v-col cols="12">
          <v-textarea v-model="model.descriptions" hide-details="auto" label="توضیحات" outlined />
        </v-col>
        <v-col cols="12">
          <div class="d-flex align-center">
            <v-file-input
              v-model="file"
              :loading="flag.uploading"
              hide-details="auto"
              label="پیوست"
              outlined
              show-size
              @change="handleUpload"
            />
            <v-btn v-if="editMode && data.attachment_url" class="mr-2" color="accent" height="40" outlined>
              <v-icon>mdi-paperclip</v-icon>
              <span>دانلود پیوست </span>
            </v-btn>
          </div>
        </v-col>
        <v-col v-for="(question, index) in model.questions" :key="index" cols="12">
          <QuestionWeight
            :key="index"
            v-model="model.questions[index]"
            :question="question"
            @minus="removeQuestion(index)"
            @valid="flag.isValid = flag.isValid && $event"
          />
        </v-col>
        <v-col>
          <v-btn color="secondary" outlined rounded small @click="addQuestion">
            <v-icon class="ml-2" small>mdi-plus-circle</v-icon>
            <span>افزودن سوال</span>
          </v-btn>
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
        <v-btn class="px-6 ml-2" large rounded text @click="$emit('close')"> انصراف</v-btn>
        <v-btn :loading="flag.loading" class="px-12 text-h6" color="success" depressed large rounded type="submit">
          ثبت
        </v-btn>
      </div>
    </v-form>
  </v-card>
</template>

<script>
import { ExamModel, ExamQuestionModel } from '~/models';
import QuestionWeight from '~/components/shared/QuestionWeight';

export default {
  components: { QuestionWeight },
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
        loading: false,
        uploading: false
      },
      model: new ExamModel(),
      file: null
    };
  },
  created() {
    this.$store.dispatch('question/get');
    if (this.editMode) {
      this.setFile();
      this.model = JSON.parse(JSON.stringify(this.data));
    } else {
      this.addQuestion();
    }
  },
  methods: {
    normalizeModel() {
      const body = { ...this.model };
      delete body.row;
      return body;
    },
    async handleUpload(file) {
      this.flag.uploading = true;
      try {
        const formData = new FormData();
        formData.append('attachment', file);
        const { data } = await this.$store.dispatch('media/examAttach', formData);
        this.model.attachment_url = data.file;
      } catch (e) {
        this.errorHandler(e);
      }
      this.flag.uploading = false;
    },
    async submitForm() {
      this.flag.loading = true;
      try {
        const body = this.normalizeModel();
        if (this.editMode) {
          await this.$store.dispatch('exam/update', { id: this.data.id, body });
        } else {
          await this.$store.dispatch('exam/add', body);
        }
        this.$toast.success('عملیات با موفقیت انجام شد!');
        this.$emit('done');
        this.$emit('close');
      } catch (e) {
        this.errorHandler(e);
      }
      this.flag.loading = false;
    },
    addQuestion() {
      this.model.questions.push(new ExamQuestionModel());
    },
    removeQuestion(index) {
      this.model.questions.splice(index - 1, 1);
    },
    async setFile() {
      if (!this.data.attachment_url) return;
      try {
        const res = await fetch(this.data.attachment_url);
        const data = await res.blob();
        const fileName = this.data.attachment_url.split('/').pop();
        this.file = new File([data], fileName);
      } catch (e) {
        this.errorHandler(e);
      }
    }
  }
};
</script>

<style scoped></style>
