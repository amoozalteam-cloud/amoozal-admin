<template>
  <!-- گروه‌های افراد صفحه‌ی کلاس (مثل «اساتید مهمان» و «اعضای پنل» مینی‌مستر)؛ افراد از لیست مدرس‌ها -->
  <div>
    <div v-for="(g, i) in value" :key="i" class="pg-group">
      <div class="pg-head">
        <v-text-field
          :value="g.title"
          class="pg-title"
          dense
          hide-details
          label="عنوان گروه"
          outlined
          @input="set(i, 'title', $event)"
        />
        <v-btn-toggle :value="g.style || 'cards'" dense mandatory @change="set(i, 'style', $event)">
          <v-btn small value="cards">کارت عکس</v-btn>
          <v-btn small value="compact">عکس گرد کوچک</v-btn>
        </v-btn-toggle>
        <v-btn :disabled="i === 0" icon small @click="move(i, -1)"><v-icon small>mdi-chevron-up</v-icon></v-btn>
        <v-btn :disabled="i === value.length - 1" icon small @click="move(i, 1)"
          ><v-icon small>mdi-chevron-down</v-icon></v-btn
        >
        <v-btn color="error" icon small @click="remove(i)"><v-icon small>mdi-close</v-icon></v-btn>
      </div>
      <v-text-field
        :value="g.desc"
        class="mb-3"
        dense
        hide-details
        label="یک خط توضیح زیر عنوان (اختیاری)"
        outlined
        @input="set(i, 'desc', $event)"
      />
      <TeacherPicker :value="g.people || []" compact @input="set(i, 'people', $event)" />
    </div>
    <v-btn depressed outlined rounded small @click="add"><v-icon small>mdi-plus</v-icon>گروه افراد</v-btn>
  </div>
</template>

<script>
import TeacherPicker from '~/components/in-person/TeacherPicker';

export default {
  components: { TeacherPicker },
  props: { value: { type: Array, default: () => [] } },
  methods: {
    emit(list) {
      this.$emit('input', list);
    },
    set(i, key, v) {
      const list = this.value.map((g) => ({ ...g }));
      list[i][key] = v;
      this.emit(list);
    },
    add() {
      this.emit([...this.value, { title: '', desc: '', style: 'cards', people: [] }]);
    },
    remove(i) {
      const g = this.value[i];
      if ((g.people || []).length && !confirm(`گروه «${g.title || 'بدون عنوان'}» برداشته شود؟`)) return;
      const list = [...this.value];
      list.splice(i, 1);
      this.emit(list);
    },
    move(i, d) {
      const list = [...this.value];
      const [x] = list.splice(i, 1);
      list.splice(i + d, 0, x);
      this.emit(list);
    }
  }
};
</script>

<style lang="scss" scoped>
.pg-group {
  border: 1px solid #e9e4dc;
  border-radius: 12px;
  padding: 14px;
  margin-bottom: 12px;
}
.pg-head {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
  flex-wrap: wrap;
}
.pg-title {
  flex: 1;
  min-width: 180px;
}
</style>
