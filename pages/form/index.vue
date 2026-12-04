<template>
  <div>
    <v-card class="pa-2 pa-md-4 rounded-xl mh-screen" flat>
      <div class="d-flex justify-space-between align-center mb-4 flex-wrap">
        <div class="d-flex align-center">
          <h2 class="px-4">فرم‌ها</h2>
          <v-btn color="primary" depressed rounded @click="flag.createDialog = true">
            <v-icon small>mdi-plus</v-icon>
            <span class="mr-2">فرم جدید</span>
          </v-btn>
        </div>
        <v-form class="d-flex align-center" @submit.prevent="resetAndFetch">
          <v-text-field
            v-model="filter.title"
            class="ml-2"
            clearable
            dense
            flat
            hide-details
            label="جستجوی عنوان فرم"
            solo-inverted
            @click:clear="resetAndFetch"
          />
          <v-select
            v-model="filter.status"
            :items="$store.getters['form/statuses']"
            class="ml-2"
            clearable
            dense
            flat
            hide-details
            label="وضعیت"
            solo-inverted
            style="max-width: 150px"
            @change="resetAndFetch"
          />
          <v-btn :disabled="flag.loading" color="secondary" depressed fab small type="submit">
            <v-icon :class="{ spinner: flag.loading }">mdi-cached</v-icon>
          </v-btn>
        </v-form>
      </div>

      <v-data-table
        :headers="headers"
        :items="items"
        :loading="flag.loading"
        disable-filtering
        disable-pagination
        hide-default-footer
        no-data-text="هنوز فرمی ساخته نشده"
      >
        <template #item.title="{ item }">
          <div class="py-2">
            <nuxt-link :to="{ path: '/form/edit', query: { id: item.id } }" class="font-weight-bold black--text">
              {{ item.title }}
            </nuxt-link>
          </div>
        </template>
        <template #item.status="{ item }">
          <v-chip :color="status(item.status).color" :outlined="item.status === 'draft'" dark small>
            {{ status(item.status).text }}
          </v-chip>
          <div v-if="item.status === 'published' && !item.is_open" class="caption error--text">مهلت تمام شده</div>
        </template>
        <template #item.submissions_count="{ item }">
          <strong :class="item.submissions_count ? 'primary--text text-h6' : 'grey--text'">
            {{ item.submissions_count || 0 }}
          </strong>
          <small v-if="item.submissions_count">پاسخ</small>
        </template>
        <template #item.closes_at="{ item }">
          <span v-if="item.closes_at">تا {{ item.closes_at | persianDate }}</span>
          <span v-else class="grey--text">—</span>
        </template>
        <template #item.link="{ item }">
          <template v-if="item.status !== 'draft'">
            <span class="latin caption grey--text">{{ publicUrl(item.slug) }}</span>
            <v-btn class="mr-1" depressed rounded x-small @click="copyLink(item)">کپی</v-btn>
          </template>
          <span v-else class="caption grey--text">بعد از انتشار</span>
        </template>
        <template #item.action="{ item }">
          <div class="d-flex justify-end align-center">
            <v-btn
              :to="{ path: '/form/responses', query: { id: item.id } }"
              class="ml-2"
              depressed
              outlined
              rounded
              small
            >
              پاسخ‌ها
            </v-btn>
            <v-btn
              v-tippy
              :loading="duplicating === item.id"
              class="ml-2"
              color="secondary"
              content="کپی گرفتن از فرم"
              dark
              depressed
              fab
              x-small
              @click="duplicate(item)"
            >
              <v-icon>mdi-content-copy</v-icon>
            </v-btn>
            <v-btn
              :to="{ path: '/form/edit', query: { id: item.id } }"
              class="ml-2"
              color="black"
              dark
              depressed
              fab
              x-small
            >
              <v-icon>mdi-pencil</v-icon>
            </v-btn>
            <v-btn color="error" dark depressed fab x-small @click="askDelete(item)">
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
          circle
          color="secondary"
          @input="fetchData"
        />
      </div>
    </v-card>

    <v-dialog v-model="flag.createDialog" content-class="rounded-xl" width="460">
      <v-card class="rounded-xl pa-4">
        <h3 class="mb-4">فرم جدید</h3>
        <v-form @submit.prevent="create">
          <v-text-field v-model="newTitle" autofocus label="عنوان فرم (مثلاً کارگاه طراحی لباس شب)" outlined />
          <div class="d-flex justify-end">
            <v-btn class="ml-2" rounded text @click="flag.createDialog = false">انصراف</v-btn>
            <v-btn :disabled="!newTitle" :loading="flag.creating" color="primary" depressed rounded type="submit">
              ساختن و رفتن به ویرایش
            </v-btn>
          </div>
        </v-form>
      </v-card>
    </v-dialog>

    <ConfirmDialog
      v-if="current"
      :loading="flag.deleting"
      :name="current.title"
      :show="flag.confirmDialog"
      @close="flag.confirmDialog = false"
      @confirm="remove"
    >
    </ConfirmDialog>
  </div>
</template>

<script>
import ConfirmDialog from '~/components/shared/ConfirmDialog';
import { copyText, publicFormUrl } from '~/utils/form-builder';

export default {
  components: { ConfirmDialog },
  data: () => ({
    flag: { loading: false, createDialog: false, creating: false, confirmDialog: false, deleting: false },
    filter: { title: '', status: null },
    pagination: { current_page: 1, last_page: 1 },
    items: [],
    current: null,
    newTitle: '',
    duplicating: null,
    headers: [
      { text: 'عنوان فرم', value: 'title', sortable: false },
      { text: 'وضعیت', value: 'status', sortable: false, width: 140 },
      { text: 'پاسخ‌ها', value: 'submissions_count', sortable: false, width: 110 },
      { text: 'مهلت', value: 'closes_at', sortable: false, width: 140 },
      { text: 'لینک فرم', value: 'link', sortable: false },
      { text: '', value: 'action', align: 'left', sortable: false }
    ]
  }),
  head: () => ({ title: 'فرم‌ها' }),
  computed: {
    query() {
      const params = new URLSearchParams();
      if (this.pagination.current_page > 1) params.set('page', this.pagination.current_page);
      if (this.filter.title && this.filter.title.trim()) params.set('filter[title]', this.filter.title.trim());
      if (this.filter.status) params.set('filter[status]', this.filter.status);
      return '?' + params.toString();
    }
  },
  created() {
    this.fetchData();
  },
  methods: {
    status(value) {
      return this.$store.getters['form/getStatus'](value);
    },
    publicUrl: publicFormUrl,
    resetAndFetch() {
      setTimeout(() => {
        this.pagination.current_page = 1;
        this.fetchData();
      }, 150);
    },
    async fetchData() {
      this.flag.loading = true;
      try {
        const { data, meta } = await this.$store.dispatch('form/get', this.query);
        this.items = data;
        if (meta) this.pagination = meta;
      } catch (e) {
        this.errorHandler(e);
      }
      this.flag.loading = false;
    },
    async create() {
      this.flag.creating = true;
      try {
        const { data } = await this.$store.dispatch('form/add', { title: this.newTitle });
        this.$router.push({ path: '/form/edit', query: { id: data.id } });
      } catch (e) {
        this.errorHandler(e);
      }
      this.flag.creating = false;
    },
    async duplicate(item) {
      this.duplicating = item.id;
      try {
        const { data } = await this.$store.dispatch('form/duplicate', item.id);
        this.$toast.success('کپی فرم ساخته شد (پیش‌نویس)');
        this.$router.push({ path: '/form/edit', query: { id: data.id } });
      } catch (e) {
        this.errorHandler(e);
      }
      this.duplicating = null;
    },
    async copyLink(item) {
      await copyText(this.publicUrl(item.slug));
      this.$toast.success('لینک فرم کپی شد');
    },
    askDelete(item) {
      this.current = item;
      this.flag.confirmDialog = true;
    },
    async remove() {
      this.flag.deleting = true;
      try {
        await this.$store.dispatch('form/delete', this.current.id);
        this.$toast.success('فرم حذف شد');
        this.flag.confirmDialog = false;
        this.fetchData();
      } catch (e) {
        this.errorHandler(e);
      }
      this.flag.deleting = false;
    }
  }
};
</script>
