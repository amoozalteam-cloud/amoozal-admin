import { COMMENT } from '~/api';

export const state = () => ({
  comments: []
});

export const getters = {
  comments: (state) => state.comments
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
      const response = await this.$axios.$get(COMMENT(payload));
      commit('SET', { comments: response.data });
      return response;
    } catch (e) {
      console.log(e);
    }
  },
  add({ commit }, payload) {
    return this.$axios.$post(COMMENT(), payload);
  },
  single({ commit }, payload) {
    return this.$axios.$get(COMMENT(payload));
  },
  update({ commit }, { id, body }) {
    return this.$axios.$put(COMMENT(id), body);
  },
  delete({ commit }, id) {
    return this.$axios.$delete(COMMENT(id));
  }
};
