<template>
  <div class="db">
    <div class="db__hi">
      <h1>سلام، {{ firstName }}</h1>
      <p>{{ Date.now() | persianDate }} · وضعیت امروز سایت و کارهایی که مانده</p>
    </div>

    <div class="db__kpis">
      <nuxt-link v-for="k in kpis" :key="k.t" :to="k.to" class="db__kpi">
        <small>{{ k.t }}</small>
        <b v-if="k.v != null">{{ k.v }}</b>
        <b v-else class="db__sk" />
        <span>{{ k.s }}</span>
      </nuxt-link>
    </div>

    <div class="db__two">
      <section class="db__card">
        <div class="db__ch">
          <h3>نقشه‌ی سایت</h3>
          <small>روی هر قسمت بزن تا به جایی از پنل بروی که آن را عوض می‌کند</small>
        </div>
        <div class="db__map">
          <div v-for="pg in siteMap" :key="pg.title" class="db__pg">
            <div class="db__pgsk">
              <SiteSketch :hl="hover[pg.title] ? [hover[pg.title]] : []" :scale="0.55" :sketch="pg.sketch" />
            </div>
            <div class="db__pgt">
              <b>{{ pg.title }}</b>
              <nuxt-link
                v-for="p in pg.parts"
                :key="p.t"
                :to="p.to"
                class="db__part"
                @mouseenter.native="$set(hover, pg.title, p.k)"
                @mouseleave.native="$set(hover, pg.title, '')"
              >
                <span>{{ p.t }}</span>
                <v-icon x-small>mdi-chevron-left</v-icon>
              </nuxt-link>
            </div>
          </div>
        </div>
      </section>

      <div class="db__side">
        <section class="db__card">
          <div class="db__ch">
            <h3>کارهای مانده</h3>
            <span v-if="!loading && todos.length" class="db__chip">{{ fa(todos.length) }} مورد</span>
          </div>
          <div v-if="loading" class="db__cb"><v-progress-linear color="black" indeterminate rounded /></div>
          <ul v-else-if="todos.length" class="db__todo">
            <li v-for="t in todos" :key="t.text" :class="'is-' + (t.kind || 'warn')">
              <span class="db__ic">{{ t.kind === 'info' ? 'i' : '!' }}</span>
              <span class="db__tt">{{ t.text }}</span>
              <nuxt-link :to="t.to">{{ t.kind === 'info' ? 'ببین' : 'درست کن' }}</nuxt-link>
            </li>
          </ul>
          <div v-else class="db__ok">
            <v-icon color="#0f6b52">mdi-check-circle-outline</v-icon>
            همه‌چیز مرتب است
          </div>
        </section>

        <section class="db__card">
          <div class="db__ch"><h3>میان‌برها</h3></div>
          <div class="db__cb db__quick">
            <nuxt-link v-for="q in quick" :key="q.t" :to="q.to">
              <v-icon x-small>mdi-plus</v-icon>
              {{ q.t }}
            </nuxt-link>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<script>
import SiteSketch from '~/components/panel/SiteSketch';
import { SITE_MAP } from '~/utils/panel-menu';
import { SALES, IN_PERSON, CONTACT, SITE_HOME, SITE_TOPICS, PACKAGE } from '~/api';
import { COURSE } from '~/api/course';

const ymd = (d) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tehran' }).format(d);
const OPEN = ['open', 'few', 'early', 'pre', 'next'];

export default {
  components: { SiteSketch },
  data: () => ({
    siteMap: SITE_MAP,
    hover: {},
    loading: true,
    sales: null,
    classes: null,
    courses: null,
    packages: null,
    contacts: 0,
    paths: null,
    topicItems: null,
    quick: [
      { t: 'دوره‌ی تازه', to: '/course' },
      { t: 'کلاس حضوری', to: '/in-person' },
      { t: 'فرم', to: '/form' },
      { t: 'کد تخفیف', to: '/discount' },
      { t: 'لینک‌ها و utm', to: '/utm' }
    ]
  }),
  head: () => ({ title: 'پیشخوان' }),
  computed: {
    firstName() {
      const u = this.$auth.user || {};
      return u.first_name || (u.name || '').split(' ')[0] || 'مدیر آموزال';
    },
    live() {
      return (this.classes || []).filter((c) => c.published !== false && c.state.key !== 'done');
    },
    open() {
      return this.live.filter((c) => OPEN.includes(c.state.key));
    },
    kpis() {
      const s = this.sales;
      const c = this.classes;
      return [
        {
          t: 'فروش امروز',
          v: s ? this.money(s.sales.revenue) : null,
          s: s ? `تومان · ${this.fa(s.sales.count)} خرید موفق` : '',
          to: '/sales'
        },
        {
          t: 'لید تازه‌ی امروز',
          v: s ? this.fa(s.leads.total) : null,
          s: s ? `${this.fa(s.leads.form)} فرم · ${this.fa(s.leads.purchase)} خرید ناتمام` : '',
          to: '/sales'
        },
        {
          t: 'کلاس‌های ثبت‌نام‌باز',
          v: c ? this.fa(this.open.length) : null,
          s: c ? `${this.fa(this.open.filter((x) => x.state.key === 'few').length)} کلاس رو به تکمیل` : '',
          to: '/in-person'
        },
        {
          t: 'دوره‌های آنلاین',
          v: this.courses != null ? this.fa(this.courses) : null,
          s: this.packages != null ? `${this.fa(this.packages)} پکیج` : '',
          to: '/course'
        }
      ];
    },
    todos() {
      const out = [];
      const noForm = this.live.filter((c) => !c.form && !c.register_url);
      if (noForm.length)
        out.push({ text: `${this.fa(noForm.length)} کلاس حضوری به فرم ثبت‌نام وصل نیست`, to: '/in-person' });
      const noTopic = this.open.filter((c) => !c.topic);
      if (noTopic.length) out.push({ text: `${this.fa(noTopic.length)} کلاس باز «موضوع» ندارد`, to: '/in-person' });
      // موضوعی که نه در «موضوع‌ها» و نه در کارت صفحه‌ی اصلی دسته‌ی آنلاین ندارد
      const homeDept = (title) => (this.paths || []).some((p) => p.department && p.title === title);
      const list = this.topicItems || this.paths;
      if (list) {
        const miss = list.filter((p) => !p.department && !homeDept(p.title));
        if (miss.length === 1) out.push({ text: `موضوع «${miss[0].title}» به دسته‌ی آنلاین وصل نیست`, to: '/topics' });
        else if (miss.length)
          out.push({ text: `${this.fa(miss.length)} موضوع به دسته‌ی آنلاین وصل نیست`, to: '/topics' });
      }
      if (this.contacts)
        out.push({ kind: 'info', text: `${this.fa(this.contacts)} پیام تماس بی‌پاسخ`, to: '/contents/contact' });
      return out;
    }
  },
  mounted() {
    const today = ymd(new Date());
    const total = (r) => (r && r.meta && r.meta.total) || (r && Array.isArray(r.data) ? r.data.length : 0);
    const jobs = [
      this.$axios.$get(SALES('summary'), { params: { from: today, to: today } }).then((r) => (this.sales = r.data)),
      this.$axios.$get(IN_PERSON()).then((r) => (this.classes = r.data || [])),
      this.$axios.$get(COURSE()).then((r) => (this.courses = total(r))),
      this.$axios.$get(PACKAGE()).then((r) => (this.packages = total(r))),
      this.$axios.$get(CONTACT('?filter[is_replied]=0')).then((r) => (this.contacts = total(r))),
      this.$axios.$get(SITE_HOME()).then((r) => {
        const home = (r.data && r.data.home) || {};
        this.paths = Array.isArray(home.paths) && home.paths.length ? home.paths : null;
      }),
      this.$axios.$get(SITE_TOPICS()).then((r) => {
        const v = r.data && r.data.saved && r.data.value;
        this.topicItems = v && Array.isArray(v.items) ? v.items : null;
      })
    ];
    Promise.allSettled(jobs).then(() => (this.loading = false));
  },
  methods: {
    fa(n) {
      return Number(n || 0)
        .toLocaleString('fa-IR')
        .replace(/٬/g, ',');
    },
    money(n) {
      return this.fa(n);
    }
  }
};
</script>

<style lang="scss" scoped>
@import '~/assets/scss/variables';

.db {
  &__hi {
    padding: 6px 4px 18px;
    h1 {
      font-size: 28px;
      font-weight: 800;
      margin: 0;
    }
    p {
      color: $amz-mute;
      margin: 2px 0 0;
      font-size: 13.5px;
    }
  }
  &__kpis {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 14px;
    margin-bottom: 18px;
  }
  &__kpi {
    background: #fff;
    border: 1px solid $amz-stone;
    border-radius: 20px;
    padding: 16px 18px;
    display: flex;
    flex-direction: column;
    gap: 2px;
    color: $amz-ink !important;
    text-decoration: none;
    transition: border-color 0.15s;
    &:hover {
      border-color: #cfc7b9;
    }
    small {
      color: $amz-mute;
      font-size: 12.5px;
    }
    b {
      font-size: 26px;
      font-weight: 800;
      line-height: 1.6;
    }
    span {
      font-size: 12px;
      color: $amz-mute;
    }
  }
  &__sk {
    display: block;
    width: 60%;
    height: 30px;
    margin: 4px 0;
    border-radius: 8px;
    background: $amz-paper;
  }
  &__two {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 340px;
    gap: 18px;
    align-items: start;
  }
  &__side {
    display: flex;
    flex-direction: column;
    gap: 18px;
  }
  &__card {
    background: #fff;
    border: 1px solid $amz-stone;
    border-radius: 20px;
    overflow: hidden;
  }
  &__ch {
    display: flex;
    align-items: baseline;
    gap: 10px;
    flex-wrap: wrap;
    padding: 16px 18px 6px;
    h3 {
      font-size: 16px;
      font-weight: 800;
      margin: 0;
    }
    small {
      color: $amz-mute;
      font-size: 12px;
    }
  }
  &__chip {
    background: #fff4dc;
    color: $amz-amber-dark;
    font-size: 11.5px;
    font-weight: 700;
    border-radius: 20px;
    padding: 1px 10px;
  }
  &__cb {
    padding: 8px 18px 18px;
  }
  &__map {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
    padding: 10px 18px 18px;
  }
  &__pg {
    display: flex;
    gap: 12px;
    border: 1px solid $amz-stone;
    border-radius: 16px;
    padding: 10px;
    background: $amz-paper;
  }
  &__pgsk {
    flex: 0 0 104px;
    ::v-deep .sk__page {
      padding: 4px;
      gap: 3px;
    }
    ::v-deep .sk__tag {
      display: none;
    }
  }
  &__pgt {
    flex: 1;
    min-width: 0;
    b {
      display: block;
      font-size: 14px;
      margin-bottom: 4px;
    }
  }
  &__part {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 3px 8px;
    border-radius: 8px;
    font-size: 12.5px;
    color: #444 !important;
    text-decoration: none;
    &:hover {
      background: #fff;
      color: $amz-ink !important;
      .v-icon {
        color: $amz-emerald !important;
      }
    }
  }
  &__todo {
    list-style: none;
    padding: 4px 12px 12px;
    margin: 0;
    li {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 6px;
      border-bottom: 1px solid $amz-paper;
      font-size: 13px;
      &:last-child {
        border-bottom: 0;
      }
      a {
        flex: none;
        font-size: 12px;
        font-weight: 700;
        color: $amz-ink !important;
        border: 1px solid $amz-stone;
        border-radius: 20px;
        padding: 1px 10px;
        text-decoration: none;
        &:hover {
          background: $amz-ink;
          color: #fff !important;
        }
      }
    }
  }
  &__ic {
    flex: none;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    font-weight: 800;
    font-size: 12px;
    background: #fff4dc;
    color: $amz-amber-dark;
  }
  .is-info &__ic {
    background: #e6f7f1;
    color: $amz-emerald;
  }
  &__tt {
    flex: 1;
  }
  &__ok {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 18px 18px;
    color: $amz-emerald;
    font-weight: 600;
  }
  &__quick {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    a {
      border: 1px solid $amz-stone;
      border-radius: 20px;
      padding: 4px 12px;
      font-size: 12.5px;
      font-weight: 600;
      color: $amz-ink !important;
      text-decoration: none;
      &:hover {
        background: $amz-paper;
      }
    }
  }
}
@media (max-width: 1263px) {
  .db__two {
    grid-template-columns: minmax(0, 1fr);
  }
  .db__side {
    order: -1;
  }
}
@media (max-width: 900px) {
  .db__kpis {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .db__map {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (max-width: 600px) {
  .db__pgsk {
    display: none;
  }
  .db__kpi b {
    font-size: 20px;
  }
  .db__hi h1 {
    font-size: 24px;
  }
}
</style>
