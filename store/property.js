import { PROPERTY } from '~/api';

export const state = () => ({
  properties: []
});

export const getters = {
  properties: (state) => state.properties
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
      const response = await this.$axios.$get(PROPERTY(payload));
      commit('SET', { properties: response.data });
      return response;
    } catch (e) {
      console.log(e);
    }
  },
  add({ commit }, payload) {
    return this.$axios.$post(PROPERTY(), payload);
  },
  single({ commit }, payload) {
    return this.$axios.$get(PROPERTY(payload));
  },
  update({ commit }, { id, body }) {
    return this.$axios.$put(PROPERTY(id), body);
  },
  delete({ commit }, id) {
    return this.$axios.$delete(PROPERTY(id));
  }
};
