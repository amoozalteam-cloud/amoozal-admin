<template>
  <v-form v-model="flag.isValid" @input="$emit('input', model)">
    <div class="d-flex align-center">
      <v-row dense>
        <v-col cols="12" md="8">
          <v-autocomplete
            v-model="model.student_profile_id"
            :items="students"
            :loading="flag.loading"
            :search-input.sync="search"
            flat
            hide-details="auto"
            item-text="name"
            item-value="id"
            label="جستجوی دانشجو"
            outlined
            @keyup="getStudents"
          >
          </v-autocomplete>
        </v-col>
        <v-col cols="12" md="4">
          <v-text-field
            v-model="model.seed"
            :rules="[(v) => !!v || 'دفعات الزامیست']"
            hide-details="auto"
            label="دفعات"
            min="0"
            outlined
            type="number"
          />
        </v-col>
      </v-row>
      <v-btn icon @click="$emit('minus')">
        <v-icon color="error">mdi-minus-circle</v-icon>
      </v-btn>
    </div>
  </v-form>
</template>

<script>
export default {
  name: 'StudentAutocomplete',
  props: {
    student: {
      type: Object,
      required: true
    },
    editMode: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      flag: {
        isValid: false,
        loading: false
      },
      model: {
        ...this.student
      },
      search: '',
      students: []
    };
  },
  watch: {
    'flag.isValid'(val) {
      this.$emit('valid', val);
    },
    search(val) {
      if (val && val.length > 2) {
        this.getStudents();
      }
    }
  },
  created() {
    if (this.editMode && this.student.student_profile_id) {
      this.getTeacherById();
    } else {
      this.getStudents();
    }
  },
  methods: {
    getStudents() {
      try {
        setTimeout(async () => {
          if (!this.flag.loading) {
            this.flag.loading = true;
            const query = this.search && this.search.length ? '?filter[name]=' + this.search : '';
            const { data } = await this.$store.dispatch('student/get', query);
            this.students = data;
            this.flag.loading = false;
          }
        }, 500);
      } catch (e) {
        this.errorHandler(e);
        this.flag.loading = false;
      }
    },
    async getTeacherById() {
      if (this.flag.loading) return;
      this.flag.loading = true;
      try {
        this.flag.loading = true;
        const { data } = await this.$store.dispatch('student/single', this.student.student_profile_id);
        this.students = [data];
        this.flag.loading = false;
      } catch (e) {
        this.errorHandler(e);
        this.flag.loading = false;
      }
    }
  }
};
</script>

<style scoped></style>
