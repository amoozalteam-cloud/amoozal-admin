import { QUESTION_BOX } from '~/api';

export const state = () => ({});

export const getters = {};

export const actions = {
  get({ commit }, query) {
    return this.$axios.$get(QUESTION_BOX(query));
  },
  async single({ commit }, id) {
    return await this.$axios.$get(QUESTION_BOX(id));
  },
  async add({ commit }, { body }) {
    return await this.$axios.$post(QUESTION_BOX(), body);
  },
  async update({ commit }, { id, body }) {
    return await this.$axios.$put(QUESTION_BOX(id), body);
  },
  async delete({ commit }, id) {
    return await this.$axios.$delete(QUESTION_BOX(id));
  }
};

export const mutations = {
  SET: (state, payload) => {
    for (const [key, value] of Object.entries(payload)) {
      state[key] = value;
    }
  },
  TOGGLE: (state, name) => (state[name] = !state[name])
};
