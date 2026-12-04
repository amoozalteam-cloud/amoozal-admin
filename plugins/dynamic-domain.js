export default ({ app, req }, inject) => {
  const host = process.server ? req.headers.host : window.location.host;

  let baseUrl = 'https://api.amoozal.ir';
  // staging-admin.amoozal.com talks to the staging API (separate database amoozal_staging)
  if (host && host.startsWith('staging-admin.')) {
    baseUrl = 'https://staging-api.amoozal.com';
  }
  // if (host.includes('beta') || host.includes('localhost')) {
  //   baseUrl = 'https://api-beta.amoozal.com';
  // }

  app.$axios.onRequest((config) => {
    config.baseURL = `${baseUrl}/api/v1`;
  });

  inject('baseUrl', baseUrl);
};
