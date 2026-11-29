<template>
  <v-card class="pa-6">
    <h3 class="mb-6">
      <span v-if="editMode">ویرایش آلبوم</span>
      <span v-else>ثبت آلبوم جدید</span>
    </h3>
    <v-form v-model="flag.isValid" @submit.prevent="submitForm">
      <v-row dense>
        <v-col cols="12" md="9">
          <v-text-field
            v-model="model.title"
            :rules="[(v) => !!v || 'عنوان الزامیست']"
            hide-details="auto"
            label="عنوان"
            outlined
          />
        </v-col>
        <v-col cols="12" md="3">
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
        <v-col cols="12">
          <v-text-field
            v-model="model.url"
            :rules="[(v) => !!v || 'لینک الزامیست']"
            class="latin-input"
            hide-details="auto"
            label="لینک"
            outlined
          />
        </v-col>
        <v-col cols="12">
          <v-textarea
            v-model="model.descriptions"
            :rules="[(v) => !!v || 'توضیحات الزامیست']"
            height="100"
            hide-details="auto"
            label="توضیحات"
            outlined
          />
        </v-col>
        <v-col v-for="(item, index) in model.models" :key="index" cols="12">
          <TypeSelectsWithAutocomplete
            :key="index"
            v-model="model.models[index]"
            :editMode="editMode"
            :source="item"
            :types="[
              { text: 'پکیج', value: 'PACKAGE' },
              { text: 'دوره', value: 'COURSE' }
            ]"
            source-key="albumables_id"
            with-order
            @minus="removeSource(index)"
            @valid="modelValidations[index] = $event"
          />
        </v-col>
        <v-col>
          <v-btn color="secondary" outlined rounded small @click="addSource">
            <v-icon class="ml-2" small>mdi-plus-circle</v-icon>
            <span>افزودن نوع جدید</span>
          </v-btn>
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
import TypeSelectsWithAutocomplete from '~/components/shared/TypeSelectsWithAutocomplete';
import { SourceModel } from '~/models';

export default {
  components: { TypeSelectsWithAutocomplete },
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
      modelValidations: [],
      model: {
        title: '',
        descriptions: '',
        url: '',
        is_published: true,
        order: 1,
        models: [],
        ...this.data
      }
    };
  },
  computed: {
    isValidate() {
      return this.flag.isValid && this.modelValidations.every(Boolean);
    }
  },
  created() {
    if (this.editMode) {
      this.model = JSON.parse(JSON.stringify(this.data));
    } else {
      this.addSource();
    }
  },
  methods: {
    normalizeModel() {
      const body = { ...this.model };
      delete body.row;
      return body;
    },
    async submitForm() {
      this.flag.loading = true;
      try {
        const body = this.normalizeModel();
        if (this.editMode) {
          await this.$store.dispatch('album/update', { id: this.data.id, body });
        } else {
          await this.$store.dispatch('album/add', body);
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
        albumables_id: null,
        ...new SourceModel()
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
    }
  }
};
</script>

<style scoped></style>
