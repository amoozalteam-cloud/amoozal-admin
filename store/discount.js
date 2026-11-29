import { DISCOUNT, DISCOUNT_BULK } from '~/api';

export const state = () => ({
  discounts: [],
  types: [
    { text: 'درصد', value: 'percent' },
    { text: 'ثابت', value: 'const' }
  ]
});

export const getters = {
  types: (state) => state.types,
  discounts: (state) => state.discounts,
  getType: (state) => (value) => state.types.find((item) => item.value === value)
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
      const response = await this.$axios.$get(DISCOUNT(payload));
      commit('SET', { discounts: response.data });
      return response;
    } catch (e) {
      console.log(e);
    }
  },
  add({ commit }, payload) {
    return this.$axios.$post(DISCOUNT(), payload);
  },
  addBulk({ commit }, payload) {
    return this.$axios.$post(DISCOUNT_BULK(), payload);
  },
  single({ commit }, payload) {
    return this.$axios.$get(DISCOUNT(payload));
  },
  update({ commit }, { id, body }) {
    return this.$axios.$put(DISCOUNT(id), body);
  },
  updateBulk({ commit }, { id, body }) {
    return this.$axios.$put(DISCOUNT_BULK(id), body);
  },
  delete({ commit }, id) {
    return this.$axios.$delete(DISCOUNT(id));
  }
};
