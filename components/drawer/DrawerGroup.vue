<template>
  <v-list-group :color="color" :group="list.name" :value="list.active" no-action>
    <template #activator>
      <DrawerListItem :list="list" dense sub-group />
    </template>
    <template v-for="(child, childIndex) in list.children">
      <v-list-group v-if="child.children" :key="childIndex" :color="color" no-action sub-group>
        <template #activator>
          <DrawerListItem :list="child" class="mr-2" dense sub-group />
        </template>

        <DrawerListItem v-for="(children, i) in child.children" :key="i" :color="color" :list="children" />
      </v-list-group>

      <DrawerListItem v-else :key="childIndex" :color="color" :list="child" exact />
    </template>
  </v-list-group>
</template>

<script>
import DrawerListItem from '~/components/drawer/DrawerListItem';

export default {
  components: { DrawerListItem },
  props: {
    list: {
      type: Object,
      required: true
    },
    dense: {
      type: Boolean,
      default: false
    },
    color: {
      type: String,
      default: 'primary'
    }
  }
};
</script>

<style lang="scss">
.v-list-group--active {
  background-color: rgba(0, 0, 0, 0.1);
}
</style>
