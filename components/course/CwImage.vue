<template>
  <div :class="['cwi', { 'cwi--wide': wide }]">
    <label :class="['cwi__box', { empty: !src }]">
      <img v-if="src" :src="src" alt="" />
      <span v-else class="cwi__ph"><v-icon>mdi-image-plus-outline</v-icon></span>
      <span v-if="loading" class="cwi__ld"><v-progress-circular color="white" indeterminate size="28" /></span>
      <input accept="image/png,image/jpeg,image/webp" type="file" @change="pick" />
    </label>
    <div class="cwi__t">
      <b>{{ title }}</b>
      <small>{{ hint }}</small>
      <small class="cwi__spec">{{ spec }}</small>
      <span v-if="warn" class="cwi__warn">{{ warn }}</span>
      <label class="cwi__btn">
        {{ src ? 'عوض کردن عکس' : 'انتخاب عکس' }}
        <input accept="image/png,image/jpeg,image/webp" type="file" @change="pick" />
      </label>
    </div>
  </div>
</template>

<script>
import { fitImage, imageSize, humanSize } from '~/utils/image-fit';

// یک عکس را به چند جای سرور می‌فرستد (مثلاً پوستر ← بندانگشتی دسکتاپ و موبایل)
// targets: [{ field, action, form, max }]  ← خروجی: { field: اسم فایل }
export default {
  props: {
    title: { type: String, required: true },
    hint: { type: String, default: '' },
    spec: { type: String, default: '' },
    value: { type: String, default: '' },
    targets: { type: Array, required: true },
    ratio: { type: Number, default: 0 },
    minWidth: { type: Number, default: 0 },
    wide: { type: Boolean, default: false }
  },
  data: () => ({ loading: false, preview: '', warn: '' }),
  computed: {
    src() {
      return this.preview || (this.value && !String(this.value).endsWith('/') ? this.value : '');
    }
  },
  methods: {
    async pick(e) {
      const file = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!file) return;
      this.warn = '';
      const { w, h } = await imageSize(file);
      if (this.ratio && w && Math.abs(w / h - this.ratio) > 0.04) {
        this.warn =
          this.ratio === 1
            ? 'این عکس مربع نیست؛ روی کارت بریده می‌شود.'
            : 'نسبت این عکس با اندازه‌ی پیشنهادی فرق دارد.';
      } else if (this.minWidth && w && w < this.minWidth) {
        this.warn = `عکس کوچک است (${w}px)؛ ممکن است تار دیده شود.`;
      }
      this.loading = true;
      try {
        const out = {};
        let biggest = 0;
        for (const t of this.targets) {
          const f = await fitImage(file, t.max || 1024);
          biggest = Math.max(biggest, f.size);
          const fd = new FormData();
          fd.append(t.form, f);
          const { data } = await this.$store.dispatch(`media/${t.action}`, fd);
          out[t.field] = data.file;
        }
        this.preview = URL.createObjectURL(file);
        this.$emit('uploaded', out);
        if (biggest && biggest < file.size * 0.9) {
          this.$toast.success(`عکس سبک شد: ${humanSize(file.size)} ← ${humanSize(biggest)}`);
        }
      } catch (err) {
        this.errorHandler(err);
      }
      this.loading = false;
    }
  }
};
</script>

<style lang="scss" scoped>
@import '~/assets/scss/variables';

.cwi {
  display: flex;
  gap: 14px;
  align-items: flex-start;
  &__box {
    position: relative;
    flex: none;
    width: 120px;
    height: 120px;
    border-radius: 14px;
    overflow: hidden;
    background: $amz-paper;
    border: 1px solid $amz-stone;
    cursor: pointer;
    display: grid;
    place-items: center;
    &.empty {
      border-style: dashed;
    }
    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    input {
      display: none;
    }
  }
  &--wide &__box {
    width: 190px;
    height: 107px;
  }
  &__ld {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    background: rgba(0, 0, 0, 0.4);
  }
  &__t {
    display: flex;
    flex-direction: column;
    gap: 1px;
    min-width: 0;
    b {
      font-size: 14px;
    }
    small {
      color: $amz-mute;
      font-size: 12px;
      line-height: 1.8;
    }
  }
  &__spec {
    color: $amz-emerald !important;
  }
  &__warn {
    color: $amz-amber-dark;
    font-size: 12px;
  }
  &__btn {
    margin-top: 6px;
    align-self: flex-start;
    border: 1px solid $amz-stone;
    border-radius: 20px;
    padding: 2px 12px;
    font-size: 12.5px;
    font-weight: 700;
    cursor: pointer;
    &:hover {
      background: $amz-paper;
    }
    input {
      display: none;
    }
  }
}
</style>
