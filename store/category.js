import { CATEGORY } from '~/api';

export const state = () => ({
  categories: []
});

export const getters = {
  categories: (state) => state.categories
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
      const response = await this.$axios.$get(CATEGORY(payload));
      commit('SET', { categories: response.data });
      return response;
    } catch (e) {
      console.log(e);
    }
  },
  add({ commit }, payload) {
    return this.$axios.$post(CATEGORY(), payload);
  },
  single({ commit }, payload) {
    return this.$axios.$get(CATEGORY(payload));
  },
  update({ commit }, { id, body }) {
    return this.$axios.$put(CATEGORY(id), body);
  },
  delete({ commit }, id) {
    return this.$axios.$delete(CATEGORY(id));
  }
};
