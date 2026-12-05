<template>
  <v-card class="pa-6">
    <div class="mb-6 d-flex align-center justify-space-between">
      <h3 class="flex-grow-1">
        <span v-if="editMode">ویرایش تخفیف</span>
        <span v-else>ثبت تخفیف {{ bulkMode ? 'گروهی' : '' }} جدید</span>
      </h3>
    </div>
    <v-form v-model="flag.isValid" @submit.prevent="submitForm">
      <v-row dense>
        <v-col :md="bulkMode ? 3 : 6" cols="12">
          <v-text-field
            v-if="bulkMode"
            v-model="model.count"
            :rules="[(v) => !!v || 'شمارنده الزامیست']"
            hide-details="auto"
            label="شمارنده"
            min="0"
            outlined
            type="number"
          />
          <v-text-field
            v-else
            v-model="model.code"
            :rules="[(v) => !!v || 'کد الزامیست']"
            dir="ltr"
            hide-details="auto"
            label="کد"
            outlined
          />
        </v-col>
        <v-col cols="12" md="3">
          <v-select
            v-model="model.type"
            :items="$store.getters['discount/types']"
            :rules="[(v) => !!v || 'نوع الزامیست']"
            hide-details="auto"
            label="نوع"
            outlined
          />
        </v-col>
        <v-col cols="12" md="3">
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
        <v-col cols="12" md="3">
          <v-text-field
            v-model="model.value"
            :rules="[(v) => !!v || 'مقدار الزامیست']"
            :suffix="model.type ? getType(model.type).text : ''"
            hide-details="auto"
            label="مقدار"
            outlined
          />
        </v-col>
        <v-col cols="12" md="4">
          <v-text-field
            v-model="model.threshold"
            :rules="[(v) => !!v || 'آستانه الزامیست']"
            hide-details="auto"
            label="آستانه"
            outlined
            suffix="تومان"
            type="tel"
          />
        </v-col>
        <v-col cols="12" md="5">
          <v-text-field
            id="date-picker-from"
            :disabled="flag.loading"
            :value="$options.filters.persianDate(model.expired_at, { type: 'slash' })"
            append-icon="mdi-calendar"
            hide-details
            label="زمان انقضاء"
            outlined
            style="max-width: 200px"
          />

          <datePicker
            v-model="model.expired_at"
            :initial-value="today"
            :min="today"
            append-to="#app"
            auto-submit
            color="#3AD4A7"
            element="date-picker-from"
            format="YYYY/MM/DD"
            type="date"
          />
        </v-col>
        <v-col cols="12">
          <v-card class="d-flex flex-column pa-2" color="grey lighten-4" flat>
            <TypeSelectsWithAutocomplete
              v-for="(source, index) in model.models"
              :key="index"
              v-model="model.models[index]"
              :editMode="editMode"
              :source="source"
              :types="[
                { text: 'دسته بندی', value: 'CATEGORY' },
                { text: 'دوره', value: 'COURSE' },
                { text: 'فرم', value: 'FORM' }
              ]"
              class="mb-2"
              no-order
              source-key="source_id"
              type-key="source_type"
              with-minus
              @minus="removeSource(index)"
              @valid="modelValidations[index] = $event"
            />
            <v-btn class="mt-4" color="white" depressed rounded @click="addSource">
              <v-icon class="ml-2" small>mdi-plus-circle</v-icon>
              <span>افزودن منبع جدید</span>
            </v-btn>
          </v-card>
        </v-col>
        <v-col class="mt-4">
          <v-card class="d-flex flex-column pa-2" outlined>
            <StudentAutocomplete
              v-for="(student, index) in model.students_ids"
              :key="index"
              v-model="model.students_ids[index]"
              :editMode="editMode"
              :student="student"
              class="mb-3"
              with-minus
              @minus="removeStudent(index)"
              @valid="studentValidations[index] = $event"
            />
            <v-btn class="mt-4" color="accent" outlined rounded @click="addStudent">
              <v-icon class="ml-1">mdi-plus-circle</v-icon>
              <span>افزودن دانشجو</span>
            </v-btn>
          </v-card>
        </v-col>
      </v-row>

      <v-divider class="my-6" />
      <div class="d-flex align-center">
        <v-switch v-model="model.is_published" class="ma-0 pa-0" hide-details>
          <template #label>
            <span class="ml-2">انتشار یابد؟</span>
            <strong>{{ model.is_published ? 'بله' : 'خیر' }}</strong>
          </template>
        </v-switch>
        <v-spacer />
        <v-btn class="px-6 ml-2" large rounded text @click="$emit('close')"> انصراف</v-btn>
        <v-btn
          :disabled="!isValidate"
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
import { mapGetters } from 'vuex';
import datePicker from 'vue-persian-datetime-picker';
import TypeSelectsWithAutocomplete from '~/components/shared/TypeSelectsWithAutocomplete';
import StudentAutocomplete from '~/components/shared/StudentAutocomplete';

export default {
  components: { StudentAutocomplete, TypeSelectsWithAutocomplete, datePicker },
  props: {
    data: {
      type: Object,
      default: null
    },
    editMode: {
      type: Boolean,
      default: false
    },
    bulkMode: {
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
      modelValidations: [],
      studentValidations: [],
      model: {
        code: null,
        type: null,
        seed: null,
        value: null,
        threshold: null,
        expired_at: '',
        models: [],
        sources: [],
        students_ids: [],
        is_published: true,
        count: 1,
        ...this.data
      }
    };
  },
  computed: {
    ...mapGetters({
      types: 'discount/types',
      getType: 'discount/getType'
    }),
    isValidate() {
      return this.flag.isValid && this.modelValidations.every(Boolean) && this.studentValidations.every(Boolean);
    },
    today() {
      const now = new Date();
      return now.toISOString();
    }
  },
  watch: {
    'model.threshold'(val) {
      if (val !== 0) {
        val = this.toEnglishDigit(val);
        const result = String(val)
          .replace(/\D/g, '')
          .replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        this.$nextTick(() => {
          this.model.threshold = result;
        });
      }
    }
  },
  created() {
    if (this.editMode) {
      this.model = JSON.parse(JSON.stringify(this.data));
    }
  },
  methods: {
    normalizeModel() {
      const body = { ...this.model };
      body.threshold = this.removeCommas(this.model.threshold);
      body.seed = this.removeCommas(this.model.seed);
      body.value = Number(this.model.value);

      delete body.row;
      this.bulkMode ? delete body.code : delete body.count;
      return body;
    },
    async submitForm() {
      this.flag.loading = true;
      try {
        const body = this.normalizeModel();
        if (this.editMode) {
          await this.$store.dispatch(`discount/update${this.bulkMode ? 'Bulk' : ''}`, {
            id: this.data.id,
            body: body.model
          });
        } else {
          await this.$store.dispatch(`discount/add${this.bulkMode ? 'Bulk' : ''}`, body);
        }
        this.$toast.success('عملیات با موفقیت انجام شد!');
        this.$emit('done');
        this.$emit('close');
      } catch (e) {
        this.errorHandler(e);
      }
      this.flag.loading = false;
    },
    addSource() {
      this.model.models.push({
        source_id: null,
        source_type: null
      });
    },
    removeSource(index) {
      const newData = [...this.model.models];
      newData.splice(index, 1);
      this.model.models = [];

      this.$nextTick(() => {
        this.model.models = newData;
        this.modelValidations.splice(index, 1);
      });
    },
    addStudent() {
      this.model.students_ids.push({ student_profile_id: null, seed: null });
    },
    removeStudent(index) {
      const newData = [...this.model.students_ids];
      newData.splice(index, 1);
      this.model.students_ids = [];

      this.$nextTick(() => {
        this.model.students_ids = newData;
        this.studentValidations.splice(index, 1);
      });
    }
  }
};
</script>

<style scoped></style>
