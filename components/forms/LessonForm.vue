<template>
  <v-form v-model="flag.isValid" @input="$emit('input', model)">
    <div class="d-flex align-center">
      <v-row dense>
        <v-col cols="12" md="3">
          <v-select
            v-model="model.type"
            :items="types"
            :rules="[(v) => !!v || 'انتخاب نوع فصل الزامیست']"
            hide-details="auto"
            label="نوع"
            outlined
            @change="getReferences"
          />
        </v-col>
        <v-col :md="isShowWeight ? 5 : 7" cols="12">
          <v-autocomplete
            v-model="model.seasonable_id"
            :disabled="!model.type"
            :items="references"
            :loading="flag.loading"
            :rules="[(v) => !!v || 'انتخاب مرجع درس الزامیست']"
            :search-input.sync="search"
            hide-details="auto"
            item-text="title"
            item-value="id"
            label="مرجع درس"
            no-filter
            outlined
            @keyup.enter="getReferences"
          />
        </v-col>
        <v-col v-if="isShowWeight" cols="12" md="2">
          <div class="d-flex align-center">
            <v-text-field v-model="model.weight" hide-details="auto" label="نمره" outlined />
          </div>
        </v-col>
        <v-col cols="12" md="2">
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
import { LessonModel } from '~/models';

export default {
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
        ...new LessonModel(),
        ...this.data,
        type: (this.data && this.data.type) || 'VIDEO'
      },
      search: '',
      origin: [],
      references: []
    };
  },
  computed: {
    types() {
      return this.$store.getters['season/types'];
    },
    isShowWeight() {
      const excludes = ['EXAM'];
      if (this.model.type) {
        return excludes.includes(this.model.type);
      }
      return false;
    }
  },
  watch: {
    'flag.isValid'(val) {
      this.$emit('valid', val);
    },
    search(val) {
      if (val && val.length > 1) {
        this.getReferences();
      } else {
        this.references = this.origin;
      }
    }
  },
  created() {
    if (this.editMode) this.getReferences();
  },
  methods: {
    async getReferences() {
      const type = this.model.type;
      if (!type) return;

      const searchValue = this.search && this.search.length
        ? this.search.trim()
        : (this.editMode && this.data ? this.data.title : '');

      const requestId = (this._referenceRequestId || 0) + 1;
      this._referenceRequestId = requestId;

      if (this._referenceTimer) clearTimeout(this._referenceTimer);

      this._referenceTimer = setTimeout(async () => {
        this.flag.loading = true;
        try {
          const params = new URLSearchParams();
          if (searchValue) params.set('filter[title]', searchValue);
          const query = params.toString() ? `?${params.toString()}` : '';

          const { data } = await this.$store.dispatch(`${type.toLowerCase()}/get`, query);

          if (requestId !== this._referenceRequestId) return;

          this.references = data || [];
          if (!this.search && !this.editMode) this.origin = this.references;
        } catch (e) {
          if (requestId === this._referenceRequestId) this.errorHandler(e);
        } finally {
          if (requestId === this._referenceRequestId) this.flag.loading = false;
        }
      }, 300);
    }
  }
};
</script>

<style scoped></style>
