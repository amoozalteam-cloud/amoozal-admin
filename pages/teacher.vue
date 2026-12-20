<template>
  <div>
    <v-card class="pa-2 pa-md-4 rounded-xl mh-screen" flat>
      <!-- یک لیست مدرس برای همه‌جا (طرح teachers-unify-v1): آنلاین + حضوری/مینی‌مستر/کارگاه -->
      <div class="tl-bar mb-4">
        <v-btn color="primary" depressed rounded @click="handleAdd">
          <v-icon small>mdi-plus</v-icon>
          <span class="mr-2">مدرس جدید</span>
        </v-btn>
        <v-text-field
          v-model="q"
          class="tl-search"
          clearable
          dense
          flat
          hide-details
          label="جستجوی اسم یا عنوان"
          prepend-inner-icon="mdi-magnify"
          solo-inverted
        />
        <v-chip-group v-model="source" mandatory>
          <v-chip v-for="s in sources" :key="s.v" :value="s.v" active-class="tl-chip--on" class="tl-chip" small>
            {{ s.t }} <span class="tl-count">{{ countFor(s.v) }}</span>
          </v-chip>
        </v-chip-group>
        <v-btn :disabled="loading" color="secondary" depressed fab small @click="fetchData">
          <v-icon :class="{ spinner: loading }">mdi-cached</v-icon>
        </v-btn>
      </div>

      <v-data-table
        :headers="headers"
        :items="shown"
        :items-per-page="50"
        :loading="loading"
        :footer-props="{ 'items-per-page-options': [25, 50, 100, -1] }"
        class="tl-table"
        no-data-text="مدرسی پیدا نشد"
      >
        <template #item.name="{ item }">
          <div class="d-flex align-center py-2">
            <v-avatar class="ml-3" color="grey lighten-3" size="38">
              <img v-if="item.photo_url" :src="item.photo_url" alt="" />
              <span v-else class="grey--text">{{ (item.name || '?').trim().charAt(0) }}</span>
            </v-avatar>
            <div>
              <b>{{ item.name }}</b>
              <span v-if="item.from_in_person" class="tl-tag tl-tag--new">تازه از حضوری</span>
              <div class="caption grey--text">{{ item.role || 'عنوان ندارد' }}</div>
            </div>
          </div>
        </template>
        <template #item.where="{ item }">
          <div class="tl-where">
            <span v-if="item.courses" class="tl-tag tl-tag--on">{{ fa(item.courses) }} دوره‌ی آنلاین</span>
            <span v-if="item.packages" class="tl-tag tl-tag--on">{{ fa(item.packages) }} پکیج</span>
            <v-tooltip v-if="item.classes.length" bottom max-width="360">
              <template #activator="{ on }">
                <span class="tl-tag tl-tag--ip" v-on="on">{{ fa(item.classes.length) }} کلاس حضوری</span>
              </template>
              <div v-for="c in item.classes" :key="c">{{ c }}</div>
            </v-tooltip>
            <span v-if="item.home" class="tl-tag">صفحه‌ی اصلی</span>
            <span
              v-if="!item.courses && !item.packages && !item.classes.length && !item.home"
              class="caption grey--text"
              >هنوز جایی نیامده</span
            >
          </div>
        </template>
        <template #item.info="{ item }">
          <span v-if="!item.bio" class="caption grey--text">بدون معرفی · </span>
          <span v-if="!item.photo_url" class="caption grey--text">بدون عکس · </span>
          <span class="caption grey--text">{{ item.has_mobile ? 'شماره دارد' : 'بدون شماره' }}</span>
        </template>
        <template #item.action="{ item }">
          <v-btn
            class="ml-2"
            color="black"
            dark
            depressed
            fab
            x-small
            :loading="opening === item.id"
            @click="edit(item)"
          >
            <v-icon>mdi-pencil</v-icon>
          </v-btn>
        </template>
      </v-data-table>
      <p class="caption grey--text mt-3 mb-0">
        مدرس‌های کلاس‌های حضوری، مینی‌مستر و کارگاه‌ها هم در همین لیست‌اند؛ در صفحه‌ی هر کلاس از همین لیست انتخاب
        می‌شوند و با ویرایش این‌جا، اسم، عنوان، معرفی و عکس در همه‌ی صفحه‌های سایت عوض می‌شود. اگر معرفی نداشته باشد،
        روی سایت فقط اسم، عنوان و دوره‌ها/کلاس‌هایش نشان داده می‌شود.
      </p>
    </v-card>

    <v-dialog v-if="showForm" v-model="showForm" content-class="rounded-xl" width="560">
      <TeacherForm :data="current" :editMode="editMode" @close="showForm = false" @done="fetchData" />
    </v-dialog>
  </div>
</template>

<script>
import TeacherForm from '~/components/forms/TeacherForm';
import { TEACHER } from '~/api';

const norm = (t) =>
  String(t || '')
    .replace(/[يى]/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/\u200c/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

export default {
  components: { TeacherForm },
  data: () => ({
    loading: false,
    items: [],
    q: '',
    source: 'all',
    sources: [
      { v: 'all', t: 'همه' },
      { v: 'online', t: 'آنلاین' },
      { v: 'in_person', t: 'حضوری' },
      { v: 'new', t: 'تازه از حضوری' }
    ],
    headers: [
      { text: 'مدرس', value: 'name', align: 'right', sortable: false },
      { text: 'کجاها آمده', value: 'where', align: 'right', sortable: false },
      { text: 'اطلاعات', value: 'info', align: 'right', sortable: false, width: 220 },
      { text: '', value: 'action', align: 'left', sortable: false, width: 60 }
    ],
    showForm: false,
    editMode: false,
    current: null,
    opening: null
  }),
  head() {
    return { title: 'مدرس‌ها' };
  },
  computed: {
    searched() {
      const q = norm(this.q);
      return q ? this.items.filter((t) => norm(t.name + ' ' + (t.role || '')).includes(q)) : this.items;
    },
    shown() {
      return this.searched.filter((t) => this.match(t, this.source));
    }
  },
  created() {
    this.fetchData();
  },
  methods: {
    fa(n) {
      return Number(n).toLocaleString('fa-IR');
    },
    match(t, s) {
      if (s === 'online') return t.courses + t.packages > 0;
      if (s === 'in_person') return t.classes.length > 0;
      if (s === 'new') return t.from_in_person;
      return true;
    },
    countFor(s) {
      return this.fa(this.searched.filter((t) => this.match(t, s)).length);
    },
    async fetchData() {
      this.loading = true;
      try {
        const { data } = await this.$axios.$get(TEACHER().replace(/teacher\/$/, 'teacher-directory'));
        this.items = data || [];
      } catch (e) {
        this.errorHandler(e);
      }
      this.loading = false;
    },
    handleAdd() {
      this.current = null;
      this.editMode = false;
      this.showForm = true;
    },
    async edit(item) {
      this.opening = item.id;
      try {
        const { data } = await this.$store.dispatch('teacher/single', item.id);
        this.current = { ...data };
        this.editMode = true;
        this.showForm = true;
      } catch (e) {
        this.errorHandler(e);
      }
      this.opening = null;
    }
  }
};
</script>

<style lang="scss" scoped>
.tl-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.tl-search {
  max-width: 280px;
}
.tl-chip {
  background: #fff !important;
  border: 1px solid #ddd !important;
}
.tl-chip--on {
  background: #111 !important;
  color: #fff !important;
  border-color: #111 !important;
}
.tl-count {
  margin-right: 6px;
  opacity: 0.6;
  font-size: 11px;
}
.tl-where {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}
.tl-tag {
  font-size: 11px;
  padding: 2px 9px;
  border-radius: 99px;
  background: #eee;
  color: #444;
  white-space: nowrap;
  margin-right: 4px;
}
.tl-tag--on {
  background: #e6f8f2;
  color: #0f6b52;
}
.tl-tag--ip {
  background: #111;
  color: #fff;
  cursor: default;
}
.tl-tag--new {
  background: #3ad4a7;
  color: #111;
}
</style>
