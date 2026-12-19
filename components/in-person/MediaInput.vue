<template>
  <div class="ip-media">
    <div class="caption grey--text text--darken-1 mb-1">{{ label }}</div>
    <div class="d-flex align-center">
      <div class="ip-media__thumb ml-3" :class="{ video }">
        <video v-if="value && video" :src="url" muted preload="metadata" />
        <img v-else-if="value && !broken" :src="url" alt="" @error="broken = true" />
        <span v-else-if="value" class="ip-media__miss">فایل پیدا نشد</span>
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
        <v-btn v-if="value && !broken" :loading="saving" depressed rounded small text @click="download">
          <v-icon small>mdi-download</v-icon><span class="mr-1">دانلود</span>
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
  data: () => ({ loading: false, saving: false, uploadedUrl: '', broken: false }),
  watch: {
    url() {
      this.broken = false;
    }
  },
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
    // save the file itself; if the server does not allow it, open it in a new tab
    async download() {
      const name = decodeURIComponent(this.url.split('?')[0].split('/').pop() || 'image');
      this.saving = true;
      try {
        const res = await fetch(this.url, { mode: 'cors' });
        if (!res.ok) throw new Error(res.status);
        const href = URL.createObjectURL(await res.blob());
        const a = document.createElement('a');
        a.href = href;
        a.download = name;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(href), 2000);
      } catch (e) {
        window.open(this.url, '_blank', 'noopener');
        this.$toast.info('عکس در برگه‌ی تازه باز شد؛ با راست‌کلیک ← Save image ذخیره کنید');
      }
      this.saving = false;
    },
    async upload(e) {
      const file = e.target.files[0];
      if (!file) return;
      const fd = new FormData();
      fd.append('file', file);
      this.loading = true;
      try {
        const { data } = await this.$axios.$post(this.uploadUrl || IN_PERSON_MEDIA(), fd);
        this.uploadedUrl = data.url;
        this.broken = false;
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
.ip-media__miss {
  font-size: 11px;
  color: #b00020;
  text-align: center;
  padding: 4px;
  line-height: 1.6;
}
.ip-media__thumb img,
.ip-media__thumb video {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
</style>
