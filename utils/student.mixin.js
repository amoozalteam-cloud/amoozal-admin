export default {
  data: () => ({
    flag: {
      studentLoading: false
    },
    students: [],
    searchStudent: ''
  }),
  async created() {
    await this.getStudents();
  },
  methods: {
    async getStudents() {
      const query =
        this.searchStudent && this.searchStudent.length > 1 ? `?filter[mobile_number]=${this.searchStudent}` : '';
      this.flag.studentLoading = true;
      try {
        const { data } = await this.$store.dispatch('student/get', query);
        this.students = data;
      } catch (e) {
        this.errorHandler(e);
      }
      this.flag.studentLoading = false;
    }
  }
};
