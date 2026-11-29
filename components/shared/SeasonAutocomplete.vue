<template>
  <v-form v-model="flag.isValid" @input="$emit('input', model)">
    <div class="d-flex align-center">
      <v-row dense>
        <v-col cols="12" md="9">
          <v-autocomplete
            v-model="model.season_id"
            :items="seasons"
            :loading="flag.loading"
            :search-input.sync="search"
            flat
            hide-details="auto"
            item-text="title"
            item-value="id"
            label="جستجوی فصل‌های دوره"
            outlined
            @keyup="getSeasons"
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
      seasons: []
    };
  },
  watch: {
    'flag.isValid'(val) {
      this.$emit('valid', val);
    },
    search(val) {
      if (val && val.length > 2) {
        this.getSeasons();
      }
    }
  },
  created() {
    if (this.editMode && this.source.season_id) {
      this.getSeasonById();
    } else {
      this.getSeasons();
    }
  },
  methods: {
    getSeasons() {
      try {
        setTimeout(async () => {
          if (!this.flag.loading) {
            this.flag.loading = true;
            const query = this.search && this.search.length ? '?filter[title]=' + this.search : '';
            const { data } = await this.$store.dispatch('season/get', query);
            this.seasons = data;
            this.flag.loading = false;
          }
        }, 500);
      } catch (e) {
        this.errorHandler(e);
        this.flag.loading = false;
      }
    },
    async getSeasonById() {
      if (this.flag.loading) return;

      try {
        this.flag.loading = true;
        const { data } = await this.$store.dispatch('season/single', this.source.season_id);
        this.seasons = [data];
      } catch (e) {
        this.errorHandler(e);
      }

      this.flag.loading = false;
    }
  }
};
</script>

<style scoped></style>
