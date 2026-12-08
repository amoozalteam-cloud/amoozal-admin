<template>
  <v-list-item
    :active-class="`${color}--text`"
    :class="['my-1 ml-1', { 'pr-0': subGroup }]"
    :dense="dense"
    :exact="exact"
    :to="list.path"
    dark
  >
    <v-list-item-icon v-if="list.icon">
      <v-icon>{{ list.icon }}</v-icon>
    </v-list-item-icon>
    <v-list-item-title class="text-lg-body-1 font-weight-bold" style="line-height: 1.5">
      {{ list.title }}
      <span v-if="list.badge" class="nbadge">{{ Number(list.badge).toLocaleString('fa-IR') }}</span>
    </v-list-item-title>
  </v-list-item>
</template>

<script>
export default {
  name: 'DrawerListItem',
  props: {
    list: {
      type: Object,
      required: true
    },
    subGroup: {
      type: Boolean,
      default: false
    },
    dense: {
      type: Boolean,
      default: false
    },
    color: {
      type: String,
      default: 'primary'
    },
    exact: {
      type: Boolean,
      default: false
    }
  }
};
</script>

<style scoped>
.nbadge {
  background: #e04848;
  color: #fff;
  border-radius: 20px;
  font-size: 11px;
  padding: 0 8px;
  margin-right: 6px;
  vertical-align: middle;
}
</style>
