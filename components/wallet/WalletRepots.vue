<template>
  <div>
    <v-card class="pa-2 pa-md-6 rounded-xl" flat>
      <div class="d-flex flex-column">
        <div class="d-flex justify-space-between mb-4">
          <div class="d-flex align-center">
            <h2 class="px-4">
              <span class="font-weight-regular">کیف پول</span>
              <span>{{ student.name }}</span>
            </h2>
            <v-btn class="mr-2" color="success" outlined rounded @click="handleCharge(true)">
              <v-icon class="ml-2" small>mdi-credit-card-plus</v-icon>
              <span>افزایش</span>
            </v-btn>
            <v-btn class="mr-2" color="error" outlined rounded @click="handleCharge(false)">
              <v-icon class="ml-2" small>mdi-credit-card-minus</v-icon>
              <span>کاهش</span>
            </v-btn>
          </div>
          <v-btn icon @click="$emit('close')">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </div>
        <v-data-table
          :headers="dataTable.headers"
          :items="dataTable.items"
          :loading="flag.loading"
          class="w-full"
          disable-filtering
          disable-pagination
          hide-default-footer
        >
          <template #item.amount="{ item }">
            <div
              v-if="item.amount"
              :class="item.type === 'charge' ? 'success--text' : 'error--text'"
              class="font-weight-bold text-h6 text-no-wrap"
            >
              {{ item.type === 'charge' ? '+' : '-' }} {{ item.amount | currency }}
              <small class="text-caption">تومان</small>
            </div>
          </template>
          <template #item.created_at="{ item }">
            <span v-if="item.created_at">{{ item.created_at | persianDate }}</span>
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
    <v-dialog v-model="flag.showFormDialog" width="500">
      <v-card>
        <v-form v-model="flag.isValid" class="pa-6" @submit.prevent="handleWallet">
          <h3 class="mb-6">
            <span>{{ flag.isCharge ? 'افزایش شارژ' : 'کاهش شارژ' }}</span>
            <span class="font-weight-regular">برای کاربر {{ student.name }}</span>
          </h3>
          <v-text-field
            v-model="model.amount"
            :rules="[(v) => !!v || 'مقدار الزامیست']"
            autofocus
            class="text-h6 text-justify-center"
            dir="ltr"
            label="مبلغ"
            outlined
            suffix="تومان"
            type="tel"
          />
          <div class="d-flex align-center justify-end">
            <v-btn class="ml-2" large rounded text @click="flag.showFormDialog = false">انصراف</v-btn>
            <v-btn
              :disabled="!flag.isValid"
              :loading="flag.dialogLoading"
              class="px-12"
              color="success"
              depressed
              large
              rounded
              @click="handleWallet"
              >ثبت
            </v-btn>
          </div>
        </v-form>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
export default {
  props: {
    student: {
      type: Object,
      required: true
    }
  },
  data: () => ({
    flag: {
      loading: false,
      isValid: false,
      isCharge: true,
      dialogLoading: false,
      showFormDialog: false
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
        { text: 'مبدا', value: 'source', align: 'right', sortable: false },
        { text: 'مبلغ', value: 'amount', align: 'right', sortable: false },
        { text: 'توضیح', value: 'descriptions', align: 'right', sortable: false },
        { text: 'تاریخ ثبت', value: 'created_at', align: 'center', sortable: false }
      ]
    },
    model: {
      amount: ''
    }
  }),
  watch: {
    'model.amount'(val) {
      if (val !== 0) {
        const result = String(this.toEnglishDigit(val))
          .replace(/\D/g, '')
          .replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        this.$nextTick(() => {
          this.model.amount = result;
        });
      }
    }
  },
  created() {
    this.fetchData();
  },
  methods: {
    handleCharge(isCharge) {
      this.model.amount = '';
      this.flag.isCharge = isCharge;
      this.flag.showFormDialog = true;
    },
    async fetchData() {
      try {
        this.flag.loading = true;
        const { data, meta } = await this.$store.dispatch('student/wallet', this.student.student_profile_id);
        this.dataTable.items = this.normalizeDataTable(data, meta);
        if (meta) {
          this.pagination = meta;
        }
      } catch (e) {
        this.errorHandler(e);
      }

      this.flag.loading = false;
    },
    async handleWallet() {
      this.flag.dialogLoading = true;
      try {
        const body = {
          amount: this.removeCommas(this.model.amount)
        };
        await this.$store.dispatch(`student/${this.flag.isCharge ? 'walletCharge' : 'walletDecrease'}`, {
          id: this.student.student_profile_id,
          body
        });
        this.flag.showFormDialog = false;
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
