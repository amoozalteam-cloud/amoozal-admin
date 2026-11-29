import { BANNER } from '~/api';

export const state = () => ({
  banners: [],
  positions: [
    { text: 'راست', value: 'right' },
    { text: 'چپ', value: 'left' }
  ]
});

export const getters = {
  banners: (state) => state.banners,
  positions: (state) => state.positions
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
      const response = await this.$axios.$get(BANNER(payload));
      commit('SET', { banners: response.data });
      return response;
    } catch (e) {
      console.log(e);
    }
  },
  add({ commit }, payload) {
    return this.$axios.$post(BANNER(), payload);
  },
  single({ commit }, payload) {
    return this.$axios.$get(BANNER(payload));
  },
  update({ commit }, { id, body }) {
    return this.$axios.$put(BANNER(id), body);
  },
  delete({ commit }, id) {
    return this.$axios.$delete(BANNER(id));
  }
};
