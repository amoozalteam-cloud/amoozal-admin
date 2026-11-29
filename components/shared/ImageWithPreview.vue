<template>
  <v-dialog v-model="dialog" width="800" @click:outside="$emit('close')">
    <template #activator="{ on, attrs }">
      <v-hover v-slot="{ hover }">
        <v-img
          :class="[
            'pointer d-flex align-center text-center w-full ml-1 grey lighten-2',
            imageClass,
            { rounded: rounded }
          ]"
          :contain="contain"
          :height="height"
          :lazy-src="path"
          :max-height="height"
          :max-width="width"
          :min-width="width"
          :src="path"
          :width="width"
          v-bind="attrs"
          v-on="on"
        >
          <v-fade-transition>
            <template v-if="hover">
              <v-btn
                v-if="withDelete"
                v-tippy
                color="error"
                content="حذف این تصویر"
                fab
                x-small
                @click.stop="$emit('delete')"
              >
                <v-icon>mdi-close-thick</v-icon>
              </v-btn>
              <v-icon v-else color="white" large>mdi-magnify-plus-outline</v-icon>
            </template>
          </v-fade-transition>
        </v-img>
      </v-hover>
    </template>
    <v-sheet class="pa-4 image-modal position-relative" color="white">
      <InnerImageZoom :src="path" fullscreen-on-mobile />
      <v-btn absolute color="red" left text top @click="dialog = false">
        <v-icon>mdi-close</v-icon>
        <span class="mr-1">بستن</span>
      </v-btn>
    </v-sheet>
  </v-dialog>
</template>

<script>
import 'vue-inner-image-zoom/lib/vue-inner-image-zoom.css';
import InnerImageZoom from 'vue-inner-image-zoom';

export default {
  components: { InnerImageZoom },
  props: {
    withDelete: { type: Boolean, default: false },
    show: { type: Boolean, default: false },
    contain: { type: Boolean, default: false },
    rounded: { type: Boolean, default: false },
    path: { type: String, required: true },
    width: { type: String, default: '60' },
    height: { type: String, default: '60' },
    imageClass: { type: String, default: '' }
  },
  data() {
    return {
      dialog: false
    };
  }
};
</script>

<style lang="scss" scoped></style>
