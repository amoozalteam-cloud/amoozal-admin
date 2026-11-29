<template>
  <v-card class="pa-6">
    <h3 class="mb-6">
      <span v-if="editMode">ویرایش</span>
      <span v-else>افزودن</span>
      <span class="pr-1">نوع فروش</span>
    </h3>
    <v-form v-model="flag.isValid" @submit.prevent="submitForm">
      <v-row dense>
        <v-col cols="12">
          <v-text-field
            v-model="model.title"
            :rules="[(v) => !!v || 'عنوان الزامیست']"
            hide-details
            label="عنوان"
            outlined
          />
        </v-col>
        <v-col cols="12" md="6">
          <v-select
            v-model="model.type"
            :items="$store.state.course.studentAccessTypes"
            :rules="[(v) => !!v || 'نوع فروش الزامیست']"
            hide-details="auto"
            label="نوع"
            outlined
          />
        </v-col>
        <v-col cols="12" md="6">
          <v-text-field
            v-model="model.price"
            :rules="[(v) => !!v || 'قیمت الزامیست']"
            hide-details
            label="قیمت"
            outlined
          />
        </v-col>
        <v-col cols="12">
          <v-textarea
            v-model="model.descriptions"
            :rules="[(v) => !!v || 'توضیحات الزامیست']"
            hide-details="auto"
            label="توضیحات"
            outlined
          />
        </v-col>
        <!--        <v-col cols="12">-->
        <!--          <v-textarea v-model="model.properties" height="100" hide-details="auto" label="پراپرتی‌ها" outlined />-->
        <!--        </v-col>-->
        <v-col cols="12">
          <v-card class="d-flex flex-column pa-2" color="grey lighten-4" flat>
            <CertificateConditions
              v-for="(item, index) in model.certificate_conditions"
              :key="index"
              v-model="model.certificate_conditions[index]"
              :item="item"
              class="mb-2"
              @remove="removeCondition(index)"
              @update="conditions[index] = $event"
            />
            <v-btn color="white" depressed rounded @click="addCondition">
              <v-icon class="ml-2" small>mdi-plus-circle</v-icon>
              <span>افزودن شرطی جدید</span>
            </v-btn>
          </v-card>
        </v-col>
      </v-row>
      <v-divider class="my-6" />
      <div class="d-flex align-center">
        <v-switch
          v-model="model.is_published"
          :label="`منتشر شود؟ ${model.is_published ? 'بله' : 'خیر'}`"
          class="mt-0"
          hide-details
        />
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
import CertificateConditions from '~/components/shared/CertificateConditions';

export default {
  components: { CertificateConditions },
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
      conditions: [],
      model: {
        title: '',
        descriptions: '',
        type: null,
        price: null,
        is_published: false,
        ...this.data,
        properties: '',
        certificate_conditions:
          this.data && this.data.certificate_conditions ? [...this.data.certificate_conditions] : []
      }
    };
  },
  computed: {
    today() {
      const now = new Date();
      return now.toISOString();
    }
  },
  created() {
    if (!this.$route.query.course_id) {
      this.$toast.error('لطفا از لیست دوره وارد شود');
      this.$emit('close');
    }
  },
  methods: {
    removeCondition(index) {
      this.model.certificate_conditions.splice(index - 1, 1);
      this.conditions.splice(index - 1, 1);
    },
    addCondition() {
      if (this.model.certificate_conditions) {
        this.model.certificate_conditions = [...this.model.certificate_conditions, { name: '' }];
      } else {
        this.model.certificate_conditions = [{ name: '' }];
      }
    },
    async submitForm() {
      if (!this.flag.isValid) return;
      this.flag.loading = true;
      try {
        const body = { ...this.model };
        body.price = this.removeCommas(this.model.price);

        if (this.editMode) {
          await this.$store.dispatch('course/updateSellType', {
            id: this.$route.query.course_id,
            payload: this.data.id,
            body
          });
        } else {
          await this.$store.dispatch('course/addSellType', { id: this.$route.query.course_id, body });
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
