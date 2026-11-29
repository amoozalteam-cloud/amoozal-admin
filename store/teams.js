import { TEAMS } from '~/api';

export const state = () => ({});

export const getters = {};

export const mutations = {
  SET: (state, payload) => {
    for (const [key, value] of Object.entries(payload)) {
      state[key] = value;
    }
  }
};

export const actions = {
  async get({ commit }, payload) {
    return this.$axios.$get(TEAMS(payload));
  },
  add({ commit }, payload) {
    return this.$axios.$post(TEAMS(), payload);
  },
  single({ commit }, payload) {
    return this.$axios.$get(TEAMS(payload));
  },
  update({ commit }, { id, body }) {
    return this.$axios.$put(TEAMS(id), body);
  },
  delete({ commit }, id) {
    return this.$axios.$delete(TEAMS(id));
  }
};
