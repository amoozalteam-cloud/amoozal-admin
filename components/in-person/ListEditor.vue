<template>
  <div>
    <div class="d-flex align-center mb-2">
      <strong>{{ label }}</strong>
      <v-spacer />
      <v-btn color="primary" depressed rounded x-small @click="add"><v-icon x-small>mdi-plus</v-icon>افزودن</v-btn>
    </div>
    <div v-if="!items.length" class="caption grey--text mb-2">{{ empty }}</div>
    <div v-for="(item, i) in items" :key="i" class="d-flex align-start mb-2">
      <span class="ip-n ml-2">{{ i + 1 }}</span>
      <template v-if="fields">
        <div class="flex-grow-1">
          <v-text-field
            :value="item[fields[0].key]"
            :label="fields[0].label"
            dense
            hide-details
            outlined
            class="mb-1"
            @input="set(i, fields[0].key, $event)"
          />
          <v-textarea
            v-if="fields[1]"
            :value="item[fields[1].key]"
            :label="fields[1].label"
            auto-grow
            dense
            hide-details
            outlined
            rows="1"
            @input="set(i, fields[1].key, $event)"
          />
        </div>
      </template>
      <v-text-field v-else :value="item" dense hide-details outlined @input="set(i, null, $event)" />
      <div class="d-flex flex-column mr-1">
        <v-btn :disabled="i === 0" icon x-small @click="move(i, -1)"><v-icon small>mdi-chevron-up</v-icon></v-btn>
        <v-btn :disabled="i === items.length - 1" icon x-small @click="move(i, 1)"
          ><v-icon small>mdi-chevron-down</v-icon></v-btn
        >
      </div>
      <v-btn color="error" icon small @click="remove(i)"><v-icon small>mdi-close</v-icon></v-btn>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    value: { type: Array, default: () => [] },
    label: { type: String, default: '' },
    empty: { type: String, default: 'خالی است؛ در صفحه نشان داده نمی‌شود.' },
    // مثلاً [{key:'title',label:'عنوان'},{key:'desc',label:'توضیح'}]؛ خالی = لیست متن ساده
    fields: { type: Array, default: null }
  },
  computed: {
    items() {
      return this.value || [];
    }
  },
  methods: {
    emit(list) {
      this.$emit('input', list);
    },
    add() {
      const blank = this.fields ? Object.fromEntries(this.fields.map((f) => [f.key, ''])) : '';
      this.emit([...this.items, blank]);
    },
    set(i, key, v) {
      const list = this.items.slice();
      list[i] = key ? { ...list[i], [key]: v } : v;
      this.emit(list);
    },
    move(i, d) {
      const list = this.items.slice();
      [list[i], list[i + d]] = [list[i + d], list[i]];
      this.emit(list);
    },
    remove(i) {
      const list = this.items.slice();
      list.splice(i, 1);
      this.emit(list);
    }
  }
};
</script>

<style scoped>
.ip-n {
  width: 22px;
  color: #aaa;
  padding-top: 8px;
  text-align: center;
  flex: none;
}
</style>
