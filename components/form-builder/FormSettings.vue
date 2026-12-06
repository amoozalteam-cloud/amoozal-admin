<template>
  <v-row>
    <v-col cols="12" md="7">
      <v-text-field v-model="f.title" label="عنوان فرم" outlined />
      <v-text-field
        v-model="f.slug"
        :prefix="publicBase"
        class="latin"
        hint="فقط حروف کوچک انگلیسی، عدد و خط تیره"
        label="آدرس فرم"
        outlined
        persistent-hint
      />
      <v-textarea v-model="f.description" auto-grow class="mt-4" label="توضیح داخلی (فقط در پنل)" outlined rows="2" />

      <div class="label mb-2">عکس کاور (صفحه شروع)</div>
      <FormImageUpload :url="f.cover_image_url" label="انتخاب عکس کارگاه" @input="setCover" />
      <div class="caption grey--text mt-1 mb-4">اگر عکس نگذارید، صفحه شروع زمینه‌ی تیره‌ی ساده دارد.</div>

      <v-row dense>
        <v-col cols="12" md="6">
          <div class="label mb-1">شروع پذیرش پاسخ (اختیاری)</div>
          <datePicker
            v-model="f.opens_at"
            clearable
            color="#3AD4A7"
            display-format="jYYYY/jMM/jDD HH:mm"
            format="YYYY-MM-DD HH:mm"
            placeholder="از همین الان"
            type="datetime"
          />
        </v-col>
        <v-col cols="12" md="6">
          <div class="label mb-1">پایان مهلت (اختیاری)</div>
          <datePicker
            v-model="f.closes_at"
            clearable
            color="#3AD4A7"
            display-format="jYYYY/jMM/jDD HH:mm"
            format="YYYY-MM-DD HH:mm"
            placeholder="بدون مهلت"
            type="datetime"
          />
        </v-col>
      </v-row>

      <v-switch
        v-model="showScore"
        class="mt-4"
        color="primary"
        hint="برای آزمون‌هایی که گزینه‌هایشان امتیاز دارد"
        inset
        label="نمایش امتیاز به شرکت‌کننده در پایان"
        persistent-hint
      />
    </v-col>

    <v-col cols="12" md="5">
      <FormPayment :form="form" class="mb-4" />

      <v-card class="rounded-xl pa-4 mb-4" color="grey lighten-4" flat>
        <div class="font-weight-bold mb-2">
          <v-icon color="primary" small>mdi-account-arrow-right</v-icon>
          فانل دیدار
        </div>
        <v-select
          v-model="didarPipeline"
          :items="didarItems"
          :loading="didarLoading"
          background-color="white"
          dense
          hide-details
          item-text="title"
          item-value="id"
          outlined
        />
        <div class="caption grey--text mt-2">
          {{ didarNote || 'هر پاسخ این فرم خودکار در این فانل دیدار، به‌عنوان معامله‌ی جدید ثبت می‌شود.' }}
        </div>
      </v-card>

      <v-card class="rounded-xl pa-4" color="grey lighten-4" flat>
        <div class="font-weight-bold mb-2">
          <v-icon color="primary" small>mdi-shield-check</v-icon>
          تأیید شماره و ساخت کاربر
        </div>
        <div class="caption">
          برای همه‌ی فرم‌ها روشن است: شماره‌ی هر کسی که فرم را پر کند با کد پیامکی تأیید می‌شود و با همان شماره کاربر
          سایت ساخته می‌شود (اگر از قبل کاربر بوده، فقط به او وصل می‌شود). برای همین هر فرم باید یک سؤال «موبایل» داشته
          باشد.
        </div>
      </v-card>

      <v-card class="rounded-xl pa-4 mt-4" color="grey lighten-4" flat>
        <div class="font-weight-bold mb-2">وضعیت</div>
        <v-radio-group v-model="f.status" class="mt-0" hide-details>
          <v-radio v-for="s in statuses" :key="s.value" :label="s.text" :value="s.value" color="primary" />
        </v-radio-group>
        <div class="caption grey--text mt-2">
          پیش‌نویس در سایت دیده نمی‌شود. «بسته شده» دیده می‌شود ولی پاسخ نمی‌پذیرد.
        </div>
      </v-card>
    </v-col>
  </v-row>
</template>

<script>
import datePicker from 'vue-persian-datetime-picker';
import FormImageUpload from './FormImageUpload';
import FormPayment from './FormPayment';
import { FORM_PUBLIC_BASE } from '~/utils/form-builder';
import { DIDAR_PIPELINES } from '~/api';

export default {
  components: { datePicker, FormImageUpload, FormPayment },
  props: {
    form: { type: Object, required: true }
  },
  data: () => ({ didarPipelines: [], didarLoading: false, didarNote: '' }),
  async mounted() {
    this.didarLoading = true;
    try {
      const { data } = await this.$axios.$get(DIDAR_PIPELINES());
      this.didarPipelines = data.pipelines || [];
      if (!data.configured) this.didarNote = 'اتصال دیدار روی این سرور تنظیم نشده است.';
      else if (data.error) this.didarNote = data.error;
    } catch (e) {
      this.didarNote = 'فهرست فانل‌های دیدار خوانده نشد.';
    } finally {
      this.didarLoading = false;
    }
  },
  computed: {
    didarItems() {
      return [{ id: '', title: 'به دیدار فرستاده نشود' }, ...this.didarPipelines];
    },
    didarPipeline: {
      get() {
        const d = this.f.settings && this.f.settings.didar;
        if (d && 'pipeline_id' in d) return d.pipeline_id || '';
        return this.f.didar_pipeline_id || '';
      },
      set(value) {
        this.$set(this.f, 'settings', { ...(this.f.settings || {}), didar: { pipeline_id: value || null } });
      }
    },
    f() {
      return this.form; // فرم‌ساز مستقیم روی همین شیء کار می‌کند
    },
    publicBase() {
      return FORM_PUBLIC_BASE;
    },
    statuses() {
      return this.$store.getters['form/statuses'];
    },
    showScore: {
      get() {
        return !!(this.f.settings && this.f.settings.show_score);
      },
      set(value) {
        this.$set(this.f, 'settings', { ...(this.f.settings || {}), show_score: value });
      }
    }
  },
  methods: {
    setCover({ path, url }) {
      this.f.cover_image = path;
      this.f.cover_image_url = url;
    }
  }
};
</script>

<style scoped>
.label {
  font-size: 12px;
  color: #888;
}
</style>
