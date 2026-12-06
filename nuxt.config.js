import { LOGIN, PROFILE } from './api';

const themeColor = '#3AD4A7';
const projectName = 'Amoozal';
const isProduction = process.env.NODE_ENV === 'production';

export default {
  ssr: false,
  target: 'static',
  server: {
    port: process.env.PORT || 4600,
    host: process.env.HOST || 'localhost'
  },
  loading: {
    color: '#000',
    rtl: true
  },
  env: {
    isProduction,
    version: process.env.npm_package_version
  },

  /*
   ** Headers of the page
   ** See https://nuxtjs.org/api/configuration-head
   */
  // Global page headers: https://go.nuxtjs.dev/config-head
  head: {
    title: '',
    titleTemplate: (title) => (title ? `${title} | پنل مدیریت آموزال` : 'پنل مدیریت آموزال'),
    meta: [
      { charset: 'utf-8' },
      { hid: 'keyword', property: 'keyword', content: '' },
      { hid: 'og:title', property: 'og:title', content: '' },
      { hid: 'og:keyword', property: 'og:keyword', content: '' },

      { hid: 'description', name: 'description', content: '' },
      { hid: 'og:description', name: 'og:description', content: '' },

      { httpEquiv: 'Expires', content: '0' },
      { httpEquiv: 'Pragma', content: 'no-cache' },
      { httpEquiv: 'Cache-Control', content: 'no-cache, no-store, must-revalidate' },

      { name: 'og:locale', content: 'en_US' },
      { name: 'og:image:width', content: '512' },
      { name: 'og:image:height', content: '512' },
      { name: 'theme-color', content: themeColor },
      { name: 'application-name', content: projectName },
      { name: 'mobile-web-app-capable', content: 'yes' },
      { name: 'apple-touch-fullscreen', content: 'yes' },
      { name: 'omsapplication-tap-highlight', content: 'no' },
      { name: 'msapplication-TileColor', content: '#ffffff' },
      { name: 'apple-mobile-web-app-capable', content: 'yes' },
      { name: 'apple-mobile-web-app-title', content: projectName },
      { name: 'msapplication-navbutton-color', content: themeColor },
      { name: 'apple-mobile-web-app-status-bar-style', content: 'black' }, // or black-translucent to not join app with status bar
      { name: 'msapplication-TileImage', content: '/images/icons/mstile-144x144.png' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no' },

      { name: 'twitter:site', content: '@amoozal' },
      { name: 'twitter:creator', content: '@amoozal' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { hid: 'description', name: 'twitter:creator', content: '@amoozal' },

      { property: 'HandheldFriendly', content: 'true' },
      { property: 'format-detection', content: 'telephone=no' },
      { property: 'shortcut icon', content: '/icon.png', type: 'image/x-icon' },

      { hid: 'og:type', property: 'og:type', content: 'website' },
      { hid: 'og:name', property: 'og:name', content: projectName },
      { hid: 'image', property: 'image', content: '/icon.png' },
      { hid: 'og:image', property: 'og:image', content: '/icon.png' },
      { hid: 'og:site_name', property: 'og:site_name', content: projectName },
      { hid: 'og:image:alt', property: 'og:image:alt', content: '/icon.png' },
      { hid: 'og:image:secure_url', property: 'og:image:secure_url', content: '/icon.png' },
      { hid: 'twitter:image:src', property: 'twitter:image:src', content: '/icon.png' }
    ],
    link: [
      { rel: 'mask-icon', href: '/images/icons/safari-pinned-tab.svg', color: themeColor },
      { rel: 'apple-touch-icon', sizes: '57x57', href: '/images/icons/apple-touch-icon-57x57.png' },
      { rel: 'apple-touch-icon', sizes: '60x60', href: '/images/icons/apple-touch-icon-60x60.png' },
      { rel: 'apple-touch-icon', sizes: '72x72', href: '/images/icons/apple-touch-icon-72x72.png' },
      { rel: 'apple-touch-icon', sizes: '76x76', href: '/images/icons/apple-touch-icon-76x76.png' },
      { rel: 'apple-touch-icon', sizes: '114x114', href: '/images/icons/apple-touch-icon-114x114.png' },
      { rel: 'apple-touch-icon', sizes: '152x152', href: '/images/icons/apple-touch-icon-152x152.png' },
      { rel: 'apple-touch-icon', sizes: '180x180', href: '/images/icons/apple-touch-icon-180x180.png' },

      { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
      { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/images/icons/favicon-32x32.png' },
      { rel: 'icon', type: 'image/png', sizes: '16x16', href: '/images/icons/favicon-16x16.png' }
    ]
  },

  css: ['@/assets/scss/app.scss', '@mdi/font/css/materialdesignicons.css'],

  plugins: [
    '@/plugins/axios',
    '@/plugins/dynamic-domain',
    '@/plugins/mixins',
    '@/plugins/filters',
    '@/plugins/tippy.client'
  ],

  buildModules: ['@nuxtjs/eslint-module', '@nuxtjs/vuetify'],

  modules: [
    '@nuxtjs/axios',
    '@nuxtjs/auth-next',
    '@nuxtjs/toast',
    ['@nuxtjs/robots', { UserAgent: '*', Disallow: '/' }]
  ],

  // Axios module configuration: https://go.nuxtjs.dev/config-axios
  axios: {},

  toast: {
    duration: 5000,
    position: 'top-center',
    iconPack: 'custom-class'
  },

  auth: {
    redirect: {
      login: '/login',
      logout: '/login',
      home: false,
      callback: false
    },
    token: {
      prefix: 'token_'
    },
    plugins: ['~/plugins/auth.js'],
    strategies: {
      local: {
        endpoints: {
          logout: false,
          login: { url: LOGIN(), method: 'post' },
          user: { url: PROFILE(), method: 'get' }
        },
        user: {
          property: 'data'
        },
        token: {
          property: 'data.access_token'
        }
      }
    }
  },

  router: {
    middleware: ['auth', 'role', 'scroll']
  },

  vuetify: {
    treeShake: true,
    defaultAssets: false,
    customVariables: ['@/assets/scss/vuetify.scss'],
    optionsPath: './vuetify.options.js'
  },

  // Build Configuration: https://go.nuxtjs.dev/config-build
  build: {
    optimizeCSS: isProduction,
    loaders: {
      vue: {
        compiler: require('vue-template-babel-compiler')
      }
    }
  },

  /*
   * Render (preload & prefetch)
   */
  render: isProduction
    ? {
        resourceHints: true,
        bundleRenderer: {
          shouldPrefetch: (type) => ['script', 'style', 'font'].includes(type)
        }
      }
    : {}
};
