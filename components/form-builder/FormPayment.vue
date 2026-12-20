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

      <div class="label">این مبلغ برای</div>
      <v-radio-group v-model="p.per" class="mt-1" dense hide-details row>
        <v-radio label="کل دوره (کارگاه، مینی‌مستر)" value="course" />
        <v-radio label="هر ترم (دوره‌ی ترمی)" value="term" />
      </v-radio-group>
      <div v-if="p.per === 'term'" class="d-flex mt-3" style="gap: 10px">
        <v-text-field
          v-model.number="p.term_no"
          dense
          hint="روی سایت: «شهریه‌ی ترم اول»، «ثبت‌نام ترم اول»"
          label="این فرم برای ترم"
          min="1"
          outlined
          persistent-hint
          type="number"
        />
        <v-text-field
          v-model.number="p.term_count"
          dense
          hint="روی سایت: «دوره ۴ ترم است»"
          label="دوره چند ترم است؟ (اختیاری)"
          min="1"
          outlined
          persistent-hint
          type="number"
        />
      </div>

      <v-switch
        v-model="p.two_stage"
        :disabled="seat.enabled && seat.mode === 'choice'"
        class="mt-4"
        color="primary"
        dense
        hide-details
        inset
        label="پرداخت دومرحله‌ای"
      />
      <div v-if="seat.enabled && seat.mode === 'choice'" class="caption grey--text">
        با «مخاطب انتخاب کند» در سیت، دومرحله‌ای خاموش است (رزرو با «فقط سیت» انجام می‌شود).
      </div>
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

      <div class="seat-box mt-4">
        <v-switch
          v-model="seat.enabled"
          class="mt-0"
          color="primary"
          dense
          hide-details
          inset
          label="هزینه‌ی سیت (ضمانت حضور در کل دوره‌ی ترمی)"
        />
        <template v-if="seat.enabled">
          <v-text-field
            :value="money(seat.amount)"
            class="mt-4 latin-num"
            dense
            hint="از شهریه‌ی ترم آخر کم می‌شود؛ کد تخفیف روی سیت اعمال نمی‌شود"
            label="مبلغ سیت (تومان)"
            outlined
            persistent-hint
            @input="seat.amount = parse($event)"
          />
          <div class="label mt-3">نحوه‌ی دریافت</div>
          <v-radio-group v-model="seat.mode" class="mt-1" dense hide-details>
            <v-radio label="همراه شهریه‌ی ترم اول — امروز: شهریه + سیت" value="with" />
            <v-radio label="فقط سیت (رزرو) — امروز فقط سیت؛ شهریه را کارشناس بعداً می‌گیرد" value="only" />
            <v-radio label="مخاطب انتخاب کند — «شهریه + سیت» یا «فقط سیت» در صفحه‌ی پرداخت" value="choice" />
          </v-radio-group>
          <v-textarea
            v-model="seat.text"
            :placeholder="seatText"
            auto-grow
            class="mt-4"
            dense
            label="توضیح برای مخاطب (خالی = متن پیش‌فرض)"
            outlined
            persistent-placeholder
            rows="2"
          />
        </template>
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
  data: () => ({
    seatText: 'این مبلغ ضمانت حضور شما در تمام ترم‌هاست و از شهریه‌ی ترم آخر کم می‌شود.'
  }),
  computed: {
    p() {
      return this.form.payment;
    },
    seat() {
      return this.p.seat;
    },
    remaining() {
      const price = Number(this.p.price) || 0;
      const first = Number(this.p.first_amount) || 0;
      return price && first && first < price ? price - first : null;
    }
  },
  created() {
    if (!this.p.seat) this.$set(this.p, 'seat', { enabled: false, amount: null, mode: 'with', text: '' });
    if (!this.p.per) this.$set(this.p, 'per', 'course');
    if (!this.p.term_no) this.$set(this.p, 'term_no', 1);
    if (this.p.term_count === undefined) this.$set(this.p, 'term_count', null);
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
.seat-box {
  background: #fff;
  border: 1px solid #e4dfd6;
  border-radius: 14px;
  padding: 12px 14px;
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
