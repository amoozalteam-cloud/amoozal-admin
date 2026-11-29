export default {
  data: () => ({
    flag: {
      tagLoading: false
    },
    tags: [],
    searchTag: ''
  }),
  computed: {
    canSearch() {
      return this.searchTag && this.searchTag.length > 2;
    }
  },
  async created() {
    await this.getTags();
  },
  methods: {
    getTagsOnInput() {
      setTimeout(async () => {
        if (this.canSearch && !this.flag.courseLoading) {
          await this.getCourses();
        }
      }, 1000);
    },
    async getTags() {
      const query = this.canSearch ? `?filter[tag_name]=${this.searchTag}` : '';
      this.flag.tagLoading = true;
      try {
        const { data } = await this.$store.dispatch('tag/get', query);
        this.tags = data;
      } catch (e) {
        this.errorHandler(e);
      }
      this.flag.tagLoading = false;
    }
  }
};
