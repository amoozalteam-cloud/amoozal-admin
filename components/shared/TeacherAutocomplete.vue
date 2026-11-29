<template>
  <v-form v-model="flag.isValid" @input="$emit('input', model)">
    <div class="d-flex align-center">
      <v-row dense>
        <v-col cols="12" md="8">
          <v-autocomplete
            v-model="model.teacher_profile_id"
            :items="teachers"
            :loading="flag.loading"
            :search-input.sync="search"
            flat
            hide-details="auto"
            item-text="name"
            item-value="id"
            label="جستجوی استاد"
            outlined
            @keyup="getTeachers"
          >
          </v-autocomplete>
        </v-col>
        <v-col cols="12" md="4">
          <v-text-field
            v-model="model.order"
            :rules="[(v) => !!v || 'اولویت الزامیست']"
            hide-details="auto"
            label="اولویت"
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
  props: {
    teacher: {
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
        ...this.teacher
      },
      search: '',
      teachers: []
    };
  },
  watch: {
    'flag.isValid'(val) {
      this.$emit('valid', val);
    },
    search(val) {
      if (val && val.length > 2) {
        this.getTeachers();
      }
    }
  },
  created() {
    if (this.editMode && this.teacher.teacher_profile_id) {
      this.getTeacherById();
    } else {
      this.getTeachers();
    }
  },
  methods: {
    getTeachers() {
      try {
        setTimeout(async () => {
          if (!this.flag.loading) {
            this.flag.loading = true;
            const query = this.search && this.search.length ? '?filter[name]=' + this.search : '';
            const { data } = await this.$store.dispatch('teacher/get', query);
            this.teachers = data;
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

      try {
        this.flag.loading = true;
        const { data } = await this.$store.dispatch('teacher/single', this.teacher.teacher_profile_id);
        this.teachers = [data];
      } catch (e) {
        this.errorHandler(e);
      }

      this.flag.loading = false;
    }
  }
};
</script>

<style scoped></style>
