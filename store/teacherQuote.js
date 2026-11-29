import { TEACHER_QUOTE } from '~/api';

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
    return this.$axios.$get(TEACHER_QUOTE(payload));
  },
  add({ commit }, payload) {
    return this.$axios.$post(TEACHER_QUOTE(), payload);
  },
  single({ commit }, payload) {
    return this.$axios.$get(TEACHER_QUOTE(payload));
  },
  update({ commit }, { id, body }) {
    return this.$axios.$put(TEACHER_QUOTE(id), body);
  },
  delete({ commit }, id) {
    return this.$axios.$delete(TEACHER_QUOTE(id));
  }
};
