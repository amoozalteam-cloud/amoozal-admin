<template>
  <v-card class="pa-6">
    <h3 class="mb-6">
      <span v-if="editMode">ویرایش نظر</span>
      <span v-else>ثبت نظر جدید</span>
    </h3>
    <v-form v-model="flag.isValid" @submit.prevent="submitForm">
      <v-row dense>
        <v-col cols="12">
          <v-autocomplete
            v-model="model.course_id"
            :items="courses"
            :loading="flag.courseLoading"
            :search-input.sync="searchCourse"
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
        <v-col cols="12" md="9">
          <v-autocomplete
            v-model="model.student_profile_id"
            :items="students"
            :loading="flag.studentLoading"
            :search-input.sync="searchStudent"
            flat
            hide-details="auto"
            item-text="name"
            item-value="student_profile_id"
            label="جستجوی دانشجو"
            outlined
            @keyup="getStudents"
          >
            <template #item="{ item }">
              <span class="d-flex align-center justify-space-between w-full">
                <strong class="pl-4">{{ item.name }}</strong>
                <span class="grey--text">{{ item.mobile_number }}</span>
              </span>
            </template>
          </v-autocomplete>
        </v-col>
        <v-col cols="12" md="3">
          <v-text-field v-model="model.order" hide-details="auto" label="اولویت" min="0" outlined type="number" />
        </v-col>
        <v-col cols="12">
          <v-textarea v-model="model.content" height="200" hide-details="auto" label="متن نظر" outlined />
        </v-col>
      </v-row>
      <v-divider class="my-6" />
      <div class="d-flex align-center">
        <v-spacer />
        <v-btn class="px-6 ml-2" large rounded text @click="$emit('close')"> انصراف</v-btn>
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
import CourseMixin from '~/utils/course.mixin';

export default {
  mixins: [StudentMixin, CourseMixin],
  props: {
    data: {
      type: Object,
      default: null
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
        course_id: null,
        student_profile_id: null,
        is_published: true,
        order: 1,
        content: '',
        ...this.data
      }
    };
  },
  created() {
    if (this.editMode) {
      this.model.course_id = this.data.course_id.course_id;
      this.model.student_profile_id = this.data.student_profile_id.student_profile_id;
    }
  },
  methods: {
    async submitForm() {
      this.flag.loading = true;
      try {
        const body = this.model;
        if (this.editMode) {
          await this.$store.dispatch('comment/update', { id: this.data.id, body });
        } else {
          await this.$store.dispatch('comment/add', body);
        }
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
