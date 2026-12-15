<template>
  <span class="cc__title" :class="{ strong }">
    <input
      v-if="editing"
      ref="inp"
      v-model="text"
      class="cc__inp"
      @keydown.enter.prevent="done"
      @keydown.esc="editing = false"
      @blur="done"
    />
    <template v-else>
      <span>{{ value }}</span>
      <button type="button" class="cc__pen" title="ویرایش اسم" @click="start">✎</button>
    </template>
  </span>
</template>

<script>
// عنوان قابل ویرایش با ✎ (Enter ذخیره، Esc انصراف)
export default {
  name: 'CwEditableTitle',
  props: { value: { type: String, default: '' }, strong: Boolean },
  data: () => ({ editing: false, text: '' }),
  methods: {
    start() {
      this.text = this.value;
      this.editing = true;
      this.$nextTick(() => this.$refs.inp && this.$refs.inp.focus());
    },
    done() {
      if (!this.editing) return;
      this.editing = false;
      const t = (this.text || '').trim();
      if (t && t !== this.value) this.$emit('save', t);
    }
  }
};
</script>
