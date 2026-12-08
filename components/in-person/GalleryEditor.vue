<template>
  <div>
    <div class="d-flex align-center mb-2">
      <strong>{{ label }}</strong>
      <v-spacer />
      <input ref="file" :accept="video ? 'video/*' : 'image/*'" hidden multiple type="file" @change="upload" />
      <v-btn :loading="loading" color="primary" depressed rounded x-small @click="$refs.file.click()">
        <v-icon x-small>mdi-upload</v-icon>آپلود {{ video ? 'ویدیو' : 'عکس' }}
      </v-btn>
    </div>
    <div v-if="!items.length" class="caption grey--text">{{ empty }}</div>
    <div class="ip-gal">
      <div v-for="(it, i) in items" :key="i" class="ip-gal__item">
        <video v-if="video" :src="src(it)" muted preload="metadata" />
        <img v-else :src="src(it)" alt="" />
        <v-text-field
          v-if="video"
          :value="it.title"
          class="mt-1"
          dense
          hide-details
          placeholder="عنوان (اختیاری)"
          @input="setTitle(i, $event)"
        />
        <div class="ip-gal__bar">
          <v-btn :disabled="i === 0" dark icon x-small @click="move(i, -1)"
            ><v-icon x-small>mdi-chevron-right</v-icon></v-btn
          >
          <v-btn :disabled="i === items.length - 1" dark icon x-small @click="move(i, 1)"
            ><v-icon x-small>mdi-chevron-left</v-icon></v-btn
          >
          <v-btn dark icon x-small @click="remove(i)"><v-icon x-small>mdi-close</v-icon></v-btn>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { IN_PERSON_MEDIA } from '~/api';

// عکس‌ها: لیست مسیر/آدرس. ویدیوها: لیست {title, video, poster}
export default {
  props: {
    value: { type: Array, default: () => [] },
    label: { type: String, default: '' },
    empty: { type: String, default: 'خالی است؛ در صفحه نشان داده نمی‌شود.' },
    video: { type: Boolean, default: false }
  },
  data: () => ({ loading: false, urls: {} }),
  computed: {
    items() {
      return this.value || [];
    }
  },
  methods: {
    src(it) {
      const p = this.video ? it.video : it;
      if (!p) return '';
      if (/^https?:\/\//.test(p)) return p;
      return this.urls[p] || this.$axios.defaults.baseURL.replace(/\/api.*$/, '') + '/storage/' + p;
    },
    async upload(e) {
      const files = Array.from(e.target.files || []);
      this.loading = true;
      const added = [];
      for (const f of files) {
        const fd = new FormData();
        fd.append('file', f);
        try {
          const { data } = await this.$axios.$post(IN_PERSON_MEDIA(), fd);
          this.$set(this.urls, data.path, data.url);
          added.push(this.video ? { title: '', video: data.path, poster: null } : data.path);
        } catch (err) {
          this.errorHandler(err);
        }
      }
      this.$emit('input', [...this.items, ...added]);
      this.loading = false;
      e.target.value = '';
    },
    setTitle(i, v) {
      const list = this.items.slice();
      list[i] = { ...list[i], title: v };
      this.$emit('input', list);
    },
    move(i, d) {
      const list = this.items.slice();
      [list[i], list[i + d]] = [list[i + d], list[i]];
      this.$emit('input', list);
    },
    remove(i) {
      const list = this.items.slice();
      list.splice(i, 1);
      this.$emit('input', list);
    }
  }
};
</script>

<style scoped>
.ip-gal {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
  gap: 10px;
}
.ip-gal__item {
  position: relative;
}
.ip-gal__item img,
.ip-gal__item video {
  width: 100%;
  height: 150px;
  object-fit: cover;
  border-radius: 10px;
  display: block;
  background: #eee;
}
.ip-gal__bar {
  position: absolute;
  top: 4px;
  left: 4px;
  right: 4px;
  display: flex;
  justify-content: space-between;
  background: rgba(0, 0, 0, 0.35);
  border-radius: 8px;
}
</style>
