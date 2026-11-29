import { ALBUM } from '~/api';

export const state = () => ({
  albums: []
});

export const getters = {
  albums: (state) => state.albums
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
      const response = await this.$axios.$get(ALBUM(payload));
      commit('SET', { albums: response.data });
      return response;
    } catch (e) {
      console.log(e);
    }
  },
  add({ commit }, payload) {
    return this.$axios.$post(ALBUM(), payload);
  },
  single({ commit }, payload) {
    return this.$axios.$get(ALBUM(payload));
  },
  update({ commit }, { id, body }) {
    return this.$axios.$put(ALBUM(id), body);
  },
  delete({ commit }, id) {
    return this.$axios.$delete(ALBUM(id));
  }
};
