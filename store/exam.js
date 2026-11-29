import { EXAM } from '~/api';

export const state = () => ({
  exams: []
});

export const getters = {
  exams: (state) => state.exams
};

export const mutations = {
  SET: (state, payload) => {
    for (const [key, value] of Object.entries(payload)) {
      state[key] = value;
    }
  }
};

export const actions = {
  async get({ commit }, payload) {
    try {
      const response = await this.$axios.$get(EXAM(payload));
      commit('SET', { exams: response.data });
      return response;
    } catch (e) {
      console.log(e);
    }
  },
  add({ commit }, payload) {
    return this.$axios.$post(EXAM(), payload);
  },
  single({ commit }, payload) {
    return this.$axios.$get(EXAM(payload));
  },
  update({ commit }, { id, body }) {
    return this.$axios.$put(EXAM(id), body);
  },
  delete({ commit }, id) {
    return this.$axios.$delete(EXAM(id));
  }
};
