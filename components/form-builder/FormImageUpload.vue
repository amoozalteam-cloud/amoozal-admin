<template>
  <div class="d-flex align-center">
    <v-img v-if="url" :src="url" class="rounded-lg ml-3 grey lighten-3" contain height="64" max-width="96" width="96" />
    <v-btn :loading="loading" depressed rounded small @click="$refs.file.click()">
      <v-icon small class="ml-1">mdi-image-plus</v-icon>
      {{ url ? 'تغییر عکس' : label }}
    </v-btn>
    <v-btn v-if="url" class="mr-1" color="error" icon small @click="$emit('input', { path: null, url: null })">
      <v-icon small>mdi-close</v-icon>
    </v-btn>
    <input ref="file" accept="image/jpeg,image/png,image/webp" class="d-none" type="file" @change="upload" />
  </div>
</template>

<script>
export default {
  props: {
    url: { type: String, default: null },
    label: { type: String, default: 'افزودن عکس' }
  },
  data: () => ({ loading: false }),
  methods: {
    async upload(event) {
      const file = event.target.files[0];
      event.target.value = '';
      if (!file) return;
      if (file.size > 20 * 1024 * 1024) {
        this.$toast.error('حجم عکس حداکثر ۲۰ مگابایت (سرور خودش سبکش می‌کند)');
        return;
      }
      this.loading = true;
      try {
        const { data } = await this.$store.dispatch('form/uploadMedia', file);
        this.$emit('input', data);
      } catch (e) {
        this.errorHandler(e);
      }
      this.loading = false;
    }
  }
};
</script>
