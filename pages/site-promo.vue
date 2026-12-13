<template>
  <v-card class="sp pa-2 pa-md-4 rounded-xl mh-screen" flat>
    <div class="d-flex align-center flex-wrap mb-4 px-2">
      <div>
        <h2 class="mb-1">نوار بالای سایت</h2>
        <div class="caption grey--text">
          نوار رویداد بالای همه‌ی صفحه‌ها، با یا بدون شمارنده. بعد از «پایان» خودکار پنهان می‌شود.
        </div>
      </div>
      <v-spacer />
      <v-btn :href="siteBase + '/?preview=1'" class="ml-2" depressed outlined rounded target="_blank">
        <v-icon small>mdi-open-in-new</v-icon><span class="mr-1">دیدن در سایت</span>
      </v-btn>
      <v-btn :loading="saving" color="black" dark depressed rounded @click="save">
        <v-icon small>mdi-content-save</v-icon><span class="mr-1">ذخیره</span>
      </v-btn>
    </div>

    <v-alert v-if="!saved" class="mb-4" dense outlined type="info">
      هنوز چیزی ذخیره نشده؛ این نوار فعلی سایت است. با «ذخیره» از پنل کنترل می‌شود.
    </v-alert>

    <v-card :loading="loading" class="rounded-xl pa-5" outlined>
      <div class="d-flex align-center mb-4">
        <v-switch v-model="m.enabled" class="mt-0 pt-0" color="black" hide-details inset label="نوار روشن باشد" />
        <v-chip :color="status.color" class="mr-3" small text-color="white">{{ status.text }}</v-chip>
        <v-spacer />
        <v-switch
          v-model="m.show_clock"
          class="mt-0 pt-0"
          color="black"
          hide-details
          inset
          label="شمارنده‌ی معکوس نشان داده شود"
        />
      </div>

      <v-row>
        <v-col cols="12" md="7">
          <v-row dense>
            <v-col cols="12"><v-text-field v-model="m.title" dense label="عنوان *" outlined /></v-col>
            <v-col cols="12" sm="6"
              ><v-text-field v-model="m.edition" dense label="زیرعنوان (مثلاً ادیشن حبرات)" outlined
            /></v-col>
            <v-col cols="12" sm="6"
              ><v-text-field v-model="m.dates" dense label="تاریخ برگزاری (متن، مثلاً ۲۶ و ۲۷ آذر)" outlined
            /></v-col>
            <v-col v-if="m.show_clock" cols="12" sm="6"
              ><v-text-field v-model="m.clock_label" dense label="متن کنار شمارنده" outlined
            /></v-col>
            <v-col cols="12" sm="6"><v-text-field v-model="m.button" dense label="متن دکمه" outlined /></v-col>
            <v-col cols="12">
              <v-text-field
                v-model="m.url"
                class="latin"
                dense
                hint="کل نوار به این لینک می‌رود"
                label="لینک"
                outlined
                persistent-hint
              />
            </v-col>
          </v-row>
          <MediaInput
            v-model="m.logo"
            :site-base="siteBase"
            :upload-url="mediaUrl"
            class="mt-3"
            label="لوگوی رویداد (اختیاری)"
          />

          <h4 class="mt-4 mb-2">زمان نمایش</h4>
          <v-row dense>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="m.starts_at"
                class="latin"
                clearable
                dense
                label="شروع نمایش (اختیاری)"
                outlined
                type="datetime-local"
              />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="m.ends_at"
                class="latin"
                dense
                :hint="
                  m.show_clock
                    ? 'شمارنده تا این لحظه می‌شمارد؛ بعدش نوار پنهان می‌شود'
                    : 'بعد از این لحظه نوار پنهان می‌شود؛ خالی = تا وقتی خاموشش کنید'
                "
                :label="m.show_clock ? 'پایان *' : 'پایان (اختیاری)'"
                outlined
                persistent-hint
                type="datetime-local"
              />
            </v-col>
          </v-row>
          <div class="caption grey--text mt-1">زمان‌ها به وقت تهران است.</div>
        </v-col>

        <v-col cols="12" md="5">
          <div class="caption grey--text mb-2">پیش‌نمایش</div>
          <div :class="{ off: !m.enabled }" class="sp-prev">
            <img v-if="m.logo" :src="img(m.logo)" alt="" class="sp-prev__logo" />
            <div class="sp-prev__t">
              <b>{{ m.title || 'عنوان' }}</b>
              <span>{{ [m.edition, m.dates].filter((x) => x).join(' · ') }}</span>
            </div>
            <div v-if="m.show_clock" class="sp-prev__clock">
              <small>{{ m.clock_label }}</small>
              <span>۰۳ : ۰۶ : ۴۳</span>
            </div>
            <span v-if="m.button" class="sp-prev__btn">{{ m.button }}</span>
          </div>
        </v-col>
      </v-row>
    </v-card>
  </v-card>
</template>

<script>
import MediaInput from '~/components/in-person/MediaInput';
import { SITE_PROMO, SITE_MEDIA } from '~/api';
import { PROMO_DEFAULTS, SITE_BASE, toLocal } from '~/utils/site-home';

export default {
  components: { MediaInput },
  data: () => ({
    loading: false,
    saving: false,
    saved: false,
    m: { ...PROMO_DEFAULTS },
    siteBase: SITE_BASE,
    mediaUrl: SITE_MEDIA()
  }),
  head: () => ({ title: 'نوار بالای سایت' }),
  computed: {
    status() {
      const now = Date.now();
      const m = this.m;
      if (!m.enabled) return { text: 'خاموش', color: 'grey' };
      if (m.show_clock && !m.ends_at) return { text: 'زمان پایان لازم است', color: 'grey darken-1' };
      if (m.ends_at && new Date(m.ends_at).getTime() < now) return { text: 'تمام شده', color: 'grey darken-1' };
      if (m.starts_at && new Date(m.starts_at).getTime() > now) return { text: 'زمان‌بندی‌شده', color: 'blue-grey' };
      return { text: 'در حال نمایش', color: 'teal darken-2' };
    }
  },
  mounted() {
    this.fetch();
  },
  methods: {
    img(p) {
      if (!p || /^https?:\/\//.test(p)) return p;
      if (p.startsWith('/')) return SITE_BASE + p;
      return this.$axios.defaults.baseURL.replace(/\/api.*$/, '') + '/storage/' + p;
    },
    async fetch() {
      this.loading = true;
      try {
        const { data } = await this.$axios.$get(SITE_PROMO());
        this.saved = !!data.saved;
        const v = this.saved ? data.value || {} : PROMO_DEFAULTS;
        this.m = {
          ...PROMO_DEFAULTS,
          ...v,
          logo: v.logo || '',
          starts_at: toLocal(v.starts_at),
          ends_at: toLocal(v.ends_at)
        };
        delete this.m.logo_url;
      } catch (e) {
        this.errorHandler(e);
      }
      this.loading = false;
    },
    async save() {
      if (this.m.enabled && (!this.m.title || (this.m.show_clock && !this.m.ends_at))) {
        return this.$toast.error('برای نوار روشن عنوان لازم است، و با شمارنده زمان پایان هم');
      }
      this.saving = true;
      try {
        await this.$axios.$put(SITE_PROMO(), { ...this.m, logo: this.m.logo || null });
        this.$toast.success('ذخیره شد؛ تا یکی دو دقیقه‌ی دیگر روی سایت دیده می‌شود');
        await this.fetch();
      } catch (e) {
        this.errorHandler(e);
      }
      this.saving = false;
    }
  }
};
</script>

<style scoped>
.sp-prev {
  display: flex;
  align-items: center;
  gap: 12px;
  background: #414143;
  color: #fff;
  border-radius: 12px;
  padding: 12px 14px;
}
.sp-prev.off {
  opacity: 0.4;
}
.sp-prev__logo {
  height: 30px;
  width: auto;
}
.sp-prev__t {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.sp-prev__t b {
  font-size: 14px;
}
.sp-prev__t span {
  font-size: 11px;
  opacity: 0.75;
}
.sp-prev__clock {
  text-align: center;
  font-size: 13px;
  white-space: nowrap;
}
.sp-prev__clock small {
  display: block;
  font-size: 10px;
  opacity: 0.7;
}
.sp-prev__btn {
  background: #f15a29;
  color: #fff;
  border-radius: 999px;
  padding: 6px 12px;
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
}
</style>
