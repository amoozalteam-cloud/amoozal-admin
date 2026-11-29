import { VIDEO } from '~/api';

export const state = () => ({
  videos: []
});

export const getters = {
  videos: (state) => state.videos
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
      const response = await this.$axios.$get(VIDEO(payload));
      commit('SET', { videos: response.data });
      return response;
    } catch (e) {
      console.log(e);
    }
  },
  add({ commit }, payload) {
    return this.$axios.$post(VIDEO(), payload);
  },
  single({ commit }, payload) {
    return this.$axios.$get(VIDEO(payload));
  },
  update({ commit }, { id, body }) {
    return this.$axios.$put(VIDEO(id), body);
  },
  delete({ commit }, id) {
    return this.$axios.$delete(VIDEO(id));
  }
};
