import { SLIDER } from '~/api';

export const state = () => ({
  sliders: [],
  positions: [
    // { text: 'بالا', value: 'top' },
    // { text: 'پایین', value: 'bottom' },
    { text: 'راست', value: 'right' },
    { text: 'چپ', value: 'left' }
  ]
});

export const getters = {
  sliders: (state) => state.sliders,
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
      const response = await this.$axios.$get(SLIDER(payload));
      commit('SET', { sliders: response.data });
      return response;
    } catch (e) {
      console.log(e);
    }
  },
  add({ commit }, payload) {
    return this.$axios.$post(SLIDER(), payload);
  },
  single({ commit }, payload) {
    return this.$axios.$get(SLIDER(payload));
  },
  update({ commit }, { id, body }) {
    return this.$axios.$put(SLIDER(id), body);
  },
  delete({ commit }, id) {
    return this.$axios.$delete(SLIDER(id));
  }
};
