import { SEASON } from '~/api';

export const state = () => ({
  seasons: [],
  types: [
    { text: 'ویدئو', value: 'VIDEO' },
    { text: 'امتحان', value: 'EXAM' },
    { text: 'مطالعه', value: 'READING' },
    { text: 'نظرسنجی', value: 'SURVEY' },
    { text: 'جلسه زنده', value: 'LIVE' }
  ]
});

export const getters = {
  seasons: (state) => state.seasons,
  types: (state) => state.types,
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
      const response = await this.$axios.$get(SEASON(payload));
      commit('SET', { seasons: response.data });
      return response;
    } catch (e) {
      console.log(e);
    }
  },
  add({ commit }, payload) {
    return this.$axios.$post(SEASON(), payload);
  },
  single({ commit }, payload) {
    return this.$axios.$get(SEASON(payload));
  },
  update({ commit }, { id, body }) {
    return this.$axios.$put(SEASON(id), body);
  },
  delete({ commit }, id) {
    return this.$axios.$delete(SEASON(id));
  }
};
