<template>
  <aside class="gp">
    <div class="gp__head">
      <v-icon color="#0f6b52" small>mdi-map-marker-radius-outline</v-icon>
      <b>این بخش کجای سایت است؟</b>
      <v-spacer />
      <v-btn icon small title="بستن راهنما" @click="$emit('close')"><v-icon small>mdi-close</v-icon></v-btn>
    </div>

    <template v-if="g.sketch">
      <div class="gp__dev">
        <span :class="{ on: !mobile }" @click="mobile = false"><v-icon x-small>mdi-monitor</v-icon> دسکتاپ</span>
        <span :class="{ on: mobile }" @click="mobile = true"><v-icon x-small>mdi-cellphone</v-icon> موبایل</span>
      </div>
      <SiteSketch :hl="g.hl || []" :mobile="mobile" :sketch="g.sketch" />
    </template>
    <div v-else class="gp__only">
      <v-icon color="#6b6b6b">mdi-eye-off-outline</v-icon>
      <span>روی سایت جای مشخصی ندارد</span>
    </div>

    <p v-if="g.where" class="gp__where">{{ g.where }}</p>

    <template v-if="g.changes && g.changes.length">
      <div class="gp__h">با این بخش عوض می‌شود</div>
      <ul class="gp__list">
        <li v-for="c in g.changes" :key="c">{{ c }}</li>
      </ul>
    </template>

    <template v-if="g.sizes && g.sizes.length">
      <div class="gp__h">اندازه‌ی عکس‌ها</div>
      <ul class="gp__list gp__list--img">
        <li v-for="c in g.sizes" :key="c">{{ c }}</li>
      </ul>
    </template>

    <div v-if="g.note" class="gp__note">
      <v-icon color="#a86400" small>mdi-lightbulb-on-outline</v-icon>
      <span>{{ g.note }}</span>
    </div>

    <v-btn v-if="link" :href="link" block class="gp__see" depressed outlined rounded target="_blank">
      دیدن همین بخش در سایت <v-icon class="mr-1" x-small>mdi-arrow-top-left</v-icon>
    </v-btn>
  </aside>
</template>

<script>
import SiteSketch from './SiteSketch';
import { SKETCHES } from './sketches';
import { SITE_BASE } from '~/utils/site-home';

export default {
  components: { SiteSketch },
  props: { guide: { type: Object, default: () => ({}) } },
  data: () => ({ mobile: false }),
  computed: {
    g() {
      return this.guide || {};
    },
    link() {
      const url = this.g.url != null ? this.g.url : (SKETCHES[this.g.sketch] || {}).url;
      return url ? SITE_BASE + url : '';
    }
  }
};
</script>

<style lang="scss" scoped>
@import '~/assets/scss/variables';

.gp {
  background: #fff;
  border: 1px solid $amz-stone;
  border-radius: 20px;
  padding: 14px 16px 16px;
  font-size: 13px;
  line-height: 1.9;
  &__head {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 10px;
    b {
      font-size: 13.5px;
    }
  }
  &__dev {
    display: flex;
    gap: 4px;
    background: $amz-paper;
    border-radius: 20px;
    padding: 3px;
    width: fit-content;
    margin: 0 auto 10px;
    span {
      cursor: pointer;
      font-size: 12px;
      padding: 1px 12px;
      border-radius: 20px;
      color: $amz-mute;
      &.on {
        background: #fff;
        color: $amz-ink;
        font-weight: 700;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
      }
    }
  }
  &__only {
    display: flex;
    align-items: center;
    gap: 8px;
    background: $amz-paper;
    border-radius: 12px;
    padding: 10px 12px;
    color: $amz-mute;
  }
  &__where {
    margin: 12px 0 0;
    color: $amz-ink;
  }
  &__h {
    margin: 12px 0 2px;
    font-weight: 800;
    font-size: 12.5px;
  }
  &__list {
    margin: 0;
    padding: 0 16px 0 0;
    color: #444;
    &--img li::marker {
      content: '▢  ';
      color: $amz-emerald;
    }
  }
  &__note {
    display: flex;
    gap: 6px;
    align-items: flex-start;
    background: #fff7e8;
    border-radius: 12px;
    padding: 8px 10px;
    margin-top: 12px;
    color: #5a4a2a;
    .v-icon {
      margin-top: 3px;
    }
  }
  &__see {
    margin-top: 14px;
  }
}
</style>
