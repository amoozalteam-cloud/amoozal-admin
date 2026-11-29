<template>
  <v-form v-model="flag.isValid" @input="$emit('input', model)">
    <div class="d-flex align-center">
      <v-row dense>
        <v-col cols="12" md="9">
          <v-autocomplete
            v-model="model.property_id"
            :items="properties"
            :loading="flag.loading"
            :search-input.sync="search"
            flat
            hide-details="auto"
            item-text="title"
            item-value="id"
            label="جستجوی ویژگی"
            outlined
            @keyup="getProperties"
          >
          </v-autocomplete>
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
      properties: []
    };
  },
  watch: {
    'flag.isValid'(val) {
      this.$emit('valid', val);
    },
    search(val) {
      if (val && val.length > 2) {
        this.getProperties();
      }
    }
  },
  created() {
    if (this.editMode && this.source.property_id) {
      this.getPropertyById();
    } else {
      this.getProperties();
    }
  },
  methods: {
    getProperties() {
      try {
        setTimeout(async () => {
          if (!this.flag.loading) {
            this.flag.loading = true;
            const query = this.search && this.search.length ? '?filter[title]=' + this.search : '';
            const { data } = await this.$store.dispatch('property/get', query);
            this.properties = data;
            this.flag.loading = false;
          }
        }, 500);
      } catch (e) {
        this.errorHandler(e);
        this.flag.loading = false;
      }
    },
    async getPropertyById() {
      if (this.flag.loading) return;

      try {
        this.flag.loading = true;
        const { data } = await this.$store.dispatch('property/single', this.source.property_id);
        this.properties = [data];
      } catch (e) {
        this.errorHandler(e);
      }

      this.flag.loading = false;
    }
  }
};
</script>

<style scoped></style>
