<template>
  <div class="lr">
    <div class="bar">
      <div class="seg">
        <span v-for="s in statusTabs" :key="s.v" :class="{ on: status === s.v }" @click="setStatus(s.v)">
          {{ s.t }}<em v-if="s.v === 'new' && counts.new">{{ fa(counts.new) }}</em>
          <i v-else-if="counts[s.v] !== undefined">{{ fa(counts[s.v]) }}</i>
        </span>
      </div>
      <input v-model="q" class="search" placeholder="جستجو در توضیح، دوره، جلسه یا اسم دانشجو" @input="search" />
    </div>

    <div class="main">
      <div class="card list">
        <div v-if="loading && !items.length" class="empty">در حال بارگذاری…</div>
        <div v-else-if="!items.length" class="empty">{{ emptyText }}</div>
        <table v-else>
          <thead>
            <tr>
              <th>زمان</th>
              <th>دانشجو</th>
              <th>دوره › جلسه</th>
              <th>نوع</th>
              <th>توضیح</th>
              <th>وضعیت</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in items" :key="r.id" :class="{ sel: cur && cur.id === r.id }" @click="open(r)">
              <td class="nw">{{ when(r.created_at) }}</td>
              <td>
                <b>{{ r.student.name }}</b
                ><br /><span class="ltr mute">{{ masked(r.student.mobile) }}</span>
              </td>
              <td>
                {{ r.course.title }} › {{ r.lesson.title || 'جلسه ' + fa(r.lesson.id) }} <br /><span
                  v-if="r.at_seconds !== null"
                  class="min"
                  >دقیقه‌ی <span class="ltr">{{ clock(r.at_seconds) }}</span></span
                >
              </td>
              <td>
                <span class="ty">{{ short(r.category) }}</span>
              </td>
              <td>
                <div :class="['d', { none: !r.description }]">{{ r.description || '(بدون توضیح)' }}</div>
              </td>
              <td>
                <span :class="['st', r.status]">{{ r.status_label }}</span>
              </td>
            </tr>
          </tbody>
        </table>
        <div v-if="lastPage > 1" class="pager">
          <button :disabled="page <= 1" @click="go(page - 1)">قبلی</button>
          <span>صفحه‌ی {{ fa(page) }} از {{ fa(lastPage) }}</span>
          <button :disabled="page >= lastPage" @click="go(page + 1)">بعدی</button>
        </div>
      </div>

      <div class="card det">
        <template v-if="cur">
          <h4>جزئیات گزارش</h4>
          <div class="kv">
            <b>{{ cur.student.name }}</b> · <span class="ltr">{{ cur.student.mobile || 'بدون شماره' }}</span
            ><br />
            {{ cur.course.title }} › {{ cur.lesson.title || 'جلسه ' + fa(cur.lesson.id) }}
            <template v-if="cur.at_seconds !== null">
              — دقیقه‌ی <span class="ltr">{{ clock(cur.at_seconds) }}</span></template
            ><br />
            {{ [cur.device, cur.quality ? 'کیفیت ' + cur.quality : ''].filter(Boolean).join(' · ') || 'دستگاه نامشخص'
            }}<br />
            {{ when(cur.created_at) }}<br />
            این جلسه در ۳۰ روز گذشته: <b>{{ fa(cur.same_lesson_30d) }} گزارش</b>
            <a v-if="cur.same_lesson_30d > 1" href="#" @click.prevent="sameLesson">(نمایش همه)</a>
          </div>
          <div class="lab">{{ cur.category_label }}</div>
          <div :class="['qt', { none: !cur.description }]">{{ cur.description || 'دانشجو توضیحی ننوشته است.' }}</div>

          <div class="q">وضعیت</div>
          <div class="seg sm">
            <span v-for="(t, v) in statuses" :key="v" :class="{ on: form.status === v }" @click="form.status = v">{{
              t
            }}</span>
          </div>
          <div class="q">یادداشت داخلی (فقط ادمین می‌بیند)</div>
          <textarea v-model="form.admin_note" class="ad" placeholder="مثلاً: فایل ۷۲۰ دوباره ساخته شد…" />
          <div v-if="cur.handled_at" class="mute small">آخرین تغییر وضعیت: {{ when(cur.handled_at) }}</div>
          <div class="btns">
            <button class="btn" :disabled="saving" @click="save">{{ saving ? 'در حال ذخیره…' : 'ذخیره' }}</button>
            <nuxt-link class="btn o" :to="{ path: '/course/edit', query: { course_id: cur.course.id, tab: 'videos' } }"
              >فصل‌ها و ویدیوهای دوره</nuxt-link
            >
          </div>
        </template>
        <div v-else class="empty">یک گزارش را از لیست انتخاب کن.</div>
      </div>
    </div>
  </div>
</template>

<script>
import { LESSON_REPORT } from '~/api';
import { jalaliDateTime } from '~/utils/form-builder';

const SHORT = {
  play: 'پخش نمی‌شود',
  audio: 'صدا',
  quality: 'کیفیت تصویر',
  content: 'محتوا',
  file: 'فایل/لینک',
  other: 'دیگر'
};

export default {
  name: 'LessonReportPage',
  data: () => ({
    status: 'new',
    q: '',
    video: null,
    items: [],
    counts: {},
    statuses: { new: 'تازه', checking: 'در حال بررسی', done: 'حل شد' },
    page: 1,
    lastPage: 1,
    loading: false,
    saving: false,
    cur: null,
    form: { status: 'new', admin_note: '' },
    timer: null
  }),
  head: () => ({ title: 'گزارش‌های مشکل' }),
  computed: {
    statusTabs() {
      return [
        { v: 'new', t: 'تازه' },
        { v: 'checking', t: 'در حال بررسی' },
        { v: 'done', t: 'حل شد' },
        { v: 'all', t: 'همه' }
      ];
    },
    emptyText() {
      if (this.q || this.video) return 'گزارشی با این جستجو پیدا نشد.';
      return this.status === 'new' ? 'گزارش تازه‌ای نیست.' : 'گزارشی در این بخش نیست.';
    }
  },
  mounted() {
    this.load();
  },
  methods: {
    fa(n) {
      return Number(n || 0).toLocaleString('fa-IR');
    },
    when: jalaliDateTime,
    short(c) {
      return SHORT[c] || c;
    },
    clock(s) {
      s = Math.max(0, Math.round(s || 0));
      const h = Math.floor(s / 3600);
      const m = Math.floor((s % 3600) / 60);
      const ss = String(s % 60).padStart(2, '0');
      return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${String(m).padStart(2, '0')}:${ss}`;
    },
    masked(m) {
      if (!m) return '—';
      return m.length > 7 ? m.slice(0, 4) + '•••' + m.slice(-4) : m;
    },
    setStatus(s) {
      this.status = s;
      this.video = null;
      this.go(1);
    },
    search() {
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.go(1), 350);
    },
    go(p) {
      this.page = p;
      this.load();
    },
    sameLesson() {
      this.video = this.cur.lesson.id;
      this.status = 'all';
      this.q = '';
      this.go(1);
    },
    async load() {
      this.loading = true;
      try {
        const { data } = await this.$axios.$get(LESSON_REPORT(), {
          params: { status: this.status, q: this.q || undefined, video: this.video || undefined, page: this.page }
        });
        this.items = data.items;
        this.counts = data.counts;
        this.statuses = data.statuses || this.statuses;
        this.lastPage = data.last_page;
        this.$nuxt.$emit('lesson-report-count', data.counts.new);
        if (this.cur) {
          const again = this.items.find((r) => r.id === this.cur.id);
          if (again) this.open(again);
        } else if (this.items.length && this.$vuetify.breakpoint.lgAndUp) {
          this.open(this.items[0]);
        }
      } catch (e) {
        this.$toast && this.$toast.error('گزارش‌ها بارگذاری نشد');
      }
      this.loading = false;
    },
    open(r) {
      this.cur = r;
      this.form = { status: r.status, admin_note: r.admin_note || '' };
    },
    async save() {
      if (!this.cur) return;
      this.saving = true;
      try {
        const res = await this.$axios.$patch(LESSON_REPORT('/' + this.cur.id), this.form);
        this.counts = res.counts;
        this.$nuxt.$emit('lesson-report-count', res.counts.new);
        const i = this.items.findIndex((r) => r.id === res.data.id);
        if (i >= 0) this.$set(this.items, i, res.data);
        this.open(res.data);
        this.$toast && this.$toast.success('ذخیره شد');
      } catch (e) {
        this.$toast && this.$toast.error('ذخیره نشد');
      }
      this.saving = false;
    }
  }
};
</script>

<style lang="scss" scoped>
@import '~/assets/scss/variables';

.lr {
  font-size: 13px;
}
.bar {
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
  margin-bottom: 14px;
}
.seg {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  span {
    padding: 6px 13px;
    border-radius: 99px;
    border: 1px solid #ddd;
    color: #444;
    cursor: pointer;
    background: #fff;
    user-select: none;
    &.on {
      background: #111;
      color: #fff;
      border-color: #111;
    }
    em {
      font-style: normal;
      background: #3ad4a7;
      color: #111;
      border-radius: 99px;
      padding: 0 7px;
      margin-right: 6px;
      font-size: 11px;
    }
    i {
      font-style: normal;
      opacity: 0.55;
      margin-right: 5px;
      font-size: 11px;
    }
  }
  &.sm span {
    padding: 5px 12px;
    font-size: 12.5px;
  }
}
.search {
  flex: 1;
  min-width: 220px;
  max-width: 380px;
  border: 1px solid #ddd;
  border-radius: 99px;
  padding: 7px 14px;
  background: #fff;
  outline: none;
  &:focus {
    border-color: #111;
  }
}
.main {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 360px;
  gap: 18px;
  align-items: start;
  @media (max-width: 1100px) {
    grid-template-columns: minmax(0, 1fr);
  }
}
.card {
  background: #fff;
  border: 1px solid $amz-stone;
  border-radius: 14px;
  padding: 16px;
}
.list {
  overflow-x: auto;
}
table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12.5px;
}
th {
  text-align: right;
  color: #888;
  font-weight: 400;
  padding: 8px;
  border-bottom: 1px solid #eee;
  white-space: nowrap;
}
td {
  padding: 10px 8px;
  border-bottom: 1px solid #f3f3f3;
  vertical-align: top;
}
tbody tr {
  cursor: pointer;
  &:hover {
    background: #fcfbf8;
  }
  &.sel {
    background: #faf8f4;
  }
}
.nw {
  white-space: nowrap;
}
.d {
  color: #444;
  line-height: 1.8;
  max-width: 330px;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  &.none {
    color: #aaa;
  }
}
.ltr {
  direction: ltr;
  display: inline-block;
}
.mute {
  color: #888;
}
.small {
  font-size: 11.5px;
  margin-bottom: 8px;
}
.min {
  color: #0f6b52;
  font-size: 12px;
}
.ty {
  font-size: 11px;
  padding: 2px 9px;
  border-radius: 99px;
  background: #f5f2ec;
  border: 1px solid $amz-stone;
  white-space: nowrap;
}
.st {
  font-size: 11px;
  padding: 2px 10px;
  border-radius: 99px;
  white-space: nowrap;
  &.new {
    background: #111;
    color: #fff;
  }
  &.checking {
    background: $amz-stone;
    color: #444;
  }
  &.done {
    background: #e3f8f1;
    color: #0f6b52;
  }
}
.pager {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 12px;
  margin-top: 12px;
  button {
    border: 1px solid #ddd;
    border-radius: 99px;
    padding: 4px 14px;
    background: #fff;
    &:disabled {
      opacity: 0.4;
    }
  }
}
.empty {
  color: #888;
  padding: 30px 0;
  text-align: center;
}
.det {
  position: sticky;
  top: 80px;
  h4 {
    font-size: 15px;
    font-weight: 700;
    margin: 0 0 8px;
  }
  .kv {
    font-size: 12.5px;
    line-height: 2.1;
    color: #555;
    b {
      color: #111;
      font-weight: 600;
    }
    a {
      color: #0f6b52;
      margin-right: 4px;
    }
  }
  .lab {
    display: inline-block;
    margin-top: 8px;
    font-size: 12px;
    padding: 3px 11px;
    border-radius: 99px;
    background: #111;
    color: #fff;
  }
  .qt {
    background: #f5f2ec;
    border-radius: 10px;
    padding: 10px 12px;
    font-size: 13px;
    line-height: 1.9;
    margin: 8px 0 12px;
    white-space: pre-line;
    &.none {
      color: #999;
    }
  }
  .q {
    font-size: 13px;
    font-weight: 700;
    margin: 10px 0 8px;
  }
  .ad {
    width: 100%;
    border: 1px solid #ddd;
    border-radius: 10px;
    padding: 8px 10px;
    font-size: 12.5px;
    min-height: 70px;
    outline: none;
    resize: vertical;
    margin-bottom: 8px;
    &:focus {
      border-color: #111;
    }
  }
}
.btns {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.btn {
  background: #111;
  color: #fff !important;
  border-radius: 99px;
  padding: 8px 20px;
  font-size: 13px;
  text-decoration: none;
  border: 1px solid #111;
  &:disabled {
    opacity: 0.6;
  }
  &.o {
    background: #fff;
    color: #111 !important;
    border-color: #ddd;
  }
}
</style>
