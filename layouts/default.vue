<template>
  <v-app>
    <v-main class="grey lighten-3">
      <v-container fluid>
        <Nuxt />
      </v-container>
    </v-main>

    <Drawer />
  </v-app>
</template>

<script>
import Drawer from '~/components/drawer/Drawer';

export default {
  components: { Drawer },
  middleware: 'auth'
};
</script>
