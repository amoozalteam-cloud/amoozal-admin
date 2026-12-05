<template>
  <v-form v-model="flag.isValid" @input="$emit('input', model)">
    <div class="d-flex align-center">
      <v-row dense>
        <v-col :md="noOrder ? 4 : 3" cols="12">
          <v-select
            v-model="model[typeKey]"
            :items="types"
            :rules="[(v) => !!v || 'انتخاب نوع الزامیست']"
            hide-details="auto"
            label="نوع"
            outlined
            @change="
              sources = [];
              search = '';
              getSources();
            "
          />
        </v-col>
        <v-col :md="noOrder ? 8 : 7" cols="12">
          <v-autocomplete
            v-model="model[sourceKey]"
            :disabled="!model[typeKey]"
            :item-text="titleKey"
            :items="sources"
            :loading="flag.loading"
            :rules="[(v) => !!v || 'انتخاب مرجع درس الزامیست']"
            :search-input.sync="search"
            hide-details="auto"
            item-value="id"
            label="جستجوی منبع"
            outlined
            @keyup.enter="getSources()"
          />
        </v-col>
        <v-col v-if="!noOrder" cols="12" md="2">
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
    types: {
      type: Array,
      required: true
    },
    source: {
      type: Object,
      required: true
    },
    editMode: {
      type: Boolean,
      default: false
    },
    withOrder: {
      type: Boolean,
      default: false
    },
    noOrder: {
      type: Boolean,
      default: false
    },
    sourceKey: {
      type: String,
      required: true
    },
    typeKey: {
      type: String,
      default: 'type'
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
      sources: [],
      search: ''
    };
  },
  computed: {
    // فیلد عنوان هر نوع منبع (فرم‌ها «title» دارند، دوره‌ها «header_title»)
    titleKey() {
      return ['CATEGORY', 'ADVERTISEMENT_BANNER', 'FORM'].includes(this.model[this.typeKey]) ? 'title' : 'header_title';
    },
    filterKey() {
      return ['ADVERTISEMENT_BANNER', 'FORM'].includes(this.model[this.typeKey]) ? 'title' : 'header_title';
    }
  },
  watch: {
    'flag.isValid'(val) {
      this.$emit('valid', val);
    },
    search(val) {
      if (!this.isEmpty(this.search)) {
        this.search = this.search.title;
      } else if (val && val.length > 2) this.getSources();
    }
  },
  created() {
    if (this.editMode && this.source[this.sourceKey]) this.getSourcesById();
  },
  methods: {
    getSources() {
      try {
        setTimeout(async () => {
          if (!this.flag.loading) {
            this.flag.loading = true;
            const query = this.search && this.search.length ? `?filter[${this.filterKey}]=${this.search}` : '';
            const { data } = await this.$store.dispatch(`${this.model[this.typeKey].toLowerCase()}/get`, query);
            this.sources = data;
            this.flag.loading = false;
          }
        }, 500);
      } catch (e) {
        this.errorHandler(e);
        this.flag.loading = false;
      }
      this.flag.loading = false;
    },
    async getSourcesById() {
      if (this.flag.loading) return;

      try {
        this.flag.loading = true;
        const { data } = await this.$store.dispatch(
          `${this.model[this.typeKey].toLowerCase()}/single`,
          this.source[this.sourceKey]
        );

        this.sources = [data];
        this.flag.loading = false;
      } catch (e) {
        this.errorHandler(e);
        this.flag.loading = false;
      }
    }
  }
};
</script>

<style scoped></style>
