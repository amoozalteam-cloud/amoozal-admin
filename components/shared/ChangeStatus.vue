<template>
  <div class="d-flex flex-column pa-6">
    <div class="text-h6 font-weight-bold mb-6">تغییر وضیعت</div>
    <v-select
      v-model="step"
      :items="items"
      :return-object="returnObject"
      :rules="[(v) => !!v || 'لطفا یک وضعیت را انتخاب کنید']"
      label="انتخاب وضعیت"
      outlined
    />
    <div class="d-flex align-center justify-end">
      <v-btn class="ml-2" large rounded text @click="$emit('close')">انصراف</v-btn>
      <v-btn :loading="loading" class="px-10" color="success" depressed large rounded @click="$emit('confirm', step)">
        <span>تایید</span>
      </v-btn>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ChangeStatus',
  props: {
    items: {
      type: Array,
      required: true
    },
    status: {
      type: String,
      default: ''
    },
    loading: {
      type: Boolean,
      default: false
    },
    returnObject: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      step: this.status
    };
  }
};
</script>

<style scoped></style>
