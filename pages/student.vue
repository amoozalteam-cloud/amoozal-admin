<template>
  <div>
    <v-card class="pa-2 pa-md-4 rounded-xl mh-screen" flat>
      <div class="d-flex flex-column">
        <div class="d-flex justify-space-between mb-4">
          <div class="d-flex align-center">
            <h2 class="px-4">دانشجو‌ها</h2>
          </div>
          <v-spacer />
          <v-form class="filters d-flex align-center justify-end" @submit.prevent="resetAndFetch">
            <v-text-field
              v-model="filter.name"
              class="ml-2"
              clearable
              dense
              flat
              hide-details
              label="نام دانشجو"
              solo-inverted
              style="max-width: 200px"
              @click:clear="resetAndFetch"
            />
            <v-text-field
              v-model="filter.mobile_number"
              class="ml-2 latin-input"
              clearable
              dense
              flat
              hide-details
              label="موبایل"
              solo-inverted
              style="max-width: 200px"
              @click:clear="resetAndFetch"
            />
            <v-btn :disabled="flag.loading" color="secondary" depressed fab small type="submit">
              <v-icon :class="{ spinner: flag.loading }">mdi-cached</v-icon>
            </v-btn>
          </v-form>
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
          <template #item.mobile="{ item }">
            <span v-if="item.mobile_number" dir="ltr">{{ item.mobile_number }}</span>
          </template>
          <template #item.action="{ item }">
            <div class="d-flex justify-end align-center">
              <v-btn
                class="ml-2"
                color="secondary"
                dark
                outlined
                small
                @click="
                  current = { ...item };
                  flag.showWallets = true;
                "
              >
                <v-icon class="ml-1" small>mdi-wallet-outline</v-icon>
                <span>گزارش کیف پول</span>
              </v-btn>
              <v-btn
                class="ml-2"
                color="primary"
                dark
                outlined
                small
                @click="
                  model.mobile = '';
                  current = { ...item };
                  flag.showFormDialog = true;
                "
              >
                <v-icon class="ml-1" small>mdi-pencil</v-icon>
                <span>تعویض شماره موبایل</span>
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
    <v-dialog v-if="flag.showWallets" v-model="flag.showWallets" content-class="rounded-xl" width="800">
      <WalletRepots :student="current" @close="flag.showWallets = false" />
    </v-dialog>

    <v-dialog v-if="flag.showFormDialog" v-model="flag.showFormDialog" content-class="rounded-xl" width="500">
      <v-card v-if="current">
        <v-form v-model="flag.isValid" class="pa-6" @submit.prevent="changeMobile">
          <h3 class="mb-6">
            ویرایش شماره کاربر <strong>{{ current.name }}</strong>
          </h3>
          <div class="d-flex">
            <v-text-field
              v-model="model.mobile"
              autofocus
              class="text-h6 rounded-l-0 latin-input text-left"
              label="شماره جدید"
              outlined
              placeholder="9123456789"
              type="tel"
            />
            <v-text-field
              v-model="model.countryCode"
              class="text-justify-center text-h6 latin-input rounded-r-0"
              outlined
              style="max-width: 80px"
              type="tel"
            />
          </div>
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
              @click="changeMobile"
            >
              ثبت
            </v-btn>
          </div>
        </v-form>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import WalletRepots from '~/components/wallet/WalletRepots';

export default {
  components: { WalletRepots },
  data: () => ({
    flag: {
      loading: false,
      isValid: false,
      dialogLoading: false,
      showFormDialog: false,
      showWallets: false,
      editMode: false
    },
    filter: {
      name: '',
      mobile: ''
    },
    pagination: {
      current_page: 1,
      last_page: 1,
      per_page: 30
    },
    dataTable: {
      items: [],
      headers: [
        { text: '#', align: 'center', value: 'row', sortable: false, width: 50 },
        { text: 'شناسه', align: 'center', value: 'id', sortable: false, width: 80 },
        { text: 'نام', value: 'name', align: 'right', sortable: false },
        { text: 'شماره تماس', value: 'mobile', align: 'left', sortable: false },
        { text: 'ایمیل', value: 'email', align: 'left', cellClass: 'latin', sortable: false, width: 200 },
        { text: '', value: 'action', align: 'left', sortable: false }
      ]
    },
    model: {
      mobile_number: '',
      countryCode: '+98'
    },
    current: null
  }),
  head() {
    return {
      title: 'مدیریت دانشجو‌ها'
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
        const { data, meta } = await this.$store.dispatch('student/get', this.queryGenerator);
        this.dataTable.items = this.normalizeDataTable(data, meta);
        if (meta) {
          this.pagination = meta;
        }
      } catch (e) {
        this.errorHandler(e);
      }

      this.flag.loading = false;
    },
    async changeMobile() {
      this.flag.dialogLoading = true;
      try {
        const body = {
          old_number: this.current.mobile_number,
          new_number: `${this.toEnglishDigit(this.model.countryCode)}${this.toEnglishDigit(this.model.mobile)}`
        };
        await this.$store.dispatch('student/changeMobile', body);
        this.flag.showFormDialog = false;
        this.$toast.success('شماره موبایل با موفقیت تغییر یافت');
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
