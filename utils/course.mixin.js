export default {
  data: () => ({
    flag: {
      courseLoading: false
    },
    courses: [],
    searchCourse: ''
  }),
  created() {
    this.getCourses();
  },
  methods: {
    async getCourses() {
      try {
        this.flag.courseLoading = true;
        const query =
          this.searchCourse && this.searchCourse.length > 1
            ? `?filter[header_title]=${this.searchCourse}&filter[is_published]=1`
            : '';
        const { data } = await this.$store.dispatch('course/get', query);
        this.courses = data;
      } catch (e) {
        this.errorHandler(e);
      }
      this.flag.courseLoading = false;
    }
  }
};
