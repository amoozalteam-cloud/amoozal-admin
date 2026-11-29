import { STUDENT, STUDENT_REPLACE_NUMBER, STUDENT_WALLET, STUDENT_WALLET_CHARGE, STUDENT_WALLET_DECREASE } from '~/api';

export const state = () => ({
  students: []
});

export const getters = {
  students: (state) => state.students
};

export const mutations = {
  SET: (state, payload) => {
    for (const [key, value] of Object.entries(payload)) {
      state[key] = value;
    }
  }
};

export const actions = {
  async get({ commit }, payload) {
    try {
      const response = await this.$axios.$get(STUDENT(payload));
      commit('SET', { students: response.data });
      return response;
    } catch (e) {
      console.log(e);
    }
  },
  changeMobile({ commit }, payload) {
    return this.$axios.$post(STUDENT_REPLACE_NUMBER(), payload);
  },
  single({ commit }, payload) {
    return this.$axios.$get(STUDENT(payload));
  },
  wallet({ commit }, id) {
    return this.$axios.$get(STUDENT_WALLET(id));
  },
  walletCharge({ commit }, { id, body }) {
    return this.$axios.$post(STUDENT_WALLET_CHARGE(id), body);
  },
  walletDecrease({ commit }, { id, body }) {
    return this.$axios.$post(STUDENT_WALLET_DECREASE(id), body);
  }
};
