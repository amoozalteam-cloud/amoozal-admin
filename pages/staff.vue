<template>
  <div>
    <v-card class="pa-2 pa-md-4 rounded-xl mh-screen" flat>
      <div class="d-flex justify-space-between align-center mb-2 flex-wrap">
        <div>
          <h2 class="px-4">کاربران پنل</h2>
          <div class="px-4 grey--text text-caption">
            کسانی که می‌توانند وارد پنل شوند — ورود با شماره موبایل و کد پیامکی
          </div>
        </div>
        <v-btn color="primary" depressed rounded @click="openAdd">
          <v-icon small>mdi-plus</v-icon>
          <span class="mr-2">افزودن کاربر</span>
        </v-btn>
      </div>

      <v-data-table
        :headers="headers"
        :items="items"
        :loading="flag.loading"
        class="staff-table"
        disable-pagination
        hide-default-footer
        no-data-text="کاربری نیست"
      >
        <template #[`item.name`]="{ item }">
          <b>{{ item.name || '—' }}</b>
        </template>
        <template #[`item.mobile_number`]="{ item }">
          <span dir="ltr">{{ item.mobile_number }}</span>
        </template>
        <template #[`item.role`]="{ item }">
          <span :class="['chip', item.role]">{{ roleText(item.role) }}</span>
        </template>
        <template #[`item.last_login_at`]="{ item }">
          <span class="grey--text">{{
            item.is_me ? 'شما' : item.last_login_at ? dateTime(item.last_login_at) : 'هنوز وارد نشده'
          }}</span>
        </template>
        <template #[`item.created_at`]="{ item }">
          <span class="grey--text">{{ dateTime(item.created_at) }}</span>
        </template>
        <template #[`item.actions`]="{ item }">
          <template v-if="!item.is_me">
            <v-btn small text @click="openEdit(item)"><v-icon small>mdi-pencil</v-icon> تغییر سطح</v-btn>
            <v-btn color="error" small text @click="askRemove(item)"
              ><v-icon small>mdi-delete</v-icon> حذف دسترسی</v-btn
            >
          </template>
        </template>
      </v-data-table>
    </v-card>

    <v-dialog v-model="flag.dialog" max-width="460">
      <v-card class="pa-6 rounded-xl">
        <h3 class="mb-4">{{ editing ? 'تغییر سطح دسترسی' : 'افزودن کاربر پنل' }}</h3>
        <v-text-field v-model="model.name" dense label="نام و نام خانوادگی" outlined />
        <v-text-field
          v-model="model.mobile_number"
          :disabled="!!editing"
          dense
          dir="ltr"
          label="شماره موبایل"
          outlined
          placeholder="09xx xxx xxxx"
        />
        <div
          v-for="r in roles"
          :key="r.value"
          :class="['lvl', { on: model.role === r.value }]"
          @click="model.role = r.value"
        >
          <b>{{ r.text }}</b>
          <small>{{ r.hint }}</small>
        </div>
        <div class="d-flex mt-4">
          <v-btn :loading="flag.saving" color="primary" depressed rounded @click="save">
            {{ editing ? 'ذخیره' : 'افزودن' }}
          </v-btn>
          <v-btn class="mr-2" rounded text @click="flag.dialog = false">انصراف</v-btn>
        </div>
      </v-card>
    </v-dialog>

    <ConfirmDialog
      v-if="selected"
      :loading="flag.deleting"
      :name="`دسترسی ${selected.name || selected.mobile_number}`"
      :show="flag.confirm"
      @close="flag.confirm = false"
      @confirm="remove"
    />
  </div>
</template>

<script>
import ConfirmDialog from '~/components/shared/ConfirmDialog';
import { STAFF } from '~/api';
import { ROLES, roleText } from '~/utils/panel-roles';
import { jalaliDateTime } from '~/utils/form-builder';

export default {
  components: { ConfirmDialog },
  data: () => ({
    items: [],
    roles: ROLES,
    model: { name: '', mobile_number: '', role: 'sales' },
    editing: null,
    selected: null,
    flag: { loading: false, saving: false, deleting: false, dialog: false, confirm: false },
    headers: [
      { text: 'نام', value: 'name', sortable: false },
      { text: 'موبایل', value: 'mobile_number', sortable: false },
      { text: 'سطح دسترسی', value: 'role', sortable: false },
      { text: 'آخرین ورود', value: 'last_login_at', sortable: false },
      { text: 'تاریخ افزودن', value: 'created_at', sortable: false },
      { text: '', value: 'actions', sortable: false, align: 'end' }
    ]
  }),
  mounted() {
    this.fetch();
  },
  methods: {
    roleText,
    dateTime: jalaliDateTime,
    async fetch() {
      this.flag.loading = true;
      try {
        this.items = (await this.$axios.$get(STAFF())).data;
      } catch (e) {
        this.error(e);
      }
      this.flag.loading = false;
    },
    openAdd() {
      this.editing = null;
      this.model = { name: '', mobile_number: '', role: 'sales' };
      this.flag.dialog = true;
    },
    openEdit(item) {
      this.editing = item;
      this.model = { name: item.name || '', mobile_number: item.mobile_number, role: item.role };
      this.flag.dialog = true;
    },
    async save() {
      if (!this.model.name.trim()) return this.$toast.error('نام را وارد کنید');
      this.flag.saving = true;
      try {
        if (this.editing) {
          await this.$axios.$put(STAFF(this.editing.id), { name: this.model.name, role: this.model.role });
          this.$toast.success('ذخیره شد');
        } else {
          await this.$axios.$post(STAFF(), this.model);
          this.$toast.success('اضافه شد؛ حالا می‌تواند با همین شماره وارد پنل شود');
        }
        this.flag.dialog = false;
        this.fetch();
      } catch (e) {
        this.error(e);
      }
      this.flag.saving = false;
    },
    askRemove(item) {
      this.selected = item;
      this.flag.confirm = true;
    },
    async remove() {
      this.flag.deleting = true;
      try {
        await this.$axios.$delete(STAFF(this.selected.id));
        this.$toast.success('دسترسی حذف شد');
        this.flag.confirm = false;
        this.fetch();
      } catch (e) {
        this.error(e);
      }
      this.flag.deleting = false;
    },
    error(e) {
      const d = e.response && e.response.data;
      const errors = d && d.errors ? Object.values(d.errors).flat() : [];
      this.$toast.error(errors[0] || (d && (d.message || (d.meta && d.meta.error_message))) || 'خطا');
    }
  }
};
</script>

<style scoped>
.chip {
  border-radius: 20px;
  padding: 3px 12px;
  font-size: 12px;
  font-weight: bold;
}
.chip.administrator {
  background: #e3f8f1;
  color: #0f8a66;
}
.chip.sales {
  background: #eef0ff;
  color: #4a55c8;
}
.chip.marketing {
  background: #fff3e2;
  color: #b8711a;
}
.lvl {
  border: 1.5px solid #e4e4e4;
  border-radius: 14px;
  padding: 10px 14px;
  margin-bottom: 8px;
  cursor: pointer;
}
.lvl b {
  display: block;
}
.lvl small {
  color: #888;
}
.lvl.on {
  border-color: #3ad4a7;
  background: #f1fcf8;
}
</style>
