<template>
  <v-card class="pa-6">
    <h3 class="mb-6">
      <span v-if="editMode">ویرایش مطالعه</span>
      <span v-else>ثبت مطالعه جدید</span>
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
        <v-col cols="12">
          <v-textarea v-model="model.descriptions" hide-details label="توضیحات" outlined />
        </v-col>
        <v-col cols="12">
          <div class="d-flex align-center">
            <v-file-input
              v-model="attachFile"
              :loading="flag.uploadingAttach"
              hide-details="auto"
              label="پیوست"
              outlined
              show-size
              @change="handleUploadAttach"
            />
            <v-btn v-if="editMode && data.attachment_url" class="mr-2" color="accent" height="40" outlined>
              <v-icon>mdi-paperclip</v-icon>
              <span>دانلود پیوست </span>
            </v-btn>
          </div>
        </v-col>
        <v-col cols="12">
          <div class="d-flex align-center">
            <v-file-input
              v-model="pdfFile"
              :loading="flag.uploadingPDF"
              accept="application/pdf,application/vnd.ms-excel"
              hide-details="auto"
              label="فایل PDF"
              outlined
              prepend-icon="mdi-file-pdf-box"
              show-size
              @change="handleUploadPDF"
            />
            <v-btn v-if="editMode && data.attachment_url" class="mr-2" color="accent" height="40" outlined>
              <v-icon>mdi-paperclip</v-icon>
              <span>دانلود پیوست </span>
            </v-btn>
          </div>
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
export default {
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
        uploadingAttach: false,
        uploadingPDF: false
      },
      model: {
        is_published: true,
        ...this.data
      },
      attachFile: null,
      pdfFile: null
    };
  },
  created() {
    if (this.editMode) {
      this.setAttachFile();
      this.setPdfFile();
      this.model = JSON.parse(JSON.stringify(this.data));
    }
  },
  methods: {
    normalizeModel() {
      const body = { ...this.model };
      delete body.row;
      return body;
    },
    async handleUploadAttach(file) {
      this.flag.uploading = true;
      try {
        const formData = new FormData();
        formData.append('attachment', file);
        const { data } = await this.$store.dispatch('media/readingAttach', formData);
        this.model.attachment_url = data.file;
      } catch (e) {
        this.errorHandler(e);
      }
      this.flag.uploading = false;
    },
    async handleUploadPDF(file) {
      this.flag.uploading = true;
      try {
        const formData = new FormData();
        formData.append('attachment', file);
        const { data } = await this.$store.dispatch('media/readingAttach', formData);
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
          await this.$store.dispatch('reading/update', { id: this.data.id, body });
        } else {
          await this.$store.dispatch('reading/add', body);
        }
        this.$toast.success('عملیات با موفقیت انجام شد!');
        this.$emit('done');
        this.$emit('close');
      } catch (e) {
        this.errorHandler(e);
      }
      this.flag.loading = false;
    },
    async setAttachFile() {
      if (!this.data.attachment_url) return;
      try {
        const res = await fetch(this.data.attachment_url);
        const data = await res.blob();
        const fileName = this.data.attachment_url.split('/').pop();
        this.attachFile = new File([data], fileName);
      } catch (e) {
        this.errorHandler(e);
      }
    },
    async setPdfFile() {
      if (!this.data.pdf_url) return;
      try {
        const res = await fetch(this.data.pdf_url);
        const data = await res.blob();
        const fileName = this.data.pdf_url.split('/').pop();
        this.pdfFile = new File([data], fileName);
      } catch (e) {
        this.errorHandler(e);
      }
    }
  }
};
</script>

<style scoped></style>
