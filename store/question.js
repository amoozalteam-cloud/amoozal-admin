import { QUESTION } from '~/api';

export const state = () => ({
  questions: []
});

export const getters = {
  questions: (state) => state.questions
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
      const response = await this.$axios.$get(QUESTION(payload));
      commit('SET', { questions: response.data });
      return response;
    } catch (e) {
      console.log(e);
    }
  },
  add({ commit }, payload) {
    return this.$axios.$post(QUESTION(), payload);
  },
  single({ commit }, payload) {
    return this.$axios.$get(QUESTION(payload));
  },
  update({ commit }, { id, body }) {
    return this.$axios.$put(QUESTION(id), body);
  },
  delete({ commit }, id) {
    return this.$axios.$delete(QUESTION(id));
  }
};
