<template>
  <v-card class="pa-6">
    <h3 class="mb-6">افزودن دسترسی به دانشجو</h3>
    <v-form v-model="flag.isValid" @submit.prevent="submitForm">
      <v-row dense>
        <v-col cols="12">
          <v-autocomplete
            v-model="model.mobile_number"
            :items="students"
            :loading="flag.studentLoading"
            :search-input.sync="search"
            clearable
            flat
            hide-details="auto"
            item-text="name"
            item-value="mobile_number"
            label="جستجوی دانشجو"
            no-filter
            outlined
            @keyup="getStudents"
          >
            <template #item="{ item }">
              <span class="d-flex align-center justify-space-between w-full">
                <strong class="pl-2">{{ item.name }}</strong>
                <span class="grey--text d-inline-block ltr">{{ item.mobile_number }}</span>
              </span>
            </template>
            <template #selection="{ item }">
              <span class="d-flex align-center">
                <strong class="pl-2">{{ item.name }}</strong>
                <span class="grey--text d-inline-block ltr">({{ item.mobile_number }})</span>
              </span>
            </template>
          </v-autocomplete>
        </v-col>
        <v-col cols="12" md="6">
          <v-select
            v-model="model.type"
            :items="$store.state.course.studentAccessTypes"
            hide-details="auto"
            label="نوع"
            outlined
          />
        </v-col>
        <v-col cols="12" md="6">
          <v-text-field v-model="model.price" hide-details label="قیمت" outlined />
        </v-col>
      </v-row>
      <v-divider class="my-6" />
      <div class="d-flex align-center">
        <v-spacer />
        <v-btn :disabled="flag.loading" class="px-6 ml-2" large rounded text @click="$emit('close')"> انصراف</v-btn>
        <v-btn
          :disabled="!flag.isValid"
          :loading="flag.loading"
          class="px-12 text-h6"
          color="success"
          depressed
          large
          rounded
          type="submit"
        >
          ثبت
        </v-btn>
      </div>
    </v-form>
  </v-card>
</template>

<script>
import StudentMixin from '~/utils/student.mixin';

export default {
  mixins: [StudentMixin],
  props: {
    data: {
      type: Object,
      default: null
    }
  },
  data() {
    return {
      flag: {
        isValid: false,
        loading: false,
        studentLoading: false
      },
      model: {
        mobile_number: null,
        type: null,
        price: null,
        ...this.data
      },
      search: '',
      students: [],
      origin: []
    };
  },
  watch: {
    search(val) {
      if (val && val.length > 1) {
        this.getStudents();
      } else {
        this.students = this.origin;
      }
    }
  },
  created() {
    this.getStudents();

    if (!this.$route.query.course_id) {
      this.$toast.error('لطفا از لیست دوره وارد شود');
      this.$emit('close');
    }
  },
  methods: {
    async getStudents() {
      const query = this.search && this.search.length > 1 ? `?filter[mobile_number]=${this.search}` : '';
      this.flag.studentLoading = true;

      try {
        const { data } = await this.$store.dispatch('student/get', query);
        this.students = data;
        if (!this.search) this.origin = data;
      } catch (e) {
        this.errorHandler(e);
      }
      this.flag.studentLoading = false;
    },
    async submitForm() {
      this.flag.loading = true;
      try {
        const body = { ...this.model };
        body.price = this.removeCommas(this.model.price);
        await this.$store.dispatch('course/addStudentAccess', {
          id: this.$route.query.course_id,
          body
        });
        this.$toast.success('عملیات با موفقیت انجام شد!');
        this.$emit('done');
        this.$emit('close');
      } catch (e) {
        this.errorHandler(e);
      }
      this.flag.loading = false;
    }
  }
};
</script>

<style scoped></style>
