<template>
  <v-app>
    <v-main class="grey lighten-3">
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

export default {
  components: { Drawer, SalesFeedWatcher },
  computed: {
    feedOn() {
      return ['administrator', 'sales'].includes(panelRole(this.$auth.user));
    }
  },
  middleware: 'auth'
};
</script>
