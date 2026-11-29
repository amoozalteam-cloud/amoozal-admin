import { PARALLEL } from '~/api';

export const state = () => ({
  parallels: []
});

export const getters = {
  parallels: (state) => state.parallels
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
      const response = await this.$axios.$get(PARALLEL(payload));
      commit('SET', { parallels: response.data });
      return response;
    } catch (e) {
      console.log(e);
    }
  },
  add({ commit }, payload) {
    return this.$axios.$post(PARALLEL(), payload);
  },
  single({ commit }, payload) {
    return this.$axios.$get(PARALLEL(payload));
  },
  update({ commit }, { id, body }) {
    return this.$axios.$put(PARALLEL(id), body);
  },
  delete({ commit }, id) {
    return this.$axios.$delete(PARALLEL(id));
  }
};
