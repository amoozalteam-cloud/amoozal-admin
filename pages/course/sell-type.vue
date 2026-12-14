<template>
  <div>
    <v-card class="pa-2 pa-md-4 rounded-xl mh-screen" flat>
      <div class="d-flex flex-column">
        <h4 v-if="currentCourse" class="mb-3 px-4">{{ currentCourse.header_title }}</h4>
        <div class="d-flex justify-space-between mb-4">
          <div class="d-flex align-center">
            <v-btn :disabled="!hasCourse" color="primary" depressed rounded @click="handleAdd">
              <v-icon small>mdi-plus</v-icon>
              <span class="mr-2">نوع فروش</span>
            </v-btn>
          </div>
          <v-spacer />
          <v-form class="filters d-flex align-center justify-end" @submit.prevent="resetAndFetch">
            <strong v-if="!hasCourse" class="ml-2 grey--text">
              لطفا یک دوره را انتخاب کنید
              <v-icon class="mr-1">mdi-arrow-left</v-icon>
            </strong>
            <v-select
              v-model="filter.is_published"
              :items="$store.getters.statuses"
              :readonly="flag.loading"
              class="ml-2"
              dense
              flat
              hide-details
              label="وضعیت"
              solo-inverted
              style="max-width: 140px"
              @change="resetAndFetch"
              @click:clear="resetAndFetch"
            />
            <v-btn :disabled="flag.loading" color="secondary" depressed fab small type="submit">
              <v-icon :class="{ spinner: flag.loading }">mdi-cached</v-icon>
            </v-btn>
          </v-form>
        </div>
        <template v-if="hasCourse">
          <v-data-table
            :headers="dataTable.headers"
            :items="dataTable.items"
            :loading="flag.loading"
            class="w-full"
            disable-filtering
            disable-pagination
            hide-default-footer
            show-expand
          >
            <template #expanded-item="{ item, headers }">
              <td :colspan="headers.length">
                <span v-if="!item.certificate_conditions || item.certificate_conditions.length === 0">
                  شرطی یافت نشد!
                </span>
                <div v-for="(con, index) in item.certificate_conditions" :key="index" class="d-flex align-center my-2">
                  <v-icon color="warning">mdi-check-circle</v-icon>
                  <span class="pr-1">{{ con.name }}</span>
                </div>
              </td>
            </template>
            <template #item.is_published="{ item }">
              <span>{{ item.is_published ? 'منتشر شده' : 'عدم انتشار' }}</span>
            </template>
            <template #item.price="{ item }">
              <span>{{ item.price | currency }}</span>
            </template>
            <template #item.fake_price="{ item }">
              <span>{{ item.fake_price | currency }}</span>
            </template>
            <template #item.type="{ item }">
              <span v-if="item.type && $store.getters['course/getTypes']">
                {{ findTypeName(item.type) }}
              </span>
              <span v-else>{{ item.type }}</span>
            </template>
            <template #item.action="{ item }">
              <div class="d-flex justify-end align-center">
                <v-btn
                  class="ml-2"
                  color="black"
                  dark
                  depressed
                  fab
                  x-small
                  @click.stop="
                    current = { ...item };
                    flag.editMode = true;
                    flag.showFormDialog = true;
                  "
                >
                  <v-icon>mdi-pencil</v-icon>
                </v-btn>
              </div>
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
        </template>
        <div v-else class="px-4 my-6">هیچ دوره ای انتخاب نشده است</div>
      </div>
    </v-card>

    <v-dialog v-if="flag.showFormDialog" v-model="flag.showFormDialog" content-class="rounded-xl" width="500">
      <CourseSellTypeForm
        :data="current"
        :editMode="flag.editMode"
        @close="flag.showFormDialog = false"
        @done="fetchData"
      />
    </v-dialog>
  </div>
</template>

<script>
import CourseMixin from '~/utils/course.mixin';
import CourseSellTypeForm from '~/components/forms/CourseSellTypeForm';

export default {
  props: { embedded: { type: Boolean, default: false } },
  components: { CourseSellTypeForm },
  mixins: [CourseMixin],
  data: () => ({
    flag: {
      loading: false,
      loadingCourse: false,
      dialogLoading: false,
      showFormDialog: false,
      editMode: false
    },
    filter: {
      is_published: null
    },
    model: {
      score: null
    },
    pagination: {
      current_page: 1,
      last_page: 1,
      per_page: 15
    },
    dataTable: {
      items: [],
      headers: [
        { text: '#', align: 'center', value: 'row', sortable: false, width: 50 },
        { text: 'عنوان', value: 'title', align: 'right', sortable: false },
        { text: 'توضیحات', value: 'descriptions', align: 'right', sortable: false },
        { text: 'نوع', value: 'type', align: 'center', sortable: false },
        { text: 'قیمت اصلی', value: 'price', align: 'center', sortable: false },
        { text: 'وضعیت', value: 'is_published', align: 'center', sortable: false },
        { text: '', value: 'action', align: 'left', sortable: false }
      ]
    },
    currentCourse: null,
    current: null
  }),
  head() {
    return {
      title: 'مدیریت دانشجو‌های دوره'
    };
  },
  computed: {
    hasCourse() {
      return !!this.$route.query.course_id;
    },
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

      if (this.filter.is_published !== null) {
        searchParams.set('filter[is_published]', this.filter.is_published);
      }
      return '?' + searchParams.toString();
    }
  },
  created() {
    if (this.$route.params.course) {
      this.currentCourse = this.$route.params.course;
      this.fetchData();
    } else if (this.hasCourse) {
      this.fetchSingleCourse();
      this.fetchData();
    }
  },
  methods: {
    findTypeName(value) {
      const result = this.$store.getters['course/getTypes'].find((item) => item.value === value);
      return result ? result.text : value;
    },
    resetAndFetch() {
      setTimeout(() => {
        this.pagination.current_page = 1;
        this.fetchData();
      }, 150);
    },
    async fetchData() {
      try {
        this.flag.loading = true;
        const { data, meta } = await this.$store.dispatch('course/getSellTypes', {
          id: this.$route.query.course_id,
          query: this.queryGenerator
        });
        this.dataTable.items = this.normalizeDataTable(data, meta);
        if (meta) {
          this.pagination = meta;
        }
      } catch (e) {
        this.errorHandler(e);
      }

      this.flag.loading = false;
    },
    async fetchSingleCourse() {
      if (this.flag.loadingCourse) return;

      try {
        this.flag.loadingCourse = true;
        const { data } = await this.$store.dispatch('course/single', this.$route.query.course_id);
        this.currentCourse = data;
        this.courses = [data];
      } catch (e) {
        this.errorHandler(e);
      }
      this.flag.loadingCourse = false;
    },
    handleAdd() {
      this.current = null;
      this.flag.editMode = false;
      this.flag.showFormDialog = true;
    },
    async setStudentScore() {
      try {
        this.flag.dialogLoading = true;
        await this.$store.dispatch('course/setStudentScore', {
          id: this.currentCourse.id,
          modelID: this.current.id,
          body: {
            score: this.model.score
          }
        });
      } catch (e) {
        this.errorHandler(e);
      }
      this.flag.dialogLoading = true;
    }
  }
};
</script>

<style scoped></style>
