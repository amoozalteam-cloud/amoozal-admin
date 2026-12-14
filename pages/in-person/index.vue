<template>
  <div>
    <v-card class="pa-2 pa-md-4 rounded-xl mh-screen" flat>
      <div class="d-flex justify-space-between align-center mb-4 flex-wrap">
        <div class="d-flex align-center">
          <v-btn color="primary" depressed rounded @click="flag.create = true">
            <v-icon small>mdi-plus</v-icon><span class="mr-2">کلاس جدید</span>
          </v-btn>
          <v-btn class="mr-2" depressed rounded @click="flag.locations = true">
            <v-icon small>mdi-map-marker-outline</v-icon><span class="mr-1">محل‌های برگزاری</span>
          </v-btn>
          <v-btn class="mr-2" depressed rounded @click="flag.hub = true">
            <v-icon small>mdi-play-box-multiple-outline</v-icon><span class="mr-1">ویدیوها و تنظیمات صفحه</span>
          </v-btn>
          <v-btn :href="site + '/in-person'" class="mr-2" depressed rounded target="_blank" text>
            <v-icon small>mdi-open-in-new</v-icon><span class="mr-1">دیدن صفحه در سایت</span>
          </v-btn>
        </div>
        <v-form class="d-flex align-center" @submit.prevent="fetchData">
          <v-text-field
            v-model="search"
            class="ml-2"
            clearable
            dense
            flat
            hide-details
            label="جستجو"
            solo-inverted
            @click:clear="fetchData"
          />
          <v-btn :disabled="flag.loading" color="secondary" depressed fab small type="submit">
            <v-icon :class="{ spinner: flag.loading }">mdi-cached</v-icon>
          </v-btn>
        </v-form>
      </div>

      <v-alert v-if="!flag.loading && !items.length" class="rounded-lg" text type="info">
        هنوز کلاسی نیست. کلاس‌های وردپرس با دستور انتقال روی سرور منتقل می‌شوند، یا از «کلاس جدید» بسازید.
      </v-alert>

      <v-data-table
        v-else
        :headers="headers"
        :items="items"
        :loading="flag.loading"
        disable-pagination
        hide-default-footer
        :item-class="(i) => (i.state.key === 'done' ? 'ip-done' : '')"
      >
        <template #item.title="{ item }">
          <div class="d-flex align-center py-2">
            <img v-if="item.card_image" :src="item.card_image" class="ip-thumb ml-3" alt="" />
            <div>
              <nuxt-link
                :to="{ path: '/in-person/edit', query: { id: item.id } }"
                class="font-weight-bold black--text"
                >{{ item.title }}</nuxt-link
              >
              <div class="caption grey--text">
                {{ item.kind_label }}<span v-if="item.format === 'online'"> · آنلاین زنده</span>
                <span v-if="!item.published" class="error--text"> · منتشر نشده</span>
              </div>
            </div>
          </div>
        </template>
        <template #item.when="{ item }">
          <div>{{ item.schedule || '—' }}</div>
          <div v-if="!item.sessions_count && item.state.key !== 'done'" class="caption orange--text">
            تاریخ جلسه‌ها وارد نشده
          </div>
        </template>
        <template #item.state="{ item }">
          <v-chip :color="colors[item.state.key]" dark small>{{ item.state.label }}</v-chip>
        </template>
        <template #item.seats="{ item }">
          <span v-if="item.seats">{{ item.seats.taken }} از {{ item.seats.capacity }}</span>
          <span v-else class="grey--text">—</span>
        </template>
        <template #item.form="{ item }">
          <span v-if="item.form" class="caption">{{ item.form.title }}</span>
          <span v-else-if="item.state.key !== 'done'" class="caption error--text">
            <v-icon color="error" x-small>mdi-alert</v-icon> فرم وصل نیست
          </span>
        </template>
        <template #item.action="{ item }">
          <div class="d-flex justify-end">
            <v-btn :href="site + item.path" icon small target="_blank" title="دیدن در سایت"
              ><v-icon small>mdi-eye-outline</v-icon></v-btn
            >
            <v-btn :loading="duplicating === item.id" icon small title="کپی برای دوره‌ی بعد" @click="duplicate(item)">
              <v-icon small>mdi-content-copy</v-icon>
            </v-btn>
            <v-btn color="error" icon small title="حذف" @click="askRemove(item)"
              ><v-icon small>mdi-trash-can-outline</v-icon></v-btn
            >
          </div>
        </template>
      </v-data-table>
    </v-card>

    <v-dialog v-model="flag.create" content-class="rounded-xl" width="480">
      <v-card class="rounded-xl pa-4">
        <h3 class="mb-4">کلاس جدید</h3>
        <v-form @submit.prevent="create">
          <v-text-field v-model="draft.title" autofocus label="عنوان (مثلاً کارگاه کمد استایلینگ)" outlined />
          <v-text-field
            v-model="draft.title_en"
            class="latin"
            hint="آدرس صفحه از روی همین ساخته می‌شود"
            label="عنوان انگلیسی (Styling Closet)"
            outlined
            persistent-hint
          />
          <v-select v-model="draft.kind" :items="kinds" class="mt-3" label="نوع" outlined />
          <div class="d-flex justify-end">
            <v-btn class="ml-2" rounded text @click="flag.create = false">انصراف</v-btn>
            <v-btn :disabled="!draft.title" :loading="flag.creating" color="primary" depressed rounded type="submit"
              >ساختن و رفتن به ویرایش</v-btn
            >
          </div>
        </v-form>
      </v-card>
    </v-dialog>

    <LocationsDialog v-model="flag.locations" />
    <HubDialog v-model="flag.hub" />

    <ConfirmDialog
      v-if="current"
      :loading="flag.deleting"
      :name="current.title"
      :show="flag.confirm"
      @close="flag.confirm = false"
      @confirm="remove"
    />
  </div>
</template>

<script>
import ConfirmDialog from '~/components/shared/ConfirmDialog';
import LocationsDialog from '~/components/in-person/LocationsDialog';
import HubDialog from '~/components/in-person/HubDialog';
import { IN_PERSON } from '~/api';
import { KINDS, STATE_COLORS } from '~/utils/in-person';
import { SITE_BASE } from '~/utils/form-builder';

export default {
  components: { ConfirmDialog, LocationsDialog, HubDialog },
  data: () => ({
    flag: {
      loading: false,
      create: false,
      creating: false,
      locations: false,
      hub: false,
      confirm: false,
      deleting: false
    },
    items: [],
    search: '',
    current: null,
    duplicating: null,
    draft: { title: '', title_en: '', kind: 'workshop' },
    kinds: KINDS,
    colors: STATE_COLORS,
    site: SITE_BASE,
    headers: [
      { text: 'کلاس', value: 'title', sortable: false },
      { text: 'زمان', value: 'when', sortable: false },
      { text: 'وضعیت', value: 'state', sortable: false, width: 150 },
      { text: 'ثبت‌نام قطعی', value: 'seats', sortable: false, width: 110 },
      { text: 'فرم ثبت‌نام', value: 'form', sortable: false },
      { text: '', value: 'action', sortable: false, align: 'left', width: 130 }
    ]
  }),
  head: () => ({ title: 'کلاس‌های حضوری' }),
  watch: {
    // منوی «مکان‌ها» و «تنظیمات صفحه‌ی حضوری» همین صفحه را با پنجره‌ی باز می‌آورند
    '$route.query.open': {
      immediate: true,
      handler(o) {
        if (o === 'locations') this.flag.locations = true;
        if (o === 'hub') this.flag.hub = true;
      }
    },
    'flag.locations'(v) {
      if (!v) this.clearOpen();
    },
    'flag.hub'(v) {
      if (!v) this.clearOpen();
    }
  },
  created() {
    this.fetchData();
  },
  methods: {
    clearOpen() {
      if (this.$route.query.open) this.$router.replace({ query: { ...this.$route.query, open: undefined } });
    },
    async fetchData() {
      this.flag.loading = true;
      try {
        const q = this.search ? '?search=' + encodeURIComponent(this.search) : '';
        this.items = (await this.$axios.$get(IN_PERSON(q))).data;
      } catch (e) {
        this.errorHandler(e);
      }
      this.flag.loading = false;
    },
    async create() {
      this.flag.creating = true;
      try {
        const { data } = await this.$axios.$post(IN_PERSON(), this.draft);
        this.$router.push({ path: '/in-person/edit', query: { id: data.id } });
      } catch (e) {
        this.errorHandler(e);
      }
      this.flag.creating = false;
    },
    async duplicate(item) {
      this.duplicating = item.id;
      try {
        const { data } = await this.$axios.$post(IN_PERSON(item.id + '/duplicate'));
        this.$toast.success('کپی ساخته شد (منتشرنشده)؛ تاریخ جلسه‌ها را وارد کنید.');
        this.$router.push({ path: '/in-person/edit', query: { id: data.id } });
      } catch (e) {
        this.errorHandler(e);
      }
      this.duplicating = null;
    },
    askRemove(item) {
      this.current = item;
      this.flag.confirm = true;
    },
    async remove() {
      this.flag.deleting = true;
      try {
        await this.$axios.$delete(IN_PERSON(this.current.id));
        this.flag.confirm = false;
        this.fetchData();
      } catch (e) {
        this.errorHandler(e);
      }
      this.flag.deleting = false;
    }
  }
};
</script>

<style scoped>
.ip-thumb {
  width: 48px;
  height: 48px;
  border-radius: 10px;
  object-fit: cover;
}
::v-deep .ip-done {
  opacity: 0.55;
}
</style>
