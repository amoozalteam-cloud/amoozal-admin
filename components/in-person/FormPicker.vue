<template>
  <v-autocomplete
    :value="value"
    :items="items"
    :label="label"
    :loading="loading"
    :search-input.sync="search"
    clearable
    hide-no-data
    item-text="title"
    item-value="id"
    no-filter
    outlined
    :hint="hint"
    persistent-hint
    @change="pick"
  >
    <template #item="{ item }">
      <div class="py-1">
        <div>{{ item.title }}</div>
        <div class="caption grey--text">
          {{ statusText(item.status) }}
          <span v-if="item.payment && item.payment.enabled"> · {{ toCurrency(item.payment.price) }} تومان</span>
        </div>
      </div>
    </template>
  </v-autocomplete>
</template>

<script>
import { FORM } from '~/api';

export default {
  props: {
    value: { type: Number, default: null },
    initial: { type: Object, default: null },
    label: { type: String, default: 'فرم' },
    hint: { type: String, default: '' }
  },
  data: () => ({ items: [], search: null, loading: false, timer: null }),
  watch: {
    initial: {
      immediate: true,
      handler(f) {
        if (f && !this.items.find((x) => x.id === f.id)) this.items = [f, ...this.items];
      }
    },
    search(q) {
      clearTimeout(this.timer);
      if (!q || (this.initial && q === this.initial.title)) return;
      this.timer = setTimeout(() => this.fetch(q), 300);
    }
  },
  created() {
    this.fetch('');
  },
  methods: {
    statusText(s) {
      return { draft: 'پیش‌نویس', published: 'منتشرشده', closed: 'بسته' }[s] || s;
    },
    async fetch(q) {
      this.loading = true;
      try {
        const params = new URLSearchParams();
        if (q) params.set('filter[title]', q);
        const { data } = await this.$axios.$get(FORM('?' + params.toString()));
        const keep = this.items.filter((x) => x.id === this.value);
        this.items = [...keep, ...data.filter((x) => x.id !== this.value)];
      } catch (e) {
        this.errorHandler(e);
      }
      this.loading = false;
    },
    pick(id) {
      this.$emit('input', id || null);
      this.$emit('picked', this.items.find((x) => x.id === id) || null);
    }
  }
};
</script>
