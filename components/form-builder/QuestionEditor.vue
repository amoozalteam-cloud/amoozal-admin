<template>
  <div class="editor">
    <div class="d-flex align-center mb-3">
      <v-select
        :value="q.type"
        :items="types"
        class="ml-3"
        dense
        hide-details
        item-text="text"
        item-value="value"
        label="نوع سؤال"
        outlined
        @change="changeType"
      >
        <template #item="{ item }">
          <v-icon small class="ml-2">{{ item.icon }}</v-icon>
          {{ item.text }}
        </template>
      </v-select>
      <v-switch
        v-if="answerable"
        v-model="q.is_required"
        :disabled="q.type === 'mobile'"
        class="mt-0 pt-0"
        color="primary"
        hide-details
        inset
        label="اجباری"
      />
      <v-spacer />
      <v-btn color="error" depressed rounded small text @click="$emit('remove')">
        <v-icon small>mdi-trash-can-outline</v-icon>
        حذف
      </v-btn>
    </div>

    <div v-if="q.type === 'mobile'" class="hint mb-3">
      <v-icon small color="primary">mdi-shield-check</v-icon>
      شماره با کد پیامکی تأیید می‌شود و با همین شماره کاربر سایت ساخته (یا به کاربر قبلی وصل) می‌شود. این سؤال همیشه
      اجباری است و هیچ پرش شرطی نباید از رویش رد شود.
    </div>

    <v-textarea v-model="q.title" :label="titleLabel" auto-grow class="mb-1" dense outlined rows="1" />
    <v-textarea v-model="q.description" auto-grow dense label="توضیح (اختیاری)" outlined rows="1" />

    <div v-if="canInsertAnswers && answerRefs.length" class="mb-3 mt-n2">
      <span class="caption grey--text ml-1">آوردن جواب‌ها در متن:</span>
      <v-chip
        v-for="item in answerRefs"
        :key="item.key"
        class="ml-1 mb-1"
        outlined
        small
        @click="insertAnswer(item.question)"
      >
        + {{ item.title }}
      </v-chip>
      <v-chip v-if="hasScoring" class="ml-1 mb-1" outlined small @click="insertText('{{score}}')">+ امتیاز</v-chip>
    </div>

    <div v-if="['welcome', 'statement', 'ending', 'single_choice', 'multi_choice'].includes(q.type)" class="mb-4">
      <FormImageUpload :url="q.image_url" label="عکس (اختیاری)" @input="setImage(q, $event)" />
    </div>

    <!-- متن کوتاه / بلند -->
    <v-row v-if="q.type === 'short_text'" dense>
      <v-col cols="12" md="6">
        <v-select
          v-model="mapsTo"
          :items="[
            { text: '—', value: null },
            { text: 'نام', value: 'name' },
            { text: 'نام خانوادگی', value: 'family' }
          ]"
          dense
          hint="برای کاربری که با این فرم ساخته می‌شود"
          label="ذخیره در پروفایل کاربر به‌عنوان"
          outlined
          persistent-hint
        />
      </v-col>
    </v-row>
    <v-switch
      v-if="q.type === 'email'"
      v-model="mapsTo"
      class="mt-0"
      color="primary"
      false-value=""
      inset
      label="ذخیره در پروفایل کاربر جدید به‌عنوان ایمیل"
      true-value="email"
    />

    <!-- عدد -->
    <v-row v-if="q.type === 'number'" dense>
      <v-col cols="6"
        ><v-text-field v-model.number="q.settings.min" dense label="حداقل" outlined type="number"
      /></v-col>
      <v-col cols="6"
        ><v-text-field v-model.number="q.settings.max" dense label="حداکثر" outlined type="number"
      /></v-col>
    </v-row>

    <!-- امتیاز -->
    <v-row v-if="q.type === 'rating'" dense>
      <v-col cols="6">
        <v-select v-model="q.settings.max" :items="[3, 4, 5, 6, 7, 8, 9, 10]" dense label="تعداد ستاره" outlined />
      </v-col>
    </v-row>
    <v-row v-if="q.type === 'scale'" dense>
      <v-col cols="3"><v-select v-model="q.settings.min" :items="[0, 1]" dense label="از" outlined /></v-col>
      <v-col cols="3"><v-select v-model="q.settings.max" :items="[5, 7, 10]" dense label="تا" outlined /></v-col>
      <v-col cols="3"><v-text-field v-model="q.settings.min_label" dense label="متن کمترین" outlined /></v-col>
      <v-col cols="3"><v-text-field v-model="q.settings.max_label" dense label="متن بیشترین" outlined /></v-col>
    </v-row>

    <!-- آپلود فایل -->
    <v-row v-if="q.type === 'file_upload'" dense>
      <v-col cols="12" md="8">
        <v-select
          v-model="q.settings.extensions"
          :items="['pdf', 'jpg', 'jpeg', 'png', 'zip', 'doc', 'docx']"
          chips
          dense
          label="نوع فایل‌های مجاز"
          multiple
          outlined
          small-chips
        />
      </v-col>
      <v-col cols="12" md="4">
        <v-select
          v-model="q.settings.max_size_mb"
          :items="[2, 5, 10, 20]"
          dense
          label="حداکثر حجم (مگابایت)"
          outlined
        />
      </v-col>
    </v-row>

    <!-- گزینه‌ها -->
    <div v-if="isChoice" class="mb-4">
      <div class="label mb-2">گزینه‌ها</div>
      <div v-for="(option, i) in q.settings.options" :key="option.id" class="d-flex align-center mb-2">
        <div class="d-flex flex-column ml-1">
          <v-btn :disabled="i === 0" icon x-small @click="moveOption(i, i - 1)"
            ><v-icon x-small>mdi-chevron-up</v-icon></v-btn
          >
          <v-btn :disabled="i === q.settings.options.length - 1" icon x-small @click="moveOption(i, i + 1)">
            <v-icon x-small>mdi-chevron-down</v-icon>
          </v-btn>
        </div>
        <v-text-field v-model="option.label" class="ml-2" dense hide-details :label="`گزینه ${i + 1}`" outlined />
        <v-text-field
          v-model.number="option.score"
          class="ml-2"
          dense
          hide-details
          label="امتیاز"
          outlined
          style="max-width: 80px"
          type="number"
        />
        <FormImageUpload
          v-if="q.type !== 'dropdown'"
          :url="option.image_url"
          class="ml-1"
          label="عکس"
          @input="setImage(option, $event)"
        />
        <v-btn color="error" icon small @click="removeOption(i)"><v-icon small>mdi-close</v-icon></v-btn>
      </div>
      <v-btn color="primary" small text @click="addOption"><v-icon small>mdi-plus</v-icon> افزودن گزینه</v-btn>
      <div class="caption grey--text">امتیاز فقط برای آزمون‌هاست؛ اگر لازم نیست خالی بگذارید.</div>
      <v-row v-if="q.type === 'multi_choice'" dense class="mt-2">
        <v-col cols="6">
          <v-text-field v-model.number="q.settings.min_select" dense label="حداقل انتخاب" outlined type="number" />
        </v-col>
        <v-col cols="6">
          <v-text-field v-model.number="q.settings.max_select" dense label="حداکثر انتخاب" outlined type="number" />
        </v-col>
      </v-row>
    </div>

    <!-- صفحه‌ی پایان -->
    <v-row v-if="q.type === 'ending'" dense>
      <v-col cols="12" md="5">
        <v-text-field v-model="q.settings.button_text" dense label="متن دکمه (اختیاری)" outlined />
      </v-col>
      <v-col cols="12" md="7">
        <v-text-field v-model="q.settings.button_url" class="latin" dense label="لینک دکمه" outlined />
      </v-col>
      <v-col cols="12">
        <v-checkbox
          :input-value="!!q.settings.no_payment"
          class="mt-0"
          color="primary"
          dense
          hint="اگر فرم پرداخت دارد، کسی که به این صفحه‌ی پایان برسد پرداخت نمی‌کند (مثلاً ردی آزمون یا «فقط سؤال دارم»)"
          label="بدون پرداخت"
          persistent-hint
          @change="$set(q.settings, 'no_payment', !!$event)"
        />
      </v-col>
    </v-row>
    <v-row v-if="q.type === 'welcome'" dense>
      <v-col cols="12" md="5">
        <v-text-field v-model="q.settings.button_text" dense label="متن دکمه شروع" outlined placeholder="شروع" />
      </v-col>
    </v-row>

    <LogicEditor v-if="q.type !== 'ending'" :question="q" :questions="questions" class="mt-2" />
  </div>
</template>

<script>
import FormImageUpload from './FormImageUpload';
import LogicEditor from './LogicEditor';

const CHOICE = ['single_choice', 'multi_choice', 'dropdown'];

export default {
  components: { FormImageUpload, LogicEditor },
  props: {
    question: { type: Object, required: true },
    questions: { type: Array, required: true }
  },
  computed: {
    q() {
      return this.question; // فرم‌ساز مستقیم روی همین شیء کار می‌کند
    },
    types() {
      return this.$store.getters['form/types'];
    },
    answerable() {
      return this.$store.getters['form/getType'](this.q.type).answerable;
    },
    isChoice() {
      return CHOICE.includes(this.q.type);
    },
    titleLabel() {
      return { welcome: 'عنوان صفحه خوشامد', statement: 'متن', ending: 'عنوان صفحه پایان' }[this.q.type] || 'متن سؤال';
    },
    mapsTo: {
      get() {
        return this.q.settings.maps_to || null;
      },
      set(value) {
        if (value) this.$set(this.q.settings, 'maps_to', value);
        else this.$delete(this.q.settings, 'maps_to');
      }
    },
    canInsertAnswers() {
      return ['ending', 'statement'].includes(this.q.type) || this.answerable;
    },
    answerRefs() {
      const index = this.questions.findIndex((x) => x.key === this.q.key);
      return this.questions
        .slice(0, index)
        .filter((x) => ['short_text', 'single_choice', 'dropdown', 'number'].includes(x.type))
        .map((x) => ({ key: x.key, title: x.title || 'بدون عنوان', question: x }));
    },
    hasScoring() {
      return this.questions.some((x) => (x.settings.options || []).some((o) => o.score !== null && o.score !== ''));
    }
  },
  methods: {
    changeType(type) {
      const wasChoice = this.isChoice;
      this.q.type = type;
      if (CHOICE.includes(type) && !wasChoice) {
        this.$set(this.q.settings, 'options', [this.newOption('گزینه ۱'), this.newOption('گزینه ۲')]);
      }
      if (!CHOICE.includes(type)) this.$delete(this.q.settings, 'options');
      if (type === 'mobile') this.q.is_required = true;
      if (!this.answerable) this.q.is_required = false;
      if (type === 'ending') this.q.logic = [];
      this.$emit('type-changed');
    },
    newOption(label = '') {
      return { id: Math.random().toString(36).slice(2, 8), label, score: null, image: null, image_url: null };
    },
    addOption() {
      this.q.settings.options.push(this.newOption());
    },
    removeOption(i) {
      this.q.settings.options.splice(i, 1);
    },
    moveOption(from, to) {
      const list = this.q.settings.options;
      list.splice(to, 0, list.splice(from, 1)[0]);
    },
    setImage(target, { path, url }) {
      this.$set(target, 'image', path);
      this.$set(target, 'image_url', url);
    },
    insertText(text) {
      this.q.title = (this.q.title || '') + ' ' + text;
    },
    insertAnswer(source) {
      if (!source.ref) {
        // ref برای {{answer.<ref>}} لازم است؛ اگر نداشت یکی می‌سازیم
        const used = this.questions.map((x) => x.ref).filter(Boolean);
        let ref = source.settings.maps_to || 'q' + (this.questions.indexOf(source) + 1);
        while (used.includes(ref)) ref += '_';
        this.$set(source, 'ref', ref);
      }
      this.insertText(`{{answer.${source.ref}}}`);
    }
  }
};
</script>

<style lang="scss" scoped>
.editor {
  background: #fafafa;
  border-radius: 18px;
  padding: 18px;
}

.label {
  font-size: 12px;
  color: #888;
}

.hint {
  background: #e9faf4;
  border-radius: 10px;
  padding: 8px 12px;
  font-size: 12px;
  color: #1c8d6c;
}
</style>
