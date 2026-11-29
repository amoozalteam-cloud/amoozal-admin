export default {
  data: () => ({
    flag: {
      packageLoading: false
    },
    packages: [],
    searchPackage: ''
  }),
  async created() {
    await this.getPackages();
  },
  methods: {
    async getPackages() {
      const query =
        this.searchPackage && this.searchPackage.length > 1 ? `?filter[header_title]=${this.searchPackage}` : '';
      this.flag.packageLoading = true;
      try {
        const { data } = await this.$store.dispatch('package/get', query);
        this.packages = data;
      } catch (e) {
        this.errorHandler(e);
      }
      this.flag.packageLoading = false;
    }
  }
};
