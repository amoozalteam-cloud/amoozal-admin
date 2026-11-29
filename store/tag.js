import { TAG } from '~/api';

export const state = () => ({
  tags: []
});

export const getters = {
  tags: (state) => state.tags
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
      const response = await this.$axios.$get(TAG(payload));
      commit('SET', { tags: response.data });
      return response;
    } catch (e) {
      console.log(e);
    }
  },
  add({ commit }, payload) {
    return this.$axios.$post(TAG(), payload);
  },
  single({ commit }, payload) {
    return this.$axios.$get(TAG(payload));
  },
  update({ commit }, { id, body }) {
    return this.$axios.$put(TAG(id), body);
  },
  delete({ commit }, id) {
    return this.$axios.$delete(TAG(id));
  }
};
