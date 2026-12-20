<template>
  <!-- مدرس‌های کلاس از «لیست مدرس‌ها» (یک لیست برای همه‌جا). value = آرایه‌ی {teacher_id, name, role, bio, photo, instagram, brands} -->
  <div>
    <div class="tp-add">
      <v-autocomplete
        :key="pickKey"
        :filter="filter"
        :items="available"
        :loading="loading"
        class="tp-auto"
        dense
        hide-details
        item-text="name"
        item-value="id"
        no-data-text="پیدا نشد؛ «مدرس تازه» را بزنید"
        outlined
        placeholder="جستجوی مدرس از لیست مدرس‌ها…"
        prepend-inner-icon="mdi-magnify"
        return-object
        @change="add"
      >
        <template #item="{ item }">
          <v-avatar class="ml-2" color="grey lighten-3" size="28">
            <img v-if="item.photo_url" :src="item.photo_url" alt="" />
            <span v-else class="caption">{{ item.name.charAt(0) }}</span>
          </v-avatar>
          <span>{{ item.name }}</span>
          <span class="caption grey--text mr-2">{{ item.role }}</span>
        </template>
      </v-autocomplete>
      <v-btn color="primary" depressed rounded small @click="openForm(null)">
        <v-icon small>mdi-plus</v-icon>{{ compact ? 'نفر تازه' : 'مدرس تازه' }}
      </v-btn>
    </div>

    <div v-for="(t, i) in value" :key="(t.teacher_id || 'x') + '-' + i" class="tp-row">
      <div class="tp-move">
        <v-btn :disabled="i === 0" icon x-small @click="move(i, -1)"><v-icon small>mdi-chevron-up</v-icon></v-btn>
        <v-btn :disabled="i === value.length - 1" icon x-small @click="move(i, 1)"
          ><v-icon small>mdi-chevron-down</v-icon></v-btn
        >
      </div>
      <template v-if="t.teacher_id && byId[t.teacher_id]">
        <v-avatar color="grey lighten-3" size="44">
          <img v-if="byId[t.teacher_id].photo_url" :src="byId[t.teacher_id].photo_url" alt="" />
          <span v-else>{{ byId[t.teacher_id].name.charAt(0) }}</span>
        </v-avatar>
        <div class="tp-info">
          <b>{{ byId[t.teacher_id].name }}</b>
          <small
            >{{ byId[t.teacher_id].role || 'عنوان ندارد' }}{{ byId[t.teacher_id].bio ? '' : ' · بدون معرفی' }}</small
          >
          <v-text-field
            v-model="t.class_role"
            class="tp-role"
            dense
            hide-details
            label="عنوان در همین کلاس (اختیاری؛ مثلاً «راهبر دوره»)"
            outlined
          />
          <div v-if="!compact" class="tp-extra">
            <v-text-field
              v-model="t.instagram"
              class="latin"
              dense
              hide-details
              label="اینستاگرام (اختیاری)"
              outlined
            />
            <v-text-field v-model="t.brands" dense hide-details label="برندهای همکار (با «،»)" outlined />
          </div>
        </div>
        <a class="tp-link" @click="openForm(t.teacher_id)">ویرایش اطلاعات مدرس</a>
      </template>
      <template v-else>
        <div class="tp-info">
          <b>{{ t.name || 'بدون اسم' }}</b>
          <small class="tp-warn"
            >به لیست مدرس‌ها وصل نیست — از کادر جستجوی بالا انتخابش کنید یا «مدرس تازه» بسازید</small
          >
        </div>
      </template>
      <v-btn color="error" icon small @click="remove(i)"><v-icon small>mdi-close</v-icon></v-btn>
    </div>
    <p v-if="!value.length" class="caption grey--text mb-0">
      {{ compact ? 'هنوز کسی انتخاب نشده.' : 'هنوز مدرسی انتخاب نشده.' }}
    </p>

    <v-dialog v-if="form.show" v-model="form.show" content-class="rounded-xl" width="560">
      <TeacherForm :data="form.data" :editMode="!!form.data" @close="form.show = false" @done="afterSave" />
    </v-dialog>
  </div>
</template>

<script>
import TeacherForm from '~/components/forms/TeacherForm';
import { TEACHER } from '~/api';

const norm = (t) =>
  String(t || '')
    .replace(/[يى]/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/\u200c/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

export default {
  components: { TeacherForm },
  props: {
    value: { type: Array, default: () => [] },
    // گروه‌های مهمان/پنل: بدون اینستاگرام و برندها
    compact: { type: Boolean, default: false }
  },
  data: () => ({ list: [], loading: false, pickKey: 0, form: { show: false, data: null, pendingAdd: false } }),
  computed: {
    byId() {
      return Object.fromEntries(this.list.map((t) => [t.id, t]));
    },
    available() {
      const used = new Set(this.value.map((t) => t.teacher_id).filter(Boolean));
      return this.list.filter((t) => !used.has(t.id));
    }
  },
  created() {
    this.load();
  },
  methods: {
    filter(item, q) {
      return norm(item.name + ' ' + (item.role || '')).includes(norm(q));
    },
    async load() {
      this.loading = true;
      try {
        const { data } = await this.$axios.$get(TEACHER().replace(/teacher\/$/, 'teacher-directory'));
        this.list = data || [];
      } catch (e) {
        this.errorHandler(e);
      }
      this.loading = false;
    },
    item(t) {
      // نام/عنوان/معرفی هم نگه داشته می‌شود تا اگر مدرس از لیست حذف شد، کلاس خالی نماند
      return { teacher_id: t.id, name: t.name, role: t.role || '', bio: t.bio || '', photo: '' };
    },
    emit(list) {
      this.$emit('input', list);
    },
    add(t) {
      if (!t) return;
      const list = [...this.value];
      // اگر ردیف وصل‌نشده‌ای هم‌اسم این مدرس هست، همان وصل می‌شود (اینستاگرام/برندها می‌ماند)
      const i = list.findIndex((x) => !x.teacher_id && norm(x.name) === norm(t.name));
      if (i >= 0) list.splice(i, 1, { ...list[i], ...this.item(t) });
      else list.push(this.item(t));
      this.emit(list);
      this.pickKey++;
    },
    remove(i) {
      const list = [...this.value];
      list.splice(i, 1);
      this.emit(list);
    },
    move(i, d) {
      const list = [...this.value];
      const [x] = list.splice(i, 1);
      list.splice(i + d, 0, x);
      this.emit(list);
    },
    async openForm(id) {
      if (!id) {
        this.form = { show: true, data: null, pendingAdd: true };
        return;
      }
      try {
        const { data } = await this.$store.dispatch('teacher/single', id);
        this.form = { show: true, data: { ...data }, pendingAdd: false };
      } catch (e) {
        this.errorHandler(e);
      }
    },
    async afterSave() {
      const before = new Set(this.list.map((t) => t.id));
      await this.load();
      if (this.form.pendingAdd) {
        const created = this.list.find((t) => !before.has(t.id));
        if (created) this.add(created);
      } else {
        // اسم/عنوان ذخیره‌شده در کلاس هم به‌روز شود
        this.emit(
          this.value.map((x) =>
            x.teacher_id && this.byId[x.teacher_id]
              ? { ...x, ...this.item(this.byId[x.teacher_id]), instagram: x.instagram, brands: x.brands }
              : x
          )
        );
      }
    }
  }
};
</script>

<style lang="scss" scoped>
.tp-add {
  display: flex;
  gap: 10px;
  align-items: center;
  margin-bottom: 12px;
}
.tp-auto {
  flex: 1;
}
.tp-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 10px;
  border: 1px solid #eee;
  border-radius: 10px;
  margin-bottom: 8px;
}
.tp-move {
  display: flex;
  flex-direction: column;
}
.tp-info {
  flex: 1;
  min-width: 0;
  b {
    font-size: 13.5px;
  }
  small {
    display: block;
    color: #888;
    font-size: 12px;
  }
}
.tp-warn {
  color: #b26a00 !important;
}
.tp-role {
  margin-top: 8px;
  max-width: 360px;
}
.tp-extra {
  display: flex;
  gap: 8px;
  margin-top: 8px;
}
.tp-link {
  font-size: 12px;
  color: #0f6b52;
  white-space: nowrap;
  margin-top: 4px;
}
</style>
