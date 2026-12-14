<template>
  <div class="cw cw__head">
    <div class="cw__crumb">
      <nuxt-link to="/form">ثبت‌نام و فروش / فرم‌ها</nuxt-link>
      <v-icon x-small>mdi-chevron-left</v-icon>
      <span>{{ form ? form.title || 'بدون عنوان' : '…' }}</span>
    </div>
    <div class="cw__hrow">
      <div class="cw__poster">
        <img v-if="cover" :src="cover" alt="" />
        <v-icon v-else color="#b8b2a8">mdi-file-document-outline</v-icon>
      </div>
      <div class="cw__ht">
        <h1>{{ form ? form.title || 'بدون عنوان' : '…' }}</h1>
        <div class="cw__meta">
          <span v-if="form" :class="['cw__st', { on: published }]"><i />{{ statusText }}</span>
          <slot name="meta" />
          <a v-if="form && form.slug" :href="link" class="cw__link" dir="ltr" target="_blank">{{ shortLink }}</a>
        </div>
      </div>
      <v-spacer />
      <slot name="actions" />
    </div>
    <div class="cw__tabs">
      <button :class="{ on: active === 'questions' }" type="button" @click="go('questions')">سؤال‌ها</button>
      <button :class="{ on: active === 'settings' }" type="button" @click="go('settings')">تنظیمات و پرداخت</button>
      <button :class="{ on: active === 'responses' }" type="button" @click="go('responses')">
        پاسخ‌ها<span v-if="count" class="cw__count">{{ count.toLocaleString('fa-IR') }}</span>
      </button>
    </div>
  </div>
</template>

<script>
import { publicFormUrl } from '~/utils/form-builder';

// سربرگ مشترک «ویرایش فرم» و «پاسخ‌ها» (همان قالب صفحه‌ی کار دوره)
export default {
  props: {
    form: { type: Object, default: null },
    active: { type: String, default: 'questions' },
    statusText: { type: String, default: '' },
    published: { type: Boolean, default: false },
    count: { type: Number, default: 0 }
  },
  computed: {
    cover() {
      const f = this.form || {};
      return (
        f.cover_image_url || (typeof f.cover_image === 'string' && /^https?:/.test(f.cover_image) ? f.cover_image : '')
      );
    },
    link() {
      return publicFormUrl(this.form.slug);
    },
    shortLink() {
      return this.link.replace(/^https?:\/\//, '');
    }
  },
  methods: {
    go(t) {
      if (t === this.active) return;
      if (t === 'responses') return this.$router.push({ path: '/form/responses', query: { id: this.form.id } });
      if (this.$route.path.startsWith('/form/edit')) return this.$emit('tab', t);
      this.$router.push({
        path: '/form/edit',
        query: { id: this.form.id, tab: t === 'settings' ? 'settings' : undefined }
      });
    }
  }
};
</script>

<style lang="scss" scoped>
@import '~/assets/scss/workspace';
.cw__link {
  color: #0f6b52;
  font-size: 12px;
  text-decoration: none;
}
.cw__count {
  margin-right: 6px;
  font-size: 11px;
  background: #f1eee8;
  border-radius: 10px;
  padding: 1px 7px;
}
</style>
