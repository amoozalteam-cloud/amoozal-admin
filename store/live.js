import { LIVE } from '~/api';

export const state = () => ({
  lives: []
});

export const getters = {
  lives: (state) => state.lives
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
      const response = await this.$axios.$get(LIVE(payload));
      commit('SET', { lives: response.data });
      return response;
    } catch (e) {
      console.log(e);
    }
  },
  add({ commit }, payload) {
    return this.$axios.$post(LIVE(), payload);
  },
  single({ commit }, payload) {
    return this.$axios.$get(LIVE(payload));
  },
  update({ commit }, { id, body }) {
    return this.$axios.$put(LIVE(id), body);
  },
  delete({ commit }, id) {
    return this.$axios.$delete(LIVE(id));
  }
};
