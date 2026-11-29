<template>
  <v-card class="pa-6">
    <h3 class="mb-6">اعطای پکیج به دانشجو</h3>
    <v-form v-model="flag.isValid" @submit.prevent="submitForm">
      <v-row dense>
        <v-col cols="12">
          <v-autocomplete
            v-model="model.package_id"
            :filter="
              () => {
                return true;
              }
            "
            :items="packages"
            :loading="flag.packageLoading"
            :search-input.sync="searchPackage"
            disable-lookup
            flat
            hide-details
            hide-no-data
            item-text="header_title"
            item-value="id"
            label="جستجوی پکیج"
            outlined
            @keyup="getPackages"
          />
        </v-col>
        <v-col cols="12">
          <v-autocomplete
            v-model="model.student_profile_id"
            :filter="
              () => {
                return true;
              }
            "
            :items="students"
            :loading="flag.studentLoading"
            :search-input.sync="searchStudent"
            disable-lookup
            flat
            hide-details
            hide-no-data
            item-text="name"
            item-value="student_profile_id"
            label="جستجوی دانشجو"
            outlined
            @keyup="getStudents"
          >
            <template #item="{ item }">
              <span class="d-flex align-center justify-space-between w-full">
                <strong class="pl-4">{{ item.name }}</strong>
                <span class="grey--text d-inline-block ltr">{{ item.mobile_number }}</span>
              </span>
            </template>
          </v-autocomplete>
        </v-col>
        <v-col cols="12">
          <v-text-field
            v-model="model.price"
            :rules="[(v) => !!v || 'مقدار الزامیست']"
            class="text-h6 text-justify-center"
            dir="ltr"
            hide-details
            label="مبلغ"
            outlined
            suffix="تومان"
            type="tel"
          />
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
import PackageMixin from '~/utils/package.mixin';
import StudentMixin from '~/utils/student.mixin';

export default {
  name: 'PackageAccessForm',
  mixins: [PackageMixin, StudentMixin],
  props: {
    package: {
      type: Object,
      default: null
    }
  },
  data() {
    return {
      flag: {
        isValid: false,
        loading: false
      },
      model: {
        price: '',
        package_id: '',
        student_profile_id: true,
        ...this.package
      }
    };
  },
  watch: {
    'model.price'(val) {
      if (val !== 0) {
        const result = String(this.toEnglishDigit(val))
          .replace(/\D/g, '')
          .replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        this.$nextTick(() => {
          this.model.price = result;
        });
      }
    }
  },
  methods: {
    async submitForm() {
      this.flag.loading = true;
      try {
        const body = this.model;
        body.price = this.removeCommas(body.price);
        await this.$store.dispatch('package/addAccess', body);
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
