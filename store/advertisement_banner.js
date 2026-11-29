import { ADVERTISEMENT } from '~/api';

export const state = () => ({});

export const getters = {};

export const mutations = {
  SET: (state, payload) => {
    for (const [key, value] of Object.entries(payload)) {
      state[key] = value;
    }
  },
  TOGGLE: (state, name) => (state[name] = !state[name])
};

export const actions = {
  get({ commit }, payload) {
    return this.$axios.$get(ADVERTISEMENT(payload));
  },
  add({ commit }, payload) {
    return this.$axios.$post(ADVERTISEMENT(), payload);
  },
  single({ commit }, payload) {
    return this.$axios.$get(ADVERTISEMENT(payload));
  },
  update({ commit }, { id, body }) {
    return this.$axios.$put(ADVERTISEMENT(id), body);
  },
  delete({ commit }, id) {
    return this.$axios.$delete(ADVERTISEMENT(id));
  }
};
