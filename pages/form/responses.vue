<template>
  <div>
    <div>
      <FormHead
        :count="stats ? stats.total : 0"
        :form="form"
        :published="!!form && form.status === 'published'"
        :status-text="form ? $store.getters['form/getStatus'](form.status).text || '' : ''"
        active="responses"
      />
      <div class="d-flex align-center flex-wrap mb-4" style="gap: 12px">
        <v-spacer />
        <v-select
          v-if="hasPayment"
          v-model="filter.payment_status"
          :items="paymentFilters"
          class="ml-2 status-filter"
          dense
          flat
          hide-details
          solo-inverted
          @change="resetAndFetch"
        />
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

      <v-row v-if="hasPayment" dense class="mb-2">
        <v-col cols="6" md="3">
          <div class="stat primary-stat">
            <b>{{ fa(stats.payment.paid + stats.payment.first_paid) }}</b> پرداخت کرده‌اند
            <span v-if="stats.payment.first_paid" class="caption"
              >({{ fa(stats.payment.first_paid) }} فقط مرحله‌ی اول)</span
            >
          </div>
        </v-col>
        <v-col cols="6" md="3">
          <div class="stat red-stat">
            <b>{{ fa(stats.payment.unpaid) }}</b> پرداخت‌نشده (پیگیری)
            <span v-if="stats.payment.consult" class="caption">({{ fa(stats.payment.consult) }} درخواست مشاوره)</span>
          </div>
        </v-col>
        <v-col cols="6" md="3">
          <div class="stat">
            <b>{{ money(stats.payment.received) }}</b> تومان دریافت شده
          </div>
        </v-col>
        <v-col cols="6" md="3">
          <div class="stat">
            <b>{{ money(stats.payment.remaining) }}</b> تومان باقی‌مانده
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
            @click:row="select"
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
            <template #item.payment="{ item }">
              <span v-if="item.payment" :class="'chip ' + item.payment.status">{{
                statusLabel(item.payment.status)
              }}</span>
              <span v-if="isConsult(item)" class="chip consult mr-1">مشاوره</span>
              <span v-if="seatPaid(item)" :class="'chip seat mr-1' + (item.payment.seat.deducted_at ? ' done' : '')">{{
                item.payment.seat.deducted_at ? 'سیت کسر شد' : 'سیت · کسر از ترم آخر'
              }}</span>
            </template>
            <template #item.paid="{ item }">
              <span v-if="item.payment">{{ money(item.payment.paid) }}</span>
            </template>
            <template #item.remaining="{ item }">
              <span v-if="item.payment">{{ money(item.payment.remaining) }}</span>
            </template>
            <template #item.discount="{ item }">
              <span v-if="item.payment && item.payment.discount_code" class="latin caption">{{
                item.payment.discount_code
              }}</span>
              <span v-else class="grey--text">—</span>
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
          <div v-if="selected.payment" class="pay-box mb-4">
            <div class="d-flex align-center mb-2">
              <strong>پرداخت</strong>
              <v-spacer />
              <span :class="'chip ' + selected.payment.status">{{ statusLabel(selected.payment.status) }}</span>
            </div>
            <div v-if="selected.payment.consult_requested_at" class="consult-note mb-2">
              درخواست مشاوره داده — {{ dateTime(selected.payment.consult_requested_at) }}
            </div>
            <div class="pay-row">
              <span>مبلغ کل</span><span>{{ money(selected.payment.price) }} تومان</span>
            </div>
            <div v-if="selected.payment.seat" class="pay-row">
              <span
                >هزینه‌ی سیت
                <span class="caption">{{
                  { only: '(فقط سیت)', choice: '(هنوز انتخاب نکرده)' }[selected.payment.seat.mode] || ''
                }}</span></span
              >
              <span>+ {{ money(selected.payment.seat.amount) }}</span>
            </div>
            <div v-if="selected.payment.discount_amount" class="pay-row">
              <span
                >تخفیف <span class="latin">({{ selected.payment.discount_code }})</span></span
              >
              <span>− {{ money(selected.payment.discount_amount) }}</span>
            </div>
            <div class="pay-row">
              <span>پرداخت‌شده</span><span>{{ money(selected.payment.paid) }}</span>
            </div>
            <div class="pay-row strong">
              <span>باقی‌مانده</span><span>{{ money(selected.payment.remaining) }} تومان</span>
            </div>
            <div v-if="seatPaid(selected)" class="seat-note mt-2">
              <div>سیت پرداخت شده — {{ money(selected.payment.seat.amount) }} تومان از شهریه‌ی ترم آخر کم شود.</div>
              <v-checkbox
                :input-value="!!selected.payment.seat.deducted_at"
                :loading="seatSaving"
                class="mt-1"
                color="primary"
                dense
                hide-details
                label="از ترم آخر کسر شد"
                @change="setSeat"
              />
            </div>
            <div v-for="item in selected.payment.items || []" :key="item.id" class="caption grey--text mt-1">
              ✓ {{ money(item.amount) }} — {{ gatewayLabel(item.gateway) }} · {{ dateTime(item.paid_at) }}
              <span v-if="item.tracking_code" class="latin">· {{ item.tracking_code }}</span>
              <span v-if="item.note">· {{ item.note }}</span>
            </div>

            <template v-if="selected.payment.remaining > 0">
              <v-btn v-if="!manual.open" block class="mt-3" color="primary" depressed rounded small @click="openManual">
                {{ selected.payment.paid ? 'ثبت پرداخت مرحله‌ی دوم' : 'ثبت پرداخت دستی' }}
              </v-btn>
              <div v-else class="mt-3">
                <v-text-field
                  :value="money(manual.amount)"
                  class="latin-num"
                  dense
                  hide-details
                  label="مبلغ (تومان)"
                  outlined
                  @input="manual.amount = parseMoney($event)"
                />
                <v-text-field
                  v-model="manual.note"
                  class="mt-2"
                  dense
                  hide-details
                  label="توضیح (مثلاً کارت‌به‌کارت، شماره پیگیری)"
                  outlined
                />
                <div class="d-flex mt-2" style="gap: 8px">
                  <v-btn :loading="manual.saving" color="primary" depressed rounded small @click="saveManual"
                    >ثبت</v-btn
                  >
                  <v-btn rounded small text @click="manual.open = false">انصراف</v-btn>
                </div>
              </div>
            </template>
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
    </div>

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
import FormHead from '~/components/form-builder/FormHead';
import { jalaliDateTime, saveBlob } from '~/utils/form-builder';

export default {
  components: { ConfirmDialog, FormHead },
  data: () => ({
    flag: { loading: false, exporting: false, confirm: false, deleting: false },
    form: null,
    stats: null,
    items: [],
    selected: null,
    downloading: null,
    filter: { mobile: '', payment_status: '' },
    manual: { open: false, amount: null, note: '', saving: false },
    seatSaving: false,
    paymentFilters: [
      { text: 'همه‌ی وضعیت‌ها', value: '' },
      { text: 'پرداخت‌نشده', value: 'unpaid' },
      { text: 'درخواست مشاوره (پرداخت‌نشده)', value: 'consult' },
      { text: 'سیت پرداخت‌کرده‌ها', value: 'seat' },
      { text: 'مرحله‌ی اول پرداخت شد', value: 'first_paid' },
      { text: 'پرداخت کامل', value: 'paid' }
    ],
    pagination: { current_page: 1, last_page: 1 }
  }),
  head() {
    return { title: this.form ? `پاسخ‌های ${this.form.title}` : 'پاسخ‌ها' };
  },
  computed: {
    formId() {
      return this.$route.query.id;
    },
    hasPayment() {
      return !!(this.stats && this.stats.payment);
    },
    headers() {
      const name = [
        { text: 'نام', value: 'student_name', sortable: false },
        { text: 'موبایل', value: 'mobile_number', sortable: false }
      ];
      const date = { text: 'تاریخ', value: 'completed_at', sortable: false, width: 150 };
      if (this.hasPayment) {
        return [
          ...name,
          { text: 'وضعیت پرداخت', value: 'payment', sortable: false },
          { text: 'پرداخت‌شده', value: 'paid', sortable: false },
          { text: 'باقی‌مانده', value: 'remaining', sortable: false },
          { text: 'کد تخفیف', value: 'discount', sortable: false },
          date
        ];
      }
      return [
        ...name,
        { text: 'صفحه پایان', value: 'ending', sortable: false },
        { text: 'امتیاز', value: 'score', sortable: false, width: 80 },
        date
      ];
    }
  },
  created() {
    this.loadForm();
    this.fetchData();
  },
  methods: {
    dateTime: jalaliDateTime,
    fa(n) {
      return Number(n || 0).toLocaleString('fa-IR');
    },
    money(n) {
      return Number(n || 0).toLocaleString('fa-IR');
    },
    parseMoney(text) {
      const digits = this.toEnglishDigit(String(text || '')).replace(/[^\d]/g, '');
      return digits ? Number(digits) : null;
    },
    isConsult(item) {
      return !!(item.payment && item.payment.consult_requested_at && item.payment.status === 'unpaid');
    },
    statusLabel(status) {
      return { unpaid: 'پرداخت‌نشده', first_paid: 'مرحله‌ی اول پرداخت شد', paid: 'پرداخت کامل' }[status] || status;
    },
    gatewayLabel(gateway) {
      return (
        { bank: 'درگاه بانکی', snappay: 'اسنپ‌پی', manual: 'ثبت دستی', free: 'تخفیف کامل', test: 'درگاه آزمایشی' }[
          gateway
        ] || gateway
      );
    },
    async select(item) {
      this.selected = item;
      this.manual.open = false;
      // جزئیات کامل (با لیست پرداخت‌ها)
      try {
        const { data } = await this.$store.dispatch('form/submission', { id: this.formId, submissionId: item.id });
        if (this.selected && this.selected.id === data.id) this.selected = data;
      } catch (e) {}
    },
    seatPaid(item) {
      return !!(item && item.payment && item.payment.seat && item.payment.paid > 0);
    },
    async setSeat(value) {
      this.seatSaving = true;
      try {
        const { data } = await this.$store.dispatch('form/seatDeducted', {
          id: this.formId,
          submissionId: this.selected.id,
          deducted: !!value
        });
        this.selected = data;
        const row = this.items.findIndex((x) => x.id === data.id);
        if (row !== -1) this.$set(this.items, row, data);
      } catch (e) {
        this.errorHandler(e);
      }
      this.seatSaving = false;
    },
    openManual() {
      this.manual = { open: true, amount: this.selected.payment.remaining, note: '', saving: false };
    },
    async saveManual() {
      if (!this.manual.amount) return this.$toast.error('مبلغ را وارد کنید');
      this.manual.saving = true;
      try {
        const { data } = await this.$store.dispatch('form/recordPayment', {
          id: this.formId,
          submissionId: this.selected.id,
          amount: this.manual.amount,
          note: this.manual.note
        });
        this.selected = data;
        this.manual.open = false;
        this.$toast.success('پرداخت ثبت شد');
        const row = this.items.findIndex((x) => x.id === data.id);
        if (row !== -1) this.$set(this.items, row, data);
        this.loadForm();
      } catch (e) {
        this.errorHandler(e);
      }
      this.manual.saving = false;
    },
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
        if (this.filter.payment_status) params.set('payment_status', this.filter.payment_status);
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

  &.red-stat {
    background: #ffe9e9;
    color: #e04848;
  }
}

.chip {
  display: inline-block;
  font-size: 11px;
  padding: 2px 10px;
  border-radius: 20px;
  white-space: nowrap;

  &.paid {
    background: #e0f8f1;
    color: #13a57b;
  }

  &.first_paid {
    background: #fff4dc;
    color: #b07a00;
  }

  &.unpaid {
    background: #ffe9e9;
    color: #e04848;
  }

  &.seat {
    background: #e8f8f2;
    color: #0d7a5a;
    &.done {
      background: #eee;
      color: #777;
    }
  }
  &.consult {
    background: #eef0ff;
    color: #4a55c8;
  }
}

.seat-note {
  background: #f3fcf9;
  border: 1px solid #3ad4a7;
  border-radius: 10px;
  padding: 8px 10px;
  font-size: 12.5px;
}
.consult-note {
  font-size: 12.5px;
  background: #eef0ff;
  color: #4a55c8;
  border-radius: 8px;
  padding: 6px 10px;
}

.pay-box {
  background: #fff;
  border-radius: 14px;
  padding: 12px 14px;
}

.pay-row {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  padding: 2px 0;

  &.strong {
    font-weight: bold;
    border-top: 1px dashed #ddd;
    margin-top: 4px;
    padding-top: 6px;
  }
}

.status-filter {
  max-width: 200px;
}

.latin-num ::v-deep input {
  direction: ltr;
  text-align: right;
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
