<template>
  <v-form v-model="flag.isValid" @input="handleChange">
    <v-row dense>
      <v-col cols="12" md="8">
        <v-select
          v-if="questions"
          v-model="model.question_id"
          :items="questions"
          :rules="[(v) => !!v || 'انتخاب سوال الزامیست']"
          hide-details="auto"
          item-text="question"
          item-value="id"
          label="سوال"
          outlined
        />
      </v-col>
      <v-col cols="12" md="4">
        <div class="d-flex align-center">
          <v-text-field v-model="model.weight" hide-details="auto" label="نمره" outlined />
          <v-btn icon @click="$emit('minus')">
            <v-icon color="error">mdi-minus-circle</v-icon>
          </v-btn>
        </div>
      </v-col>
    </v-row>
  </v-form>
</template>

<script>
import { ExamQuestionModel } from '~/models';

export default {
  name: 'QuestionWeight',
  props: {
    question: {
      type: Object,
      default: null
    }
  },
  data() {
    return {
      flag: {
        isValid: false
      },
      model: {
        ...new ExamQuestionModel(),
        ...this.question
      }
    };
  },
  computed: {
    questions() {
      return this.$store.getters['question/questions'];
    }
  },
  methods: {
    handleChange() {
      this.$emit('valid', this.flag.isValid);
      this.$emit('input', this.model);
    }
  }
};
</script>

<style scoped></style>
