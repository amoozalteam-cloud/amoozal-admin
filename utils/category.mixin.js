export default {
  data: () => ({
    flag: {
      categoryLoading: false
    },
    categories: [],
    searchCategory: ''
  }),
  async created() {
    await this.getCategories();
  },
  methods: {
    async getCategories() {
      const query =
        this.searchCategory && this.searchCategory.length > 1 ? `?filter[header_title]=${this.searchCategory}` : '';
      this.flag.categoryLoading = true;
      try {
        const { data } = await this.$store.dispatch('category/get', query);
        this.categories = data;
      } catch (e) {
        this.errorHandler(e);
      }
      this.flag.categoryLoading = false;
    }
  }
};
