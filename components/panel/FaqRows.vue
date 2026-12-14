<template>
  <div class="fq">
    <div v-if="!value.length" class="fq__empty">هنوز سؤالی نیست</div>
    <div v-for="(f, i) in value" :key="i" class="fq__row">
      <span class="fq__n">{{ (i + 1).toLocaleString('fa-IR') }}</span>
      <div class="fq__f">
        <v-text-field v-model="f.q" dense hide-details label="سؤال" outlined />
        <v-textarea v-model="f.a" auto-grow class="mt-2" dense hide-details label="جواب" outlined rows="2" />
      </div>
      <div class="fq__a">
        <v-btn :disabled="i === 0" icon small @click="move(i, -1)"><v-icon small>mdi-chevron-up</v-icon></v-btn>
        <v-btn :disabled="i === value.length - 1" icon small @click="move(i, 1)"
          ><v-icon small>mdi-chevron-down</v-icon></v-btn
        >
        <v-btn color="error" icon small @click="value.splice(i, 1)"><v-icon small>mdi-close</v-icon></v-btn>
      </div>
    </div>
    <v-btn depressed rounded small @click="value.push({ q: '', a: '' })">
      <v-icon left small>mdi-plus</v-icon>افزودن سؤال
    </v-btn>
  </div>
</template>

<script>
// لیست ساده‌ی سؤال و جواب (آرایه‌ی {q, a})؛ آرایه‌ی والد مستقیم عوض می‌شود.
export default {
  props: { value: { type: Array, required: true } },
  methods: {
    move(i, d) {
      const x = this.value.splice(i, 1)[0];
      this.value.splice(i + d, 0, x);
    }
  }
};
</script>

<style lang="scss" scoped>
.fq {
  &__row {
    display: flex;
    gap: 10px;
    align-items: flex-start;
    border-bottom: 1px solid #f1eee8;
    padding: 10px 0;
  }
  &__n {
    width: 22px;
    flex: none;
    padding-top: 8px;
    color: #8a8478;
    font-size: 12px;
  }
  &__f {
    flex: 1;
    min-width: 0;
  }
  &__a {
    display: flex;
    flex-direction: column;
  }
  &__empty {
    color: #8a8478;
    font-size: 13px;
    padding: 8px 0 12px;
  }
}
</style>
