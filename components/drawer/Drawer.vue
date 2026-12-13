<template>
  <v-navigation-drawer
    :disable-resize-watcher="true"
    :disable-route-watcher="true"
    :mini-variant="miniDrawer || $vuetify.breakpoint.mdAndDown"
    :mobile-breakpoint="0"
    app
    class="bg-gradient"
    dark
    right
  >
    <v-btn class="mr-2" dark fab icon small @click="miniDrawer = !miniDrawer">
      <v-icon v-if="miniDrawer"> mdi-chevron-left</v-icon>
      <v-icon v-else> mdi-chevron-right</v-icon>
    </v-btn>
    <v-list class="pb-4 pt-0 pl-0" dense shaped>
      <v-btn v-if="miniDrawer" v-tippy class="mr-2 mt-2" content="خروج" depressed fab small @click="$auth.logout()">
        <v-icon>mdi-login-variant</v-icon>
      </v-btn>

      <v-list-item v-if="!miniDrawer && !$vuetify.breakpoint.mdAndDown" color="yellow">
        <v-list-item-content v-if="$auth.user" class="py-0">
          <v-list-item-subtitle class="text-wrap font-weight-bold">
            <img height="44" src="/amoozal.png" />
            <span v-if="!miniDrawer">{{ Date.now() | persianDate }}</span>
          </v-list-item-subtitle>
        </v-list-item-content>

        <v-list-item-action>
          <v-btn depressed light rounded small @click="$auth.logout()">
            <v-icon class="ml-1" small>mdi-login-variant</v-icon>
            <span>خروج</span>
          </v-btn>
        </v-list-item-action>
      </v-list-item>

      <v-divider class="my-2" />

      <template v-for="(list, index) in lists">
        <DrawerGroup
          v-if="list.children && showParent(list.children)"
          :key="index"
          :list="list"
          class="py-1"
          color="yellow"
        />
        <v-list-item-group v-else :key="index" color="yellow">
          <DrawerListItem :list="list" color="yellow" exact />
        </v-list-item-group>
      </template>
    </v-list>
  </v-navigation-drawer>
</template>

<script>
import DrawerGroup from '~/components/drawer/DrawerGroup';
import DrawerListItem from '~/components/drawer/DrawerListItem';
import { panelRole, ROLE_PAGES, MK_SEEN_KEY } from '~/utils/panel-roles';
import { MARKETING } from '~/api';

export default {
  components: { DrawerListItem, DrawerGroup },
  data: () => ({
    miniDrawer: false,
    mkNew: 0,
    mkTimer: null,
    allLists: [
      { title: 'داشبورد', path: '/', icon: 'mdi-view-dashboard', name: 'dashboard' },
      { title: 'داشبورد فروش', path: '/sales', icon: 'mdi-chart-box', name: 'sales' },
      { title: 'داشبورد مارکتینگ', path: '/marketing', icon: 'mdi-chart-donut', name: 'marketing' },
      {
        title: 'گزارش محصول',
        path: '/marketing/products',
        icon: 'mdi-package-variant-closed',
        name: 'marketing-products'
      },
      { title: 'لینک‌ساز utm', path: '/utm', icon: 'mdi-link-variant', name: 'utm' },
      { title: 'دسته‌بندی', path: '/category', icon: 'mdi-shape', name: 'category' },
      {
        title: 'محتوای سایت',
        name: 'contents',
        icon: 'mdi-image-text',
        children: [
          { title: 'صفحه‌ی اصلی سایت', path: '/site-home', name: 'site-home' },
          { title: 'بنرهای لیست دوره‌ها', path: '/site-banners', name: 'site-banners' },
          { title: 'نوار بالای سایت', path: '/site-promo', name: 'site-promo' },
          { title: 'اسلایدر', path: '/contents/slider', name: 'contents-slider' },
          { title: 'بنر', path: '/contents/banner', name: 'contents-banner' },
          // { title: 'پارالل‌ها', path: '/contents/parallel', name: 'contents-parallel' },
          { title: 'آلبوم‌ها', path: '/contents/album', name: 'contents-album' },
          { title: 'همکاران ما', path: '/contents/partners', name: 'contents-partners' },
          { title: 'هم‌تیمی‌ها', path: '/contents/teams', name: 'contents-partners' },
          { title: 'سخن همکاران', path: '/contents/teacherQuote', name: 'contents-teacher-quote' },
          { title: 'تماس با ما', path: '/contents/contact', name: 'contents-contact' }
        ]
      },
      {
        title: 'آموزش',
        name: 'learn',
        icon: 'mdi-school',
        children: [
          { title: 'سوالات', path: '/learn/question', name: 'learn-question' },
          { title: 'ویدئوها', path: '/learn/video', name: 'learn-video' },
          { title: 'تگ‌ها', path: '/learn/tags', name: 'learn-tags' },
          { title: 'ویژگی‌ها', path: '/learn/property', name: 'learn-property' },
          { title: 'مطالعات', path: '/learn/reading', name: 'learn-reading' },
          { title: 'فصل', path: '/learn/season', name: 'learn-season' },
          { title: 'امتحان‌ها', path: '/learn/exam', name: 'learn-parallel' }
        ]
      },
      { title: 'دپارتمان', path: '/department', icon: 'mdi-target-account' },
      { title: 'دوره', name: 'course', icon: 'mdi-school', path: '/course' },
      { title: 'پکیج‌ها', path: '/package', icon: 'mdi-package-variant-closed' },
      { title: 'باکس سوال', path: '/questionBox', icon: 'mdi-shape-square-rounded-plus' },
      { title: 'پرسش‌های متداول', path: '/faq', icon: 'mdi-chat-question' },
      { title: 'تبلیغات', path: '/advertisement', icon: 'mdi-advertisements' },
      { title: 'اساتید', path: '/teacher', icon: 'mdi-account-child' },
      { title: 'دانشجویان', path: '/student', icon: 'mdi-account-group' },
      { title: 'تخفیف‌ها', path: '/discount', icon: 'mdi-sale' },
      // { title: 'نظرات', path: '/comments', icon: 'mdi-comment-account' },
      { title: 'کلاس‌های حضوری', path: '/in-person', icon: 'mdi-calendar-star' },
      { title: 'فرم‌ها', path: '/form', icon: 'mdi-form-select' },
      { title: 'نظرسنجی', path: '/survey', icon: 'mdi-frequently-asked-questions' },
      { title: 'جلسه زنده', path: '/live', icon: 'mdi-cast-education' },
      { title: 'کاربران پنل', path: '/staff', icon: 'mdi-account-key', name: 'staff' }
    ]
  }),
  computed: {
    lists() {
      const role = panelRole(this.$auth.user);
      if (role === 'administrator') return this.allLists;
      return (ROLE_PAGES[role] || []).map((p) => (p.path === '/marketing/products' ? { ...p, badge: this.mkNew } : p));
    },
    showParent() {
      return (children) => {
        for (const i in children) {
          if (children.hasOwnProperty(i)) {
            return true;
          }
        }
        return false;
      };
    }
  },
  watch: {
    $route(to) {
      const paths = to.path.split('/');
      const old = this.lists.find((item) => item.active);
      if (old) delete old.active;
      if (paths.length > 1) {
        const route = this.lists.find((item) => item.name === paths[1]);
        if (route) route.active = true;
      }
    }
  },
  mounted() {
    // مارکتینگ: تعداد لید جدید از آخرین بازدید «گزارش محصول» (هر ۲ دقیقه)
    if (panelRole(this.$auth.user) !== 'marketing') return;
    this.fetchMkNew();
    this.mkTimer = setInterval(this.fetchMkNew, 120000);
    this.$nuxt.$on('mk-products-seen', this.onMkSeen);
  },
  beforeDestroy() {
    clearInterval(this.mkTimer);
    this.$nuxt.$off('mk-products-seen', this.onMkSeen);
  },
  methods: {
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
  },
  created() {
    const paths = this.$route.path.split('/');
    if (paths.length > 1) {
      const route = this.lists.find((item) => item.name === paths[1]);
      if (route) route.active = true;
    }
  }
};
</script>

<style lang="scss" scoped></style>
