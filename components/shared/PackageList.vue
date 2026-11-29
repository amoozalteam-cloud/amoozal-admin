<template>
  <v-card>
    <v-card class="pa-2 pa-md-4 rounded-xl mh-screen" flat>
      <div class="d-flex flex-column">
        <div class="d-flex justify-space-between mb-4">
          <div class="d-flex align-center">
            <h4 class="px-4">پکیج‌های {{ course.header_title }}</h4>
          </div>
          <v-spacer />
          <v-form class="filters d-flex align-center justify-end" @submit.prevent="resetAndFetch">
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
          disable-filtering
          disable-pagination
          hide-default-footer
          show-expand
          single-expand
          @click:row="handleExpand"
        >
          <template #expanded-item="{ item, headers }">
            <td :colspan="headers.length">
              <v-container fluid>
                <div class="d-flex align-center justify-space-between mb-4">
                  <div>
                    <span>عنوان سئو :</span>
                    <span>{{ item.seo_title }}</span>
                  </div>
                  <v-sheet :color="item.has_degree ? 'success' : 'error'" class="pa-2" dark rounded>
                    <strong>{{ item.has_degree ? 'با مدرک' : 'بدون مدرک' }}</strong>
                  </v-sheet>
                </div>
                <v-row>
                  <v-col cols="12" md="2">
                    <v-sheet class="rounded pa-4">
                      <div class="d-flex align-center flex-column justify-space-between my-2">
                        <h4 class="text-center mb-2">تصویر بندانگشتی وب</h4>
                        <ImagePreviewDialog :path="item.thumbnail_media" height="80" width="100%" />
                        <h4 class="text-center mt-4 mb-2">تصویر بندانگشتی موبایل</h4>
                        <ImagePreviewDialog :path="item.mobile_thumbnail_media" height="80" width="100%" />
                      </div>
                    </v-sheet>
                  </v-col>
                  <v-col cols="12" md="5">
                    <v-sheet class="rounded pa-4">
                      <h4 class="text-center">تیتر</h4>
                      <div class="d-flex align-center justify-space-between grey--text">
                        <span>تصویر وب</span>
                        <span>تصویر محتوا برای موبایل</span>
                      </div>
                      <div class="d-flex align-center justify-space-between my-2">
                        <ImagePreviewDialog :path="item.header_media" height="80" width="70%" />
                        <ImagePreviewDialog :path="item.mobile_header_media" height="80" width="25%" />
                      </div>
                      <h5 class="mb-2">{{ item.header_title }}</h5>
                      <p v-html="item.header_descriptions"></p>
                    </v-sheet>
                  </v-col>
                  <v-col cols="12" md="5">
                    <v-sheet class="rounded pa-4">
                      <h4 class="text-center">محتوا</h4>
                      <div class="d-flex align-center justify-space-between grey--text">
                        <span>تصویر وب</span>
                        <span>تصویر محتوا برای موبایل</span>
                      </div>
                      <div class="d-flex align-center justify-space-between my-2">
                        <ImagePreviewDialog :path="item.content_media" height="80" width="70%" />
                        <ImagePreviewDialog :path="item.mobile_content_media" height="80" width="25%" />
                      </div>
                      <h5 class="mb-2">{{ item.content_title }}</h5>
                      <p v-html="item.content_descriptions"></p>
                    </v-sheet>
                  </v-col>
                </v-row>
              </v-container>
            </td>
          </template>
          <template #item.image="{ item }">
            <v-img :src="item.content_media" class="rounded" height="35" width="35" />
          </template>
          <template #item.status="{ item }">
            <span>{{ item.is_published ? 'منتشر شده' : 'عدم انتشار' }}</span>
          </template>
          <template #item.discount="{ item }">
            <span v-if="item.discount">{{ item.discount }} <small>درصد</small></span>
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
  </v-card>
</template>

<script>
import ImagePreviewDialog from '~/components/shared/ImageWithPreview';

export default {
  name: 'PackageList',
  components: { ImagePreviewDialog },
  props: {
    course: {
      type: Object,
      required: true
    }
  },
  data: () => ({
    flag: {
      loading: false,
      isValid: false
    },
    pagination: {
      current_page: 1,
      last_page: 1,
      per_page: 15
    },
    dataTable: {
      items: [],
      headers: [
        { text: 'تصویر', value: 'image', align: 'center', sortable: false, width: 50 },
        { text: 'عنوان', value: 'header_title', align: 'right', sortable: false },
        { text: 'وضعیت', value: 'status', align: 'center', sortable: false, width: 120 },
        { text: 'تخفیف', value: 'discount', align: 'center', sortable: false, width: 50 }
      ]
    },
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
        const { data, meta } = await this.$store.dispatch('course/getPackages', {
          id: this.course.id,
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
    itemClass(item) {
      if (!item.is_published) {
        return 'inactive';
      }
    }
  }
};
</script>

<style scoped></style>
