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
        // site colors: ink buttons, emerald/mint for "good", amber only for attention
        primary: '#111111',
        secondary: '#0F6B52',
        accent: '#3AD4A7',
        info: '#0F6B52',
        warning: '#F2A20C',
        error: '#D64545',
        success: '#0F6B52'
      }
    }
  }
};
