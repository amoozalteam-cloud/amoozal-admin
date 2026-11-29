export default ({ app, req }, inject) => {
  const host = process.server ? req.headers.host : window.location.host;

  let baseUrl = 'https://api.amoozal.ir';
  // if (host.includes('beta') || host.includes('localhost')) {
  //   baseUrl = 'https://api-beta.amoozal.com';
  // }

  app.$axios.onRequest((config) => {
    config.baseURL = `${baseUrl}/api/v1`;
  });

  inject('baseUrl', baseUrl);
};
