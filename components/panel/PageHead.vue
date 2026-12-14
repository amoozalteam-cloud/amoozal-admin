<template>
  <div class="ph">
    <div class="ph__t">
      <div v-if="crumbs.length" class="ph__crumb">
        <template v-for="(c, i) in crumbs">
          <span :key="'c' + i">{{ c }}</span>
          <v-icon :key="'s' + i" x-small>mdi-chevron-left</v-icon>
        </template>
        <span class="ph__cur">{{ meta.title }}</span>
      </div>
      <h1>{{ meta.title }}</h1>
      <p v-if="meta.desc">{{ meta.desc }}</p>
    </div>
    <v-btn v-if="hasGuide" :class="['ph__g', { on: guideOn }]" depressed rounded small @click="$emit('toggle-guide')">
      <v-icon left small>mdi-map-marker-radius-outline</v-icon>
      {{ guideOn ? 'بستن راهنما' : 'راهنمای این بخش' }}
    </v-btn>
  </div>
</template>

<script>
export default {
  props: {
    meta: { type: Object, required: true },
    guideOn: { type: Boolean, default: false },
    hasGuide: { type: Boolean, default: false }
  },
  computed: {
    crumbs() {
      return (this.meta.group || '').split(' / ').filter(Boolean);
    }
  }
};
</script>

<style lang="scss" scoped>
@import '~/assets/scss/variables';

.ph {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 6px 4px 18px;
  &__t {
    flex: 1;
    min-width: 0;
  }
  &__crumb {
    display: flex;
    align-items: center;
    gap: 2px;
    flex-wrap: wrap;
    font-size: 12px;
    color: $amz-mute;
    margin-bottom: 2px;
    .v-icon {
      color: #b8b2a8 !important;
    }
  }
  &__cur {
    color: $amz-ink;
    font-weight: 600;
  }
  h1 {
    font-size: 26px;
    font-weight: 800;
    line-height: 1.5;
    margin: 0;
  }
  p {
    margin: 2px 0 0;
    color: $amz-mute;
    font-size: 13.5px;
  }
  &__g {
    flex: none;
    margin-top: 18px;
    background: #fff !important;
    border: 1px solid $amz-stone !important;
    &.on {
      background: $amz-ink !important;
      color: #fff !important;
      border-color: $amz-ink !important;
      .v-icon {
        color: $amz-mint !important;
      }
    }
  }
}
@media (max-width: 600px) {
  .ph {
    flex-direction: column;
    gap: 6px;
    h1 {
      font-size: 22px;
    }
    &__g {
      margin-top: 0;
    }
  }
}
</style>
