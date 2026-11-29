<template>
  <div>
    <v-card class="pa-2 pa-md-4 rounded-xl mh-screen" flat>
      <div class="d-flex flex-column">
        <div class="d-flex justify-space-between mb-4">
          <div class="d-flex align-center">
            <h2 class="px-4">تماس با ما</h2>
          </div>

          <v-spacer />

          <v-form class="filters d-flex align-center justify-end" @submit.prevent="resetAndFetch">
            <v-text-field
              v-model="filter.title"
              class="ml-2"
              clearable
              dense
              flat
              hide-details="auto"
              label="عنوان"
              solo-inverted
              @click:clear="resetAndFetch"
            />
            <v-btn :disabled="flag.loading" color="secondary" depressed fab small type="submit">
              <v-icon :class="{ spinner: flag.loading }">mdi-cached</v-icon>
            </v-btn>
          </v-form>
        </div>
        <v-data-table
          :expanded.sync="dataTable.expanded"
          :headers="dataTable.headers"
          :items="dataTable.items"
          :loading="flag.loading"
          class="w-full"
          disable-filtering
          disable-pagination
          hide-default-footer
          show-expand
          single-expand
          @click:row="handleExpand"
        >
          <template #item.is_replied="{ item }">
            <span :class="item.is_replied ? 'success--text' : 'warning--text'">
              {{ item.is_replied ? 'پاسخ داده شده' : 'منتظر پاسخ' }}
            </span>
          </template>
          <template #expanded-item="{ item, headers }">
            <td :colspan="headers.length">
              <v-container>
                <v-card>
                  <v-card-subtitle>متن پیام</v-card-subtitle>
                  <v-card-text><p class="text-pre-line black--text" v-html="item.descriptions" /></v-card-text>
                </v-card>
              </v-container>
            </td>
          </template>
        </v-data-table>

        <div v-if="pagination.last_page > 1" class="text-center pt-2">
          <v-pagination
            v-model="pagination.current_page"
            :disabled="flag.loading"
            :length="pagination.last_page"
            :total-visible="14"
            circle
            color="secondary"
            @input="fetchData"
            @page-count="pagination.last_page = $event"
          />
        </div>
      </div>
    </v-card>
  </div>
</template>

<script>
export default {
  data: () => ({
    flag: {
      loading: false,
      isValid: false
    },
    filter: {},
    pagination: {
      current_page: 1,
      last_page: 1,
      per_page: 15
    },
    dataTable: {
      items: [],
      headers: [
        { text: '#', align: 'center', value: 'row', sortable: false, width: 50 },
        { text: 'نام', value: 'first_name', align: 'right', sortable: false },
        { text: 'نام خانوادگی', value: 'last_name', align: 'right', sortable: false },
        { text: 'ایمیل', value: 'email', align: 'right', cellClass: 'ltr latin', sortable: false },
        { text: 'عنوان', value: 'title', align: 'right', sortable: false },
        { text: 'وضعیت', value: 'is_replied', align: 'center', sortable: false, width: 120 }
      ]
    },
    current: null
  }),
  head() {
    return {
      title: 'مدیریت تماس با ما'
    };
  },
  computed: {
    queryGenerator() {
      const searchParams = new URLSearchParams();
      if (this.pagination.current_page > 1) {
        searchParams.set('page', this.pagination.current_page);
      }
      for (const item in this.filter) {
        // check item is not null and has length
        if (this.filter[item] && this.filter[item].length) {
          searchParams.set(`filter[${item}]`, this.filter[item].trim());
        }
      }
      return '?' + searchParams.toString();
    }
  },
  created() {
    this.fetchData();
  },
  methods: {
    resetAndFetch() {
      setTimeout(() => {
        this.pagination.current_page = 1;
        this.fetchData();
      }, 150);
    },
    async fetchData() {
      try {
        this.flag.loading = true;
        const { data, meta } = await this.$store.dispatch('contact/get', this.queryGenerator);
        this.dataTable.items = this.normalizeDataTable(data, meta);
        if (meta) {
          this.pagination = meta;
        }
      } catch (e) {
        this.errorHandler(e);
      }

      this.flag.loading = false;
    }
  }
};
</script>

<style scoped></style>
