import { CONTACT, CONTACT_REPLY, CONTACT_REPLY_LIST } from '~/api';

export const state = () => ({});

export const getters = {};

export const mutations = {
  SET: (state, payload) => {
    for (const [key, value] of Object.entries(payload)) {
      state[key] = value;
    }
  }
};

export const actions = {
  get({ commit }, payload) {
    return this.$axios.$get(CONTACT(payload));
  },
  getReplies({ commit }, { query, id }) {
    return this.$axios.$get(CONTACT_REPLY_LIST(id, query));
  },
  reply({ commit }, { body, id }) {
    return this.$axios.$post(CONTACT_REPLY(id), body);
  }
};
