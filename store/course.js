import {
  COURSE,
  COURSE_INVITE_LINK,
  COURSE_PACKAGE,
  COURSE_SAMPLE,
  COURSE_SELL_TYPE,
  COURSE_STUDENT,
  COURSE_STUDENT_ACCESS_MANUALLY,
  COURSE_STUDENT_DELETE_ACCESS,
  COURSE_STUDENT_RESTORE_ACCESS,
  COURSE_STUDENT_EXAM,
  COURSE_STUDENT_SCORE_MANUALLY,
  COURSE_STUDENT_SEASON_EXAM,
  COURSE_VIDEO
} from '~/api/course';

export const state = () => ({
  courses: [],
  sellTypes: [],
  levels: [
    { text: 'مبانی', value: 'basic' },
    { text: 'متوسطه', value: 'intermediate' },
    { text: 'پیشرفته', value: 'advance' }
  ],
  studentAccessTypes: [
    { text: 'رایگان', value: 'free' },
    { text: 'با مدرک', value: 'with_degree' },
    { text: 'با مدرک تمدید شده', value: 'extended_with_degree' },
    { text: 'بدون مدرک', value: 'non_degree' }
  ]
});

export const getters = {
  courses: (state) => state.courses,
  sellTypes: (state) => state.sellTypes,
  getTypes: (state) => state.studentAccessTypes
};

export const mutations = {
  SET: (state, payload) => {
    for (const [key, value] of Object.entries(payload)) {
      state[key] = value;
    }
  },
  TOGGLE: (state, name) => (state[name] = !state[name])
};

export const actions = {
  async get({ commit }, payload) {
    try {
      const response = await this.$axios.$get(COURSE(payload));
      commit('SET', { courses: response.data });
      return response;
    } catch (e) {
      console.log(e);
    }
  },
  add({ commit }, payload) {
    return this.$axios.$post(COURSE(), payload);
  },
  single({ commit }, id) {
    return this.$axios.$get(COURSE(id));
  },
  update({ commit }, { id, body }) {
    return this.$axios.$put(COURSE(id), body);
  },
  delete({ commit }, id) {
    return this.$axios.$delete(COURSE(id));
  },
  async getSellTypes({ commit }, { id, payload }) {
    try {
      const response = await this.$axios.$get(COURSE_SELL_TYPE(id, payload));
      commit('SET', { sellTypes: response.data });
      return response;
    } catch (e) {
      console.log(e);
    }
  },
  addSellType({ commit }, { id, payload, body }) {
    return this.$axios.$post(COURSE_SELL_TYPE(id, payload), body);
  },
  updateSellType({ commit }, { id, payload, body }) {
    return this.$axios.$put(COURSE_SELL_TYPE(id, payload), body);
  },
  getPackages({ commit }, { id, query }) {
    return this.$axios.$get(COURSE_PACKAGE(id, query));
  },
  getPortfolio({ commit }, { id, query }) {
    return this.$axios.$get(COURSE_SAMPLE(id, query));
  },
  addPortfolio({ commit }, { id, body }) {
    return this.$axios.$post(COURSE_SAMPLE(id), body);
  },
  updatePortfolio({ commit }, { id, body }) {
    return this.$axios.$put(COURSE_SAMPLE(id), body);
  },
  deletePortfolio({ commit }, { id, portfolioID }) {
    return this.$axios.$delete(COURSE_SAMPLE(id, portfolioID));
  },
  getInvite({ commit }, { id, query }) {
    return this.$axios.$get(COURSE_INVITE_LINK(id, query));
  },
  addInvite({ commit }, { id, body }) {
    return this.$axios.$post(COURSE_INVITE_LINK(id), body);
  },
  updateInvite({ commit }, { id, modelID, body }) {
    return this.$axios.$put(COURSE_INVITE_LINK(id, modelID), body);
  },
  deleteInvite({ commit }, { id, portfolioID }) {
    return this.$axios.$delete(COURSE_INVITE_LINK(id, portfolioID));
  },
  getStudent({ commit }, { id, query }) {
    return this.$axios.$get(COURSE_STUDENT(id, query));
  },
  getStudentExam({ commit }, { id, modelID, query }) {
    return this.$axios.$get(COURSE_STUDENT_EXAM(id, modelID, query));
  },
  addStudent({ commit }, { id, body }) {
    return this.$axios.$post(COURSE_STUDENT(id), body);
  },
  updateStudent({ commit }, { id, modelID, body }) {
    return this.$axios.$put(COURSE_STUDENT(id, modelID), body);
  },
  deleteStudent({ commit }, { id, portfolioID }) {
    return this.$axios.$delete(COURSE_STUDENT(id, portfolioID));
  },
  setStudentScore({ commit }, { id, modelID, body }) {
    return this.$axios.$post(COURSE_STUDENT_SCORE_MANUALLY(id, modelID), body);
  },
  setStudentExamScore({ commit }, { id, studentID, seasonID, examID, body }) {
    return this.$axios.$post(COURSE_STUDENT_SEASON_EXAM(id, studentID, seasonID, examID), body);
  },
  addStudentAccess({ commit }, { id, body }) {
    return this.$axios.$post(COURSE_STUDENT_ACCESS_MANUALLY(id), body);
  },
  deleteStudentAccess({ commit }, { id, modelID }) {
    return this.$axios.$delete(COURSE_STUDENT_DELETE_ACCESS(id, modelID));
  },
  restoreStudentAccess({ commit }, { id, modelID, months }) {
    return this.$axios.$post(COURSE_STUDENT_RESTORE_ACCESS(id, modelID), { months });
  },
  getFreeVideo({ commit }, { courseId, query }) {
    return this.$axios.$get(COURSE_VIDEO(courseId, '', query));
  },
  deleteVideo({ commit }, { courseId, id }) {
    return this.$axios.$delete(COURSE_VIDEO(courseId, id));
  },
  freeVideoUpdate({ commit }, { courseId, id, body }) {
    return this.$axios.$put(COURSE_VIDEO(courseId, id), body);
  },
  freeVideoAdd({ commit }, { courseId, body }) {
    return this.$axios.$post(COURSE_VIDEO(courseId), body);
  }
};
