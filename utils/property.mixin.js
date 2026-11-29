export default {
  data: () => ({
    flag: {
      propertyLoading: false
    },
    properties: [],
    searchProperty: ''
  }),
  async created() {
    await this.getPropertys();
  },
  methods: {
    async getPropertys() {
      const query =
        this.searchProperty && this.searchProperty.length > 1 ? `?filter[title]=${this.searchProperty}` : '';
      this.flag.propertyLoading = true;
      try {
        const { data } = await this.$store.dispatch('property/get', query);
        this.properties = data;
      } catch (e) {
        this.errorHandler(e);
      }
      this.flag.propertyLoading = false;
    }
  }
};
