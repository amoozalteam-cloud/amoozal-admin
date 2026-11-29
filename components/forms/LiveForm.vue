<template>
  <v-card class="pa-6">
    <h3 class="mb-6">
      <span v-if="editMode">ویرایش جلسه زنده</span>
      <span v-else>ثبت جلسه زنده جدید</span>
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
            v-model="model.url"
            :rules="[(v) => !!v || 'لینک الزامیست']"
            hide-details="auto"
            label="لینک"
            outlined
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
        loading: false
      },
      model: {
        title: '',
        url: '',
        ...this.data
      }
    };
  },
  methods: {
    async submitForm() {
      this.flag.loading = true;
      try {
        const body = this.model;
        if (this.editMode) {
          await this.$store.dispatch('live/update', { id: this.data.id, body });
        } else {
          await this.$store.dispatch('live/add', body);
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
