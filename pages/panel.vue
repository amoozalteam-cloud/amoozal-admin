<template>
  <v-card class="pa-6 rounded-xl mh-screen" flat>
    <h2 class="mb-2">{{ title }}</h2>
    <p class="grey--text">خوش آمدید. داشبورد این بخش به‌زودی همین‌جا اضافه می‌شود.</p>
  </v-card>
</template>

<script>
import { panelRole, roleText } from '~/utils/panel-roles';

export default {
  computed: {
    title() {
      const role = panelRole(this.$auth.user);
      return role === 'administrator' ? 'پنل' : `پنل ${roleText(role)}`;
    }
  }
};
</script>
