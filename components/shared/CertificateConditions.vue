<template>
  <v-form v-model="flag.isValid" @input="$emit('input', model)">
    <div class="d-flex align-center">
      <v-text-field
        v-model="model.name"
        :rules="[(v) => !!v || 'عنوان الزامیست']"
        hide-details="auto"
        label="عنوان"
        outlined
      />
      <v-btn icon @click="$emit('remove')">
        <v-icon color="error">mdi-minus-circle</v-icon>
      </v-btn>
    </div>
  </v-form>
</template>

<script>
export default {
  props: {
    item: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      flag: {
        isValid: false
      },
      model: {
        ...this.item
      }
    };
  },
  watch: {
    'flag.isValid'(val) {
      if (!this.flag.isValid) return;

      this.$emit('update', val);
    }
  }
};
</script>

<style scoped></style>
