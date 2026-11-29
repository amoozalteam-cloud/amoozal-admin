<template>
  <div>
    <v-card class="pa-2 pa-md-4 rounded-xl mh-screen" flat>
      <div class="d-flex flex-column">
        <div class="d-flex justify-space-between mb-4">
          <div class="d-flex align-center">
            <h2 class="px-4">پکیج‌ها</h2>
            <v-btn color="primary" depressed rounded @click="handleAdd">
              <v-icon small>mdi-plus</v-icon>
              <span class="mr-2">افزودن پکیج</span>
            </v-btn>
            <v-btn class="mr-2" color="secondary" depressed rounded @click="flag.showAccessFormDialog = true">
              <v-icon small>mdi-package-variant</v-icon>
              <span class="mr-2">اعطای پکیج</span>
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
              hide-details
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
            <td :colspan="headers.length" class="ma-0 pa-0">
              <v-container fluid>
                <div class="d-flex align-center justify-space-between mb-4">
                  <div>
                    <strong>عنوان سئو:</strong>
                    <span class="latin">{{ item.seo_title }}</span>
                  </div>
                  <div>
                    <strong>عنوان انگلیسی:</strong>
                    <span class="latin">{{ item.en_title }}</span>
                  </div>
                  <div v-if="item.category_id" class="text-no-wrap">
                    <strong>عنوان دسته:</strong>
                    <span>{{ item.category_id.title }}</span>
                  </div>
                  <v-sheet :color="item.has_degree ? 'success' : 'error'" class="pa-2" dark rounded>
                    <strong>{{ item.has_degree ? 'با مدرک' : 'بدون مدرک' }}</strong>
                  </v-sheet>
                </div>
                <v-row align="stretch" dense>
                  <v-col cols="12" md="6">
                    <v-sheet class="rounded pa-4 h-full">
                      <h3 class="text-center">تیتر</h3>
                      <div class="d-flex flex-column text-right my-2">
                        <div>
                          <h4 class="py-1">تصویر وب</h4>
                          <ImagePreviewDialog :path="item.header_media" height="80" width="100%" />
                        </div>

                        <div class="mt-4">
                          <h4 class="py-1">تصویر محتوا برای موبایل</h4>
                          <ImagePreviewDialog :path="item.mobile_header_media" height="80" width="100%" />
                        </div>
                      </div>

                      <h4 class="mb-2 mt-5">{{ item.header_title }}</h4>
                      <p class="text-justify" v-html="item.header_descriptions" />
                    </v-sheet>
                  </v-col>
                  <v-col cols="12" md="6">
                    <v-sheet class="rounded pa-4 h-full">
                      <h3 class="text-center">محتوا</h3>

                      <div class="d-flex flex-column text-right my-2">
                        <div>
                          <h4 class="py-1">تصویر وب</h4>
                          <ImagePreviewDialog :path="item.content_media" height="80" width="100%" />
                        </div>

                        <div class="mt-4">
                          <h4 class="py-1">تصویر محتوا برای موبایل</h4>
                          <ImagePreviewDialog :path="item.mobile_content_media" height="80" width="100%" />
                        </div>
                      </div>

                      <h4 class="mb-2 mt-5">{{ item.content_title }}</h4>
                      <p class="text-justify" v-html="item.content_descriptions" />
                    </v-sheet>
                  </v-col>
                </v-row>
              </v-container>
            </td>
          </template>
          <template #item.image="{ item }">
            <div class="d-flex align-center my-1">
              <ImagePreviewDialog v-if="item.thumbnail_media" :path="item.thumbnail_media" rounded />
              <ImagePreviewDialog
                v-if="item.mobile_thumbnail_media"
                :path="item.mobile_thumbnail_media"
                class="mr-2"
                rounded
              />
            </div>
          </template>
          <template #item.status="{ item }">
            <span>{{ item.is_published ? 'منتشر شده' : 'عدم انتشار' }}</span>
          </template>
          <template #item.discount="{ item }">
            <span v-if="item.discount">{{ item.discount }} <small>درصد</small></span>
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
                    :to="{ name: 'package-steps', params: { package: item }, query: { package_id: item.id } }"
                  >
                    <v-list-item-title class="overflow-visible">گام‌های پکیج</v-list-item-title>
                  </v-list-item>
                  <v-list-item
                    :to="{ name: 'package-video', params: { package: item }, query: { package_id: item.id } }"
                  >
                    <v-list-item-title class="overflow-visible">ویدیوهای رایگان</v-list-item-title>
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
      <PackageForm :data="current" :editMode="flag.editMode" @close="flag.showFormDialog = false" @done="fetchData" />
    </v-dialog>

    <v-dialog
      v-if="flag.showAccessFormDialog"
      v-model="flag.showAccessFormDialog"
      content-class="rounded-xl"
      width="500"
    >
      <PackageAccessForm @close="flag.showAccessFormDialog = false" @done="fetchData" />
    </v-dialog>

    <ConfirmDialog
      v-if="current"
      :loading="flag.dialogLoading"
      :name="current.header_title"
      :show="flag.confirmDialog"
      @close="flag.confirmDialog = false"
      @confirm="remove"
    />
  </div>
</template>

<script>
import PackageForm from '~/components/forms/PackageForm';
import ImagePreviewDialog from '~/components/shared/ImageWithPreview';
import PackageAccessForm from '~/components/forms/PackageAccessForm';
import ConfirmDialog from '~/components/shared/ConfirmDialog';

export default {
  components: { ConfirmDialog, PackageAccessForm, ImagePreviewDialog, PackageForm },
  data: () => ({
    flag: {
      loading: false,
      isValid: false,
      dialogLoading: false,
      showFormDialog: false,
      confirmDialog: false,
      showAccessFormDialog: false,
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
      headers: [
        { text: '#', align: 'center', value: 'row', sortable: false, width: 50 },
        { text: 'شناسه', align: 'center', value: 'id', sortable: false, width: 80 },
        { text: 'تصویر', value: 'image', align: 'center', sortable: false, width: 50 },
        { text: 'عنوان', value: 'header_title', align: 'right', sortable: false },
        { text: 'وضعیت', value: 'status', align: 'center', sortable: false, width: 120 },
        { text: 'تخفیف', value: 'discount', align: 'center', sortable: false, width: 50 },
        { text: 'اولویت', value: 'order', align: 'center', sortable: false, width: 50 },
        { text: 'عنوان محتوا', value: 'content_title', align: 'right', sortable: false },
        { text: '', value: 'action', align: 'left', sortable: false }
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
        const { data, meta } = await this.$store.dispatch('package/get', this.queryGenerator);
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
      this.current = null;
      this.flag.editMode = false;
      this.flag.showFormDialog = true;
    },
    async remove() {
      this.flag.dialogLoading = true;
      try {
        await this.$store.dispatch('package/delete', this.current.id);
        this.flag.confirmDialog = false;
        await this.fetchData();
      } catch (e) {
        this.errorHandler(e);
      }
      this.flag.dialogLoading = false;
    }
  }
};
</script>

<style scoped></style>
