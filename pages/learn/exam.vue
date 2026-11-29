<template>
  <div>
    <v-card class="pa-2 pa-md-4 rounded-xl mh-screen" flat>
      <div class="d-flex flex-column">
        <div class="d-flex justify-space-between mb-4">
          <div class="d-flex align-center">
            <h2 class="px-4">امتحان‌ها</h2>
            <v-btn color="primary" depressed rounded @click="handleAdd">
              <v-icon small>mdi-plus</v-icon>
              <span class="mr-2">افزودن امتحان</span>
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
              hide-details
              label="عنوان امتحان"
              solo-inverted
              @click:clear="resetAndFetch"
            />
            <v-text-field
              v-model="filter.descriptions"
              class="ml-2"
              clearable
              dense
              flat
              hide-details
              label="توضیحات"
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
              <v-container>
                <v-row>
                  <v-col cols="12" md="6">
                    <v-card class="pa-4">
                      <strong>توضیحات</strong>
                      <p class="text-pre-line" v-html="item.descriptions"></p>
                    </v-card>
                  </v-col>
                  <v-col cols="12" md="6">
                    <v-card class="pa-4">
                      <strong>پیوست</strong>
                      <v-btn
                        v-if="item.attachment_url"
                        :href="item.attachment_url"
                        color="primary"
                        depressed
                        outlined
                        rounded
                      >
                        فایل
                        {{ item.attachment_url.split('.').pop() }}
                      </v-btn>
                    </v-card>
                  </v-col>
                </v-row>
              </v-container>
            </td>
          </template>
          <template #item.title="{ item }">
            <span>{{ item.title }}</span>
            <v-chip v-if="item.is_free" class="mr-2" color="success" outlined small>رایگان</v-chip>
            <v-chip v-if="item.is_link" class="mr-2" color="error" outlined small>لینک</v-chip>
          </template>
          <template #item.duration="{ item }">
            <span>{{ secondsToTime(item.duration) }}</span>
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
      </div>
    </v-card>

    <v-dialog v-if="flag.showFormDialog" v-model="flag.showFormDialog" content-class="rounded-xl" width="500">
      <ExamForm :data="current" :editMode="flag.editMode" @close="flag.showFormDialog = false" @done="fetchData" />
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
import ExamForm from '~/components/forms/ExamForm';
import ConfirmDialog from '~/components/shared/ConfirmDialog';

export default {
  components: { ConfirmDialog, ExamForm },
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
      title: '',
      descriptions: '',
      is_published: null
    },
    pagination: {
      current_page: 1,
      last_page: 1,
      per_page: 20
    },
    dataTable: {
      items: [],
      headers: [
        { text: '#', align: 'center', value: 'row', sortable: false, width: 50 },
        { text: 'شناسه', align: 'center', value: 'id', sortable: false, width: 80 },
        { text: 'عنوان', value: 'title', align: 'right', sortable: false, width: 400 },
        { text: 'وضعیت', value: 'status', align: 'center', sortable: false, width: 120 },
        { text: 'زمان مجاز', value: 'due_date', align: 'center', sortable: false, width: 90 },
        { text: 'کمترین نمره قبولی', value: 'min_req_score', align: 'center', sortable: false, width: 90 },
        { text: 'بیشترین نمره', value: 'max_score', align: 'center', sortable: false, width: 90 },
        { text: 'اعتبار', value: 'allowed_time', align: 'center', sortable: false, width: 90 },
        { text: '', value: 'action', align: 'left', sortable: false }
      ]
    },
    current: null
  }),
  head() {
    return {
      title: 'مدیریت امتحان‌ها'
    };
  },
  computed: {
    queryGenerator() {
      const searchParams = new URLSearchParams();
      searchParams.set('perPage', this.pagination.per_page);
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
    secondsToTime(time) {
      const h = Math.floor(time / 3600)
        .toString()
        .padStart(2, '0');
      const m = Math.floor((time % 3600) / 60)
        .toString()
        .padStart(2, '0');
      const s = Math.floor(time % 60)
        .toString()
        .padStart(2, '0');

      return h + ':' + m + ':' + s;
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
        const { data, meta } = await this.$store.dispatch('exam/get', this.queryGenerator);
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
        await this.$store.dispatch('exam/delete', this.current.id);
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
