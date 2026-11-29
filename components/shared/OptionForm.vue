<template>
  <v-row dense>
    <v-col cols="12" md="8">
      <v-text-field v-model="model.option" hide-details="auto" label="گزینه سوال" outlined />
    </v-col>
    <v-col cols="12" md="4">
      <v-select v-model="model.is_correct" :items="conditions" hide-details="auto" label="انتخاب پاسخ" outlined />
    </v-col>
  </v-row>
</template>

<script>
export default {
  name: 'OptionForm',
  props: {
    option: {
      type: Object,
      default: null
    }
  },
  data() {
    return {
      model: {
        option: '',
        is_correct: true
      }
    };
  },
  computed: {
    conditions() {
      return [
        { text: 'صحیح', value: true },
        { text: 'غلط', value: false }
      ];
    }
  },
  watch: {
    model: {
      deep: true,
      handler() {
        this.$emit('input', this.model);
      }
    }
  }
};
</script>

<style scoped></style>
