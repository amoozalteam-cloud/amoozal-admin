<template>
  <v-form v-model="flag.isValid" @input="$emit('input', model)">
    <div class="d-flex">
      <v-row dense>
        <v-col cols="12" md="9">
          <v-autocomplete
            v-model="model.question_box_id"
            :items="items"
            :loading="flag.loading"
            :search-input.sync="search"
            flat
            hide-details="auto"
            item-text="title"
            item-value="id"
            label="جستجوی باکس سوال"
            outlined
            @keyup="fetchData"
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
        <v-col cols="12" md="6">
          <v-select
            v-model="model.position"
            :items="positions"
            :rules="[(v) => !!v || 'انتخاب موقعیت قرارگیری الزامیست']"
            hide-details="auto"
            item-text="title"
            item-value="value"
            label="موقعیت قرارگیری"
            outlined
          />
        </v-col>
        <v-col cols="12" md="6">
          <v-switch v-model="model.zoomable" hide-details inset label="قابلیت زوم کردن تصاویر" />
        </v-col>
      </v-row>
      <v-btn class="mt-2" icon @click="$emit('minus')">
        <v-icon color="error">mdi-minus-circle</v-icon>
      </v-btn>
    </div>
  </v-form>
</template>

<script>
export default {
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
      positions: [
        { value: 'up', title: 'بالا' },
        { value: 'down', title: 'پایین' }
      ],
      search: '',
      items: []
    };
  },
  watch: {
    'flag.isValid'(val) {
      this.$emit('valid', val);
    },
    search(val) {
      if (val && val.length > 2) {
        this.fetchData();
      }
    }
  },
  created() {
    if (this.editMode && this.source.id) {
      this.fetchDataById();
    } else {
      this.fetchData();
    }
  },
  methods: {
    fetchData() {
      try {
        setTimeout(async () => {
          if (!this.flag.loading) {
            this.flag.loading = true;
            const query = this.search && this.search.length ? '?filter[title]=' + this.search : '';
            const { data } = await this.$store.dispatch('questionBox/get', query);
            this.items = data;
            this.flag.loading = false;
          }
        }, 500);
      } catch (e) {
        this.errorHandler(e);
        this.flag.loading = false;
      }
    },
    async fetchDataById() {
      if (this.flag.loading) return;

      try {
        this.flag.loading = true;
        const { data } = await this.$store.dispatch('questionBox/single', this.source.id);
        this.items = [data];
        this.model.question_box_id = this.source.id;
      } catch (e) {
        this.errorHandler(e);
      }

      this.flag.loading = false;
    }
  }
};
</script>

<style scoped></style>
