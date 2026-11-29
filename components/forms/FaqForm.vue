<template>
  <v-card class="pa-6">
    <h3 class="mb-6">
      <template v-if="editMode"> ویرایش سوال/جواب</template>
      <template v-else> افزودن سوال/جواب</template>
    </h3>

    <v-form v-model="flag.isValid" @submit.prevent="submitForm">
      <v-row dense>
        <v-col cols="12">
          <v-text-field
            v-model="model.question"
            :rules="[(v) => !!v || 'سوال الزامیست']"
            hide-details="auto"
            label="سوال"
            outlined
          />
        </v-col>
        <v-col cols="12">
          <v-textarea
            v-model="model.answer"
            :rules="[(v) => !!v || 'پاسخ الزامیست']"
            hide-details="auto"
            label="پاسخ"
            outlined
          />
        </v-col>
      </v-row>

      <v-divider class="my-6" />
      <div class="d-flex align-center">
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
        isImageChange: false
      },
      model: { status: 1, ...this.data }
    };
  },
  methods: {
    submitForm() {
      const form = {
        question: this.model.question,
        answer: this.model.answer,
        status: this.model.status
      };
      if (this.editMode) {
        return this.editData(form);
      }
      return this.addData(form);
    },
    async addData(form) {
      this.flag.loading = true;
      try {
        await this.$store.dispatch('faq/add', form);
        this.$emit('done');
      } catch (e) {
        this.errorHandler(e);
      }
      this.flag.loading = false;
    },
    async editData(data) {
      this.flag.loading = true;
      try {
        await this.$store.dispatch('faq/update', { id: this.data.id, data });
        this.$emit('done');
      } catch (e) {
        this.errorHandler(e);
      }
      this.flag.loading = false;
    }
  }
};
</script>

<style scoped></style>
