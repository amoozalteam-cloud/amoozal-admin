import { DEPARTMENT } from '~/api';

export const state = () => ({
  departments: []
});

export const getters = {
  departments: (state) => state.departments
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
      const response = await this.$axios.$get(DEPARTMENT(payload));
      commit('SET', { departments: response.data });
      return response;
    } catch (e) {
      console.log(e);
    }
  },
  add({ commit }, payload) {
    return this.$axios.$post(DEPARTMENT(), payload);
  },
  single({ commit }, payload) {
    return this.$axios.$get(DEPARTMENT(payload));
  },
  update({ commit }, { id, body }) {
    return this.$axios.$put(DEPARTMENT(id), body);
  },
  delete({ commit }, id) {
    return this.$axios.$delete(DEPARTMENT(id));
  }
};
