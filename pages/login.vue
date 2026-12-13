<template>
  <div class="amz-login-bg">
    <v-container>
      <v-row align="center" class="h-screen" justify="center">
        <v-col cols="12" lg="4" md="5" xl="3">
          <div class="mb-6 text-center">
            <img alt="آموزال" height="56" src="/images/logo-needle.svg" />
            <div class="mt-2 grey--text text--darken-1">پنل مدیریت</div>
          </div>
          <v-card class="rounded-xl pa-8" elevation="0" outlined>
            <div class="d-flex flex-column">
              <v-icon class="mb-8" size="95">mdi-fingerprint</v-icon>
              <v-form ref="form" v-model="flag.isValid" @submit.prevent="handleLogin">
                <v-hover v-slot="{ hover }">
                  <div :class="['position-relative', { pointer: flag.isVerify }]" @click="flag.isVerify = false">
                    <v-text-field
                      v-model="model.mobile"
                      :disabled="flag.isVerify"
                      :rules="rules.mobile"
                      autofocus
                      background-color="white"
                      class="text-justify-left f-21"
                      label="شماره موبایل"
                      maxlength="11"
                      name="mobile"
                      outlined
                      type="tel"
                    />
                    <v-fade-transition>
                      <div
                        v-if="hover && flag.isVerify"
                        class="position-absolute d-flex align-center f-14"
                        style="z-index: 1; top: 16px; right: 16px"
                      >
                        <v-icon class="ml-2" size="15"> mdi-pencil</v-icon>
                        <span>ویرایش</span>
                      </div>
                    </v-fade-transition>
                  </div>
                </v-hover>

                <v-expand-transition>
                  <v-otp-input
                    v-if="flag.isVerify"
                    v-model="model.code"
                    :disabled="flag.loading"
                    autofocus
                    class="mb-4 ltr otp"
                    length="4"
                    min="0"
                    type="number"
                    @finish="handleLogin"
                  />
                </v-expand-transition>
              </v-form>
              <v-btn :loading="flag.loading" color="black" dark rounded x-large @click="handleLogin">
                <span v-if="flag.isVerify">ورود</span>
                <span v-else>ثبت شماره</span>
              </v-btn>
            </div>
          </v-card>
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import PinCodeInput from '~/components/shared/PinCodeInput';

export default {
  components: { PinCodeInput },
  layout: 'empty',
  data() {
    return {
      flag: {
        loading: false,
        isVerify: false,
        isValid: false
      },
      model: {
        mobile: process.env.isProduction ? '' : '09373590807',
        code: process.env.isProduction
          ? ''
          : new Date().getFullYear().toString().substring(4, 2) +
            ('0' + (new Date().getMonth() + 1).toString()).slice(-2)
      },
      rules: {
        mobile: [
          (v) => !!v || 'شماره موبایل الزامیست',
          (v) => (/(09|۰۹)([0-9۰-۹]+){9}/.test(v) && v.length === 11) || 'شماره موبایل معتبر نیست'
        ]
      },
      validation_code: null
    };
  },
  head: {
    title: 'ورود'
  },
  watch: {
    'model.mobile'(value) {
      value = this.toEnglishDigit(value);
      this.model.mobile = value;
    },
    'model.code'(value) {
      if (value) {
        value = this.toEnglishDigit(value);
        this.model.code = value;

        if (value.length === 4) {
          this.handleLogin();
        }
      }
    }
  },
  methods: {
    handleLogin() {
      this.$refs.form.validate();
      return this.flag.isVerify ? this.verify() : this.createOTP();
    },
    async createOTP() {
      if (this.flag.loading || !this.flag.isValid) {
        return this.$toast.error('لطفا اطلاعات مورد نیاز را وارد کنید');
      }

      try {
        this.flag.loading = true;
        const body = {
          mobile_number: `+98${this.model.mobile.substring(1)}`
        };
        const { data } = await this.$store.dispatch('createOTP', body);
        if (data.validation_code) {
          this.validation_code = data.validation_code;
          this.flag.isVerify = true;
        }
      } catch (e) {
        this.errorHandler(e);
      }

      this.flag.loading = false;
    },
    async verify() {
      if (this.model.code.length !== 4) {
        return this.$toast.error('لطفا کد ورود را کامل وارد نمایید');
      }
      if (this.flag.loading) return;

      try {
        this.flag.loading = true;
        const data = { validation_code: this.validation_code, type: 'login', sms_code: this.model.code };
        await this.$auth.loginWith('local', { data });
        await this.$router.push('/');
      } catch (e) {
        this.$toast.error(e.response.data.meta.error_message);
        this.flag.loading = false;
      }
    }
  }
};
</script>

<style lang="scss">
.otp .v-input {
  font-size: 22px !important;
}

.background {
  background: linear-gradient(140deg, #4f4f4f, #727272);
}
</style>
