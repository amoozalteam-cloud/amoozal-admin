<template>
  <div>
    <v-card class="pa-2 pa-md-4 rounded-xl mh-screen" flat>
      <div class="d-flex flex-column">
        <div class="d-flex justify-space-between mb-4">
          <div class="d-flex align-center">
            <h2 class="px-4">دوره‌ها</h2>
            <v-btn color="primary" depressed rounded @click="handleAdd">
              <v-icon small>mdi-plus</v-icon>
              <span class="mr-2">افزودن دوره</span>
            </v-btn>
          </div>
          <v-spacer />
          <v-form class="filters d-flex align-center justify-end" @submit.prevent="resetAndFetch">
            <v-text-field
              v-model="filter.header_title"
              class="ml-2"
              clearable
              dense
              flat
              hide-details="auto"
              label="عنوان دوره"
              solo-inverted
              @click:clear="resetAndFetch"
            />
            <v-select
              v-model="filter.is_published"
              :items="$store.getters.statuses"
              :readonly="flag.loading"
              class="ml-2"
              dense
              flat
              hide-details="auto"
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
        <v-data-table
          :expanded.sync="dataTable.expanded"
          :headers="dataTable.headers"
          :item-class="itemClass"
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
          <template #expanded-item="{ item, headers }">
            <td :colspan="headers.length">
              <p class="text-justify my-3">
                {{ item.content_descriptions }}
              </p>
            </td>
          </template>
          <template #item.status="{ item }">
            <span>{{ item.is_published ? 'منتشر شده' : 'عدم انتشار' }}</span>
          </template>
          <template #item.action="{ item }">
            <div class="d-flex justify-end align-center">
              <v-menu offset-y>
                <template v-slot:activator="{ on, attrs }">
                  <v-btn class="ml-2" color="info" dark depressed fab v-bind="attrs" x-small v-on="on">
                    <v-icon>mdi-dots-vertical</v-icon>
                  </v-btn>
                </template>
                <v-list dense>
                  <v-list-item
                    :to="{ name: 'course-student', params: { course: item }, query: { course_id: item.id } }"
                  >
                    <v-list-item-title class="overflow-visible">دانشجویان</v-list-item-title>
                  </v-list-item>
                  <v-list-item :to="{ name: 'course-invite', params: { course: item }, query: { course_id: item.id } }">
                    <v-list-item-title class="overflow-visible">دعوت‌ها</v-list-item-title>
                  </v-list-item>
                  <v-list-item
                    :to="{ name: 'course-portfolio', params: { course: item }, query: { course_id: item.id } }"
                  >
                    <v-list-item-title class="overflow-visible">نمونه‌کارها</v-list-item-title>
                  </v-list-item>
                  <v-list-item
                    :to="{ name: 'course-sell-type', params: { course: item }, query: { course_id: item.id } }"
                  >
                    <v-list-item-title class="overflow-visible">نوع فروش</v-list-item-title>
                  </v-list-item>
                  <v-list-item :to="{ name: 'course-video', params: { course: item }, query: { course_id: item.id } }">
                    <v-list-item-title class="overflow-visible">ویدیوهای رایگان</v-list-item-title>
                  </v-list-item>
                  <v-list-item @click.stop="showPackages(item)">
                    <v-list-item-title class="overflow-visible">پکیج‌ها</v-list-item-title>
                  </v-list-item>
                </v-list>
              </v-menu>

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
              <v-btn
                color="error"
                dark
                depressed
                fab
                x-small
                @click.stop="
                  current = { ...item };
                  flag.confirmDialog = true;
                "
              >
                <v-icon>mdi-trash-can-outline</v-icon>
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
      </div>
    </v-card>

    <v-dialog v-if="flag.showFormDialog" v-model="flag.showFormDialog" content-class="rounded-xl" width="800">
      <CourseForm :data="current" :editMode="flag.editMode" @close="flag.showFormDialog = false" @done="fetchData" />
    </v-dialog>

    <v-dialog v-if="flag.showPackagesDialog" v-model="flag.showPackagesDialog" content-class="rounded-xl" width="800">
      <PackageList :course="current" />
    </v-dialog>

    <ConfirmDialog
      v-if="current"
      :loading="flag.dialogLoading"
      :name="current.title"
      :show="flag.confirmDialog"
      @close="flag.confirmDialog = false"
      @confirm="remove"
    />
  </div>
</template>

<script>
import ConfirmDialog from '~/components/shared/ConfirmDialog';
import PackageList from '~/components/shared/PackageList';
import CourseForm from '~/components/forms/CourseForm';

export default {
  components: { CourseForm, PackageList, ConfirmDialog },
  data: () => ({
    flag: {
      loading: false,
      isValid: false,
      dialogLoading: false,
      showFormDialog: false,
      confirmDialog: false,
      showPackagesDialog: false,
      showSellTypesDialog: false,
      editMode: false
    },
    filter: {
      header_title: '',
      is_published: null
    },
    pagination: {
      current_page: 1,
      last_page: 1,
      per_page: 15
    },
    dataTable: {
      items: [],
      expanded: [],
      headers: [
        { text: '#', align: 'center', value: 'row', sortable: false, width: 50 },
        { text: 'شناسه', align: 'center', value: 'id', sortable: false, width: 80 },
        { text: 'عنوان', value: 'header_title', align: 'right', sortable: false, width: 300 },
        { text: 'اولویت', value: 'order', align: 'center', sortable: false, width: 50 },
        { text: 'وضعیت', value: 'status', align: 'center', sortable: false, width: 120 },
        { text: 'دسته', value: 'category_id.title', align: 'right', sortable: false },
        { text: 'زمان دوره', value: 'available_period_day', align: 'center', sortable: false, width: 90 },
        { text: '', value: 'action', align: 'left', sortable: false }
      ]
    },
    current: null
  }),
  head() {
    return {
      title: 'لیست دوره‌ها'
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
      if (this.filter.is_published !== null) {
        searchParams.set('filter[is_published]', this.filter.is_published);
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
        const { data, meta } = await this.$store.dispatch('course/get', this.queryGenerator);
        this.dataTable.items = this.normalizeDataTable(data, meta);
        if (meta) {
          this.pagination = meta;
        }
      } catch (e) {
        this.errorHandler(e);
      }

      this.flag.loading = false;
    },
    handleAdd() {
      this.flag.editMode = false;
      this.flag.showFormDialog = true;
    },
    async remove() {
      this.flag.dialogLoading = true;
      try {
        await this.$store.dispatch('course/delete', this.current.id);
        this.flag.confirmDialog = false;
        await this.fetchData();
      } catch (e) {
        this.errorHandler(e);
      }
      this.flag.dialogLoading = false;
    },
    itemClass(item) {
      if (!item.is_published) return 'inactive';
    },
    showPackages(item) {
      this.current = { ...item };
      this.flag.showPackagesDialog = true;
    }
  }
};
</script>

<style scoped></style>
