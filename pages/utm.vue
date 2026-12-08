<template>
  <div class="utm">
    <h2 class="mb-1">لینک‌ساز utm</h2>
    <div class="grey--text text-caption mb-4">
      لینک را این‌جا بسازید و همان را منتشر کنید؛ هر کس با آن بیاید و فرم پر کند یا خرید کند، در داشبورد مارکتینگ با
      همین منبع و کمپین دیده می‌شود.
    </div>

    <div class="card">
      <v-text-field v-model="m.base_url" dense dir="ltr" label="آدرس صفحه (فرم، دوره، صفحه‌ی اصلی …)" outlined />
      <div class="label">منبع (کجا منتشر می‌شود؟)</div>
      <div class="presets">
        <span v-for="s in sources" :key="s.v" :class="{ on: m.source === s.v }" @click="m.source = s.v">{{ s.t }}</span>
      </div>
      <div class="label">نوع</div>
      <div class="presets">
        <span
          v-for="s in mediums"
          :key="s.v"
          :class="{ on: m.medium === s.v }"
          @click="m.medium = m.medium === s.v ? '' : s.v"
          >{{ s.t }}</span
        >
      </div>
      <v-row dense class="mt-2">
        <v-col cols="12" md="3"><v-text-field v-model="m.source" dense dir="ltr" label="source" outlined /></v-col>
        <v-col cols="12" md="3"
          ><v-text-field v-model="m.medium" dense dir="ltr" label="medium (اختیاری)" outlined
        /></v-col>
        <v-col cols="12" md="3">
          <v-text-field
            v-model="m.campaign"
            dense
            dir="ltr"
            label="نام کمپین (campaign)"
            outlined
            placeholder="yalda-1405"
          />
        </v-col>
        <v-col cols="12" md="3"
          ><v-text-field v-model="m.content" dense dir="ltr" label="content (اختیاری)" outlined
        /></v-col>
      </v-row>
      <v-text-field v-model="m.label" dense label="یادداشت برای خودتان (مثلاً استوری یلدا – پیج اصلی)" outlined />
      <div class="preview" dir="ltr">{{ preview || 'آدرس، منبع و نام کمپین را وارد کنید' }}</div>
      <v-btn :disabled="!preview" :loading="saving" class="mt-3" color="primary" depressed rounded @click="save">
        <v-icon small>mdi-link-variant</v-icon> ساخت و کپی لینک
      </v-btn>
    </div>

    <div class="card mt-4">
      <h3>لینک‌های ساخته‌شده <span>آمار از زمان ساخت لینک</span></h3>
      <v-data-table
        :headers="headers"
        :items="items"
        :loading="loading"
        disable-pagination
        disable-sort
        hide-default-footer
        no-data-text="هنوز لینکی ساخته نشده"
      >
        <template #[`item.label`]="{ item }">
          <b>{{ item.label || item.campaign }}</b>
          <div class="url" dir="ltr">{{ item.url }}</div>
        </template>
        <template #[`item.source`]="{ item }">
          <span class="code" dir="ltr">{{
            [item.source, item.medium, item.campaign].filter(Boolean).join(' / ')
          }}</span>
        </template>
        <template #[`item.form_leads`]="{ item }">{{ fa(item.form_leads) }}</template>
        <template #[`item.invoices`]="{ item }">{{ fa(item.invoices) }}</template>
        <template #[`item.created_at`]="{ item }">
          <span class="grey--text">{{ dateTime(item.created_at) }}</span>
        </template>
        <template #[`item.actions`]="{ item }">
          <v-btn small text color="primary" @click="copy(item.url)">کپی</v-btn>
          <v-btn small text color="error" @click="remove(item)">حذف</v-btn>
        </template>
      </v-data-table>
    </div>
  </div>
</template>

<script>
import { UTM_LINK } from '~/api';
import { jalaliDateTime } from '~/utils/form-builder';

const norm = (v) =>
  (v || '')
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, '-')
    .replace(/^-+|-+$/g, '');

export default {
  data: () => ({
    m: { base_url: 'https://amoozal.com/', source: 'instagram', medium: 'story', campaign: '', content: '', label: '' },
    items: [],
    loading: false,
    saving: false,
    sources: [
      { v: 'instagram', t: 'اینستاگرام' },
      { v: 'telegram', t: 'تلگرام' },
      { v: 'whatsapp', t: 'واتس‌اپ' },
      { v: 'youtube', t: 'یوتیوب' },
      { v: 'google', t: 'گوگل' },
      { v: 'sms', t: 'پیامک' },
      { v: 'email', t: 'ایمیل' },
      { v: 'influencer', t: 'اینفلوئنسر' }
    ],
    mediums: [
      { v: 'story', t: 'استوری' },
      { v: 'post', t: 'پست' },
      { v: 'reel', t: 'ریلز' },
      { v: 'bio', t: 'بیو' },
      { v: 'direct', t: 'دایرکت' },
      { v: 'ads', t: 'تبلیغ پولی' },
      { v: 'channel', t: 'کانال' }
    ],
    headers: [
      { text: 'لینک', value: 'label' },
      { text: 'منبع / نوع / کمپین', value: 'source' },
      { text: 'پاسخ فرم', value: 'form_leads' },
      { text: 'خرید ناموفق', value: 'invoices' },
      { text: 'ساخته شده', value: 'created_at' },
      { text: '', value: 'actions', align: 'end' }
    ]
  }),
  computed: {
    preview() {
      const base = (this.m.base_url || '').trim();
      if (!/^https?:\/\/\S+\.\S+/.test(base) || !norm(this.m.source) || !norm(this.m.campaign)) return '';
      const [main, hash] = base.split('#');
      const p = new URLSearchParams();
      ['source', 'medium', 'campaign', 'content'].forEach(
        (k) => norm(this.m[k]) && p.append('utm_' + k, norm(this.m[k]))
      );
      return main + (main.includes('?') ? '&' : '?') + p.toString() + (hash ? '#' + hash : '');
    }
  },
  mounted() {
    this.fetch();
  },
  methods: {
    dateTime: jalaliDateTime,
    fa: (n) => Number(n || 0).toLocaleString('fa-IR'),
    async fetch() {
      this.loading = true;
      try {
        this.items = (await this.$axios.$get(UTM_LINK())).data;
      } catch (e) {
        this.$toast.error('خطا در دریافت لینک‌ها');
      }
      this.loading = false;
    },
    async save() {
      this.saving = true;
      try {
        const { data } = await this.$axios.$post(UTM_LINK(), this.m);
        this.copy(data.url, 'لینک ساخته و کپی شد');
        this.m.campaign = '';
        this.m.content = '';
        this.m.label = '';
        this.fetch();
      } catch (e) {
        const d = e.response && e.response.data;
        const errors = d && d.errors ? Object.values(d.errors).flat() : [];
        this.$toast.error(errors[0] || 'ذخیره نشد');
      }
      this.saving = false;
    },
    async remove(item) {
      if (!confirm('این لینک از لیست حذف شود؟ (لینکی که منتشر شده همچنان کار می‌کند)')) return;
      await this.$axios.$delete(UTM_LINK(item.id));
      this.fetch();
    },
    copy(text, msg = 'کپی شد') {
      navigator.clipboard.writeText(text).then(
        () => this.$toast.success(msg),
        () => this.$toast.info(text)
      );
    }
  }
};
</script>

<style scoped>
.utm {
  padding: 4px 8px;
}
.card {
  background: #fff;
  border-radius: 16px;
  padding: 18px;
}
.card h3 {
  font-size: 15px;
  margin-bottom: 10px;
}
.card h3 span {
  color: #999;
  font-size: 12px;
  font-weight: normal;
  margin-right: 6px;
}
.label {
  font-size: 13px;
  color: #666;
  margin: 2px 0 6px;
}
.presets {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 10px;
}
.presets span {
  border: 1.5px solid #e4e4e4;
  border-radius: 18px;
  padding: 4px 14px;
  font-size: 13px;
  cursor: pointer;
}
.presets span.on {
  border-color: #3ad4a7;
  background: #f1fcf8;
  font-weight: bold;
}
.preview {
  background: #111;
  color: #3ad4a7;
  border-radius: 12px;
  padding: 12px 14px;
  font-size: 13px;
  word-break: break-all;
  font-family: monospace;
}
.code,
.url {
  font-family: monospace;
}
.url {
  font-size: 11px;
  color: #999;
  word-break: break-all;
  max-width: 420px;
}
</style>
