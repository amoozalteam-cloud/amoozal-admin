<template>
  <v-app>
    <v-main class="amz-main">
      <div class="amz-top">
        <span class="amz-top__date">{{ Date.now() | persianDate }}</span>
        <v-btn :href="siteBase + '/?preview=1'" class="amz-top__site" depressed outlined rounded small target="_blank">
          دیدن سایت <v-icon class="mr-1" x-small>mdi-arrow-top-left</v-icon>
        </v-btn>
      </div>
      <v-container fluid>
        <Nuxt />
      </v-container>
    </v-main>

    <Drawer />
    <SalesFeedWatcher v-if="feedOn" />
  </v-app>
</template>

<script>
import Drawer from '~/components/drawer/Drawer';
import SalesFeedWatcher from '~/components/sales/SalesFeedWatcher';
import { panelRole } from '~/utils/panel-roles';
import { SITE_BASE } from '~/utils/site-home';

export default {
  components: { Drawer, SalesFeedWatcher },
  data: () => ({ siteBase: SITE_BASE }),
  computed: {
    feedOn() {
      return ['administrator', 'sales'].includes(panelRole(this.$auth.user));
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
  justify-content: flex-end;
  gap: 14px;
  height: 56px;
  padding: 0 24px;
  background: #fff;
  border-bottom: 1px solid $amz-stone;
  &__date {
    color: $amz-mute;
    font-size: 13px;
  }
}
</style>
