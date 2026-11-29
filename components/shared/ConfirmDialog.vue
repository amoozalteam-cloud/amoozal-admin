<template>
  <v-dialog
    :persistent="persistent"
    :value="show"
    content-class="rounded-xl"
    width="500"
    @click:outside="$emit('close')"
  >
    <v-card class="rounded-xl">
      <v-card-text class="text-h6 font-weight-bold pt-6">{{ title }}</v-card-text>

      <div class="px-6 pb-6 text-h6">
        <template v-if="name">
          <span>از حذف</span>
          <strong>{{ name }}</strong>
          <span>مطمئن هستید؟</span>
        </template>
        <slot v-else name="content" />
      </div>
      <v-card-actions class="justify-end pb-4">
        <v-btn class="px-5" large rounded text @click="$emit('close')">انصراف</v-btn>
        <v-btn
          v-if="withReject"
          :disabled="loading"
          class="px-8"
          color="error"
          depressed
          large
          rounded
          @click="$emit('reject')"
        >
          عدم تایید
        </v-btn>
        <v-btn :color="color" :loading="loading" class="px-12" depressed large rounded @click="$emit('confirm')">
          تأیید
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
export default {
  props: {
    show: {
      type: Boolean,
      default: false
    },
    title: {
      type: String,
      default: 'مطمئن هستید؟'
    },
    withReject: {
      type: Boolean,
      default: false
    },
    name: {
      type: String,
      default: null
    },
    color: {
      type: String,
      default: 'error'
    },
    loading: {
      type: Boolean,
      default: false
    },
    persistent: {
      type: Boolean,
      default: false
    }
  }
};
</script>

<style scoped>
.v-sheet--offset {
  top: -20px;
  position: relative;
}
</style>
