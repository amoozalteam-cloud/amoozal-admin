<template>
  <div>
    <div
      v-for="(q, index) in questions"
      :key="q.key"
      :class="{ selected: q.key === selectedKey, ending: q.type === 'ending', over: overIndex === index }"
      class="q-item d-flex align-center"
      draggable="true"
      @click="$emit('select', q.key)"
      @dragstart="dragIndex = index"
      @dragend="dragIndex = overIndex = null"
      @dragover.prevent="overIndex = index"
      @drop.prevent="drop(index)"
    >
      <span class="q-num">
        <v-icon v-if="!isAnswerable(q)" x-small :color="q.key === selectedKey ? 'white' : ''">
          {{ typeOf(q).icon }}
        </v-icon>
        <template v-else>{{ numberOf(index) }}</template>
      </span>
      <div class="flex-grow-1 overflow-hidden">
        <div class="text-truncate">{{ q.title || 'بدون عنوان' }}</div>
        <div class="q-type">
          {{ typeOf(q).text }}
          <span v-if="q.is_required"> · اجباری</span>
          <span v-if="q.logic && q.logic.length" class="primary--text text--darken-1"> · پرش شرطی</span>
        </div>
        <div v-if="isUnreachable(index)" class="unreachable">
          <v-icon x-small color="warning darken-2">mdi-alert</v-icon>
          هیچ مسیری به اینجا نمی‌رسد؛ یک پرش شرطی به آن بسازید.
        </div>
      </div>
      <div class="d-flex flex-column">
        <v-btn :disabled="index === 0" icon x-small @click.stop="$emit('move', index, index - 1)">
          <v-icon x-small>mdi-chevron-up</v-icon>
        </v-btn>
        <v-btn :disabled="index === questions.length - 1" icon x-small @click.stop="$emit('move', index, index + 1)">
          <v-icon x-small>mdi-chevron-down</v-icon>
        </v-btn>
      </div>
    </div>

    <v-menu offset-y max-height="420">
      <template #activator="{ on }">
        <v-btn block class="mt-2" color="primary" depressed rounded v-on="on">
          <v-icon small>mdi-plus</v-icon>
          <span class="mr-2">افزودن سؤال</span>
        </v-btn>
      </template>
      <v-list dense>
        <v-list-item v-for="type in types" :key="type.value" @click="$emit('add', type.value)">
          <v-list-item-icon class="ml-3"
            ><v-icon small>{{ type.icon }}</v-icon></v-list-item-icon
          >
          <v-list-item-title>{{ type.text }}</v-list-item-title>
        </v-list-item>
      </v-list>
    </v-menu>
  </div>
</template>

<script>
export default {
  props: {
    questions: { type: Array, required: true },
    selectedKey: { type: String, default: null }
  },
  data: () => ({ dragIndex: null, overIndex: null }),
  computed: {
    types() {
      return this.$store.getters['form/types'];
    }
  },
  methods: {
    typeOf(q) {
      return this.$store.getters['form/getType'](q.type);
    },
    isAnswerable(q) {
      return this.typeOf(q).answerable;
    },
    // بعد از صفحه پایان فرم تمام می‌شود؛ پس سؤالِ بعد از آن فقط با پرش شرطی دیده می‌شود
    isUnreachable(index) {
      if (index === 0 || this.questions[index - 1].type !== 'ending') return false;
      const key = this.questions[index].key;
      return !this.questions.some((q) => (q.logic || []).some((rule) => rule.goto === key));
    },
    numberOf(index) {
      return this.questions.slice(0, index + 1).filter((q) => this.isAnswerable(q)).length;
    },
    drop(index) {
      if (this.dragIndex !== null && this.dragIndex !== index) {
        this.$emit('move', this.dragIndex, index);
      }
      this.dragIndex = this.overIndex = null;
    }
  }
};
</script>

<style lang="scss" scoped>
.unreachable {
  font-size: 11px;
  color: #b26a00;
  margin-top: 2px;
}

.q-item {
  gap: 10px;
  background: #fff;
  border: 1.5px solid #eee;
  border-radius: 14px;
  padding: 8px 10px;
  margin-bottom: 7px;
  cursor: pointer;
  font-size: 13px;

  &.over {
    border-style: dashed;
    border-color: var(--v-primary-base);
  }

  &.selected {
    border-color: var(--v-primary-base);
    background: #f3fdf9;

    .q-num {
      background: var(--v-primary-base);
      color: #fff;
    }
  }

  &.ending .q-num {
    background: #111;
    color: #fff;
  }
}

.q-num {
  width: 26px;
  height: 26px;
  border-radius: 8px;
  background: #f1f1f1;
  color: #777;
  font-size: 12px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  .v-icon {
    color: inherit;
  }
}

.q-type {
  font-size: 11px;
  color: #999;
}
</style>
