import { PACKAGE, PACKAGE_ACCESS, PACKAGE_STEPS, PACKAGE_VIDEO } from '~/api';

export const state = () => ({
  packages: []
});

export const getters = {
  packages: (state) => state.packages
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
      const response = await this.$axios.$get(PACKAGE(payload));
      commit('SET', { packages: response.data });
      return response;
    } catch (e) {
      console.log(e);
    }
  },
  add({ commit }, payload) {
    return this.$axios.$post(PACKAGE(), payload);
  },
  single({ commit }, payload) {
    return this.$axios.$get(PACKAGE(payload));
  },
  update({ commit }, { id, body }) {
    return this.$axios.$put(PACKAGE(id), body);
  },
  // only takes the package off the site; works even when other fields are empty
  unpublish({ commit }, id) {
    return this.$axios.$put(PACKAGE(`${id}/unpublish`));
  },
  addAccess({ commit }, payload) {
    return this.$axios.$post(PACKAGE_ACCESS(), payload);
  },
  delete({ commit }, id) {
    return this.$axios.$delete(PACKAGE(id));
  },

  getSteps({ commit }, { packageID, query }) {
    return this.$axios.$get(PACKAGE_STEPS(packageID, query));
  },
  updateStep({ commit }, { packageID, id, body }) {
    return this.$axios.$put(PACKAGE_STEPS(packageID, id), body);
  },
  addStep({ commit }, { packageID, body }) {
    return this.$axios.$post(PACKAGE_STEPS(packageID), body);
  },
  deleteStep({ commit }, { packageID, id }) {
    return this.$axios.$delete(PACKAGE_STEPS(packageID, id));
  },

  getFreeVideo({ commit }, { packageId, query }) {
    return this.$axios.$get(PACKAGE_VIDEO(packageId, '', query));
  },
  deleteVideo({ commit }, { packageId, id }) {
    return this.$axios.$delete(PACKAGE_VIDEO(packageId, id));
  },
  freeVideoUpdate({ commit }, { packageId, id, body }) {
    return this.$axios.$put(PACKAGE_VIDEO(packageId, id), body);
  },
  freeVideoAdd({ commit }, { packageId, body }) {
    return this.$axios.$post(PACKAGE_VIDEO(packageId), body);
  }
};
