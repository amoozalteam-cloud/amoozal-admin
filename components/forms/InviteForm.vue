<template>
  <v-card class="pa-6">
    <h3 class="mb-6">
      <span v-if="editMode">ویرایش دعوت</span>
      <span v-else>ثبت دعوت جدید</span>
    </h3>
    <v-form v-model="flag.isValid" @submit.prevent="submitForm">
      <v-row dense>
        <v-col cols="12">
          <v-text-field v-model="model.title" hide-details="auto" label="عنوان" outlined />
        </v-col>
        <v-col cols="12">
          <v-text-field v-model="model.link" dir="ltr" hide-details="auto" label="لینک" outlined />
        </v-col>
        <template v-if="!editMode">
          <v-col cols="12" md="5">
            <v-text-field v-model="model.capacity" hide-details="auto" label="ظرفیت" min="0" outlined type="number" />
          </v-col>
          <v-col cols="12" md="7">
            <v-switch v-model="model.is_vip" :label="`ویژه شود؟ ${model.is_vip ? 'بله' : 'خیر'}`" hide-details inset />
          </v-col>
        </template>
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
        link: null,
        capacity: 10,
        is_vip: false,
        ...this.data
      }
    };
  },
  computed: {
    today() {
      const now = new Date();
      return now.toISOString();
    }
  },
  created() {
    if (!this.$route.query.course_id) {
      this.$toast.error('لطفا از لیست دوره وارد شود');
      this.$emit('close');
    }
  },
  methods: {
    async submitForm() {
      this.flag.loading = true;
      try {
        const body = this.model;
        if (this.editMode) {
          delete body.is_vip;
          delete body.capacity;
          delete body.row;
          await this.$store.dispatch('course/updateInvite', {
            id: this.$route.query.course_id,
            modelID: this.model.id,
            body
          });
        } else {
          await this.$store.dispatch('course/addInvite', { id: this.$route.query.course_id, body });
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
