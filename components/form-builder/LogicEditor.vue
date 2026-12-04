<template>
  <div class="logic-box">
    <div class="d-flex align-center mb-2">
      <v-icon color="primary" small class="ml-1">mdi-call-split</v-icon>
      <strong>پرش شرطی</strong>
      <v-spacer />
      <v-btn color="primary" small text @click="addRule">
        <v-icon small>mdi-plus</v-icon>
        افزودن قانون
      </v-btn>
    </div>

    <div v-if="!q.logic || !q.logic.length" class="caption grey--text">
      بدون پرش؛ بعد از این سؤال، سؤال بعدی نشان داده می‌شود.
    </div>

    <div v-for="(rule, r) in q.logic" :key="r" class="rule">
      <div v-for="(c, i) in rule.conditions" :key="i" class="d-flex align-center flex-wrap condition">
        <span v-if="i === 0" class="ml-2">اگر</span>
        <v-select
          v-else
          v-model="rule.match"
          :items="[
            { text: 'و', value: 'all' },
            { text: 'یا', value: 'any' }
          ]"
          class="ml-2 tiny"
          dense
          hide-details
          outlined
        />
        <v-select
          :value="c.source === 'score' ? '__score' : c.question"
          :items="conditionSources"
          class="ml-2"
          dense
          hide-details
          outlined
          style="max-width: 210px"
          @change="setSource(c, $event)"
        />
        <v-select v-model="c.op" :items="opsFor(c)" class="ml-2" dense hide-details outlined style="max-width: 150px" />
        <template v-if="!['answered', 'not_answered'].includes(c.op)">
          <v-select
            v-if="optionsFor(c)"
            v-model="c.value"
            :items="optionsFor(c)"
            item-text="label"
            item-value="id"
            class="ml-2"
            dense
            hide-details
            outlined
            style="max-width: 170px"
          />
          <v-text-field
            v-else
            v-model="c.value"
            :type="isNumeric(c) ? 'number' : 'text'"
            class="ml-2"
            dense
            hide-details
            outlined
            style="max-width: 130px"
          />
        </template>
        <v-btn color="error" icon x-small @click="removeCondition(rule, r, i)">
          <v-icon x-small>mdi-close</v-icon>
        </v-btn>
      </div>

      <div class="d-flex align-center flex-wrap mt-1">
        <span v-if="!rule.conditions.length" class="ml-2">در غیر این صورت (همیشه)</span>
        <span class="ml-2">برو به</span>
        <v-select
          v-model="rule.goto"
          :error="!targetValid(rule)"
          :items="targets"
          class="ml-2"
          dense
          hide-details
          outlined
          style="max-width: 260px"
        />
        <v-btn color="primary" small text @click="addCondition(rule)">+ شرط</v-btn>
        <v-spacer />
        <v-btn color="error" small text @click="q.logic.splice(r, 1)">حذف قانون</v-btn>
      </div>
      <div v-if="!targetValid(rule)" class="caption error--text mt-1">
        مقصد این پرش معتبر نیست (باید یکی از سؤال‌های بعدی باشد).
      </div>
    </div>
    <div v-if="q.logic && q.logic.length" class="caption grey--text mt-2">
      قانون‌ها به ترتیب بررسی می‌شوند؛ اولین قانونی که درست باشد اجرا می‌شود. اگر هیچ‌کدام نبود ← سؤال بعدی.
    </div>
  </div>
</template>

<script>
const CHOICE = ['single_choice', 'multi_choice', 'dropdown'];
const NUMERIC = ['number', 'rating', 'scale'];

export default {
  props: {
    question: { type: Object, required: true },
    questions: { type: Array, required: true }
  },
  computed: {
    q() {
      return this.question; // فرم‌ساز مستقیم روی همین شیء کار می‌کند
    },
    index() {
      return this.questions.findIndex((x) => x.key === this.q.key);
    },
    answerableBefore() {
      return this.questions
        .slice(0, this.index + 1)
        .filter((x) => this.$store.getters['form/getType'](x.type).answerable);
    },
    hasScoring() {
      return this.questions.some((x) => (x.settings.options || []).some((o) => o.score !== null && o.score !== ''));
    },
    conditionSources() {
      const items = this.answerableBefore.map((x) => ({
        text: (x.key === this.q.key ? 'جواب همین سؤال' : x.title) || 'بدون عنوان',
        value: x.key
      }));
      if (this.hasScoring) items.push({ text: 'امتیاز کل (آزمون)', value: '__score' });
      return items;
    },
    targets() {
      return this.questions.slice(this.index + 1).map((x) => ({
        text: (x.type === 'ending' ? '🏁 ' : '') + (x.title || 'بدون عنوان'),
        value: x.key
      }));
    }
  },
  methods: {
    find(key) {
      return this.questions.find((x) => x.key === key);
    },
    sourceQuestion(c) {
      return c.source === 'score' ? null : this.find(c.question);
    },
    isNumeric(c) {
      const sq = this.sourceQuestion(c);
      return c.source === 'score' || (sq && NUMERIC.includes(sq.type));
    },
    optionsFor(c) {
      const sq = this.sourceQuestion(c);
      return sq && CHOICE.includes(sq.type) ? sq.settings.options || [] : null;
    },
    opsFor(c) {
      const sq = this.sourceQuestion(c);
      if (this.isNumeric(c)) {
        return [
          { text: 'برابر', value: 'equals' },
          { text: 'بزرگ‌تر از', value: 'gt' },
          { text: 'حداقل', value: 'gte' },
          { text: 'کوچک‌تر از', value: 'lt' },
          { text: 'حداکثر', value: 'lte' }
        ];
      }
      if (sq && sq.type === 'multi_choice') {
        return [
          { text: 'شامل', value: 'contains' },
          { text: 'شامل نیست', value: 'not_contains' }
        ];
      }
      if (sq && CHOICE.includes(sq.type)) {
        return [
          { text: 'برابر است با', value: 'equals' },
          { text: 'برابر نیست با', value: 'not_equals' }
        ];
      }
      return [
        { text: 'برابر است با', value: 'equals' },
        { text: 'شامل', value: 'contains' },
        { text: 'جواب داده شده', value: 'answered' },
        { text: 'جواب داده نشده', value: 'not_answered' }
      ];
    },
    setSource(c, value) {
      if (value === '__score') {
        this.$set(c, 'source', 'score');
        this.$delete(c, 'question');
      } else {
        this.$delete(c, 'source');
        this.$set(c, 'question', value);
      }
      c.op = this.opsFor(c)[0].value;
      c.value = null;
    },
    newCondition() {
      const c = { question: this.q.key, op: 'equals', value: null };
      c.op = this.opsFor(c)[0].value;
      return c;
    },
    addRule() {
      if (!this.q.logic) this.$set(this.q, 'logic', []);
      const next = this.targets[this.targets.length - 1];
      this.q.logic.push({ match: 'all', conditions: [this.newCondition()], goto: next ? next.value : null });
    },
    addCondition(rule) {
      rule.conditions.push(this.newCondition());
    },
    removeCondition(rule, r, i) {
      rule.conditions.splice(i, 1);
    },
    targetValid(rule) {
      return this.targets.some((t) => t.value === rule.goto);
    }
  }
};
</script>

<style lang="scss" scoped>
.logic-box {
  background: #fff;
  border: 1.5px dashed var(--v-primary-base);
  border-radius: 14px;
  padding: 12px;
}

.rule {
  background: #fafafa;
  border-radius: 10px;
  padding: 8px;
  margin-bottom: 8px;
  font-size: 13px;
}

.condition {
  margin-bottom: 6px;
}

.tiny {
  max-width: 70px;
}
</style>
