import { PARTNERS } from '~/api';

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
  get({ commit }, payload) {
    return this.$axios.$get(PARTNERS(payload));
  },
  add({ commit }, payload) {
    return this.$axios.$post(PARTNERS(), payload);
  },
  single({ commit }, payload) {
    return this.$axios.$get(PARTNERS(payload));
  },
  update({ commit }, { id, body }) {
    return this.$axios.$put(PARTNERS(id), body);
  },
  delete({ commit }, id) {
    return this.$axios.$delete(PARTNERS(id));
  }
};
