<template>
  <v-app>
    <v-main class="amz-main">
      <div class="amz-top">
        <button class="amz-top__search" type="button" @click="$nuxt.$emit('open-palette')">
          <v-icon small>mdi-magnify</v-icon>
          <span>جستجوی بخش‌ها…</span>
          <kbd>Ctrl K</kbd>
        </button>
        <v-spacer />
        <span class="amz-top__date">{{ Date.now() | persianDate }}</span>
        <v-btn :href="siteBase + '/?preview=1'" class="amz-top__site" depressed outlined rounded small target="_blank">
          مشاهده‌ی سایت <v-icon class="mr-1" x-small>mdi-arrow-top-left</v-icon>
        </v-btn>
      </div>
      <div :class="['amz-body', { 'amz-body--guide': showGuide }]">
        <v-container class="amz-body__main" fluid>
          <PageHead
            v-if="meta && meta.head !== false"
            :guide-on="showGuide"
            :has-guide="!!guide"
            :meta="meta"
            @toggle-guide="setGuide(!guideOn)"
          />
          <Nuxt />
        </v-container>
        <div v-if="showGuide" class="amz-body__guide">
          <GuidePanel :guide="guide" @close="setGuide(false)" />
        </div>
      </div>
    </v-main>

    <Drawer />
    <CommandPalette />
    <SalesFeedWatcher v-if="feedOn" />
  </v-app>
</template>

<script>
import Drawer from '~/components/drawer/Drawer';
import SalesFeedWatcher from '~/components/sales/SalesFeedWatcher';
import PageHead from '~/components/panel/PageHead';
import GuidePanel from '~/components/panel/GuidePanel';
import CommandPalette from '~/components/panel/CommandPalette';
import { panelRole } from '~/utils/panel-roles';
import { SITE_BASE } from '~/utils/site-home';
import { pageMeta } from '~/utils/panel-menu';

const GUIDE_KEY = 'amz_guide_open';

export default {
  components: { Drawer, SalesFeedWatcher, PageHead, GuidePanel, CommandPalette },
  data: () => ({ siteBase: SITE_BASE, guideOn: true, pageTab: null }),
  computed: {
    feedOn() {
      return ['administrator', 'sales'].includes(panelRole(this.$auth.user));
    },
    meta() {
      return pageMeta(this.$route.path);
    },
    // راهنمای صفحه؛ صفحه‌های تب‌دار (مثل صفحه‌ی اصلی) برای هر تب راهنمای خودش را دارند
    guide() {
      const m = this.meta;
      if (!m || !m.guide) return null;
      const t = m.tabs && this.pageTab != null ? m.tabs[this.pageTab] : null;
      return t ? { ...m.guide, ...t } : m.guide;
    },
    showGuide() {
      return this.guideOn && !!this.guide && this.meta.head !== false;
    }
  },
  watch: {
    '$route.path'() {
      this.pageTab = null;
    }
  },
  mounted() {
    const saved = localStorage.getItem(GUIDE_KEY);
    this.guideOn = saved == null ? window.innerWidth >= 1500 : saved === '1';
    this.$nuxt.$on('page-tab', this.onTab);
  },
  beforeDestroy() {
    this.$nuxt.$off('page-tab', this.onTab);
  },
  methods: {
    setGuide(v) {
      this.guideOn = v;
      localStorage.setItem(GUIDE_KEY, v ? '1' : '0');
    },
    onTab(i) {
      this.pageTab = i;
    }
  },
  middleware: 'auth'
};
</script>

<style lang="scss" scoped>
@import '~/assets/scss/variables';

.amz-top {
  display: flex;
  align-items: center;
  gap: 14px;
  height: 60px;
  padding: 0 24px;
  background: #fff;
  border-bottom: 1px solid $amz-stone;
  position: sticky;
  top: 0;
  z-index: 5;
  &__search {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 340px;
    max-width: 50vw;
    height: 38px;
    padding: 0 14px;
    border-radius: 20px;
    background: $amz-paper;
    border: 1px solid $amz-stone;
    color: $amz-mute;
    font-size: 13px;
    text-align: right;
    span {
      flex: 1;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    kbd {
      font-family: roboto, sans-serif;
      font-size: 10.5px;
      color: $amz-mute;
      background: #fff;
      border: 1px solid $amz-stone;
      border-radius: 6px;
      padding: 0 6px;
      box-shadow: none;
    }
    &:hover {
      border-color: #d6cfc2;
    }
  }
  &__date {
    color: $amz-mute;
    font-size: 13px;
  }
}
.amz-body {
  display: flex;
  align-items: flex-start;
  &__main {
    flex: 1;
    min-width: 0;
    padding: 20px 24px 40px;
  }
  &__guide {
    flex: 0 0 320px;
    position: sticky;
    top: 60px;
    max-height: calc(100vh - 60px);
    overflow-y: auto;
    padding: 20px 0 20px 20px;
  }
}
@media (max-width: 1263px) {
  .amz-body--guide {
    flex-direction: column;
  }
  .amz-body__guide {
    position: fixed;
    left: 12px;
    top: 72px;
    width: 320px;
    max-height: calc(100vh - 84px);
    padding: 0;
    z-index: 6;
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.14);
    border-radius: 20px;
  }
}
@media (max-width: 600px) {
  .amz-top {
    padding: 0 12px;
    &__date {
      display: none;
    }
    &__search kbd {
      display: none;
    }
  }
  .amz-body__main {
    padding: 14px 10px 30px;
  }
  .amz-body__guide {
    left: 8px;
    right: 84px;
    width: auto;
  }
}
</style>
