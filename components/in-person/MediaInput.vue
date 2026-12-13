<template>
  <div class="ip-media">
    <div class="caption grey--text text--darken-1 mb-1">{{ label }}</div>
    <div class="d-flex align-center">
      <div class="ip-media__thumb ml-3" :class="{ video }">
        <video v-if="value && video" :src="url" muted preload="metadata" />
        <img v-else-if="value" :src="url" alt="" />
        <v-icon v-else color="grey">{{ video ? 'mdi-video-outline' : 'mdi-image-outline' }}</v-icon>
      </div>
      <div class="flex-grow-1">
        <input
          ref="file"
          :accept="video ? 'video/mp4,video/webm,video/quicktime' : 'image/*'"
          hidden
          type="file"
          @change="upload"
        />
        <v-btn :loading="loading" class="ml-1" depressed rounded small @click="$refs.file.click()">
          <v-icon small>mdi-upload</v-icon><span class="mr-1">آپلود</span>
        </v-btn>
        <v-btn v-if="value" depressed rounded small text color="error" @click="$emit('input', '')">حذف</v-btn>
        <v-text-field
          :value="value"
          class="mt-2 latin"
          dense
          hide-details
          outlined
          placeholder="یا آدرس فایل"
          @change="$emit('input', $event)"
        />
      </div>
    </div>
  </div>
</template>

<script>
import { IN_PERSON_MEDIA } from '~/api';

export default {
  props: {
    value: { type: String, default: '' },
    label: { type: String, default: '' },
    video: { type: Boolean, default: false },
    previewUrl: { type: String, default: '' },
    // where to upload (the in-person media endpoint by default)
    uploadUrl: { type: String, default: '' },
    // base for paths that start with «/» (images of the site itself)
    siteBase: { type: String, default: '' }
  },
  data: () => ({ loading: false, uploadedUrl: '' }),
  computed: {
    url() {
      if (!this.value) return '';
      if (/^https?:\/\//.test(this.value)) return this.value;
      if (this.value.startsWith('/') && this.siteBase) return this.siteBase + this.value;
      return (
        this.uploadedUrl ||
        this.previewUrl ||
        this.$axios.defaults.baseURL.replace(/\/api.*$/, '') + '/storage/' + this.value
      );
    }
  },
  methods: {
    async upload(e) {
      const file = e.target.files[0];
      if (!file) return;
      const fd = new FormData();
      fd.append('file', file);
      this.loading = true;
      try {
        const { data } = await this.$axios.$post(this.uploadUrl || IN_PERSON_MEDIA(), fd);
        this.uploadedUrl = data.url;
        this.$emit('input', data.path);
      } catch (err) {
        this.errorHandler(err);
      }
      this.loading = false;
      e.target.value = '';
    }
  }
};
</script>

<style scoped>
.ip-media__thumb {
  width: 84px;
  height: 84px;
  border-radius: 12px;
  background: #f2f2f2;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  flex: none;
}
.ip-media__thumb img,
.ip-media__thumb video {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
</style>
