import { READING } from '~/api';

export const state = () => ({
  readings: []
});

export const getters = {
  readings: (state) => state.readings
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
      const response = await this.$axios.$get(READING(payload));
      commit('SET', { readings: response.data });
      return response;
    } catch (e) {
      console.log(e);
    }
  },
  add({ commit }, payload) {
    return this.$axios.$post(READING(), payload);
  },
  single({ commit }, payload) {
    return this.$axios.$get(READING(payload));
  },
  update({ commit }, { id, body }) {
    return this.$axios.$put(READING(id), body);
  },
  delete({ commit }, id) {
    return this.$axios.$delete(READING(id));
  }
};
