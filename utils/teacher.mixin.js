export default {
  data: () => ({
    flag: {
      teacherLoading: false
    },
    teachers: [],
    searchTeacher: ''
  }),
  async created() {
    await this.getTeachers();
  },
  methods: {
    async getTeachers() {
      const query = this.searchTeacher && this.searchTeacher.length > 1 ? `?filter[name]=${this.searchTeacher}` : '';
      this.flag.teacherLoading = true;
      try {
        const { data } = await this.$store.dispatch('teacher/get', query);
        this.teachers = data;
      } catch (e) {
        this.errorHandler(e);
      }
      this.flag.teacherLoading = false;
    }
  }
};
