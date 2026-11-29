import fa from 'vuetify/es5/locale/fa';

export default {
  rtl: true,
  icons: {
    iconfont: 'mdi' // default - only for display purposes
  },
  lang: {
    locales: { fa },
    current: 'fa'
  },
  theme: {
    options: {
      customProperties: true,
      minifyTheme(css) {
        return process.env.NODE_ENV === 'production' ? css.replace(/[\r\n|\r|\n]/g, '') : css;
      }
    },
    themes: {
      light: {
        primary: '#3AD4A7',
        secondary: '#5CC5C8',
        accent: '#a641c9',
        info: '#00a0a6',
        warning: '#F5D009',
        error: '#FF5555',
        success: '#00DC9E'
      }
    }
  }
};
