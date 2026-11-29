<template>
  <v-card class="pa-2 pa-md-4 rounded-xl mh-screen" flat>
    <Faq withAction />
  </v-card>
</template>

<script>
import Faq from '~/components/faq';

export default {
  components: { Faq },
  head() {
    return {
      title: 'سوال/جواب (FAQ)'
    };
  }
};
</script>

<style lang="scss" scoped></style>
