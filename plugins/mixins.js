import Vue from 'vue';

Vue.mixin({
  data() {
    return {
      dataTable: {
        expanded: []
      }
    };
  },
  computed: {
    loggedIn() {
      return this.$auth.loggedIn;
    },
    isPWA() {
      return this.$vuetify.breakpoint.smAndDown;
    }
  },
  watch: {
    'model.price'(value) {
      if (this.model.price !== 0) {
        value = this.toEnglishDigit(value);
        const result = String(value)
          .replace(/\D/g, '')
          .replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        this.$nextTick(() => {
          this.model.price = result;
        });
      }
    }
  },
  methods: {
    isEmpty(obj) {
      const hasOwnProperty = Object.prototype.hasOwnProperty;
      if (!obj || typeof obj === 'string') return true;
      if (obj.length > 0) return false;
      if (obj.length === 0) return true;

      // eslint-disable-next-line no-unused-vars
      for (const key in obj) {
        if (hasOwnProperty.call(obj, key)) {
          return false;
        }
      }

      return true;
    },

    secondsToTime(time) {
      const h = Math.floor(time / 3600)
        .toString()
        .padStart(2, '0');
      const m = Math.floor((time % 3600) / 60)
        .toString()
        .padStart(2, '0');
      const s = Math.floor(time % 60)
        .toString()
        .padStart(2, '0');

      return h + ':' + m + ':' + s;
    },
    errorHandler(error) {
      const response = error.response;
      if (!response) return;
      if (response.status >= 500) return this.$toast.error(`خطای عملیاتی سرور - کدخطا : ${response.status}`);

      if (response.data && response.data.meta) {
        const errors = response.data.meta;

        if (!errors.validation_error && errors.error_message) {
          return this.$toast.error(errors.error_message);
        }

        const messages = Object.entries(errors.validation_error);
        return messages.forEach((item) => {
          this.$toast.error(`${item[0]}: ${item[1]}`, { duration: 5000 });
        });
      }

      return this.$toast.error(response.data.error_message);
    },

    /**
     *
     * @param price
     * @returns {string}
     */
    toCurrency(price) {
      return new Intl.NumberFormat('fa-IR').format(price);
    },
    toEnglishDigit(string) {
      if (string) {
        if (typeof string === 'number') {
          string = string.toString();
        }
        return string.toString().replace(/[\u0660-\u0669\u06F0-\u06F9]/g, function (event) {
          return event.charCodeAt(0) & 0xf;
        });
      }
    },
    normalizeDataTable(data, meta) {
      if (!meta) {
        return data;
      }
      return data.map((item, i) => {
        return {
          ...item,
          row: meta.current_page * meta.per_page + (i + 1 - meta.per_page)
        };
      });
    },
    /**
     * @param text
     * @returns {string}
     */
    slugify(text) {
      if (!text) {
        return '';
      }
      return text.toLowerCase().trim().replace(/\s+/g, '-').replace(/-+/g, '-');
    },
    /**
     * @param path
     * @param noSlash
     * @returns {string}
     */
    imageURL(path, noSlash = false) {
      if (noSlash) {
        return `${this.$baseUrl}${path}`;
      }
      return `${this.$baseUrl}/${path}`;
    },

    /**
     * Remove all commas in String
     */
    removeCommas(number) {
      if (!number) return 0;
      if (number.toString().includes(',')) {
        number = number.replace(/,\s?/g, '');
      }
      return typeof number === 'number' ? number : parseInt(number, 10);
    },

    handleExpand(item) {
      if (this.dataTable.expanded[0] === item) {
        this.dataTable.expanded = [];
      } else {
        this.dataTable.expanded = [item];
      }
    }
  }
});
