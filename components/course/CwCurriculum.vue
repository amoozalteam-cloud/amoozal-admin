<template>
  <div class="cc">
    <!-- آپلود -->
    <section
      class="cw__card cc__drop"
      :class="{ over: dragFile }"
      @dragover.prevent="onFileOver"
      @dragleave.prevent="dragFile = false"
      @drop.prevent="onFileDrop"
    >
      <div class="cc__dropin">
        <v-icon size="34" color="#0f6b52">mdi-cloud-upload-outline</v-icon>
        <div>
          <b>ویدیوها را اینجا بکشید یا انتخاب کنید</b>
          <small
            >یک یا چند فایل با هم · mp4، mov، mkv · بعد از آپلود خودکار آماده و روی هاست دانلود گذاشته می‌شود</small
          >
        </div>
        <v-btn depressed rounded color="#111" dark @click="$refs.files.click()">
          <v-icon left small>mdi-plus</v-icon>انتخاب ویدیو
        </v-btn>
        <input ref="files" type="file" accept="video/*,.mkv,.mov" multiple hidden @change="onPick" />
      </div>

      <div v-if="queue.length" class="cc__queue">
        <div v-for="q in queue" :key="q.key" class="cc__q">
          <div class="cc__qn">
            <span class="cc__name">{{ q.name }}</span>
            <small>{{ mb(q.size) }}</small>
          </div>
          <div class="cc__bar"><i :style="{ width: pct(q) + '%' }" /></div>
          <div class="cc__qs">
            <template v-if="q.state === 'uploading'">در حال آپلود {{ fa(pct(q)) }}٪</template>
            <template v-else-if="q.state === 'waiting'">در صف آپلود</template>
            <template v-else-if="q.state === 'error'">
              <span class="cc__err">{{ q.error }}</span>
              <v-btn x-small text color="#0f6b52" @click="resume(q)">ادامه‌ی آپلود</v-btn>
            </template>
            <v-btn v-if="q.state !== 'uploading'" x-small icon title="برداشتن از صف" @click="dropQueued(q)">
              <v-icon x-small>mdi-close</v-icon>
            </v-btn>
          </div>
        </div>
        <p class="cc__note">
          تا پایان آپلود این صفحه را نبندید. اگر بسته شد، همان فایل را دوباره انتخاب کنید؛ از جایی که مانده ادامه
          می‌یابد.
        </p>
      </div>
    </section>

    <div class="cc__cols">
      <!-- ویدیوهای تازه (بدون فصل) -->
      <section
        class="cw__card cc__tray"
        :class="{ target: dropTarget === 'tray' }"
        @dragover.prevent="overTray"
        @dragleave="dropTarget = null"
        @drop.prevent="dropOnTray"
      >
        <div class="cw__ch">
          <h3>ویدیوهای تازه (بدون فصل)</h3>
          <small>بکشید داخل یک فصل، یا از «افزودن به فصل»</small>
        </div>
        <v-switch
          v-model="allTray"
          class="mt-0 mb-2"
          dense
          hide-details
          inset
          label="ویدیوهای بی‌فصل همه‌ی دوره‌ها"
          @change="load"
        />
        <p v-if="!cur.tray.length" class="cc__empty">ویدیوی بی‌فصلی نیست.</p>
        <div
          v-for="(v, i) in cur.tray"
          :key="'t' + v.id"
          class="cc__item"
          :draggable="v.status !== 'uploading'"
          @dragstart="startDrag({ from: 'tray', index: i, video_id: v.video_id }, $event)"
          @dragend="endDrag"
        >
          <v-icon small class="cc__grip">mdi-drag-vertical</v-icon>
          <div class="cc__body">
            <EditableTitle :value="v.title" @save="renameVideo(v.video_id, $event)" />
            <div class="cc__meta">
              <span
                class="cc__st"
                :class="v.status"
                :title="v.status === 'uploading' ? 'برای ادامه، همان فایل را دوباره انتخاب کنید' : ''"
                >{{ statusText(v) }}</span
              >
              <small v-if="v.status === 'ready' && v.qualities.length">{{
                v.qualities.map((x) => x + 'p').join(' · ')
              }}</small>
              <small v-if="v.duration">{{ clock(v.duration) }}</small>
              <v-btn v-if="v.status === 'failed'" x-small text color="#0f6b52" @click="retry(v)"
                >دوباره امتحان کن</v-btn
              >
            </div>
            <div v-if="v.status === 'failed' && v.error" class="cc__err">{{ v.error }}</div>
          </div>
          <v-menu offset-y left>
            <template #activator="{ on }">
              <v-btn x-small text v-on="on" :disabled="!cur.seasons.length">افزودن به فصل</v-btn>
            </template>
            <v-list dense>
              <v-list-item v-for="(s, si) in cur.seasons" :key="'m' + s.id" @click="moveToSeason(i, si)">
                <v-list-item-title>{{ s.title }}</v-list-item-title>
              </v-list-item>
            </v-list>
          </v-menu>
          <v-btn x-small icon title="حذف ویدیو" @click="removeUpload(v)"
            ><v-icon small>mdi-delete-outline</v-icon></v-btn
          >
        </div>
      </section>

      <!-- فصل‌ها -->
      <section class="cc__seasons">
        <div class="cc__sbar">
          <h3>فصل‌های این دوره</h3>
          <v-spacer />
          <v-btn small depressed rounded @click="attachDialog = true">
            <v-icon left small>mdi-link-variant</v-icon>افزودن فصل موجود
          </v-btn>
          <v-btn small depressed rounded color="#111" dark @click="newSeason">
            <v-icon left small>mdi-plus</v-icon>فصل جدید
          </v-btn>
        </div>
        <p v-if="!cur.seasons.length && !loading" class="cc__empty">
          هنوز فصلی ندارد. «فصل جدید» بزنید و ویدیوها را داخلش بکشید.
        </p>

        <div
          v-for="(s, si) in cur.seasons"
          :key="'s' + s.id"
          class="cw__card cc__season"
          :class="{ target: dropTarget === si }"
          @dragover.prevent="overSeason(si, $event)"
          @drop.prevent="dropOnSeason(si)"
        >
          <div class="cc__shead">
            <span class="cc__sno">{{ fa(si + 1) }}</span>
            <EditableTitle :value="s.title" strong @save="renameSeason(s, $event)" />
            <small class="cc__count">{{ fa(s.items.length) }} درس</small>
            <small v-if="s.shared" class="cc__shared">مشترک با {{ fa(s.shared) }} دوره‌ی دیگر</small>
            <v-spacer />
            <v-btn x-small text class="cc__oldbtn" title="افزودن ویدیویی که قبلاً آپلود شده" @click="openOld(si)">
              <v-icon x-small left>mdi-plus</v-icon>ویدیوی قبلی
            </v-btn>
            <v-btn x-small icon :disabled="si === 0" title="بالاتر" @click="moveSeason(si, -1)"
              ><v-icon small>mdi-arrow-up</v-icon></v-btn
            >
            <v-btn x-small icon :disabled="si === cur.seasons.length - 1" title="پایین‌تر" @click="moveSeason(si, 1)">
              <v-icon small>mdi-arrow-down</v-icon>
            </v-btn>
            <v-btn x-small icon title="برداشتن فصل از این دوره" @click="detach(s)"
              ><v-icon small>mdi-close</v-icon></v-btn
            >
          </div>

          <p v-if="!s.items.length" class="cc__empty small">ویدیوها را اینجا بکشید</p>
          <div
            v-for="(it, ii) in s.items"
            :key="it.type + it.id"
            class="cc__item"
            :class="{ before: dropTarget === si && dropIndex === ii }"
            draggable="true"
            @dragstart="startDrag({ from: si, index: ii, type: it.type }, $event)"
            @dragend="endDrag"
            @dragover.prevent.stop="overItem(si, ii, it)"
            @drop.prevent.stop="dropOnSeason(si)"
          >
            <v-icon small class="cc__grip">mdi-drag-vertical</v-icon>
            <span class="cc__ino">{{ fa(ii + 1) }}</span>
            <div class="cc__body">
              <EditableTitle v-if="it.type === 'video'" :value="it.title" @save="renameVideo(it.id, $event, it)" />
              <span v-else class="cc__other">{{ it.title }}</span>
              <div class="cc__meta">
                <span v-if="it.type !== 'video'" class="cc__tag">{{ TYPE_FA[it.type] }}</span>
                <template v-else>
                  <span v-if="it.upload && it.upload.status !== 'ready'" class="cc__st" :class="it.upload.status">{{
                    statusText(it.upload)
                  }}</span>
                  <small v-if="it.duration">{{ clock(it.duration) }}</small>
                  <small v-if="!it.published" class="cc__warn">منتشر نشده</small>
                </template>
              </div>
            </div>
            <v-switch
              v-if="it.type === 'video'"
              :input-value="it.is_free"
              class="mt-0 pt-0 cc__free"
              dense
              hide-details
              inset
              label="رایگان"
              @change="setFree(it, $event)"
            />
          </div>
        </div>
      </section>
    </div>

    <!-- واترمارک -->
    <section class="cw__card">
      <v-switch
        v-model="cur.watermark"
        :loading="wmBusy"
        class="mt-0"
        color="black"
        dense
        hide-details
        inset
        label="نمایش شماره‌ی موبایل دانشجو روی ویدیوهای این دوره (واترمارک)"
        @change="saveWatermark"
      />
      <small class="cc__wmhint">کم‌رنگ روی ویدیو، هر چند ثانیه جای تازه؛ جلوی پخش دوباره‌ی ضبط صفحه را می‌گیرد.</small>
    </section>

    <!-- ویدیوی معرفی -->
    <section class="cw__card cc__intro">
      <div class="cw__ch">
        <h3>ویدیوی معرفی</h3>
        <small>بالای صفحه‌ی دوره برای همه پخش می‌شود (بدون نیاز به خرید)</small>
      </div>
      <div class="cc__introrow">
        <div class="cc__body">
          <template v-if="introQ">
            <div class="cc__bar"><i :style="{ width: pct(introQ) + '%' }" /></div>
            <small>{{ introQ.state === 'error' ? introQ.error : 'در حال آپلود ' + fa(pct(introQ)) + '٪' }}</small>
            <v-btn v-if="introQ.state === 'error'" x-small text color="#0f6b52" @click="resume(introQ)"
              >ادامه‌ی آپلود</v-btn
            >
          </template>
          <template v-else-if="cur.intro.upload && cur.intro.upload.status !== 'ready'">
            <span class="cc__st" :class="cur.intro.upload.status">{{ statusText(cur.intro.upload) }}</span>
            <div v-if="cur.intro.upload.error" class="cc__err">{{ cur.intro.upload.error }}</div>
            <v-btn
              v-if="cur.intro.upload.status === 'failed'"
              x-small
              text
              color="#0f6b52"
              @click="retry(cur.intro.upload)"
            >
              دوباره امتحان کن
            </v-btn>
          </template>
          <template v-else-if="cur.intro.uuid">
            <span class="cc__st ready">ویدیوی معرفی دارد</span>
            <small v-if="cur.intro.upload">{{ cur.intro.upload.name }}</small>
          </template>
          <span v-else class="cc__warn">هنوز ویدیوی معرفی ندارد</span>
        </div>
        <v-btn depressed rounded small :disabled="!!introQ" @click="$refs.intro.click()">
          <v-icon left small>mdi-upload</v-icon>{{ cur.intro.uuid ? 'عوض کردن ویدیوی معرفی' : 'آپلود ویدیوی معرفی' }}
        </v-btn>
        <input ref="intro" type="file" accept="video/*,.mkv,.mov" hidden @change="onPickIntro" />
      </div>
    </section>

    <!-- افزودن فصل موجود -->
    <v-dialog v-model="attachDialog" max-width="520">
      <v-card class="pa-4">
        <h3 class="mb-3">افزودن فصلی که قبلاً ساخته شده</h3>
        <v-text-field
          v-model="seasonQ"
          autofocus
          dense
          hide-details
          outlined
          placeholder="جستجوی اسم فصل"
          @input="searchSeasons"
        />
        <v-list dense class="mt-2" max-height="360" style="overflow: auto">
          <v-list-item v-for="s in seasonResults" :key="'r' + s.id" @click="attach(s)">
            <v-list-item-content>
              <v-list-item-title>{{ s.title }}</v-list-item-title>
              <v-list-item-subtitle>
                {{ fa(s.items) }} درس<template v-if="s.courses.length"> · در: {{ s.courses.join('، ') }}</template>
              </v-list-item-subtitle>
            </v-list-item-content>
          </v-list-item>
          <p v-if="!seasonResults.length" class="cc__empty">فصلی پیدا نشد.</p>
        </v-list>
      </v-card>
    </v-dialog>
    <!-- افزودن ویدیوی قبلی به یک فصل -->
    <v-dialog v-model="oldDialog" max-width="600">
      <v-card class="pa-4">
        <h3 class="mb-1">افزودن ویدیوی قبلی</h3>
        <p class="cc__hint mb-3">
          به «{{ oldSeason !== null && cur.seasons[oldSeason] ? cur.seasons[oldSeason].title : '' }}» · همه‌ی ویدیوهای
          آپلودشده (قدیمی و جدید). اسم یا شماره‌ی ویدیو را بنویسید.
        </p>
        <v-text-field
          v-model="oldQ"
          autofocus
          dense
          hide-details
          outlined
          placeholder="جستجوی اسم ویدیو"
          @input="searchOld"
        />
        <v-list dense class="mt-2" max-height="400" style="overflow: auto">
          <v-list-item
            v-for="v in oldResults"
            :key="'o' + v.id"
            :disabled="inOldSeason(v.id) || !v.ready"
            @click="addOld(v)"
          >
            <v-list-item-content>
              <v-list-item-title>{{ v.title }}</v-list-item-title>
              <v-list-item-subtitle>
                <span>#{{ v.id }}</span>
                <span v-if="v.duration"> · {{ clock(v.duration) }}</span>
                <span v-if="v.courses.length"> · در: {{ v.courses.join('، ') }}</span>
                <span v-else-if="v.seasons.length"> · فصل: {{ v.seasons.join('، ') }}</span>
                <span v-else> · بدون فصل</span>
                <span v-if="!v.published" class="cc__warn"> · منتشر نشده</span>
                <span v-if="!v.ready" class="cc__warn"> · هنوز آماده نیست</span>
              </v-list-item-subtitle>
            </v-list-item-content>
            <v-list-item-action>
              <v-chip v-if="inOldSeason(v.id)" x-small>در همین فصل</v-chip>
              <v-chip v-else-if="v.in_course" x-small outlined>در این دوره هست</v-chip>
              <v-icon v-else small>mdi-plus</v-icon>
            </v-list-item-action>
          </v-list-item>
          <p v-if="!oldResults.length && !oldLoading" class="cc__empty">ویدیویی پیدا نشد.</p>
        </v-list>
        <div class="text-left mt-2">
          <v-btn small depressed rounded @click="oldDialog = false">تمام</v-btn>
        </div>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import { COURSE_CURRICULUM, CURRICULUM, VIDEO_UPLOAD } from '~/api';
import EditableTitle from './CwEditableTitle.vue';

const ACTIVE = ['uploading', 'queued', 'processing', 'sending'];
const TYPE_FA = { exam: 'امتحان', reading: 'مطالعه', survey: 'نظرسنجی', live: 'کلاس زنده', video: 'ویدیو' };

export default {
  name: 'CwCurriculum',
  components: { EditableTitle },
  props: { courseId: { type: [String, Number], required: true } },
  data: () => ({
    TYPE_FA,
    cur: { seasons: [], tray: [], intro: { uuid: null, upload: null }, format: 'mp4', watermark: false },
    wmBusy: false,
    loading: false,
    allTray: false,
    queue: [],
    introQ: null,
    uploading: false,
    dragFile: false,
    drag: null,
    dropTarget: null,
    dropIndex: null,
    poll: null,
    saveTimer: null,
    attachDialog: false,
    seasonQ: '',
    seasonResults: [],
    searchTimer: null,
    oldDialog: false,
    oldSeason: null,
    oldQ: '',
    oldResults: [],
    oldLoading: false
  }),
  computed: {
    busy() {
      return this.uploading || this.queue.length > 0 || !!this.introQ;
    },
    processing() {
      const ups = [...this.cur.tray, ...this.cur.seasons.flatMap((s) => s.items.map((i) => i.upload).filter(Boolean))];
      if (this.cur.intro.upload) ups.push(this.cur.intro.upload);
      return ups.some((u) => ACTIVE.includes(u.status) && u.status !== 'uploading');
    }
  },
  watch: {
    processing: {
      handler(v) {
        clearInterval(this.poll);
        if (v) this.poll = setInterval(() => this.load(true), 5000);
      }
    },
    attachDialog(v) {
      if (v) this.searchSeasons();
    }
  },
  mounted() {
    this.load();
    window.addEventListener('beforeunload', this.beforeUnload);
  },
  beforeDestroy() {
    clearInterval(this.poll);
    window.removeEventListener('beforeunload', this.beforeUnload);
  },
  methods: {
    fa(n) {
      return Number(n || 0).toLocaleString('fa-IR');
    },
    mb(b) {
      const m = b / 1048576;
      return m >= 1024 ? `${(m / 1024).toFixed(1)} گیگ` : `${Math.round(m)} مگ`;
    },
    clock(sec) {
      const s = Math.round(sec);
      const h = Math.floor(s / 3600);
      const m = Math.floor((s % 3600) / 60);
      const r = String(s % 60).padStart(2, '0');
      return h ? `${h}:${String(m).padStart(2, '0')}:${r}` : `${m}:${r}`;
    },
    pct(q) {
      return q.size ? Math.floor((q.sent / q.size) * 100) : 0;
    },
    statusText(u) {
      switch (u.status) {
        case 'uploading':
          return 'آپلود نیمه‌کاره';
        case 'queued':
          return 'در صف آماده‌سازی';
        case 'processing':
          return `در حال آماده‌سازی ${this.fa(u.progress)}٪`;
        case 'sending':
          return `ارسال به هاست دانلود ${this.fa(u.progress)}٪`;
        case 'ready':
          return 'آماده';
        case 'failed':
          return 'خطا';
      }
      return u.status;
    },
    msg(e, fallback = 'کار انجام نشد') {
      const d = (e && e.response && e.response.data) || {};
      if (d.message) return d.message;
      const v = d.meta && d.meta.validation_error;
      if (v) return Object.values(v).flat()[0];
      return (d.meta && d.meta.error_message) || fallback;
    },
    fail(e, fallback) {
      this.$toast.error(this.msg(e, fallback), { duration: 5000 });
    },
    beforeUnload(e) {
      if (!this.busy) return;
      e.preventDefault();
      e.returnValue = '';
    },

    async load(silent) {
      if (!silent) this.loading = true;
      try {
        const { data } = await this.$axios.$get(COURSE_CURRICULUM(this.courseId), {
          params: { all: this.allTray ? 1 : 0 }
        });
        this.apply(data);
      } catch (e) {
        if (!silent) this.fail(e, 'سرفصل‌ها بارگذاری نشد');
      }
      this.loading = false;
    },
    apply(data) {
      const hadIntro = this.cur.intro.uuid;
      this.cur = data;
      this.$emit(
        'seasons',
        data.seasons.map((s, i) => ({ season_id: s.id, order: i + 1 }))
      );
      if (data.intro.uuid && data.intro.uuid !== hadIntro) this.$emit('intro', data.intro.uuid);
    },

    // ---------- آپلود ----------
    onFileOver(e) {
      if (e.dataTransfer && [...e.dataTransfer.types].includes('Files')) this.dragFile = true;
    },
    onFileDrop(e) {
      this.dragFile = false;
      this.addFiles(e.dataTransfer ? e.dataTransfer.files : []);
    },
    onPick(e) {
      this.addFiles(e.target.files);
      e.target.value = '';
    },
    onPickIntro(e) {
      const f = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!f) return;
      this.introQ = {
        key: 'intro' + Date.now(),
        file: f,
        name: f.name,
        size: f.size,
        sent: 0,
        state: 'waiting',
        kind: 'intro'
      };
      this.pump();
    },
    addFiles(list) {
      for (const f of [...list]) {
        if (!/^video\//.test(f.type) && !/\.(mp4|mov|mkv|m4v|webm|avi)$/i.test(f.name)) {
          this.$toast.error(`«${f.name}» ویدیو نیست`);
          continue;
        }
        if (this.queue.some((q) => q.name === f.name && q.size === f.size)) continue;
        this.queue.push({
          key: f.name + f.size + Date.now(),
          file: f,
          name: f.name,
          size: f.size,
          sent: 0,
          state: 'waiting',
          kind: 'lesson'
        });
      }
      this.pump();
    },
    dropQueued(q) {
      this.queue = this.queue.filter((x) => x !== q);
    },
    resume(q) {
      q.state = 'waiting';
      q.error = '';
      this.pump();
    },
    async pump() {
      if (this.uploading) return;
      const next = [this.introQ, ...this.queue].find((q) => q && q.state === 'waiting');
      if (!next) return;
      this.uploading = true;
      try {
        await this.send(next);
        if (next === this.introQ) this.introQ = null;
        else this.queue = this.queue.filter((x) => x !== next);
        await this.load(true);
      } catch (e) {
        next.state = 'error';
        next.error = this.msg(e, 'آپلود قطع شد');
      }
      this.uploading = false;
      this.pump();
    },
    async send(q) {
      q.state = 'uploading';
      const body = {
        name: q.name,
        size: q.size,
        kind: q.kind,
        target_type: 'course',
        target_id: Number(this.courseId)
      };
      let { data: up } = await this.$axios.$post(VIDEO_UPLOAD(), body);
      q.sent = up.received;
      let chunk = up.chunk_size || 4 * 1048576;
      let tries = 0;
      while (up.status === 'uploading' && up.received < q.size) {
        const end = Math.min(q.size, up.received + chunk);
        const base = up.received;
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
          if (st === 409 && e.response.data && e.response.data.data) {
            up = e.response.data.data; // سرور جای ادامه را می‌گوید
          } else if (st === 413 && chunk > 262144) {
            chunk = Math.floor(chunk / 2); // تکه برای سرور بزرگ است
          } else if (!st || st >= 500 || st === 408) {
            if (++tries > 6) throw e;
            await new Promise((r) => setTimeout(r, Math.min(30000, 1000 * 2 ** tries)));
          } else {
            throw e;
          }
          q.sent = up.received;
        }
      }
    },
    async saveWatermark(on) {
      this.wmBusy = true;
      try {
        await this.$axios.$put(COURSE_CURRICULUM(this.courseId).replace('/curriculum', '/watermark'), { on });
        this.$toast.success(on ? 'واترمارک روشن شد.' : 'واترمارک خاموش شد.');
      } catch (e) {
        this.cur.watermark = !on;
      } finally {
        this.wmBusy = false;
      }
    },
    async retry(u) {
      try {
        await this.$axios.$post(VIDEO_UPLOAD(`${u.id}/retry`));
        await this.load(true);
      } catch (e) {
        this.fail(e);
      }
    },
    async removeUpload(v) {
      if (!confirm(`«${v.title || v.name}» برای همیشه حذف شود؟ (از هاست دانلود هم پاک می‌شود)`)) return;
      try {
        await this.$axios.$delete(VIDEO_UPLOAD(v.id));
        await this.load(true);
      } catch (e) {
        this.fail(e);
      }
    },

    // ---------- اسم و رایگان ----------
    async renameVideo(id, title, item) {
      try {
        await this.$axios.$patch(CURRICULUM(`video/${id}`), { title });
        if (item) item.title = title;
        else {
          const t = this.cur.tray.find((x) => x.video_id === id);
          if (t) t.title = title;
        }
      } catch (e) {
        this.fail(e);
      }
    },
    async setFree(it, v) {
      try {
        await this.$axios.$patch(CURRICULUM(`video/${it.id}`), { is_free: !!v });
        it.is_free = !!v;
      } catch (e) {
        this.fail(e);
      }
    },
    async renameSeason(s, title) {
      try {
        await this.$axios.$patch(CURRICULUM(`season/${s.id}`), { title });
        s.title = title;
      } catch (e) {
        this.fail(e);
      }
    },

    // ---------- فصل‌ها ----------
    async newSeason() {
      const title = (
        prompt('اسم فصل جدید:', `فصل ${(this.cur.seasons.length + 1).toLocaleString('fa-IR')}`) || ''
      ).trim();
      if (!title) return;
      try {
        const { data } = await this.$axios.$post(COURSE_CURRICULUM(this.courseId, '/season'), { title });
        this.apply(data);
      } catch (e) {
        this.fail(e);
      }
    },
    searchSeasons() {
      clearTimeout(this.searchTimer);
      this.searchTimer = setTimeout(async () => {
        try {
          const { data } = await this.$axios.$get(CURRICULUM('seasons'), { params: { q: this.seasonQ } });
          const mine = this.cur.seasons.map((s) => s.id);
          this.seasonResults = data.filter((s) => !mine.includes(s.id));
        } catch (e) {
          this.fail(e);
        }
      }, 250);
    },
    openOld(si) {
      this.oldSeason = si;
      this.oldDialog = true;
      this.searchOld();
    },
    inOldSeason(id) {
      const s = this.cur.seasons[this.oldSeason];
      return !!s && s.items.some((it) => it.type === 'video' && it.id === id);
    },
    searchOld() {
      clearTimeout(this.searchTimer);
      this.oldLoading = true;
      this.searchTimer = setTimeout(async () => {
        try {
          const { data } = await this.$axios.$get(CURRICULUM('videos'), {
            params: { q: this.oldQ, course: this.courseId }
          });
          this.oldResults = data;
        } catch (e) {
          this.fail(e);
        }
        this.oldLoading = false;
      }, 250);
    },
    addOld(v) {
      const s = this.cur.seasons[this.oldSeason];
      if (!s || this.inOldSeason(v.id)) return;
      if (v.in_course && !confirm(`«${v.title}» در فصل دیگری از همین دوره هست. باز هم اضافه شود؟`)) return;
      s.items.push({
        type: 'video',
        id: v.id,
        title: v.title,
        is_free: v.is_free,
        duration: v.duration,
        published: v.published,
        upload: null
      });
      v.in_course = true;
      this.save();
      this.$toast.success('به فصل اضافه شد');
    },
    async attach(s) {
      try {
        const { data } = await this.$axios.$post(COURSE_CURRICULUM(this.courseId, `/season/${s.id}`));
        this.apply(data);
        this.attachDialog = false;
      } catch (e) {
        this.fail(e);
      }
    },
    async detach(s) {
      const extra = s.shared ? ' (در دوره‌های دیگر می‌ماند)' : ' (خود فصل و ویدیوهایش پاک نمی‌شوند)';
      if (!confirm(`فصل «${s.title}» از این دوره برداشته شود؟${extra}`)) return;
      try {
        const { data } = await this.$axios.$delete(COURSE_CURRICULUM(this.courseId, `/season/${s.id}`));
        this.apply(data);
      } catch (e) {
        this.fail(e);
      }
    },
    moveSeason(i, d) {
      const list = this.cur.seasons;
      list.splice(i + d, 0, list.splice(i, 1)[0]);
      this.save();
    },
    moveToSeason(trayIndex, si) {
      const v = this.cur.tray[trayIndex];
      this.cur.seasons[si].items.push({
        type: 'video',
        id: v.video_id,
        title: v.title,
        is_free: v.is_free,
        duration: v.duration,
        published: v.status === 'ready',
        upload: v
      });
      this.cur.tray.splice(trayIndex, 1);
      this.save();
    },

    // ---------- کشیدن و رها کردن ----------
    startDrag(d, e) {
      this.drag = d;
      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', 'lesson');
      }
    },
    endDrag() {
      this.drag = null;
      this.dropTarget = null;
      this.dropIndex = null;
    },
    canEnter(si) {
      if (!this.drag) return false;
      if (this.drag.from === 'tray') return true;
      return this.drag.type === 'video' || this.drag.from === si; // غیر از ویدیو فقط داخل همان فصل
    },
    overSeason(si) {
      if (!this.canEnter(si)) return;
      this.dropTarget = si;
      if (this.dropIndex === null || this.dropTarget !== si) this.dropIndex = this.cur.seasons[si].items.length;
    },
    overItem(si, ii) {
      if (!this.canEnter(si)) return;
      this.dropTarget = si;
      this.dropIndex = ii;
    },
    overTray() {
      if (this.drag && this.drag.from !== 'tray' && this.drag.type === 'video') this.dropTarget = 'tray';
    },
    dropOnSeason(si) {
      const d = this.drag;
      if (!d || !this.canEnter(si)) return this.endDrag();
      const items = this.cur.seasons[si].items;
      let at = this.dropIndex === null ? items.length : this.dropIndex;
      let item;
      if (d.from === 'tray') {
        const v = this.cur.tray[d.index];
        if (!v) return this.endDrag();
        item = {
          type: 'video',
          id: v.video_id,
          title: v.title,
          is_free: v.is_free,
          duration: v.duration,
          published: v.status === 'ready',
          upload: v
        };
        this.cur.tray.splice(d.index, 1);
      } else {
        const src = this.cur.seasons[d.from].items;
        item = src.splice(d.index, 1)[0];
        if (d.from === si && d.index < at) at--;
        if (item.type === 'video' && items.some((x) => x.type === 'video' && x.id === item.id)) {
          src.splice(d.index, 0, item); // همین ویدیو در فصل مقصد هست
          return this.endDrag();
        }
      }
      items.splice(at, 0, item);
      this.endDrag();
      this.save();
    },
    dropOnTray() {
      const d = this.drag;
      if (d && d.from !== 'tray' && d.type === 'video') {
        this.cur.seasons[d.from].items.splice(d.index, 1);
        this.save(true);
      }
      this.endDrag();
    },
    save(reload) {
      clearTimeout(this.saveTimer);
      this.saveTimer = setTimeout(
        async () => {
          const seasons = this.cur.seasons.map((s) => ({
            id: s.id,
            items: s.items.map((i) => ({ type: i.type, id: i.id }))
          }));
          try {
            const { data } = await this.$axios.$put(
              COURSE_CURRICULUM(this.courseId),
              { seasons },
              { params: { all: this.allTray ? 1 : 0 } }
            );
            this.apply(data);
            this.$toast.success('ذخیره شد', { duration: 1500 });
          } catch (e) {
            this.fail(e, 'ذخیره نشد');
            this.load(true);
          }
        },
        reload ? 0 : 400
      );
    }
  }
};
</script>

<style lang="scss" scoped>
@import '~/assets/scss/workspace';

.cc {
  display: grid;
  gap: 16px;
  &__drop {
    border-style: dashed;
    border-width: 1.5px;
    transition: background 0.15s;
    &.over {
      background: #eefaf5;
      border-color: $amz-emerald;
    }
  }
  &__dropin {
    display: flex;
    align-items: center;
    gap: 14px;
    flex-wrap: wrap;
    > div {
      flex: 1;
      min-width: 220px;
      display: grid;
    }
    small {
      color: $amz-mute;
    }
  }
  &__queue {
    margin-top: 14px;
    display: grid;
    gap: 10px;
  }
  &__q {
    display: grid;
    gap: 4px;
  }
  &__qn {
    display: flex;
    gap: 8px;
    align-items: baseline;
    small {
      color: $amz-mute;
    }
  }
  &__qs {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    color: $amz-mute;
  }
  &__name {
    font-weight: 600;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  &__bar {
    height: 6px;
    background: $amz-stone;
    border-radius: 6px;
    overflow: hidden;
    i {
      display: block;
      height: 100%;
      background: $amz-mint;
      transition: width 0.3s;
    }
  }
  &__note {
    font-size: 12px;
    color: $amz-mute;
    margin: 4px 0 0;
  }
  &__cols {
    display: grid;
    grid-template-columns: minmax(0, 360px) minmax(0, 1fr);
    gap: 16px;
    align-items: start;
    @media (max-width: 960px) {
      grid-template-columns: minmax(0, 1fr);
    }
  }
  &__tray {
    position: sticky;
    top: 80px;
    &.target {
      background: #fff8ec;
    }
  }
  &__seasons {
    display: grid;
    gap: 12px;
  }
  &__sbar {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    h3 {
      font-size: 16px;
    }
  }
  &__season.target {
    border-color: $amz-emerald;
    background: #f6fdfa;
  }
  &__shead {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 8px;
  }
  &__sno,
  &__ino {
    min-width: 22px;
    height: 22px;
    border-radius: 50%;
    background: $amz-paper;
    border: 1px solid $amz-stone;
    font-size: 11.5px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  &__sno {
    background: $amz-ink;
    color: #fff;
    border: 0;
  }
  &__count,
  &__shared {
    color: $amz-mute;
  }
  &__shared {
    background: #fff4dc;
    color: $amz-amber-dark;
    border-radius: 20px;
    padding: 0 8px;
  }
  &__item {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 6px;
    border-top: 1px solid $amz-stone;
    background: #fff;
    cursor: grab;
    &.before {
      box-shadow: inset 0 2px 0 $amz-emerald;
    }
  }
  &__grip {
    color: #bbb !important;
  }
  &__body {
    flex: 1;
    min-width: 0;
  }
  &__meta {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    font-size: 12px;
    color: $amz-mute;
  }
  &__st {
    font-size: 11.5px;
    border-radius: 20px;
    padding: 0 8px;
    background: $amz-paper;
    border: 1px solid $amz-stone;
    &.ready {
      background: #e7f8f1;
      border-color: #bfe9d8;
      color: $amz-emerald;
    }
    &.processing,
    &.sending,
    &.queued {
      background: #fff4dc;
      border-color: #f4dfae;
      color: $amz-amber-dark;
    }
    &.failed,
    &.uploading {
      background: #fdecea;
      border-color: #f5c6c0;
      color: #b3261e;
    }
  }
  &__tag {
    background: $amz-paper;
    border-radius: 4px;
    padding: 0 6px;
  }
  &__other {
    color: $amz-mute;
  }
  &__hint {
    font-size: 12px;
    color: #6b6b6b;
    line-height: 1.8;
  }
  &__oldbtn {
    color: #444 !important;
    letter-spacing: 0;
  }
  &__warn {
    color: $amz-amber-dark;
  }
  &__err {
    color: #b3261e;
    font-size: 12px;
  }
  &__empty {
    color: $amz-mute;
    font-size: 13px;
    margin: 6px 0;
    &.small {
      border: 1px dashed $amz-stone;
      border-radius: 8px;
      padding: 10px;
      text-align: center;
    }
  }
  &__free {
    flex: 0 0 auto;
    ::v-deep label {
      font-size: 12px;
    }
  }
  &__introrow {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
  }
  ::v-deep .cc__title {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    max-width: 100%;
    &.strong {
      font-weight: 700;
      font-size: 15px;
    }
    > span {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
  ::v-deep .cc__pen {
    color: #999;
    font-size: 13px;
    padding: 0 4px;
    &:hover {
      color: $amz-emerald;
    }
  }
  ::v-deep .cc__inp {
    border: 1px solid $amz-emerald;
    border-radius: 6px;
    padding: 2px 8px;
    min-width: 220px;
    outline: none;
  }
}
.cc__wmhint {
  display: block;
  color: #8a8a8a;
  margin-top: 4px;
}
</style>
