<template>
  <v-card class="pa-6">
    <h3 class="mb-6">
      <span v-if="editMode">ویرایش ویدئو</span>
      <span v-else>ثبت ویدئو جدید</span>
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
          <v-text-field
            v-model="model.arvan_uuid"
            class="latin-input"
            dir="ltr"
            hide-details="auto"
            label="آدرس آروان"
            outlined
          />
        </v-col>
        <v-col cols="12">
          <v-row>
            <v-col cols="5">
              <v-switch v-model="model.is_published" hide-details>
                <template #label>
                  <span class="ml-2">انتشار یابد؟</span>
                  <strong>{{ model.is_published ? 'بله' : 'خیر' }}</strong>
                </template>
              </v-switch>
              <v-switch v-model="model.is_free" hide-details>
                <template #label>
                  <span class="ml-2">رایگان؟</span>
                  <strong>{{ model.is_free ? 'بله' : 'خیر' }}</strong>
                </template>
              </v-switch>
              <v-switch v-model="model.is_link" hide-details>
                <template #label>
                  <span class="ml-2">لینک دارد؟</span>
                  <strong>{{ model.is_link ? 'بله' : 'خیر' }}</strong>
                </template>
              </v-switch>
            </v-col>
            <v-col cols="7">
              <v-textarea v-model="model.descriptions" hide-details label="توضیحات" outlined />
            </v-col>
          </v-row>
        </v-col>
        <v-col cols="12">
          <v-textarea v-model="model.admin_desc" hide-details label="توضیحات ادمین" outlined />
        </v-col>
        <v-col v-if="model.is_link" cols="12">
          <v-text-field
            v-model="model.attachment_url"
            autofocus
            dir="ltr"
            hide-details="auto"
            label="لینک ویدئو"
            outlined
          />
        </v-col>
        <v-col v-else cols="12">
          <v-file-input
            v-model="file"
            :loading="flag.uploading"
            hide-details="auto"
            label="پیوست"
            outlined
            prepend-icon="mdi-video"
            show-size
            @change="handleUpload"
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
        uploading: false
      },
      model: {
        title: '',
        is_published: true,
        is_free: true,
        is_link: false,
        arvan_uuid: '',
        admin_desc: '',
        descriptions: '',
        attachment_url: '',
        ...this.data
      },
      file: null
    };
  },
  created() {
    if (this.editMode) {
      this.file = this.data.attachment_url;
    }
  },
  methods: {
    normalizeModel() {
      const body = { ...this.model };
      delete body.row;
      return body;
    },
    async handleUpload(file) {
      if (!file) return;

      try {
        this.flag.uploading = true;
        const formData = new FormData();
        formData.append('attachment', file);
        const { data } = await this.$store.dispatch('media/videoAttach', formData);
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
          await this.$store.dispatch('video/update', { id: this.data.id, body });
        } else {
          await this.$store.dispatch('video/add', body);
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
