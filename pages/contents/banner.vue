<template>
  <div>
    <v-card class="pa-2 pa-md-4 rounded-xl mh-screen" flat>
      <div class="d-flex flex-column">
        <div class="d-flex justify-space-between mb-4">
          <div class="d-flex align-center">
            <h2 class="px-4">بنرها</h2>
            <v-btn color="primary" depressed rounded @click="handleAdd">
              <v-icon small>mdi-plus</v-icon>
              <span class="mr-2">افزودن بنر</span>
            </v-btn>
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
              label="عنوان بنر"
              solo-inverted
              style="max-width: 200px"
              @click:clear="resetAndFetch"
            />
            <v-text-field
              v-model="filter.descriptions"
              class="ml-2"
              clearable
              dense
              flat
              hide-details="auto"
              label="توضیحات"
              solo-inverted
              style="max-width: 200px"
              @click:clear="resetAndFetch"
            />
            <!--            <v-select-->
            <!--              v-model="filter.published_at"-->
            <!--              :items="$store.getters.statuses"-->
            <!--              :readonly="flag.loading"-->
            <!--              class="ml-2"-->
            <!--              dense-->
            <!--              flat-->
            <!--              hide-details="auto"-->
            <!--              label="وضعیت"-->
            <!--              solo-inverted-->
            <!--              style="max-width: 140px"-->
            <!--              @change="resetAndFetch"-->
            <!--              @click:clear="resetAndFetch"-->
            <!--            />-->
            <v-btn :disabled="flag.loading" color="secondary" depressed fab small type="submit">
              <v-icon :class="{ spinner: flag.loading }">mdi-cached</v-icon>
            </v-btn>
          </v-form>
        </div>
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
            <div class="d-flex align-center my-1">
              <ImagePreviewDialog v-if="item.media_url" :path="item.media_url" rounded />
              <ImagePreviewDialog v-if="item.mobile_media_url" :path="item.mobile_media_url" class="mr-2" rounded />
            </div>
          </template>
          <template #item.status="{ item }">
            <span>{{ item.published_at ? 'منتشر شده' : 'عدم انتشار' }}</span>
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
      </div>
    </v-card>

    <v-dialog v-if="flag.showFormDialog" v-model="flag.showFormDialog" content-class="rounded-xl" width="800">
      <BannerForm :data="current" :editMode="flag.editMode" @close="flag.showFormDialog = false" @done="fetchData" />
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
import BannerForm from '~/components/forms/BannerForm';
import ConfirmDialog from '~/components/shared/ConfirmDialog';
import ImagePreviewDialog from '~/components/shared/ImageWithPreview';

export default {
  components: { BannerForm, ImagePreviewDialog, ConfirmDialog },
  data: () => ({
    flag: {
      loading: false,
      isValid: false,
      dialogLoading: false,
      showFormDialog: false,
      confirmDialog: false,
      editMode: false
    },
    filter: {
      title: ''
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
        { text: 'اولویت', value: 'order', align: 'center', sortable: false, width: 50 },
        { text: 'عنوان', value: 'title', align: 'right', sortable: false, width: 200 },
        { text: 'عنوان فرعی', value: 'sub_title', align: 'center', sortable: false, width: 120 },
        { text: 'توضیحات', value: 'descriptions', align: 'right', sortable: false },
        { text: 'وضعیت', value: 'status', align: 'center', sortable: false, width: 120 },
        { text: '', value: 'action', align: 'left', sortable: false }
      ]
    },
    current: null
  }),
  head() {
    return {
      title: 'مدیریت بنر‌ها'
    };
  },
  computed: {
    queryGenerator() {
      const searchParams = new URLSearchParams();
      if (this.pagination.current_page > 1) {
        searchParams.set('page', this.pagination.current_page);
      }
      for (const item in this.filter) {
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
        const { data, meta } = await this.$store.dispatch('banner/get', this.queryGenerator);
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
    itemClass(item) {
      if (!item.published_at) {
        return 'inactive';
      }
    },
    async remove() {
      this.flag.dialogLoading = true;
      try {
        await this.$store.dispatch('banner/delete', this.current.id);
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
