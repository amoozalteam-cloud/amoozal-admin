<template>
  <div>
    <v-card class="pa-2 pa-md-4 rounded-xl mh-screen" flat>
      <div class="d-flex align-center flex-wrap mb-4" style="gap: 12px">
        <nuxt-link class="grey--text" to="/form">فرم‌ها ›</nuxt-link>
        <h2>پاسخ‌های «{{ form ? form.title : '…' }}»</h2>
        <v-chip v-if="stats" color="primary" outlined small>{{ stats.total }} پاسخ</v-chip>
        <v-btn v-if="form" :to="{ path: '/form/edit', query: { id: form.id } }" rounded small text>
          <v-icon small>mdi-pencil</v-icon> ویرایش فرم
        </v-btn>
        <v-spacer />
        <v-form class="d-flex align-center" @submit.prevent="resetAndFetch">
          <v-text-field
            v-model="filter.mobile"
            class="ml-2 latin"
            clearable
            dense
            flat
            hide-details
            label="جستجوی موبایل"
            solo-inverted
            @click:clear="resetAndFetch"
          />
        </v-form>
        <v-btn
          :disabled="!stats || !stats.total"
          :loading="flag.exporting"
          color="primary"
          depressed
          rounded
          @click="exportExcel"
        >
          <v-icon small class="ml-1">mdi-microsoft-excel</v-icon>
          خروجی اکسل
        </v-btn>
      </div>

      <v-row v-if="stats" dense class="mb-2">
        <v-col cols="12" md="4">
          <div class="stat primary-stat">
            <b>{{ stats.new_users }}</b> کاربر جدید سایت شدند
          </div>
        </v-col>
        <v-col cols="12" md="4">
          <div class="stat">
            <b>{{ stats.existing_users }}</b> از قبل کاربر سایت بودند
          </div>
        </v-col>
        <v-col cols="12" md="4">
          <div class="stat">
            <b>{{ stats.today }}</b> پاسخ امروز
          </div>
        </v-col>
      </v-row>

      <div class="d-flex align-start" style="gap: 16px">
        <div class="flex-grow-1" style="min-width: 0">
          <v-data-table
            :headers="headers"
            :items="items"
            :loading="flag.loading"
            class="clickable"
            disable-filtering
            disable-pagination
            hide-default-footer
            no-data-text="هنوز پاسخی ثبت نشده"
            @click:row="selected = $event"
          >
            <template #item.student_name="{ item }">
              <strong>{{ item.student_name || '—' }}</strong>
              <v-chip v-if="item.user_created" class="mr-1" color="primary" outlined x-small>کاربر جدید</v-chip>
            </template>
            <template #item.mobile_number="{ item }">
              <span class="latin">{{ item.mobile_number }}</span>
            </template>
            <template #item.ending="{ item }">
              <span class="caption">{{ item.ending ? item.ending.title : '' }}</span>
            </template>
            <template #item.completed_at="{ item }">
              <span class="caption grey--text">{{ dateTime(item.completed_at) }}</span>
            </template>
            <template #item.score="{ item }">
              <strong v-if="item.score !== null">{{ item.score }}</strong>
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
        </div>

        <!-- جزئیات یک پاسخ -->
        <div v-if="selected" class="detail">
          <div class="d-flex align-center mb-2">
            <strong class="text-h6">{{ selected.student_name || selected.mobile_number }}</strong>
            <v-spacer />
            <v-btn
              v-tippy
              class="ml-1"
              color="error"
              content="حذف این پاسخ"
              depressed
              fab
              x-small
              @click="flag.confirm = true"
            >
              <v-icon>mdi-trash-can-outline</v-icon>
            </v-btn>
            <v-btn icon small @click="selected = null"><v-icon>mdi-close</v-icon></v-btn>
          </div>
          <div class="caption grey--text mb-4">
            <span class="latin">{{ selected.mobile_number }}</span>
            <span v-if="selected.mobile_verified"> · تأییدشده با کد ✓</span>
            <span v-if="selected.ending"> · پایان: «{{ selected.ending.title }}»</span>
            <span v-if="selected.score !== null"> · امتیاز: {{ selected.score }}</span>
          </div>
          <div v-for="answer in selected.answers" :key="answer.question_id" class="mb-3">
            <div class="caption grey--text">{{ answer.question || 'سؤال حذف‌شده' }}</div>
            <v-btn
              v-if="answer.is_file && answer.value"
              :loading="downloading === answer.value"
              depressed
              outlined
              rounded
              small
              @click="downloadFile(answer.value)"
            >
              <v-icon small class="ml-1">mdi-download</v-icon>
              دانلود فایل
            </v-btn>
            <div v-else class="answer-text">{{ answer.display }}</div>
          </div>
        </div>
      </div>
    </v-card>

    <ConfirmDialog
      v-if="selected"
      :loading="flag.deleting"
      :name="`پاسخ ${selected.student_name || selected.mobile_number}`"
      :show="flag.confirm"
      @close="flag.confirm = false"
      @confirm="removeSelected"
    />
  </div>
</template>

<script>
import ConfirmDialog from '~/components/shared/ConfirmDialog';
import { jalaliDateTime, saveBlob } from '~/utils/form-builder';

export default {
  components: { ConfirmDialog },
  data: () => ({
    flag: { loading: false, exporting: false, confirm: false, deleting: false },
    form: null,
    stats: null,
    items: [],
    selected: null,
    downloading: null,
    filter: { mobile: '' },
    pagination: { current_page: 1, last_page: 1 },
    headers: [
      { text: 'نام', value: 'student_name', sortable: false },
      { text: 'موبایل', value: 'mobile_number', sortable: false },
      { text: 'صفحه پایان', value: 'ending', sortable: false },
      { text: 'امتیاز', value: 'score', sortable: false, width: 80 },
      { text: 'تاریخ', value: 'completed_at', sortable: false, width: 150 }
    ]
  }),
  head() {
    return { title: this.form ? `پاسخ‌های ${this.form.title}` : 'پاسخ‌ها' };
  },
  computed: {
    formId() {
      return this.$route.query.id;
    }
  },
  created() {
    this.loadForm();
    this.fetchData();
  },
  methods: {
    dateTime: jalaliDateTime,
    async loadForm() {
      try {
        const [{ data: form }, { data: stats }] = await Promise.all([
          this.$store.dispatch('form/single', this.formId),
          this.$store.dispatch('form/stats', this.formId)
        ]);
        this.form = form;
        this.stats = stats;
      } catch (e) {
        this.errorHandler(e);
      }
    },
    resetAndFetch() {
      setTimeout(() => {
        this.pagination.current_page = 1;
        this.fetchData();
      }, 150);
    },
    async fetchData() {
      this.flag.loading = true;
      try {
        const params = new URLSearchParams();
        if (this.pagination.current_page > 1) params.set('page', this.pagination.current_page);
        if (this.filter.mobile && this.filter.mobile.trim())
          params.set('mobile_number', this.toEnglishDigit(this.filter.mobile.trim()));
        const { data, meta } = await this.$store.dispatch('form/submissions', { id: this.formId, query: '?' + params });
        this.items = data;
        if (meta) this.pagination = meta;
      } catch (e) {
        this.errorHandler(e);
      }
      this.flag.loading = false;
    },
    async exportExcel() {
      this.flag.exporting = true;
      try {
        const blob = await this.$store.dispatch('form/exportExcel', this.formId);
        saveBlob(blob, `${this.form ? this.form.title : 'form'}.xlsx`);
      } catch (e) {
        this.$toast.error('خطا در گرفتن خروجی اکسل');
      }
      this.flag.exporting = false;
    },
    async downloadFile(path) {
      this.downloading = path;
      try {
        const blob = await this.$store.dispatch('form/downloadFile', { id: this.formId, path });
        saveBlob(blob, path.split('/').pop());
      } catch (e) {
        this.$toast.error('فایل پیدا نشد');
      }
      this.downloading = null;
    },
    async removeSelected() {
      this.flag.deleting = true;
      try {
        await this.$store.dispatch('form/deleteSubmission', { id: this.formId, submissionId: this.selected.id });
        this.$toast.success('پاسخ حذف شد');
        this.flag.confirm = false;
        this.selected = null;
        this.fetchData();
        this.loadForm();
      } catch (e) {
        this.errorHandler(e);
      }
      this.flag.deleting = false;
    }
  }
};
</script>

<style lang="scss" scoped>
.stat {
  background: #f2f2f2;
  border-radius: 10px;
  padding: 10px 14px;
  font-size: 13px;
  color: #555;

  b {
    font-size: 18px;
    margin-left: 4px;
  }

  &.primary-stat {
    background: #e0f8f1;
    color: #13a57b;
  }
}

.detail {
  width: 380px;
  flex-shrink: 0;
  background: #fafafa;
  border-radius: 18px;
  padding: 16px;
  position: sticky;
  top: 12px;
  max-height: calc(100vh - 40px);
  overflow: auto;
}

.answer-text {
  white-space: pre-wrap;
  word-break: break-word;
}

.clickable ::v-deep tbody tr {
  cursor: pointer;
}
</style>
