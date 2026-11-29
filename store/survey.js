import { SURVEY } from '~/api';

export const state = () => ({
  surveys: []
});

export const getters = {
  surveys: (state) => state.surveys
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
      const response = await this.$axios.$get(SURVEY(payload));
      commit('SET', { surveys: response.data });
      return response;
    } catch (e) {
      console.log(e);
    }
  },
  add({ commit }, payload) {
    return this.$axios.$post(SURVEY(), payload);
  },
  single({ commit }, payload) {
    return this.$axios.$get(SURVEY(payload));
  },
  update({ commit }, { id, body }) {
    return this.$axios.$put(SURVEY(id), body);
  },
  delete({ commit }, id) {
    return this.$axios.$delete(SURVEY(id));
  }
};
