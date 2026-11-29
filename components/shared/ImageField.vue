<template>
  <v-sheet
    :max-width="width"
    :min-height="height"
    :min-width="width"
    class="bordered rounded position-relative"
    color="#fff8ee"
  >
    <v-img
      :contain="contain"
      :height="height"
      :src="theImage"
      :width="width"
      alt="image-field"
      aspect-ratio="1"
      class="image-field pa-0"
    >
      <div :class="['d-flex h-full upload-image position-relative', { 'text-body-2': dense }]">
        <div v-if="pdf" class="d-flex align-start justify-center w-full pt-4">
          <v-btn :href="imagePath" color="error" depressed small style="z-index: 9">مشاهده PDF</v-btn>
        </div>
        <label :for="`image-field-${theID}`">
          <span v-if="loading" class="d-flex flex-column align-center" style="z-index: 2">
            <v-progress-circular color="primary" indeterminate />
            <strong class="white--text">درحال ارسال</strong>
          </span>
          <span v-if="pdf" class="mt-1">بارگزاری فایل</span>
          <template v-else-if="!theImage.length">
            <v-icon>mdi-image</v-icon>
            <span class="mt-1">{{ title }}</span>
          </template>
          <span v-else class="font-weight-bold white--text mt-2 title">{{ theImage.name }}</span>
        </label>
        <input
          :id="`image-field-${theID}`"
          :accept="
            pdf
              ? 'application/pdf,application/vnd.ms-excel'
              : accept
                  .split(' ')
                  .map((item) => 'image/' + item)
                  .toString()
          "
          :multiple="multiple"
          :required="required"
          placeholder="Pick an avatar"
          type="file"
          @change="handleImage"
          @click="handleImage"
        />
      </div>
    </v-img>
  </v-sheet>
</template>

<script>
export default {
  props: {
    mediaAction: {
      type: String,
      required: true
    },
    formData: {
      type: String,
      required: true
    },
    title: {
      type: String,
      default: 'بارگزاری عکس'
    },
    text: {
      type: String,
      default: 'ویرایش تصویر'
    },
    accept: {
      type: String,
      default: 'png jpeg bmp'
    },
    imagePath: {
      type: String,
      default: null
    },
    width: {
      type: String,
      default: '100%'
    },
    height: {
      type: String,
      default: '100%'
    },
    contain: {
      type: Boolean,
      default: false
    },
    dense: {
      type: Boolean,
      default: false
    },
    multiple: {
      type: Boolean,
      default: false
    },
    required: {
      type: Boolean,
      default: false
    },
    pdf: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      image: null,
      loading: false
    };
  },
  computed: {
    theID() {
      if (this.mediaAction) {
        return this.mediaAction;
      }
      return this.$vnode.key ? this.$vnode.key : 1;
    },
    theImage() {
      if (this.image) {
        return window.URL.createObjectURL(this.image);
      } else if (this.imagePath) {
        return this.imagePath;
      }
      return '';
    }
  },
  methods: {
    handleImage(e) {
      if (this.multiple) {
        this.image = e.target.files;
      } else {
        this.image = e.target.files[0];
      }
      if (this.image) {
        this.$emit('change');
        this.sendImage();
      }
    },
    async sendImage() {
      this.loading = true;
      try {
        const formData = new FormData();
        formData.append(this.formData, this.image);
        const { data } = await this.$store.dispatch(`media/${this.mediaAction}`, formData);
        this.$emit('input', data.file);
      } catch (e) {
        this.image = null;
        this.errorHandler(e);
      }
      this.loading = false;
    }
  }
};
</script>

<style lang="scss" scoped>
.bordered {
  border: 1px dashed #c3c3c3 !important;
}

.image-field {
  padding: 15px;
  position: absolute;
  top: 0;
  left: 0;
  right: 0;

  .upload-image {
    width: 100%;

    .editMode {
      cursor: pointer;
      background-color: rgba(0, 0, 0, 0.3);
      color: #fff;
      opacity: 0;
      transition: all 300ms;
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: row;
      justify-content: center;
      align-items: center;
    }

    label {
      cursor: pointer;
      padding: 7px 15px;
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 100%;
      width: 100%;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      transition: all 300ms;
    }

    input {
      display: none;
    }

    .button {
      font-weight: bold;
      color: white;
      background-color: #333;
      padding: 5px 10px;
    }

    &:hover {
      .editMode {
        opacity: 1;
      }
    }
  }
}
</style>
