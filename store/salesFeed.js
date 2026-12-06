// اعلان لید جدید و خرید موفق جدید (پنل فروش)
export const state = () => ({ items: [], unread: 0 });

export const mutations = {
  ADD(state, items) {
    state.items = items.concat(state.items).slice(0, 30);
    state.unread += items.length;
  },
  READ(state) {
    state.unread = 0;
  }
};
