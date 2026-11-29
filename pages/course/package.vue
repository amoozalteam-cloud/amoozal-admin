<template>
  <div>
    <v-card class="pa-2 pa-md-4 rounded-xl mh-screen" flat>
      <div class="d-flex flex-column">
        <h4 v-if="currentCourse" class="mb-3 px-4">{{ currentCourse.header_title }}</h4>
        <div class="d-flex justify-space-between mb-4">
          <div class="d-flex align-center">
            <h2 class="px-4">پکیج‌های دوره</h2>
            <v-btn color="primary" depressed rounded @click="handleAdd">
              <v-icon small>mdi-plus</v-icon>
              <span class="mr-2">افزودن پکیج دوره</span>
            </v-btn>
          </div>
          <v-spacer />
          <v-form class="filters d-flex align-center justify-end" @submit.prevent="resetAndFetch">
            <strong v-if="!hasCourse" class="ml-2 grey--text">
              لطفا یک دوره را انتخاب کنید
              <v-icon class="mr-1">mdi-arrow-left</v-icon>
            </strong>
            <v-autocomplete
              v-model="currentCourse"
              :items="courses"
              :loading="flag.courseLoading"
              :search-input.sync="searchCourse"
              class="ml-2"
              dense
              flat
              hide-details="auto"
              item-text="header_title"
              item-value="id"
              label="جستجو و انتخاب دوره"
              return-object
              solo-inverted
              @keyup.enter="getCourses()"
            ></v-autocomplete>
            <v-text-field
              v-model="filter.title"
              class="ml-2"
              clearable
              dense
              flat
              hide-details="auto"
              label="عنوان پکیج"
              solo-inverted
              style="max-width: 200px"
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
        <template v-if="hasCourse">
          <v-data-table
            :headers="dataTable.headers"
            :item-class="itemClass"
            :items="dataTable.items"
            :loading="flag.loading"
            class="w-full"
            disable-filtering
            disable-pagination
            hide-default-footer
          >
            <template #item.image="{ item }">
              <ImagePreviewDialog v-if="item.media_url" :path="item.media_url" rounded />
            </template>
            <template #item.user="{ item }">
              <span>{{ item.name }} {{ item.family }}</span>
            </template>
            <template #item.status="{ item }">
              <span>{{ item.is_published ? 'منتشر شده' : 'عدم انتشار' }}</span>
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
                  @click="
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
                  @click="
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
        </template>
        <div v-else class="px-4 my-6">هیچ دوره ای انتخاب نشده است</div>
      </div>
    </v-card>

    <v-dialog v-if="flag.showFormDialog" v-model="flag.showFormDialog" content-class="rounded-xl" width="500">
      <PackageForm :data="current" :editMode="flag.editMode" @close="flag.showFormDialog = false" @done="fetchData" />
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
import PackageForm from '~/components/forms/PackageForm';
import ConfirmDialog from '~/components/shared/ConfirmDialog';
import ImagePreviewDialog from '~/components/shared/ImageWithPreview';
import CourseMixin from '~/utils/course.mixin';

export default {
  components: { ImagePreviewDialog, ConfirmDialog, PackageForm },
  mixins: [CourseMixin],
  data: () => ({
    flag: {
      loading: false,
      loadingCourse: false,
      isValid: false,
      dialogLoading: false,
      showFormDialog: false,
      confirmDialog: false,
      editMode: false
    },
    filter: {
      title: '',
      is_published: null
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
        { text: 'تصویر', value: 'image', align: 'center', sortable: false, width: 50 },
        { text: 'عنوان', value: 'title', align: 'right', sortable: false, width: 300 },
        { text: 'کاربر', value: 'user', align: 'right', sortable: false, width: 200 },
        { text: 'اولویت', value: 'order', align: 'center', sortable: false, width: 50 },
        { text: 'وضعیت', value: 'status', align: 'center', sortable: false, width: 120 },
        { text: 'تاریخ اتمام', value: 'finished_at', align: 'center', sortable: false, width: 220 },
        { text: '', value: 'action', align: 'left', sortable: false }
      ]
    },
    currentCourse: null,
    current: null
  }),
  head() {
    return {
      title: 'مدیریت پکیج‌ها'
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
  watch: {
    currentCourse: {
      deep: true,
      handler(val) {
        if (val) {
          this.$router.push({ name: 'course-package', query: { course_id: val.id } });
          this.fetchData();
        }
      }
    }
  },
  created() {
    if (this.$route.params.course) {
      this.currentCourse = this.$route.params.course;
    } else if (this.hasCourse) {
      this.fetchSingleCourse();
    }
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
        const { data, meta } = await this.$store.dispatch('course/getPackage', {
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
      this.flag.loadingCourse = true;
      try {
        const { data } = await this.$store.dispatch('course/single', this.$route.query.course_id);
        this.currentCourse = data;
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
    async remove() {
      this.flag.dialogLoading = true;
      try {
        await this.$store.dispatch('course/deletePackage', {
          id: this.$route.query.course_id,
          packageID: this.current.id
        });
        this.flag.confirmDialog = false;
        await this.fetchData();
      } catch (e) {
        this.errorHandler(e);
      }
      this.flag.dialogLoading = false;
    },
    itemClass(item) {
      if (!item.is_published) {
        return 'inactive';
      }
    }
  }
};
</script>

<style scoped></style>
