import { AUTH } from '~/api';

export const state = () => ({
  statuses: [
    { text: 'همه موارد', value: null },
    { text: 'منتشر شده', value: 1 },
    { text: 'عدم انتشار', value: 0 }
  ]
});

export const getters = {
  statuses: (state) => state.statuses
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
  createOTP({ commit }, payload) {
    return this.$axios.$post(AUTH(), payload);
  }
};
