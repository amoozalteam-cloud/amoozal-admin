<template>
  <div class="co">
    <!-- تنظیمات -->
    <section class="cw__card mb-4">
      <div class="d-flex align-center flex-wrap">
        <div class="flex-grow-1">
          <h3 class="co__h">کلاس آنلاین دانشجوها</h3>
          <p class="co__p">
            فضای این کلاس در «دوره‌های من» دانشجوها: جلسه‌ها، ضبط هر جلسه (قفل‌دار)، لینک جلسه‌ی آنلاین و فایل‌ها. فقط
            کسانی که پایین دستی اضافه می‌کنید آن را می‌بینند.
          </p>
        </div>
        <v-switch v-model="settings.enabled" :loading="busy.settings" class="mt-0" color="black" hide-details inset label="برای دانشجوها روشن" @change="saveSettings" />
      </div>
      <v-row class="mt-2" dense>
        <v-col cols="12" md="4">
          <v-text-field v-model="settings.label" dense hide-details="auto" label="برچسب گروه (مثلاً گروه پاییز ۱۴۰۵)" outlined />
        </v-col>
        <v-col cols="12" md="4">
          <v-text-field
            :value="untilText"
            class="co-until"
            clearable
            dense
            hide-details="auto"
            label="پایان دسترسی به ضبط‌ها (خالی = بدون پایان)"
            outlined
            prepend-inner-icon="mdi-calendar"
            readonly
            @click:clear="settings.access_until = null"
          />
          <date-picker
            v-model="settings.access_until"
            color="#3AD4A7"
            custom-input=".co-until input"
            format="YYYY-MM-DD"
            auto-submit
          />
        </v-col>
        <v-col cols="12" md="4">
          <v-text-field v-model="settings.support_url" dense hide-details="auto" label="لینک گروه پشتیبانی (تلگرام)" outlined />
        </v-col>
      </v-row>
      <v-switch
        v-model="settings.watermark"
        class="mt-3"
        color="black"
        dense
        hide-details
        inset
        label="نمایش شماره‌ی موبایل دانشجو روی ویدیوها (واترمارک)"
        @change="saveSettings"
      />
      <div class="mt-4" style="max-width: 420px">
        <MediaInput
          :value="settings.hero_image || ''"
          :preview-url="settings.hero_image_url || ''"
          label="عکس نوار مشکی بالای صفحه‌ی کلاس در پنل دانشجو (اختیاری؛ افقی، حدود ۱۹۲۰×۶۰۰)"
          @input="setHero"
        />
      </div>
      <div class="d-flex align-center mt-3">
        <span class="co__lock"><v-icon small>mdi-lock-outline</v-icon> پروژه‌ی تیمی: فعلاً قفل (بعداً باز می‌شود)</span>
        <v-spacer />
        <v-btn :loading="busy.settings" color="black" dark depressed rounded small @click="saveSettings">ذخیره‌ی تنظیمات</v-btn>
      </div>
    </section>

    <!-- جلسه‌ها -->
    <section class="cw__card mb-4">
      <div class="d-flex align-center mb-2">
        <h3 class="co__h flex-grow-1">جلسه‌ها ({{ lessons.length }})</h3>
        <v-btn v-if="!lessons.length" class="ml-2" depressed outlined rounded small @click="importSessions">
          ساخت از تاریخ‌های کلاس
        </v-btn>
        <v-btn color="black" dark depressed rounded small @click="edit()"><v-icon small>mdi-plus</v-icon> جلسه‌ی تازه</v-btn>
      </div>
      <p v-if="!lessons.length" class="co__p">
        هنوز جلسه‌ای نیست. «ساخت از تاریخ‌های کلاس» از روی جلسه‌های تب اول می‌سازد؛ جلسه‌ی آنلاین (مثل رفع اشکال) را با «جلسه‌ی
        تازه» اضافه کنید.
      </p>

      <div v-for="(l, i) in lessons" :key="l.id" :class="['co__ls', { off: !l.published }]">
        <div class="co__n">{{ i + 1 }}</div>
        <div class="co__mid">
          <div class="co__t">
            {{ l.title }}
            <span v-if="l.kind === 'online'" class="co__chip">آنلاین</span>
            <span v-if="!l.published" class="co__chip">پنهان</span>
          </div>
          <div class="co__sub">
            {{ when(l) }}<template v-if="l.location"> · {{ l.location }}</template>
            <template v-if="l.online_url"> · <span class="latin">{{ short(l.online_url) }}</span></template>
          </div>
          <div v-if="peopleLine(l)" class="co__sub">{{ peopleLine(l) }}</div>
          <div class="co__row">
            <!-- ضبط‌ها: چند ویدیو برای هر جلسه -->
            <div v-if="l.parts && l.parts.length" class="co__parts">
              <div v-for="(p, pi) in l.parts" :key="p.video_id" class="co__part">
                <span class="co__pord">
                  <v-icon :disabled="pi === 0" small @click="movePart(l, pi, -1)">mdi-chevron-up</v-icon>
                  <v-icon :disabled="pi === l.parts.length - 1" small @click="movePart(l, pi, 1)">mdi-chevron-down</v-icon>
                </span>
                <span class="co__pname">
                  {{ p.title || 'بخش ' + fa(pi + 1) }}
                  <v-icon class="co__x" small @click="renamePart(l, pi)">mdi-pencil-outline</v-icon>
                </span>
                <span v-if="p.video.state === 'ready'" class="co__st ok">
                  <v-icon color="green darken-2" small>mdi-check-circle</v-icon> آماده و قفل‌دار ({{ dur(p.video.duration) }})
                </span>
                <span v-else-if="p.video.state === 'processing'" class="co__st">
                  <v-progress-circular class="ml-1" color="grey" indeterminate size="12" width="2" /> در حال ساخت
                  {{ p.video.upload && p.video.upload.progress ? p.video.upload.progress + '٪' : '' }}
                </span>
                <span v-else-if="p.video.state === 'failed'" class="co__st red--text">ساخت خطا داد — حذف و دوباره آپلود کنید</span>
                <v-icon class="co__x" small @click="removePart(l, pi)">mdi-close</v-icon>
              </div>
            </div>
            <span v-if="queue[l.id]" class="co__st">
              در حال آپلود {{ pct(queue[l.id]) }}٪
              <v-progress-linear :value="pct(queue[l.id])" class="co__bar" color="black" height="4" />
            </span>
            <label v-else class="co__btn">
              <input accept="video/*" hidden type="file" @change="pickVideo(l, $event)" />
              <v-icon small>mdi-video-plus-outline</v-icon>
              {{ l.parts && l.parts.length ? 'ویدیوی دیگر' : 'آپلود ضبط' }}
            </label>
            <!-- فایل‌ها -->
            <span v-for="f in l.files" :key="f.name + f.size" class="co__file">
              <v-icon small>mdi-paperclip</v-icon>{{ f.name }}
              <v-icon class="co__x" small @click="removeFile(l, l.files.indexOf(f))">mdi-close</v-icon>
            </span>
            <label class="co__btn">
              <input hidden type="file" @change="pickFile(l, $event)" />
              <v-icon small>mdi-paperclip</v-icon> {{ busy.file === l.id ? 'در حال ارسال…' : 'فایل' }}
            </label>
            <span v-if="l.views" class="co__sub mr-2">{{ l.views }} نفر دیده‌اند</span>
          </div>
        </div>
        <div class="co__acts">
          <v-btn :disabled="i === 0" icon small @click="move(i, -1)"><v-icon small>mdi-arrow-up</v-icon></v-btn>
          <v-btn :disabled="i === lessons.length - 1" icon small @click="move(i, 1)"><v-icon small>mdi-arrow-down</v-icon></v-btn>
          <v-btn icon small @click="edit(l)"><v-icon small>mdi-pencil-outline</v-icon></v-btn>
          <v-btn icon small @click="removeLesson(l)"><v-icon small>mdi-delete-outline</v-icon></v-btn>
        </div>
      </div>
    </section>

    <!-- دانشجوها -->
    <section class="cw__card mb-4">
      <h3 class="co__h">دانشجوها ({{ members.length }})</h3>
      <p class="co__p">
        هر خط یک شماره‌ی موبایل، اختیاری با اسم بعدش (مثلاً «09121234567 سارا محمدی»). اگر با این شماره حسابی در سایت نباشد،
        ساخته می‌شود. کسی خودکار اضافه نمی‌شود.
      </p>
      <v-textarea v-model="mobiles" auto-grow dense hide-details outlined placeholder="09121234567 سارا محمدی" rows="3" />
      <div class="d-flex align-center mt-2">
        <span v-if="result" class="co__sub">
          {{ result.added }} نفر اضافه شد<template v-if="result.already"> · {{ result.already }} نفر از قبل بود</template
          ><template v-if="result.created_users"> · {{ result.created_users }} حساب تازه</template
          ><template v-if="result.invalid.length"> · نامعتبر: {{ result.invalid.join('، ') }}</template>
        </span>
        <v-spacer />
        <v-btn :dark="!!mobiles.trim()" :disabled="!mobiles.trim()" :loading="busy.members" color="black" depressed rounded small @click="addMembers">
          افزودن به کلاس
        </v-btn>
      </div>
      <v-text-field
        v-if="members.length > 8"
        v-model="q"
        class="mt-4"
        clearable
        dense
        hide-details
        outlined
        placeholder="جستجو با اسم یا شماره"
        prepend-inner-icon="mdi-magnify"
      />
      <table v-if="members.length" class="co__tb">
        <tr>
          <th>#</th>
          <th>اسم</th>
          <th>موبایل</th>
          <th>ضبط دیده‌شده</th>
          <th />
        </tr>
        <tr v-for="(m, i) in shownMembers" :key="m.id">
          <td>{{ i + 1 }}</td>
          <td>{{ m.name || '—' }}</td>
          <td class="latin">{{ m.mobile }}</td>
          <td>{{ m.watched }} از {{ lessons.reduce((n, x) => n + (x.parts || []).length, 0) }}</td>
          <td><v-btn icon small @click="removeMember(m)"><v-icon small>mdi-account-remove-outline</v-icon></v-btn></td>
        </tr>
      </table>
    </section>

    <!-- پنجره‌ی ویرایش جلسه -->
    <v-dialog v-model="dlg" max-width="560">
      <v-card class="pa-5">
        <h3 class="co__h mb-4">{{ form.id ? 'ویرایش جلسه' : 'جلسه‌ی تازه' }}</h3>
        <v-text-field v-model="form.title" dense label="عنوان" outlined />
        <v-radio-group v-model="form.kind" class="mt-0" row>
          <v-radio label="کلاس حضوری" value="class" />
          <v-radio label="جلسه‌ی آنلاین" value="online" />
        </v-radio-group>
        <v-row dense>
          <v-col cols="8">
            <date-picker
              v-model="form.starts_at"
              clearable
              display-format="jYYYY/jMM/jDD HH:mm"
              format="YYYY-MM-DD HH:mm"
              label="تاریخ و ساعت شروع"
              type="datetime"
            />
          </v-col>
          <v-col cols="4"><v-text-field v-model.number="form.minutes" dense label="مدت (دقیقه)" outlined type="number" /></v-col>
        </v-row>
        <v-text-field v-model="form.location" class="mt-2" dense label="محل (برای کلاس حضوری)" outlined />
        <v-text-field
          v-model="form.online_url"
          dense
          hint="از ۳۰ دقیقه قبل از شروع تا یک ساعت بعد از پایان به دانشجو نشان داده می‌شود"
          label="لینک جلسه‌ی آنلاین (اختیاری)"
          outlined
          persistent-hint
        />
        <!-- مدرس و اعضای پنل این جلسه از لیست «مدرس‌ها» (طرح session-people-v1) -->
        <v-autocomplete
          v-for="g in form.people ? PEOPLE : []"
          :key="g.key"
          v-model="form.people[g.key]"
          :items="teachers"
          :label="g.label"
          :loading="teachersLoading"
          chips
          class="mt-3"
          deletable-chips
          dense
          hide-details="auto"
          item-text="name"
          item-value="id"
          multiple
          no-data-text="مدرسی پیدا نشد؛ اول در «مدرس‌ها» اضافه کنید"
          outlined
          small-chips
        >
          <template #item="{ item }">
            <span class="co__av"><img v-if="item.photo_url" :src="item.photo_url" alt="" /></span>
            <span>{{ item.name }}<small v-if="item.role" class="grey--text"> · {{ item.role }}</small></span>
          </template>
        </v-autocomplete>
        <v-textarea v-model="form.description" auto-grow class="mt-3" dense label="توضیح (اختیاری)" outlined rows="2" />
        <v-switch v-model="form.published" class="mt-0" color="black" dense hide-details inset label="نمایش به دانشجوها" />
        <div class="d-flex mt-5">
          <v-spacer />
          <v-btn class="ml-2" depressed rounded @click="dlg = false">انصراف</v-btn>
          <v-btn :disabled="!(form.title || '').trim()" :loading="busy.lesson" color="black" dark depressed rounded @click="saveLesson">
            ذخیره
          </v-btn>
        </div>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
function tehranStamp(iso) {
  const p = {};
  new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Tehran', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false })
    .formatToParts(new Date(iso)).forEach((x) => { p[x.type] = x.value; });
  return `${p.year}-${p.month}-${p.day} ${p.hour === '24' ? '00' : p.hour}:${p.minute}`;
}
import datePicker from 'vue-persian-datetime-picker';
import moment from 'moment-jalaali';
import { IN_PERSON_COHORT, TEACHER, VIDEO_UPLOAD } from '~/api';
import MediaInput from './MediaInput';

const FA = (s) => String(s).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);

export default {
  components: { datePicker, MediaInput },
  props: { classId: { type: [Number, String], required: true } },
  data() {
    return {
      settings: { enabled: false, access_until: null, label: '', support_url: '', watermark: false, hero_image: null, hero_image_url: null },
      lessons: [],
      members: [],
      mobiles: '',
      result: null,
      q: '',
      dlg: false,
      form: { people: { teachers: [], panel: [] } },
      queue: {},
      busy: { settings: false, lesson: false, members: false, file: null },
      timer: null,
      teachers: [],
      teachersLoading: false,
      PEOPLE: [
        { key: 'teachers', label: 'مدرس این جلسه' },
        { key: 'panel', label: 'اعضای پنل این جلسه (اختیاری)' }
      ]
    };
  },
  computed: {
    untilText() {
      const d = this.settings && this.settings.access_until;
      return d ? moment(d, 'YYYY-MM-DD').format('jYYYY/jMM/jDD') : '';
    },
    shownMembers() {
      const q = (this.q || '').trim();
      if (!q) return this.members;
      return this.members.filter((m) => (m.name || '').includes(q) || (m.mobile || '').includes(q));
    }
  },
  mounted() {
    this.load();
  },
  beforeDestroy() {
    clearTimeout(this.timer);
  },
  methods: {
    url(p = '') {
      return IN_PERSON_COHORT(this.classId, p);
    },
    apply(d) {
      if (!d) return;
      this.settings = { ...this.settings, ...d.settings };
      this.lessons = d.lessons || [];
      this.members = d.members || [];
      clearTimeout(this.timer);
      if (this.lessons.some((l) => (l.parts || []).some((p) => p.video.state === 'processing'))) {
        this.timer = setTimeout(() => this.load(), 20000);
      }
    },
    async call(fn, key) {
      if (key) this.busy[key] = true;
      try {
        const res = await fn();
        this.apply(res.data);
        return res.data;
      } catch (e) {
        const m = e.response && e.response.data && (e.response.data.message || (e.response.data.meta || {}).message);
        this.$toast.error(m || 'خطا در ارتباط با سرور');
      } finally {
        if (key) this.busy[key] = key === 'file' ? null : false;
      }
    },
    load() {
      return this.call(() => this.$axios.$get(this.url()));
    },
    async saveSettings() {
      const d = await this.call(() => this.$axios.$put(this.url('settings'), this.settings), 'settings');
      if (d) this.$toast.success(this.settings.enabled ? 'ذخیره شد؛ کلاس برای اعضا روشن است.' : 'ذخیره شد (خاموش).');
    },
    setHero(path) {
      this.settings.hero_image = path || null;
      this.settings.hero_image_url = null;
      this.saveSettings();
    },
    importSessions() {
      return this.call(() => this.$axios.$post(this.url('import-sessions')));
    },
    edit(l) {
      this.form = l
        ? {
            id: l.id,
            title: l.title,
            kind: l.kind,
            starts_at: l.starts_at ? tehranStamp(l.starts_at) : null,
            minutes: l.minutes,
            location: l.location,
            online_url: l.online_url,
            description: l.description,
            published: l.published,
            people: { teachers: [...((l.people || {}).teachers || [])], panel: [...((l.people || {}).panel || [])] }
          }
        : { title: '', kind: 'online', starts_at: null, minutes: 90, location: '', online_url: '', description: '', published: true, people: { teachers: [], panel: [] } };
      this.dlg = true;
      this.loadTeachers();
    },
    async loadTeachers() {
      if (this.teachers.length || this.teachersLoading) return;
      this.teachersLoading = true;
      try {
        const { data } = await this.$axios.$get(TEACHER().replace(/teacher\/$/, 'teacher-directory'));
        this.teachers = (data || []).map((t) => ({ id: t.id, name: t.name, role: t.role, photo_url: t.photo_url }));
      } catch (e) {
        this.$toast && this.$toast.error('لیست مدرس‌ها بار نشد');
      } finally {
        this.teachersLoading = false;
      }
    },
    peopleLine(l) {
      const c = l.people_cards || {};
      const t = (c.teachers || []).map((x) => x.name).join('، ');
      const p = (c.panel || []).length;
      return [t && 'مدرس: ' + t, p && 'اعضای پنل: ' + this.fa(p) + ' نفر'].filter(Boolean).join(' · ');
    },
    async saveLesson() {
      const { id, ...body } = this.form;
      const d = await this.call(
        () => (id ? this.$axios.$patch(this.url(`lesson/${id}`), body) : this.$axios.$post(this.url('lesson'), body)),
        'lesson'
      );
      if (d) this.dlg = false;
    },
    removeLesson(l) {
      if (!confirm(`جلسه‌ی «${l.title}» حذف شود؟ (ویدیوی ضبط روی هاست می‌ماند)`)) return;
      this.call(() => this.$axios.$delete(this.url(`lesson/${l.id}`)));
    },
    move(i, dir) {
      const ids = this.lessons.map((l) => l.id);
      [ids[i], ids[i + dir]] = [ids[i + dir], ids[i]];
      this.call(() => this.$axios.$put(this.url('order'), { ids }));
    },
    pickFile(l, ev) {
      const f = ev.target.files[0];
      ev.target.value = '';
      if (!f) return;
      const fd = new FormData();
      fd.append('file', f);
      this.busy.file = l.id;
      this.call(() => this.$axios.$post(this.url(`lesson/${l.id}/file`), fd), 'file');
    },
    removeFile(l, i) {
      if (!confirm('این فایل حذف شود؟')) return;
      this.call(() => this.$axios.$delete(this.url(`lesson/${l.id}/file/${i}`)));
    },
    async addMembers() {
      const d = await this.call(() => this.$axios.$post(this.url('member'), { mobiles: this.mobiles }), 'members');
      if (d) {
        this.result = d.result;
        if (!d.result.invalid.length) this.mobiles = '';
      }
    },
    removeMember(m) {
      if (!confirm(`${m.name || m.mobile} از کلاس برداشته شود؟`)) return;
      this.call(() => this.$axios.$delete(this.url(`member/${m.id}`)));
    },

    // ---------- آپلود ضبط (همان آپلود تکه‌ای ویدیوهای دوره) ----------
    pickVideo(l, ev) {
      const file = ev.target.files[0];
      ev.target.value = '';
      if (!file) return;
      this.$set(this.queue, l.id, { file, size: file.size, sent: 0 });
      this.upload(l, this.queue[l.id]).finally(() => this.$delete(this.queue, l.id));
    },
    async upload(l, q) {
      try {
        let { data: up } = await this.$axios.$post(VIDEO_UPLOAD(), {
          name: q.file.name,
          size: q.size,
          kind: 'lesson',
          target_type: 'cohort',
          target_id: Number(this.classId)
        });
        const parts = this.partsOf(l);
        if (up.video_id && !parts.some((p) => p.video_id === up.video_id)) {
          await this.$axios.$patch(this.url(`lesson/${l.id}`), { parts: [...parts, { video_id: up.video_id, title: null }] });
        }
        q.sent = up.received;
        let chunk = up.chunk_size || 4 * 1048576;
        let tries = 0;
        while (up.status === 'uploading' && up.received < q.size) {
          const base = up.received;
          const end = Math.min(q.size, base + chunk);
          try {
            const res = await this.$axios.$post(VIDEO_UPLOAD(`${up.id}/chunk`), q.file.slice(base, end), {
              params: { offset: base },
              headers: { 'Content-Type': 'application/octet-stream' },
              timeout: 120000,
              onUploadProgress: (p) => {
                q.sent = base + (p.loaded || 0);
              }
            });
            up = res.data;
            q.sent = up.received;
            tries = 0;
          } catch (e) {
            const st = e.response && e.response.status;
            if (st === 409 && e.response.data && e.response.data.data) up = e.response.data.data;
            else if (st === 413 && chunk > 262144) chunk = Math.floor(chunk / 2);
            else if (!st || st >= 500 || st === 408) {
              if (++tries > 6) throw e;
              await new Promise((r) => setTimeout(r, Math.min(30000, 1000 * 2 ** tries)));
            } else throw e;
          }
        }
        this.$toast.success('ضبط آپلود شد؛ آماده‌سازی و قفل چند دقیقه طول می‌کشد.');
      } catch (e) {
        const m = e.response && e.response.data && (e.response.data.message || (e.response.data.meta || {}).message);
        this.$toast.error(m || 'آپلود قطع شد؛ همان فایل را دوباره انتخاب کنید تا از همان‌جا ادامه دهد.');
      }
      await this.load();
    },

    // ---------- بخش‌های ضبط ----------
    partsOf(l) {
      return (l.parts || []).map((p) => ({ video_id: p.video_id, title: p.title || null }));
    },
    saveParts(l, parts) {
      return this.call(() => this.$axios.$patch(this.url(`lesson/${l.id}`), { parts }));
    },
    movePart(l, i, d) {
      const parts = this.partsOf(l);
      const j = i + d;
      if (j < 0 || j >= parts.length) return;
      [parts[i], parts[j]] = [parts[j], parts[i]];
      this.saveParts(l, parts);
    },
    renamePart(l, i) {
      const parts = this.partsOf(l);
      const t = window.prompt('اسم این بخش (خالی = «بخش ' + this.fa(i + 1) + '»)', parts[i].title || '');
      if (t === null) return;
      parts[i].title = t.trim() || null;
      this.saveParts(l, parts);
    },
    removePart(l, i) {
      if (!window.confirm('این ویدیو از جلسه برداشته شود؟')) return;
      const parts = this.partsOf(l);
      parts.splice(i, 1);
      this.saveParts(l, parts);
    },
    fa(n) {
      return String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
    },

    // ---------- نمایش ----------
    pct(q) {
      return Math.floor((100 * (q.sent || 0)) / (q.size || 1));
    },
    when(l) {
      if (!l.starts_at) return 'بدون تاریخ';
      const d = new Date(l.starts_at);
      const f = (o) => new Intl.DateTimeFormat('fa-IR-u-ca-persian', { timeZone: 'Asia/Tehran', ...o }).format(d);
      return `${f({ weekday: 'long' })} ${f({ day: 'numeric' })} ${f({ month: 'long' })} · ${f({ hour: '2-digit', minute: '2-digit', hour12: false })}` + (l.minutes ? ` · ${FA(l.minutes)} دقیقه` : '');
    },
    dur(s) {
      const m = Math.round((s || 0) / 60);
      return m >= 60 ? `${FA(Math.floor(m / 60))} ساعت و ${FA(m % 60)} دقیقه` : `${FA(m)} دقیقه`;
    },
    short(u) {
      return String(u).replace(/^https?:\/\//, '').slice(0, 40);
    }
  }
};
</script>

<style lang="scss" scoped>
.co__h {
  font-size: 16px;
  font-weight: 700;
}
.co__p {
  font-size: 13px;
  color: #666;
  margin: 4px 0 8px;
  line-height: 1.9;
}
.co__lock {
  font-size: 12px;
  color: #777;
  background: #f4f2ee;
  border-radius: 14px;
  padding: 4px 10px;
}
.co__ls {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  padding: 14px 0;
  border-top: 1px solid #f0ede8;
  &.off {
    opacity: 0.55;
  }
}
.co__n {
  flex: none;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: 1.5px solid #111;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 13px;
}
.co__mid {
  flex: 1;
  min-width: 0;
}
.co__t {
  font-weight: 700;
  font-size: 14px;
}
.co__chip {
  font-size: 11px;
  font-weight: 400;
  background: #eee;
  border-radius: 10px;
  padding: 1px 8px;
  margin-right: 6px;
}
.co__av {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  object-fit: cover;
  margin-left: 8px;
  background: #eee;
}
.co__sub {
  font-size: 12px;
  color: #777;
  margin-top: 2px;
}
.co__row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  margin-top: 8px;
}
.co__st {
  font-size: 12px;
  color: #555;
  min-width: 150px;
  &.ok {
    color: #0f6b52;
  }
}
.co__bar {
  margin-top: 3px;
  width: 140px;
}
.co__btn,
.co__parts {
  width: 100%;
  margin: 4px 0 6px;
}
.co__part {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 10px;
  border: 1px solid #eee;
  border-radius: 8px;
  margin-bottom: 6px;
  font-size: 13px;
}
.co__pord {
  display: inline-flex;
}
.co__pname {
  flex: 1;
  min-width: 0;
}
.co__file {
  font-size: 12px;
  border: 1px solid #ddd;
  border-radius: 14px;
  padding: 3px 10px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.co__file {
  cursor: default;
  background: #faf8f4;
}
.co__x {
  cursor: pointer;
}
.co__acts {
  flex: none;
  display: flex;
}
.co__tb {
  width: 100%;
  border-collapse: collapse;
  margin-top: 14px;
  font-size: 13px;
  th {
    font-weight: 400;
    color: #888;
    text-align: right;
    padding: 6px;
    border-bottom: 1px solid #eee;
  }
  td {
    padding: 6px;
    border-bottom: 1px solid #f4f4f4;
  }
}
</style>
