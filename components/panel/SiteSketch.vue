<template>
  <div :class="['sk', { 'sk--m': mobile }]">
    <div class="sk__frame">
      <div class="sk__bar"><i /><i /><i /></div>
      <div class="sk__page">
        <div
          v-for="(r, i) in rows"
          :key="r.k + i"
          :class="['sk__row', 'sk__row--' + r.kind, { on: on(r.k), dim: hl.length && !on(r.k) }]"
          :style="{ height: Math.round(r.h * (mobile ? 1.25 : 1) * scale) + 'px' }"
        >
          <template v-if="r.kind === 'cards'">
            <span v-for="n in mobile ? 2 : 4" :key="n" class="sk__card" />
          </template>
          <template v-else-if="r.kind === 'split'"> <span class="sk__txt" /><span class="sk__img" /> </template>
          <template v-else-if="r.kind === 'logos'">
            <span v-for="n in mobile ? 3 : 6" :key="n" class="sk__logo" />
          </template>
          <template v-else-if="r.kind === 'form'">
            <span class="sk__in" /><span class="sk__in" /><span class="sk__btn" />
          </template>
          <template v-else-if="r.kind === 'text'"> <span class="sk__ln" /><span class="sk__ln sk__ln--s" /> </template>
          <b v-if="on(r.k)" class="sk__tag">{{ r.t }}</b>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { SKETCHES } from './sketches';

export default {
  props: {
    sketch: { type: String, required: true },
    hl: { type: Array, default: () => [] },
    mobile: { type: Boolean, default: false },
    scale: { type: Number, default: 1 }
  },
  computed: {
    rows() {
      const s = SKETCHES[this.sketch];
      return s ? s.rows : [];
    }
  },
  methods: {
    on(k) {
      return this.hl.includes(k);
    }
  }
};
</script>

<style lang="scss" scoped>
@import '~/assets/scss/variables';

.sk {
  display: flex;
  justify-content: center;
  &__frame {
    width: 100%;
    border: 1px solid $amz-stone;
    border-radius: 12px;
    background: #fff;
    overflow: hidden;
    transition: width 0.25s;
  }
  &--m &__frame {
    width: 150px;
    border-radius: 18px;
  }
  &__bar {
    height: 16px;
    background: $amz-paper;
    border-bottom: 1px solid $amz-stone;
    display: flex;
    gap: 4px;
    align-items: center;
    padding: 0 8px;
    i {
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: #d9d3c8;
    }
  }
  &--m &__bar {
    justify-content: center;
    i:not(:first-child) {
      display: none;
    }
  }
  &__page {
    padding: 6px;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  &__row {
    position: relative;
    border-radius: 5px;
    background: #f3f0ea;
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 4px;
    transition: opacity 0.2s, box-shadow 0.2s;
    &--bar {
      background: #ece7df;
    }
    &--hero {
      background: linear-gradient(135deg, #e4ded3, #d6cfc2);
    }
    &--dark {
      background: #2a2a2a;
    }
    &--text,
    &--form {
      flex-direction: column;
      align-items: stretch;
      justify-content: center;
    }
    &.dim {
      opacity: 0.45;
    }
    &.on {
      box-shadow: 0 0 0 2px $amz-mint, 0 0 0 5px rgba(58, 212, 167, 0.22);
      z-index: 1;
    }
  }
  &__card {
    flex: 1;
    height: 100%;
    border-radius: 4px;
    background: #fff;
  }
  &__row--dark &__card {
    background: #444;
  }
  &__txt {
    flex: 1.3;
    height: 60%;
    border-radius: 4px;
    background: repeating-linear-gradient(#fff 0 4px, transparent 4px 9px);
    opacity: 0.9;
  }
  &__img {
    flex: 1;
    height: 100%;
    border-radius: 4px;
    background: #d8d1c5;
  }
  &__logo {
    flex: 1;
    height: 60%;
    border-radius: 4px;
    background: #fff;
  }
  &__ln {
    height: 4px;
    border-radius: 2px;
    background: #fff;
    width: 80%;
    &--s {
      width: 50%;
    }
  }
  &__in {
    height: 8px;
    border-radius: 3px;
    background: #fff;
  }
  &__btn {
    height: 9px;
    width: 40%;
    border-radius: 5px;
    background: $amz-ink;
  }
  &__tag {
    position: absolute;
    top: 50%;
    right: 50%;
    transform: translate(50%, -50%);
    background: $amz-ink;
    color: #fff;
    font-size: 10.5px;
    font-weight: 700;
    border-radius: 20px;
    padding: 2px 9px;
    white-space: nowrap;
    max-width: 96%;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}
</style>
