const fa = (s) => String(s).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]).replace('MB', 'مگ').replace('KB', 'کیلوبایت');

export default function ({ $axios, app }) {
  $axios.onRequest((config) => {
    config.headers.common['Accept-Language'] = 'fa';
    config.headers.common['Content-Type'] = 'application/json; charset=utf-8; v=1.0';
  });

  // عکسی که سرور هنگام آپلود سبک کرده: «۴.۲ مگ ← ۳۸۰ کیلوبایت»
  $axios.onResponse((response) => {
    const o = response && response.data && response.data.data && response.data.data.optimized;
    if (o && o.before_h && app.$toast) {
      app.$toast.success(`عکس سبک شد: ${fa(o.before_h)} ← ${fa(o.after_h)}`);
    }
  });

  $axios.onError((error) => {
    if (error.response && String(error.response.status) === '401') {
      app.$auth.logout();
    }
  });
}
