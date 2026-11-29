<template>
  <v-form v-model="flag.isValid" @input="$emit('input', model)">
    <div class="d-flex align-center">
      <v-row dense>
        <v-col cols="12" md="5">
          <v-autocomplete
            v-model="model.course_id"
            :items="courses"
            :loading="flag.loading"
            :rules="[(v) => !!v || 'انتخاب دوره الزامیست']"
            :search-input.sync="search"
            flat
            hide-details="auto"
            item-text="header_title"
            item-value="id"
            label="جستجوی دوره"
            outlined
            @keyup="getCourses"
          >
          </v-autocomplete>
        </v-col>
        <v-col cols="12" md="5">
          <v-select
            v-model="model.course_sell_type_id"
            :disabled="!model.course_id"
            :items="sellTypes"
            :loading="flag.loading"
            :rules="[(v) => !!v || 'انتخاب نوع فروش الزامیست']"
            :search-input.sync="search"
            flat
            hide-details="auto"
            item-text="title"
            item-value="id"
            label="نوع فروش"
            outlined
          >
          </v-select>
        </v-col>
        <v-col cols="12" md="2">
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
  name: 'CourseSellTypeAutocomplete',
  props: {
    source: {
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
        ...this.source
      },
      search: '',
      courses: [],
      sellTypes: []
    };
  },
  watch: {
    'flag.isValid'(val) {
      this.$emit('valid', val);
    },
    'model.course_id'(val) {
      this.getSellTypes();
    },
    search(val) {
      if (val && val.length > 2) {
        this.getCourses();
      }
    }
  },
  created() {
    if (this.editMode && this.source.course_id) {
      this.getCourseById();
    } else {
      this.getCourses();
    }
  },
  methods: {
    getCourses() {
      try {
        setTimeout(async () => {
          if (!this.flag.courseLoading) {
            this.flag.loading = true;
            const query = this.search && this.search.length ? '?filter[header_title]=' + this.search : '';
            const { data } = await this.$store.dispatch('course/get', query);
            this.courses = data;
            this.flag.loading = false;
          }
        }, 500);
      } catch (e) {
        this.errorHandler(e);
        this.flag.loading = false;
      }
    },
    async getSellTypes() {
      this.loading = true;
      try {
        const { data } = await this.$store.dispatch('course/getSellTypes', { id: this.model.course_id });
        this.sellTypes = data;
      } catch (e) {
        this.errorHandler(e);
      }
      this.loading = false;
    },
    async getCourseById() {
      if (this.flag.loading) return;
      this.flag.loading = true;
      try {
        this.flag.loading = true;
        const { data } = await this.$store.dispatch('course/single', this.source.course_id);
        this.courses = [data];
        await this.getSellTypes();
      } catch (e) {
        this.errorHandler(e);
        this.flag.loading = false;
      }
    }
  }
};
</script>

<style scoped></style>
