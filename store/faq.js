import { FAQ } from '~/api';

export const state = () => ({});

export const getters = {};

export const actions = {
  get({ commit }, query) {
    return this.$axios.$get(FAQ(query));
  },
  async single({ commit }, id) {
    return await this.$axios.$get(FAQ(id));
  },
  async add({ commit }, payload) {
    return await this.$axios.$post(FAQ(), payload);
  },
  async update({ commit }, payload) {
    return await this.$axios.$put(FAQ(payload.id), payload.data);
  },
  async delete({ commit }, id) {
    return await this.$axios.$delete(FAQ(id));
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
