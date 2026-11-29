import { TEACHER } from '~/api';

export const state = () => ({
  teachers: []
});

export const getters = {
  teachers: (state) => state.teachers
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
      const response = await this.$axios.$get(TEACHER(payload));
      commit('SET', { teachers: response.data });
      return response;
    } catch (e) {
      console.log(e);
    }
  },
  add({ commit }, payload) {
    return this.$axios.$post(TEACHER(), payload);
  },
  single({ commit }, payload) {
    return this.$axios.$get(TEACHER(payload));
  },
  update({ commit }, { id, body }) {
    return this.$axios.$put(TEACHER(id), body);
  },
  delete({ commit }, id) {
    return this.$axios.$delete(TEACHER(id));
  }
};
