<template>
  <v-dialog v-model="open" content-class="cp-dlg" max-width="560" @input="(v) => v && reset()">
    <div class="cp">
      <div class="cp__in">
        <v-icon small>mdi-magnify</v-icon>
        <input
          ref="q"
          v-model="q"
          placeholder="اسم بخش را بنویس… (مثلاً بنر، تخفیف، مدرس)"
          @keydown.down.prevent="move(1)"
          @keydown.enter.prevent="go(list[idx])"
          @keydown.up.prevent="move(-1)"
        />
        <kbd>Esc</kbd>
      </div>
      <div class="cp__list">
        <button
          v-for="(it, i) in list"
          :key="it.path"
          :class="['cp__i', { on: i === idx }]"
          type="button"
          @click="go(it)"
          @mouseenter="idx = i"
        >
          <v-icon small>{{ it.icon || 'mdi-circle-small' }}</v-icon>
          <span class="cp__t">{{ it.title }}</span>
          <small>{{ it.group }}</small>
        </button>
        <div v-if="!list.length" class="cp__no">بخشی با این اسم پیدا نشد</div>
      </div>
    </div>
  </v-dialog>
</template>

<script>
import { flatMenu, PAGES } from '~/utils/panel-menu';
import { panelRole, ROLE_PAGES } from '~/utils/panel-roles';

const norm = (s) =>
  String(s || '')
    .replace(/[يى]/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[‌\s]+/g, ' ')
    .toLowerCase();

export default {
  data: () => ({ open: false, q: '', idx: 0 }),
  computed: {
    all() {
      const role = panelRole(this.$auth.user);
      const items = role === 'administrator' ? flatMenu() : (ROLE_PAGES[role] || []).map((x) => ({ ...x, group: '' }));
      return items.map((it) => {
        const p = PAGES[it.path.split('?')[0]] || {};
        return { ...it, hay: norm([it.title, it.group, p.desc, p.title].join(' ')) };
      });
    },
    list() {
      const words = norm(this.q).split(' ').filter(Boolean);
      if (!words.length) return this.all;
      return this.all.filter((it) => words.every((w) => it.hay.includes(w)));
    }
  },
  watch: {
    q() {
      this.idx = 0;
    }
  },
  mounted() {
    window.addEventListener('keydown', this.onKey);
    this.$nuxt.$on('open-palette', this.show);
  },
  beforeDestroy() {
    window.removeEventListener('keydown', this.onKey);
    this.$nuxt.$off('open-palette', this.show);
  },
  methods: {
    onKey(e) {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K' || e.code === 'KeyK')) {
        e.preventDefault();
        this.show();
      }
    },
    show() {
      this.open = true;
      this.reset();
    },
    reset() {
      this.q = '';
      this.idx = 0;
      setTimeout(() => this.$refs.q && this.$refs.q.focus(), 80);
    },
    move(d) {
      const n = this.list.length;
      if (n) this.idx = (this.idx + d + n) % n;
    },
    go(it) {
      if (!it) return;
      this.open = false;
      this.$router.push(it.path);
    }
  }
};
</script>

<style lang="scss" scoped>
@import '~/assets/scss/variables';

.cp {
  background: #fff;
  border-radius: 20px;
  overflow: hidden;
  &__in {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 14px 18px;
    border-bottom: 1px solid $amz-stone;
    input {
      flex: 1;
      outline: none;
      font-size: 15px;
      font-family: inherit;
    }
    kbd {
      font-family: roboto, sans-serif;
      font-size: 10.5px;
      color: $amz-mute;
      background: $amz-paper;
      border: 1px solid $amz-stone;
      border-radius: 6px;
      padding: 1px 6px;
      box-shadow: none;
    }
  }
  &__list {
    max-height: 420px;
    overflow-y: auto;
    padding: 6px;
  }
  &__i {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    padding: 8px 12px;
    border-radius: 12px;
    text-align: right;
    font-size: 14px;
    &.on {
      background: $amz-paper;
      .v-icon {
        color: $amz-emerald !important;
      }
    }
    small {
      color: $amz-mute;
      font-size: 11.5px;
    }
  }
  &__t {
    flex: 1;
    font-weight: 600;
  }
  &__no {
    text-align: center;
    padding: 24px;
    color: $amz-mute;
  }
}
</style>
<style>
.cp-dlg {
  border-radius: 20px !important;
  align-self: flex-start;
  margin-top: 12vh !important;
}
</style>
