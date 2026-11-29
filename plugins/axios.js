export default function ({ $axios, app }) {
  $axios.onRequest((config) => {
    config.headers.common['Accept-Language'] = 'fa';
    config.headers.common['Content-Type'] = 'application/json; charset=utf-8; v=1.0';
  });

  $axios.onError((error) => {
    if (error.response && String(error.response.status) === '401') {
      app.$auth.logout();
    }
  });
}
