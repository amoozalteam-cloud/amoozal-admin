<template>
  <span />
</template>

<script>
// هر ۶۰ ثانیه لید و خرید جدید را می‌پرسد؛ اعلان داخل پنل + اعلان مرورگر (اگر اجازه داده شده باشد)
import { SALES } from '~/api';

const KEY = 'salesFeedAfter';

export default {
  data: () => ({ timer: null }),
  mounted() {
    this.poll();
    this.timer = setInterval(this.poll, 60000);
  },
  beforeDestroy() {
    clearInterval(this.timer);
  },
  methods: {
    async poll() {
      if (document.hidden && localStorage.getItem(KEY)) return;
      try {
        const after = localStorage.getItem(KEY) || '';
        const { data } = await this.$axios.$get(SALES('feed'), { params: { after } });
        localStorage.setItem(KEY, data.now);
        if (!data.items.length) return;
        this.$store.commit('salesFeed/ADD', data.items);
        data.items.slice(0, 3).forEach((it) => this.notify(it));
        if (data.items.length > 3) this.$toast.info(`و ${data.items.length - 3} مورد دیگر`);
      } catch (e) {}
    },
    notify(it) {
      const head = it.type === 'purchase' ? '💰 خرید موفق' : `🔔 لید جدید (${it.label})`;
      const body = [it.name, it.title].filter(Boolean).join(' — ');
      this.$toast.show(`<b>${head}</b><br>${this.escape(body)}`, { duration: 8000, className: 'feed-toast' });
      if (window.Notification && Notification.permission === 'granted') {
        try {
          new Notification(head, { body, icon: '/amoozal.png', tag: `${it.type}-${it.at}` }); // eslint-disable-line no-new
        } catch (e) {}
      }
    },
    escape(s) {
      return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    }
  }
};
</script>
