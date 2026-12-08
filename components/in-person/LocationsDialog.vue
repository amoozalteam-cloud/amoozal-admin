<template>
  <v-dialog :value="value" content-class="rounded-xl" width="620" @input="$emit('input', $event)">
    <v-card class="rounded-xl pa-4">
      <h3 class="mb-1">محل‌های برگزاری</h3>
      <div class="caption grey--text mb-4">هر محل یک بار تعریف می‌شود و برای کلاس‌ها از همین لیست انتخاب می‌شود.</div>
      <div v-for="loc in items" :key="loc.id" class="d-flex align-center mb-2">
        <v-text-field v-model="loc.name" class="ml-2" dense hide-details label="نام" outlined />
        <v-text-field v-model="loc.address" class="ml-2" dense hide-details label="آدرس" outlined />
        <v-text-field v-model="loc.map_url" class="ml-2 latin" dense hide-details label="لینک نقشه" outlined />
        <v-btn icon small @click="save(loc)"><v-icon small>mdi-content-save</v-icon></v-btn>
        <v-btn color="error" icon small @click="remove(loc)"><v-icon small>mdi-close</v-icon></v-btn>
      </div>
      <div class="d-flex align-center mt-4">
        <v-text-field v-model="draft.name" class="ml-2" dense hide-details label="محل جدید" outlined />
        <v-text-field v-model="draft.address" class="ml-2" dense hide-details label="آدرس" outlined />
        <v-btn :disabled="!draft.name" color="primary" depressed rounded small @click="save(draft)">افزودن</v-btn>
      </div>
      <div class="d-flex justify-end mt-4"><v-btn rounded text @click="$emit('input', false)">بستن</v-btn></div>
    </v-card>
  </v-dialog>
</template>

<script>
import { IN_PERSON_LOCATION } from '~/api';

export default {
  props: { value: { type: Boolean, default: false } },
  data: () => ({ items: [], draft: { name: '', address: '', map_url: '' } }),
  watch: {
    value(v) {
      if (v) this.fetch();
    }
  },
  methods: {
    async fetch() {
      try {
        this.items = (await this.$axios.$get(IN_PERSON_LOCATION())).data;
      } catch (e) {
        this.errorHandler(e);
      }
    },
    async save(loc) {
      try {
        if (loc.id) await this.$axios.$put(IN_PERSON_LOCATION(loc.id), loc);
        else await this.$axios.$post(IN_PERSON_LOCATION(), loc);
        this.draft = { name: '', address: '', map_url: '' };
        this.$toast.success('ذخیره شد');
        this.fetch();
        this.$emit('changed');
      } catch (e) {
        this.errorHandler(e);
      }
    },
    async remove(loc) {
      try {
        await this.$axios.$delete(IN_PERSON_LOCATION(loc.id));
        this.fetch();
        this.$emit('changed');
      } catch (e) {
        this.errorHandler(e);
      }
    }
  }
};
</script>
