<template>
  <div class="pin-code d-flex align-center justify-between" dir="ltr">
    <v-text-field
      v-for="index in maxLength"
      :id="`input-${index}`"
      :key="index"
      v-model="codes[index - 1]"
      :background-color="background"
      :filled="filled"
      :outlined="outlined"
      :rounded="rounded"
      :solo="solo"
      class="mx-1 text-justify-center"
      height="72"
      maxlength="1"
      type="tel"
      @keyup="checkInput(index)"
      @keyup.delete.exact="goBack(index)"
    ></v-text-field>
  </div>
</template>

<script>
export default {
  name: 'PinCodeInput',
  props: {
    length: {
      type: String,
      default: '4'
    },
    solo: {
      type: Boolean,
      default: false
    },
    filled: {
      type: Boolean,
      default: false
    },
    rounded: {
      type: Boolean,
      default: false
    },
    outlined: {
      type: Boolean,
      default: false
    },
    background: {
      type: String,
      default: 'white'
    }
  },
  data() {
    return {
      codes: []
    };
  },
  computed: {
    maxLength() {
      return Number(this.length);
    },
    code() {
      return this.codes.toString().replace(/,/g, '');
    }
  },
  mounted() {
    document.getElementById('input-1').focus();
  },
  methods: {
    checkInput(index) {
      if (index === Number(this.length)) {
        this.$emit('done');
      }
      const char = this.codes[index - 1];
      if (/^[0-9۰-۹]/.test(char)) {
        this.goNext(index);
      } else {
        this.codes.splice(index - 1, 1);
      }
    },
    goNext(index) {
      if (index < Number(this.maxLength)) {
        this.$nextTick(() => {
          document.getElementById(`input-${index + 1}`).focus();
        });
      }
      this.$emit('input', this.toEnglishDigit(this.code));
    },
    goBack(index) {
      this.codes.pop();
      if (index > 1) {
        document.getElementById(`input-${index - 1}`).focus();
      }
      this.$emit('input', this.toEnglishDigit(this.code));
    }
  }
};
</script>

<style lang="scss">
.pin-code input {
  font-size: 42px !important;
  max-height: 70px !important;
}
</style>
