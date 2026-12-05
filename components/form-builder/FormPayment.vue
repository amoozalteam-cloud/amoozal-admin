<template>
  <v-card class="rounded-xl pa-4" color="grey lighten-4" flat>
    <v-switch
      v-model="p.enabled"
      class="mt-0"
      color="primary"
      hide-details
      inset
      label="پرداخت در این فرم (بعد از آخرین سؤال، قبل از صفحه‌ی پایان)"
    />

    <template v-if="p.enabled">
      <v-text-field
        :value="money(p.price)"
        class="mt-5 latin-num"
        dense
        label="قیمت کل (تومان)"
        outlined
        @input="p.price = parse($event)"
      />

      <v-switch v-model="p.two_stage" class="mt-0" color="primary" dense hide-details inset label="پرداخت دومرحله‌ای" />
      <v-text-field
        v-if="p.two_stage"
        :value="money(p.first_amount)"
        class="mt-4 latin-num"
        dense
        hint="مثلاً هزینه‌ی رزرو؛ باقی‌مانده را کارشناس پیگیری می‌کند و در صفحه‌ی پاسخ‌ها ثبت می‌شود"
        label="مبلغ مرحله‌ی اول — پرداخت هنگام ثبت‌نام (تومان)"
        outlined
        persistent-hint
        @input="p.first_amount = parse($event)"
      />
      <div v-if="p.two_stage && remaining !== null" class="caption grey--text mt-1">
        مرحله‌ی دوم: {{ money(remaining) }} تومان
      </div>

      <v-text-field
        v-model="p.title"
        :placeholder="form.title"
        class="mt-4"
        dense
        label="عنوان پرداخت (در درگاه و رسید)"
        outlined
        persistent-placeholder
      />

      <div class="label mb-1">روش‌های پرداخت</div>
      <div class="d-flex">
        <v-checkbox
          v-model="p.gateways"
          class="mt-0 ml-6"
          color="primary"
          dense
          hide-details
          label="درگاه بانکی"
          value="bank"
        />
        <v-checkbox
          v-model="p.gateways"
          class="mt-0"
          color="primary"
          dense
          hide-details
          label="اسنپ‌پی (اقساطی)"
          value="snappay"
        />
      </div>

      <div class="discount-note mt-5">
        <div class="font-weight-bold mb-1">
          <v-icon color="primary" small>mdi-ticket-percent-outline</v-icon>
          کد تخفیف
        </div>
        خانه‌ی کد تخفیف همیشه در صفحه‌ی پرداخت هست (اختیاری). کد را مثل همیشه در منوی «تخفیف‌ها» بسازید و در قسمت محصول،
        نوع «فرم» و همین فرم را انتخاب کنید. تخفیف از کل مبلغ کم می‌شود؛ مرحله‌ی اول ثابت می‌ماند و مانده کمتر می‌شود.
      </div>
      <div class="caption grey--text mt-3">
        اگر برای یکی از صفحه‌های پایان پرداخت لازم نیست (مثلاً ردی آزمون)، در تنظیمات همان صفحه‌ی پایان «بدون پرداخت» را
        بزنید.
      </div>
    </template>
  </v-card>
</template>

<script>
export default {
  props: {
    form: { type: Object, required: true }
  },
  computed: {
    p() {
      return this.form.payment;
    },
    remaining() {
      const price = Number(this.p.price) || 0;
      const first = Number(this.p.first_amount) || 0;
      return price && first && first < price ? price - first : null;
    }
  },
  methods: {
    money(v) {
      return v ? Number(v).toLocaleString('en-US') : '';
    },
    parse(text) {
      const digits = String(text || '')
        .replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
        .replace(/[^\d]/g, '');
      return digits ? Number(digits) : null;
    }
  }
};
</script>

<style scoped>
.label {
  font-size: 12px;
  color: #888;
}
.discount-note {
  background: #fff;
  border-radius: 14px;
  padding: 12px 14px;
  font-size: 12px;
  line-height: 2;
  color: #444;
}
.latin-num >>> input {
  direction: ltr;
  text-align: right;
}
</style>
