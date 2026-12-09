<template>
  <v-dialog :value="value" content-class="rounded-xl" scrollable width="760" @input="$emit('input', $event)">
    <v-card class="rounded-xl">
      <v-card-title class="d-block">
        <h3>تنظیمات صفحه‌ی همه‌ی حضوری‌ها</h3>
        <div class="caption grey--text">بخش «تجربه‌ی هنرجوها» و دکمه‌ی مشاوره‌ی رایگانِ صفحه‌ی ‎/in-person</div>
      </v-card-title>
      <v-card-text>
        <div class="d-flex align-center mt-2 mb-2">
          <strong>ویدیوهای تجربه‌ی هنرجوها</strong>
          <v-spacer />
          <span class="caption grey--text">اگر خالی باشد، ویدیوهای نظر هنرجوهای خود کلاس‌ها نشان داده می‌شود.</span>
        </div>
        <div v-for="(v, i) in model.videos" :key="i" class="ip-hub-row">
          <div class="ip-hub-row__num">{{ i + 1 }}</div>
          <div class="flex-grow-1">
            <v-text-field
              v-model="v.title"
              dense
              hide-details
              outlined
              placeholder="عنوان (مثلاً: تجربه‌ی کارگاه کمد استایلینگ)"
            />
            <v-text-field
              v-model="v.video"
              class="mt-2 latin"
              dense
              hide-details
              outlined
              placeholder="لینک ویدیو (آپارات، یوتیوب یا فایل mp4)"
            />
            <MediaInput v-model="v.poster" :preview-url="v.poster_url" class="mt-2" label="عکس روی ویدیو (اختیاری)" />
          </div>
          <div class="d-flex flex-column mr-2">
            <v-btn :disabled="i === 0" icon small @click="move(i, -1)"><v-icon small>mdi-chevron-up</v-icon></v-btn>
            <v-btn :disabled="i === model.videos.length - 1" icon small @click="move(i, 1)"
              ><v-icon small>mdi-chevron-down</v-icon></v-btn
            >
            <v-btn color="error" icon small @click="model.videos.splice(i, 1)"><v-icon small>mdi-close</v-icon></v-btn>
          </div>
        </div>
        <div class="d-flex align-center mt-2">
          <v-btn depressed rounded small @click="model.videos.push({ title: '', video: '', poster: '' })">
            <v-icon small>mdi-link-plus</v-icon><span class="mr-1">افزودن لینک ویدیو</span>
          </v-btn>
          <input ref="file" accept="video/mp4,video/webm,video/quicktime" hidden type="file" @change="upload" />
          <v-btn :loading="uploading" class="mr-2" depressed rounded small @click="$refs.file.click()">
            <v-icon small>mdi-upload</v-icon><span class="mr-1">آپلود ویدیو</span>
          </v-btn>
        </div>

        <v-divider class="my-6" />
        <FormPicker
          v-model="model.consult_form_id"
          :initial="model.consult_form"
          hint="خالی = پرتکرارترین فرم مشاوره‌ی کلاس‌ها"
          label="فرم دکمه‌ی «مشاوره‌ی رایگان» صفحه"
          @picked="model.consult_form = $event"
        />
      </v-card-text>
      <v-card-actions class="pa-4">
        <v-spacer />
        <v-btn rounded text @click="$emit('input', false)">بستن</v-btn>
        <v-btn :loading="saving" color="primary" depressed rounded @click="save">ذخیره</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
import FormPicker from '~/components/in-person/FormPicker';
import MediaInput from '~/components/in-person/MediaInput';
import { IN_PERSON_HUB, IN_PERSON_MEDIA } from '~/api';

export default {
  components: { FormPicker, MediaInput },
  props: { value: { type: Boolean, default: false } },
  data: () => ({ model: { videos: [], consult_form_id: null, consult_form: null }, saving: false, uploading: false }),
  watch: {
    value(v) {
      if (v) this.fetch();
    }
  },
  methods: {
    async fetch() {
      try {
        const { data } = await this.$axios.$get(IN_PERSON_HUB());
        this.model = {
          videos: data.videos || [],
          consult_form_id: data.consult_form_id,
          consult_form: data.consult_form
        };
      } catch (e) {
        this.errorHandler(e);
      }
    },
    move(i, d) {
      const v = this.model.videos.splice(i, 1)[0];
      this.model.videos.splice(i + d, 0, v);
    },
    async upload(e) {
      const file = e.target.files[0];
      if (!file) return;
      const fd = new FormData();
      fd.append('file', file);
      this.uploading = true;
      try {
        const { data } = await this.$axios.$post(IN_PERSON_MEDIA(), fd);
        this.model.videos.push({ title: '', video: data.path, poster: '', video_url: data.url });
      } catch (err) {
        this.errorHandler(err);
      }
      this.uploading = false;
      e.target.value = '';
    },
    async save() {
      const videos = this.model.videos
        .filter((v) => (v.video || '').trim())
        .map((v) => ({ title: v.title || null, video: v.video.trim(), poster: v.poster || null }));
      this.saving = true;
      try {
        await this.$axios.$put(IN_PERSON_HUB(), { videos, consult_form_id: this.model.consult_form_id || null });
        this.$toast.success('ذخیره شد');
        this.$emit('input', false);
      } catch (e) {
        this.errorHandler(e);
      }
      this.saving = false;
    }
  }
};
</script>

<style scoped>
.ip-hub-row {
  display: flex;
  align-items: flex-start;
  border: 1px solid #eee;
  border-radius: 12px;
  padding: 10px;
  margin-bottom: 10px;
}
.ip-hub-row__num {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: #e3f8f1;
  color: #0c7d5c;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-left: 10px;
  flex: 0 0 26px;
}
</style>
