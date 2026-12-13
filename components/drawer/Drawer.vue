<template>
  <v-navigation-drawer
    :disable-resize-watcher="true"
    :disable-route-watcher="true"
    :mini-variant="mini"
    :mini-variant-width="76"
    :mobile-breakpoint="0"
    :width="268"
    app
    class="amz-drawer"
    right
  >
    <div class="amz-drawer__in">
      <div class="amz-brand">
        <nuxt-link class="amz-brand__logo" to="/">
          <img v-if="!mini" alt="آموزال" src="/images/logo-needle.svg" />
          <span v-else class="amz-brand__mono">آ</span>
        </nuxt-link>
        <div v-if="!mini" class="amz-brand__t">
          <b>پنل مدیریت</b>
          <small>FASHION ACADEMY</small>
        </div>
        <v-btn v-if="canMini" class="amz-brand__toggle" icon small @click="miniDrawer = !miniDrawer">
          <v-icon small>{{ mini ? 'mdi-chevron-left' : 'mdi-chevron-right' }}</v-icon>
        </v-btn>
      </div>

      <nav class="amz-nav">
        <template v-for="(sec, si) in sections">
          <div v-if="sec.title && !mini" :key="'t' + si" class="amz-nav__grp">{{ sec.title }}</div>
          <div v-else-if="sec.title" :key="'t' + si" class="amz-nav__sep" />
          <template v-for="(it, ii) in sec.items">
            <div v-if="it.children" :key="si + '-' + ii" class="amz-nav__sub">
              <button
                :class="['amz-nav__i', { open: isOpen(it) }]"
                :title="mini ? it.title : undefined"
                type="button"
                @click="toggle(it)"
              >
                <v-icon class="amz-nav__ic" small>{{ it.icon }}</v-icon>
                <span v-if="!mini" class="amz-nav__tx">{{ it.title }}</span>
                <v-icon v-if="!mini" class="amz-nav__ch" small>mdi-chevron-down</v-icon>
              </button>
              <v-expand-transition>
                <div v-show="isOpen(it) && !mini" class="amz-nav__kids">
                  <nuxt-link
                    v-for="k in it.children"
                    :key="k.path"
                    :class="['amz-nav__k', { on: active(k.path) }]"
                    :to="k.path"
                  >
                    {{ k.title }}
                  </nuxt-link>
                </div>
              </v-expand-transition>
            </div>
            <nuxt-link
              v-else
              :key="si + '-' + ii"
              :class="['amz-nav__i', { on: active(it.path) }]"
              :title="mini ? it.title : undefined"
              :to="it.path"
            >
              <v-icon class="amz-nav__ic" small>{{ it.icon }}</v-icon>
              <span v-if="!mini" class="amz-nav__tx">{{ it.title }}</span>
              <span v-if="it.badge" class="amz-nav__badge">{{ Number(it.badge).toLocaleString('fa-IR') }}</span>
            </nuxt-link>
          </template>
        </template>
      </nav>

      <div class="amz-me">
        <span class="amz-me__av">{{ initial }}</span>
        <div v-if="!mini" class="amz-me__t">
          <b>{{ userName }}</b>
          <small>{{ roleLabel }} · <a href="#" @click.prevent="$auth.logout()">خروج</a></small>
        </div>
        <v-btn v-else icon small title="خروج" @click="$auth.logout()"><v-icon small>mdi-logout</v-icon></v-btn>
      </div>
    </div>
  </v-navigation-drawer>
</template>

<script>
import { panelRole, ROLE_PAGES, MK_SEEN_KEY } from '~/utils/panel-roles';
import { MARKETING } from '~/api';

const ROLE_LABELS = { administrator: 'ادمین کامل', sales: 'فروش', marketing: 'مارکتینگ' };

// منوی ادمین کامل، گروه‌بندی‌شده مثل طرح تأییدشده. همه‌ی صفحه‌های قبلی همین‌جا هستند.
const SECTIONS = [
  {
    items: [
      { title: 'داشبورد', path: '/', icon: 'mdi-view-dashboard-outline' },
      { title: 'داشبورد فروش', path: '/sales', icon: 'mdi-chart-bar' },
      { title: 'داشبورد مارکتینگ', path: '/marketing', icon: 'mdi-chart-donut' },
      { title: 'گزارش محصول', path: '/marketing/products', icon: 'mdi-package-variant' },
      { title: 'لینک‌ساز utm', path: '/utm', icon: 'mdi-link-variant' }
    ]
  },
  {
    title: 'محتوای سایت',
    items: [
      { title: 'صفحه‌ی اصلی سایت', path: '/site-home', icon: 'mdi-home-outline' },
      { title: 'بنرهای لیست دوره‌ها', path: '/site-banners', icon: 'mdi-card-outline' },
      { title: 'نوار بالای سایت', path: '/site-promo', icon: 'mdi-timer-outline' },
      { title: 'پرسش‌های متداول', path: '/faq', icon: 'mdi-help-circle-outline' },
      {
        key: 'contents',
        title: 'سایر محتوا',
        icon: 'mdi-image-multiple-outline',
        children: [
          { title: 'اسلایدر', path: '/contents/slider' },
          { title: 'بنر', path: '/contents/banner' },
          { title: 'آلبوم‌ها', path: '/contents/album' },
          { title: 'همکاران ما', path: '/contents/partners' },
          { title: 'هم‌تیمی‌ها', path: '/contents/teams' },
          { title: 'سخن همکاران', path: '/contents/teacherQuote' },
          { title: 'تماس با ما', path: '/contents/contact' },
          { title: 'تبلیغات', path: '/advertisement' }
        ]
      }
    ]
  },
  {
    title: 'آموزش',
    items: [
      { title: 'دوره‌ها', path: '/course', icon: 'mdi-school-outline' },
      { title: 'پکیج‌ها', path: '/package', icon: 'mdi-briefcase-outline' },
      { title: 'کلاس‌های حضوری', path: '/in-person', icon: 'mdi-calendar-blank-outline' },
      { title: 'اساتید', path: '/teacher', icon: 'mdi-account-outline' },
      { title: 'دپارتمان', path: '/department', icon: 'mdi-shape-outline' },
      { title: 'دسته‌بندی', path: '/category', icon: 'mdi-tag-multiple-outline' },
      { title: 'باکس سوال', path: '/questionBox', icon: 'mdi-comment-question-outline' },
      {
        key: 'learn',
        title: 'محتوای دوره‌ها',
        icon: 'mdi-play-box-multiple-outline',
        children: [
          { title: 'سوالات', path: '/learn/question' },
          { title: 'ویدئوها', path: '/learn/video' },
          { title: 'تگ‌ها', path: '/learn/tags' },
          { title: 'ویژگی‌ها', path: '/learn/property' },
          { title: 'مطالعات', path: '/learn/reading' },
          { title: 'فصل', path: '/learn/season' },
          { title: 'امتحان‌ها', path: '/learn/exam' }
        ]
      },
      { title: 'جلسه زنده', path: '/live', icon: 'mdi-broadcast' }
    ]
  },
  {
    title: 'فروش و فرم‌ها',
    items: [
      { title: 'فرم‌ها', path: '/form', icon: 'mdi-file-document-outline' },
      { title: 'تخفیف‌ها', path: '/discount', icon: 'mdi-tag-outline' },
      { title: 'دانشجویان', path: '/student', icon: 'mdi-account-multiple-outline' },
      { title: 'نظرسنجی', path: '/survey', icon: 'mdi-poll' }
    ]
  },
  {
    title: 'تنظیمات',
    items: [{ title: 'کاربران پنل', path: '/staff', icon: 'mdi-account-key-outline' }]
  }
];

export default {
  data: () => ({
    miniDrawer: false,
    opened: {},
    mkNew: 0,
    mkTimer: null
  }),
  computed: {
    role() {
      return panelRole(this.$auth.user);
    },
    canMini() {
      return !this.$vuetify.breakpoint.mdAndDown;
    },
    mini() {
      return this.miniDrawer || this.$vuetify.breakpoint.mdAndDown;
    },
    sections() {
      if (this.role === 'administrator') return SECTIONS;
      return [
        {
          items: (ROLE_PAGES[this.role] || []).map((p) => ({
            ...p,
            badge: p.path === '/marketing/products' ? this.mkNew : 0
          }))
        }
      ];
    },
    userName() {
      const u = this.$auth.user || {};
      return u.name || [u.first_name, u.last_name].filter(Boolean).join(' ') || 'مدیر آموزال';
    },
    initial() {
      return (this.userName || 'م').trim().charAt(0);
    },
    roleLabel() {
      return ROLE_LABELS[this.role] || '';
    }
  },
  mounted() {
    // مارکتینگ: تعداد لید جدید از آخرین بازدید «گزارش محصول» (هر ۲ دقیقه)
    if (this.role !== 'marketing') return;
    this.fetchMkNew();
    this.mkTimer = setInterval(this.fetchMkNew, 120000);
    this.$nuxt.$on('mk-products-seen', this.onMkSeen);
  },
  beforeDestroy() {
    clearInterval(this.mkTimer);
    this.$nuxt.$off('mk-products-seen', this.onMkSeen);
  },
  methods: {
    active(path) {
      const cur = this.$route.path.replace(/\/$/, '') || '/';
      if (path === '/') return cur === '/';
      // «داشبورد مارکتینگ» نباید روی «گزارش محصول» هم روشن شود
      if (path === '/marketing') return cur === '/marketing';
      return cur === path || cur.startsWith(path + '/');
    },
    isOpen(it) {
      if (it.key in this.opened) return this.opened[it.key];
      return it.children.some((k) => this.active(k.path));
    },
    toggle(it) {
      if (this.mini) {
        this.miniDrawer = false;
        this.$set(this.opened, it.key, true);
        return;
      }
      this.$set(this.opened, it.key, !this.isOpen(it));
    },
    onMkSeen() {
      this.mkNew = 0;
    },
    async fetchMkNew() {
      if (this.$route.path.startsWith('/marketing/products')) return;
      const since = localStorage.getItem(MK_SEEN_KEY);
      if (!since) return;
      try {
        this.mkNew = (await this.$axios.$get(MARKETING('new-leads'), { params: { since } })).data.count;
      } catch (e) {}
    }
  }
};
</script>

<style lang="scss" scoped>
@import '~/assets/scss/variables';

.amz-drawer {
  background: #fff !important;
  border-left: 1px solid $amz-stone;
  ::v-deep .v-navigation-drawer__border {
    display: none;
  }
}
.amz-drawer__in {
  display: flex;
  flex-direction: column;
  min-height: 100%;
  padding: 18px 12px 12px;
}
.amz-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 6px 16px;
  border-bottom: 1px solid $amz-stone;
  margin-bottom: 10px;
  position: relative;
  &__logo {
    display: flex;
    flex: none;
    img {
      height: 34px;
      width: auto;
    }
  }
  &__mono {
    width: 40px;
    height: 40px;
    border-radius: 12px;
    background: $amz-ink;
    color: $amz-mint;
    display: grid;
    place-items: center;
    font-weight: 900;
    font-size: 20px;
  }
  &__t {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    b {
      font-size: 14px;
      font-weight: 800;
    }
    small {
      font-size: 9.5px;
      letter-spacing: 1.6px;
      color: $amz-mute;
      white-space: nowrap;
      font-family: 'roboto', sans-serif;
    }
  }
  &__toggle {
    position: absolute !important;
    left: -6px;
    top: -10px;
    color: #aaa !important;
  }
}
.v-navigation-drawer--mini-variant .amz-brand {
  justify-content: center;
  padding-top: 20px;
  .amz-brand__toggle {
    left: 50%;
    transform: translateX(-50%);
    top: -16px;
  }
}

.amz-nav {
  flex: 1;
  &__grp {
    font-size: 11.5px;
    font-weight: 700;
    color: #9a9a9a;
    margin: 16px 12px 6px;
  }
  &__sep {
    height: 1px;
    background: $amz-stone;
    margin: 10px 8px;
  }
  &__i {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    height: 40px;
    padding: 0 12px;
    border-radius: 12px;
    color: $amz-ink !important;
    text-decoration: none;
    font-size: 14px;
    font-weight: 600;
    text-align: right;
    transition: background 0.15s;
    &:hover {
      background: $amz-paper;
    }
    &.on {
      background: $amz-ink;
      color: #fff !important;
      .amz-nav__ic {
        color: $amz-mint !important;
      }
    }
  }
  &__ic {
    color: $amz-ink !important;
    flex: none;
  }
  &__tx {
    flex: 1;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  &__ch {
    color: #999 !important;
    transition: transform 0.2s;
  }
  &__i.open &__ch {
    transform: rotate(180deg);
  }
  &__badge {
    background: $amz-amber;
    color: $amz-ink;
    border-radius: 20px;
    font-size: 11px;
    font-weight: 800;
    min-width: 22px;
    height: 22px;
    padding: 0 7px;
    display: inline-grid;
    place-items: center;
  }
  &__kids {
    margin: 2px 26px 6px 0;
    border-right: 1.5px solid $amz-stone;
    padding-right: 10px;
  }
  &__k {
    display: block;
    padding: 7px 10px;
    border-radius: 10px;
    color: #555 !important;
    text-decoration: none;
    font-size: 13px;
    &:hover {
      background: $amz-paper;
    }
    &.on {
      color: $amz-ink !important;
      font-weight: 800;
      background: $amz-paper;
    }
  }
}
.v-navigation-drawer--mini-variant {
  .amz-nav__i {
    justify-content: center;
    padding: 0;
    position: relative;
  }
  .amz-nav__badge {
    position: absolute;
    top: 2px;
    left: 6px;
    min-width: 18px;
    height: 18px;
    font-size: 10px;
    padding: 0 4px;
  }
}

.amz-me {
  display: flex;
  align-items: center;
  gap: 10px;
  border-top: 1px solid $amz-stone;
  padding: 14px 6px 4px;
  margin-top: 14px;
  &__av {
    width: 38px;
    height: 38px;
    border-radius: 50%;
    background: $amz-stone;
    display: grid;
    place-items: center;
    font-weight: 800;
    flex: none;
  }
  &__t {
    display: flex;
    flex-direction: column;
    min-width: 0;
    b {
      font-size: 13.5px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    small {
      color: $amz-mute;
      font-size: 12px;
      a {
        color: $amz-mute;
        text-decoration: none;
        &:hover {
          color: #d64545;
        }
      }
    }
  }
}
.v-navigation-drawer--mini-variant .amz-me {
  flex-direction: column;
}
</style>
