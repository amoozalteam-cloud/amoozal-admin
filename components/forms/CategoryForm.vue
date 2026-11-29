<template>
  <v-card class="pa-6">
    <h3 class="mb-6">
      <span v-if="editMode">ویرایش دسته</span>
      <span v-else>ثبت دسته جدید</span>
    </h3>
    <v-form v-model="flag.isValid" @submit.prevent="submitForm">
      <v-row dense>
        <v-col cols="12" md="7">
          <v-text-field
            v-model="model.title"
            :rules="[(v) => !!v || 'نام الزامیست']"
            hide-details="auto"
            label="عنوان"
            outlined
          />
        </v-col>
        <v-col cols="12" md="5">
          <v-text-field
            v-model="model.seo_title"
            :rules="[(v) => !!v || 'عنوان صفحه الزامیست']"
            hide-details="auto"
            label="عنوان صفحه"
            outlined
          />
        </v-col>
        <v-col cols="12" md="4">
          <v-text-field v-model="model.order" hide-details="auto" label="اولویت" min="0" outlined type="number" />
        </v-col>
        <v-col cols="12" md="4">
          <div class="d-flex align-center">
            <verte v-model="model.color" menu-position="center" model="hex" picker="square" />
            <v-text-field :value="model.color" class="mr-2" hide-details="auto" label="رنگ" outlined />
          </div>
        </v-col>
        <v-col cols="12" md="4">
          <div class="d-flex align-center">
            <verte v-model="model.text_color" menu-position="center" model="hex" picker="square" />
            <v-text-field v-model="model.text_color" class="mr-2" hide-details="auto" label="رنگ متن" outlined />
          </div>
        </v-col>
        <v-col cols="12">
          <v-textarea v-model="model.descriptions" hide-details="auto" label="توضیحات" outlined />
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
import Verte from 'verte';
import 'verte/dist/verte.css';

export default {
  components: { Verte },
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
        color: '#02DEB1',
        text_color: '#333333',
        order: 1,
        is_published: true,
        descriptions: '',
        ...this.data
      }
    };
  },
  watch: {
    'model.title'(val) {
      this.model.seo_title = this.slugify(val);
    }
  },
  methods: {
    async submitForm() {
      this.flag.loading = true;
      try {
        const body = this.model;
        if (this.editMode) {
          await this.$store.dispatch('category/update', { id: this.data.id, body });
        } else {
          await this.$store.dispatch('category/add', body);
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
