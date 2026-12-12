<template>
  <div class="text-center">
    <div class="caption grey--text mb-2">پیش‌نمایش موبایل</div>
    <div class="phone">
      <!-- صفحه خوشامد: عکس کارگاه، و اگر نبود زمینه تیره ساده -->
      <div
        v-if="question && question.type === 'welcome'"
        :style="welcomeBg"
        class="screen welcome d-flex flex-column justify-end"
      >
        <div class="welcome-text">
          <div class="w-title pre">{{ sampleText(question.title) || form.title }}</div>
          <div v-if="question.description" class="w-desc pre">{{ sampleText(question.description) }}</div>
          <span class="round-btn light">{{ (question.settings && question.settings.button_text) || 'شروع' }}</span>
        </div>
      </div>

      <!-- صفحه پایان -->
      <div v-else-if="question && question.type === 'ending'" class="screen d-flex flex-column justify-center">
        <v-img v-if="question.image_url" :src="question.image_url" class="rounded-lg mb-4" max-height="140" contain />
        <div v-else class="done-icon"><v-icon color="white" large>mdi-check</v-icon></div>
        <div class="q-title text-center pre">{{ sampleText(question.title) }}</div>
        <div v-if="question.description" class="q-desc text-center pre">{{ sampleText(question.description) }}</div>
        <span v-if="question.settings && question.settings.button_text" class="round-btn wide mt-6">
          {{ question.settings.button_text }}
        </span>
      </div>

      <!-- سؤال -->
      <div v-else-if="question" class="screen d-flex flex-column">
        <div class="d-flex justify-space-between top">
          <span>{{ form.title }}</span>
          <span v-if="answerableTotal">{{ answerableIndex }} از {{ answerableTotal }}</span>
        </div>
        <div class="pbar"><div :style="{ width: progress + '%' }" /></div>

        <div class="q-title">
          <span class="pre">{{ sampleText(question.title) || 'متن سؤال' }}</span>
          <span v-if="question.is_required" class="req">*</span>
        </div>
        <div v-if="question.description" class="q-desc pre">{{ sampleText(question.description) }}</div>
        <v-img v-if="question.image_url" :src="question.image_url" class="rounded-lg mb-3" max-height="120" contain />

        <div class="answer">
          <template v-if="['single_choice', 'multi_choice'].includes(question.type)">
            <div v-for="(o, i) in question.settings.options" :key="o.id" :class="{ on: i === 0 }" class="choice">
              <img v-if="o.image_url" :src="o.image_url" class="opt-img" />
              <span>{{ o.label || 'گزینه' }}</span>
              <span class="mark">{{
                question.type === 'multi_choice' ? (i === 0 ? '☑' : '☐') : i === 0 ? '●' : '○'
              }}</span>
            </div>
          </template>
          <div v-else-if="question.type === 'dropdown'" class="input">انتخاب کنید ▾</div>
          <div v-else-if="question.type === 'mobile'" class="input latin">09__ ___ ____</div>
          <div v-else-if="question.type === 'long_text'" class="input tall">پاسخ خود را بنویسید…</div>
          <div v-else-if="question.type === 'file_upload'" class="input upload">
            <v-icon small>mdi-paperclip</v-icon> انتخاب فایل
          </div>
          <div v-else-if="question.type === 'rating'" class="stars">
            <span v-for="n in question.settings.max || 5" :key="n">{{ n <= 3 ? '★' : '☆' }}</span>
          </div>
          <div v-else-if="question.type === 'scale'">
            <div class="scale">
              <span v-for="n in scaleRange" :key="n">{{ n }}</span>
            </div>
            <div class="d-flex justify-space-between scale-labels">
              <span>{{ question.settings.min_label }}</span
              ><span>{{ question.settings.max_label }}</span>
            </div>
          </div>
          <div v-else-if="question.type !== 'statement'" class="input">پاسخ…</div>
        </div>

        <div class="d-flex justify-space-between align-center mt-auto">
          <span class="grey--text">قبلی</span>
          <span class="round-btn">←</span>
        </div>
      </div>

      <div v-else class="screen d-flex align-center justify-center grey--text">سؤالی انتخاب نشده</div>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    form: { type: Object, required: true },
    question: { type: Object, default: null },
    questions: { type: Array, required: true }
  },
  computed: {
    answerable() {
      return this.questions.filter((q) => this.$store.getters['form/getType'](q.type).answerable);
    },
    answerableTotal() {
      return this.answerable.length;
    },
    answerableIndex() {
      const i = this.answerable.indexOf(this.question);
      return i === -1 ? this.answerable.length : i + 1;
    },
    progress() {
      return this.answerableTotal ? Math.round((this.answerableIndex / this.answerableTotal) * 100) : 0;
    },
    scaleRange() {
      const s = this.question.settings;
      const min = s.min === undefined || s.min === null || s.min === '' ? 0 : Number(s.min);
      const max = s.max === undefined || s.max === null || s.max === '' ? 10 : Number(s.max);
      const out = [];
      for (let n = min; n <= max; n++) out.push(n);
      return out;
    },
    welcomeBg() {
      const img = this.question.image_url || this.form.cover_image_url;
      return img
        ? { backgroundImage: `linear-gradient(to top, rgba(0,0,0,.85), rgba(0,0,0,.1)), url(${img})` }
        : { background: '#111' };
    }
  },
  methods: {
    // نمونه‌ی متن با جواب‌ها: {{answer.x}} ← «…»
    sampleText(text) {
      if (!text) return text;
      return text.replace(/\{\{\s*answer\.[a-z0-9_]+\s*\}\}/g, 'سارا').replace(/\{\{\s*score\s*\}\}/g, '۱۸');
    }
  }
};
</script>

<style lang="scss" scoped>
/* Enter in the editor = new line in the form */
.pre {
  white-space: pre-line;
}

.phone {
  width: 290px;
  height: 570px;
  border-radius: 38px;
  background: #111;
  padding: 10px;
  margin: 0 auto;
}

.screen {
  background: #fff;
  border-radius: 30px;
  height: 100%;
  padding: 22px 20px;
  text-align: right;
  overflow: hidden;
}

.top {
  font-size: 11px;
  color: #999;
}

.pbar {
  height: 4px;
  background: #eee;
  border-radius: 4px;
  margin: 14px 0 36px;

  div {
    height: 100%;
    background: #3ad4a7;
    border-radius: 4px;
  }
}

.q-title {
  font-size: 18px;
  font-weight: 700;
  line-height: 1.7;
}

.req {
  color: #3ad4a7;
}

.q-desc {
  font-size: 12px;
  color: #999;
  margin: 6px 0 18px;
}

.answer {
  margin-top: 6px;
  overflow: auto;
}

.choice {
  border: 1.5px solid #e5e5e5;
  border-radius: 14px;
  padding: 11px 14px;
  margin-bottom: 8px;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 8px;

  .mark {
    margin-right: auto;
    color: #ccc;
  }

  &.on {
    border-color: #3ad4a7;
    background: #f0fcf8;

    .mark {
      color: #3ad4a7;
    }
  }
}

.opt-img {
  width: 34px;
  height: 34px;
  object-fit: cover;
  border-radius: 8px;
}

.input {
  border-bottom: 2px solid #3ad4a7;
  padding: 10px 2px;
  color: #bbb;
  font-size: 14px;

  &.tall {
    height: 90px;
  }

  &.upload {
    border: 1.5px dashed #ccc;
    border-radius: 14px;
    text-align: center;
    padding: 20px;
  }
}

.stars {
  font-size: 30px;
  color: #3ad4a7;
  letter-spacing: 4px;
}

.scale {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;

  span {
    width: 30px;
    height: 30px;
    border: 1.5px solid #e5e5e5;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
  }
}

.scale-labels {
  font-size: 11px;
  color: #999;
  margin-top: 6px;
}

.round-btn {
  width: 54px;
  height: 54px;
  border-radius: 50%;
  background: #111;
  color: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;

  &.light {
    background: #3ad4a7;
    width: auto;
    padding: 0 28px;
    border-radius: 30px;
    height: 46px;
    font-size: 15px;
    font-weight: 700;
    margin-top: 18px;
  }

  &.wide {
    width: auto;
    padding: 0 26px;
    border-radius: 30px;
    height: 46px;
    font-size: 14px;
    align-self: center;
  }
}

.welcome {
  background-size: cover;
  background-position: center;
  color: #fff;
}

.w-title {
  font-size: 22px;
  font-weight: 900;
  line-height: 1.6;
}

.w-desc {
  font-size: 13px;
  opacity: 0.8;
  margin-top: 8px;
}

.done-icon {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: #3ad4a7;
  display: flex;
  align-items: center;
  justify-content: center;
  align-self: center;
  margin-bottom: 18px;
}
</style>
