<template>
  <v-dialog :value="value" content-class="rounded-xl" scrollable width="760" @input="$emit('input', $event)">
    <v-card class="rounded-xl">
      <v-card-title class="d-block">
        <h3>تنظیمات صفحه‌ی همه‌ی حضوری‌ها</h3>
        <div class="caption grey--text">
          بنرهای بالا، بخش «تجربه‌ی هنرجوها» و دکمه‌ی مشاوره‌ی رایگانِ صفحه‌ی ‎/in-person
        </div>
      </v-card-title>
      <v-card-text>
        <div class="d-flex align-center mt-2 mb-2">
          <strong>بنرهای بالای صفحه</strong>
          <v-spacer />
          <span class="caption grey--text">اولی بزرگ، دو تای بعدی کنارش؛ بیشتر از سه تا در اسلایدر می‌چرخند.</span>
        </div>
        <div v-for="(b, i) in model.banners" :key="'b' + i" class="ip-hub-row">
          <div class="ip-hub-row__num">{{ i + 1 }}</div>
          <div class="flex-grow-1">
            <MediaInput v-model="b.image" :preview-url="b.image_url" label="عکس بنر (دسکتاپ)" />
            <MediaInput
              v-model="b.mobile_image"
              :preview-url="b.mobile_image_url"
              class="mt-2"
              label="عکس موبایل (اختیاری)"
            />
            <v-text-field
              v-model="b.url"
              class="mt-2 latin"
              dense
              hide-details
              outlined
              placeholder="لینک (مثلاً ‎/in-person/workshop-fashion-styling-closet)"
            />
            <v-text-field
              v-model="b.title"
              class="mt-2"
              dense
              hide-details
              outlined
              placeholder="متن جایگزین عکس (سئو)"
            />
          </div>
          <div class="d-flex flex-column mr-2">
            <v-btn :disabled="i === 0" icon small @click="moveIn('banners', i, -1)"
              ><v-icon small>mdi-chevron-up</v-icon></v-btn
            >
            <v-btn :disabled="i === model.banners.length - 1" icon small @click="moveIn('banners', i, 1)"
              ><v-icon small>mdi-chevron-down</v-icon></v-btn
            >
            <v-btn color="error" icon small @click="model.banners.splice(i, 1)"><v-icon small>mdi-close</v-icon></v-btn>
          </div>
        </div>
        <v-btn depressed rounded small @click="model.banners.push({ image: '', mobile_image: '', url: '', title: '' })">
          <v-icon small>mdi-image-plus</v-icon><span class="mr-1">افزودن بنر</span>
        </v-btn>

        <v-divider class="my-6" />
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
        <h4 class="mb-1">مدرس‌های صفحه‌ی حضوری و صفحه‌ی اصلی</h4>
        <v-radio-group v-model="model.teachers_mode" class="mt-1" dense hide-details row>
          <v-radio label="خودکار (مدرس‌های کلاس‌ها، جدیدترین اول)" value="auto" />
          <v-radio label="انتخاب دستی" value="manual" />
        </v-radio-group>
        <div v-if="model.teachers_mode === 'manual'" class="mt-3">
          <div class="caption grey--text mb-2">
            از «لیست مدرس‌ها»؛ به همین ترتیب نشان داده می‌شوند (صفحه‌ی اصلی ۶ نفر اول، صفحه‌ی حضوری تا ۱۲ نفر).
          </div>
          <TeacherPicker v-model="model.hub_teachers" />
        </div>

        <v-divider class="my-6" />
        <FormPicker
          v-model="model.consult_form_id"
          :initial="model.consult_form"
          hint="همین فرم پشت دکمه‌ی «مشاوره‌ی رایگان» کل سایت است (هدر، منوی موبایل، فوتر، صفحه‌ی دوره‌ها). خالی = پرتکرارترین فرم مشاوره‌ی کلاس‌ها"
          label="فرم دکمه‌ی «مشاوره‌ی رایگان» سایت"
          @picked="model.consult_form = $event"
        />
        <v-alert
          v-if="model.consult_form && model.consult_form.status !== 'published'"
          class="mt-3 mb-0"
          dense
          text
          type="warning"
        >
          این فرم {{ model.consult_form.status === 'closed' ? 'بسته' : 'پیش‌نویس' }} است و تا وقتی «منتشرشده» نشود،
          دکمه‌ی مشاوره در سایت دیده نمی‌شود. از منوی «فرم‌ها» وضعیتش را «منتشرشده» کنید.
        </v-alert>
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
import TeacherPicker from '~/components/in-person/TeacherPicker';
import { IN_PERSON_HUB, IN_PERSON_MEDIA } from '~/api';

export default {
  components: { FormPicker, MediaInput, TeacherPicker },
  props: { value: { type: Boolean, default: false } },
  data: () => ({
    model: {
      banners: [],
      videos: [],
      consult_form_id: null,
      consult_form: null,
      teachers_mode: 'auto',
      hub_teachers: []
    },
    saving: false,
    uploading: false
  }),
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
          banners: data.banners || [],
          videos: data.videos || [],
          consult_form_id: data.consult_form_id,
          consult_form: data.consult_form,
          teachers_mode: data.teachers_mode || 'auto',
          hub_teachers: (data.teacher_cards || []).map((t) => ({
            teacher_id: t.id,
            name: t.name,
            role: t.role || '',
            bio: ''
          }))
        };
      } catch (e) {
        this.errorHandler(e);
      }
    },
    moveIn(key, i, d) {
      const v = this.model[key].splice(i, 1)[0];
      this.model[key].splice(i + d, 0, v);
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
        const banners = this.model.banners
          .filter((b) => (b.image || '').trim())
          .map((b) => ({
            image: b.image.trim(),
            mobile_image: b.mobile_image || null,
            url: b.url || null,
            title: b.title || null
          }));
        await this.$axios.$put(IN_PERSON_HUB(), {
          videos,
          banners,
          consult_form_id: this.model.consult_form_id || null,
          teachers_mode: this.model.teachers_mode,
          teacher_ids: this.model.hub_teachers
            .map((t) => t.teacher_id)
            .filter(Boolean)
            .slice(0, 12)
        });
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
