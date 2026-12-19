<template>
  <div>
    <v-card class="pa-2 pa-md-4 rounded-xl mh-screen" flat>
      <div class="d-flex flex-column">
        <h4 v-if="currentCourse" class="mb-3 px-4">{{ currentCourse.header_title }}</h4>
        <div class="d-flex justify-space-between mb-4">
          <div class="d-flex align-center">
            <v-btn :disabled="!$route.query.course_id" color="primary" depressed rounded @click="handleAdd">
              <v-icon small>mdi-plus</v-icon>
              <span class="mr-2">دسترسی به دانشجو</span>
            </v-btn>
          </div>
          <v-spacer />
          <v-form class="filters d-flex align-center justify-end" @submit.prevent="resetAndFetch">
            <strong v-if="!hasCourse" class="ml-2 grey--text">
              لطفا یک دوره را انتخاب کنید
              <v-icon class="mr-1">mdi-arrow-left</v-icon>
            </strong>
            <v-autocomplete
              v-model="currentCourse"
              :items="courses"
              :loading="flag.courseLoading"
              :search-input.sync="searchCourse"
              class="ml-2"
              dense
              flat
              hide-details="auto"
              item-text="header_title"
              item-value="id"
              label="جستجو و انتخاب دوره"
              return-object
              solo-inverted
              @keyup.enter="getCourses()"
            />
            <v-select
              v-model="filter.is_published"
              :items="$store.getters.statuses"
              :readonly="flag.loading"
              class="ml-2"
              dense
              flat
              hide-details="auto"
              label="وضعیت"
              solo-inverted
              style="max-width: 140px"
              @change="resetAndFetch"
              @click:clear="resetAndFetch"
            />
            <v-text-field
              v-model="filter.mobile_number"
              class="ml-2 latin-input"
              clearable
              dense
              flat
              hide-details
              label="موبایل"
              solo-inverted
              style="max-width: 200px"
              @click:clear="resetAndFetch"
            />
            <v-btn :disabled="flag.loading" color="secondary" depressed fab small type="submit">
              <v-icon :class="{ spinner: flag.loading }">mdi-cached</v-icon>
            </v-btn>
          </v-form>
        </div>
        <template v-if="hasCourse">
          <v-data-table
            :expanded.sync="dataTable.expanded"
            :headers="dataTable.headers"
            :items="dataTable.items"
            :loading="flag.loading"
            class="w-full"
            disable-filtering
            disable-pagination
            hide-default-footer
            show-expand
            single-expand
            @click:row="handleExpand"
          >
            <template #expanded-item="{ item, headers }">
              <td :colspan="headers.length">
                <v-container>
                  <v-row>
                    <v-col cols="12" md="4">
                      <v-card class="pa-6">
                        <div class="d-flex align-center justify-space-between mb-2">
                          <span>کد ملی: </span>
                          <span>{{ item.national_code || '-' }}</span>
                        </div>
                        <div class="d-flex align-center justify-space-between mb-2">
                          <span>شماره پاسپورت: </span>
                          <span dir="ltr">{{ item.passport_number || '-' }}</span>
                        </div>
                        <div class="d-flex align-center justify-space-between">
                          <span>امکان مدرک: </span>
                          <span dir="ltr">{{ item.can_have_certificate ? 'دارد' : 'ندارد' }}</span>
                        </div>
                      </v-card>
                    </v-col>
                    <v-col cols="12" md="4">
                      <div class="d-flex flex-column align-start">
                        <v-btn :disabled="!item.certificate_file" color="primary" depressed rounded>
                          <v-icon class="ml-2">mdi-cloud-download</v-icon>
                          <span>دانلود مدرک</span>
                        </v-btn>
                      </div>
                    </v-col>
                  </v-row>
                </v-container>
              </td>
            </template>
            <template #item.status="{ item }">
              <span>{{ item.status === 'deactivate' ? 'غیرفعال' : 'فعال' }}</span>
            </template>
            <!-- two-year access: hidden after two years (kept), or given back by an admin -->
            <template #item.access="{ item }">
              <div class="acc">
                <span v-if="accessOf(item).removed" class="acc__chip off">دو سال گذشته · پنهان</span>
                <span v-else-if="accessOf(item).restored" class="acc__chip rs">
                  {{ accessOf(item).until ? 'بازگردانده تا ' + faDate(accessOf(item).until) : 'بازگردانده · بدون پایان' }}
                </span>
                <span v-else class="acc__chip">فعال</span>
                <a
                  v-if="accessOf(item).removed || accessOf(item).restored"
                  class="acc__link"
                  href="#"
                  @click.stop.prevent="openRestore(item)"
                  >{{ accessOf(item).removed ? 'بازگرداندن دسترسی' : 'تغییر' }}</a
                >
              </div>
            </template>
            <template #item.university_access="{ item }">
              <span>{{ item.university_access ? 'دارد' : 'ندارد' }}</span>
            </template>
            <template #item.action="{ item }">
              <div class="d-flex justify-end align-center">
                <v-btn
                  class="ml-2"
                  outlined
                  small
                  @click.stop="
                    current = { ...item };
                    flag.showExamDialog = true;
                  "
                >
                  <span>امتحانات</span>
                </v-btn>
                <v-btn
                  class="ml-2"
                  color="success"
                  outlined
                  small
                  @click.stop="
                    current = { ...item };
                    model.score = null;
                    flag.showScoreDialog = true;
                  "
                >
                  <span>ثبت نمره</span>
                </v-btn>
                <v-btn
                  color="error"
                  dark
                  depressed
                  fab
                  x-small
                  @click.stop="
                    current = { ...item };
                    flag.confirmDialog = true;
                  "
                >
                  <v-icon>mdi-trash-can-outline</v-icon>
                </v-btn>
              </div>
            </template>
          </v-data-table>
          <div v-if="pagination.last_page > 1" class="text-center pt-2">
            <v-pagination
              v-model="pagination.current_page"
              :disabled="flag.loading"
              :length="pagination.last_page"
              :total-visible="14"
              circle
              color="secondary"
              @input="fetchData"
              @page-count="pagination.last_page = $event"
            />
          </div>
        </template>
        <div v-else class="px-4 my-6">هیچ دوره ای انتخاب نشده است</div>
      </div>
    </v-card>

    <v-dialog v-if="flag.showFormDialog" v-model="flag.showFormDialog" content-class="rounded-xl" width="500">
      <CourseStudentForm
        :data="current"
        :editMode="flag.editMode"
        @close="flag.showFormDialog = false"
        @done="fetchData"
      />
    </v-dialog>

    <v-dialog v-if="flag.showExamDialog" v-model="flag.showExamDialog" content-class="rounded-xl" width="800">
      <CourseStudentExamList :student="current" />
    </v-dialog>

    <v-dialog v-if="flag.showScoreDialog" v-model="flag.showScoreDialog" content-class="rounded-xl" width="500">
      <v-card v-if="current" class="pa-6">
        <div class="d-flex flex-column">
          <h4 class="mb-4">ثبت امتیاز برای {{ current.name }}</h4>
          <v-text-field
            v-model="model.score"
            autofocus
            class="text-justify-center"
            label="امتیاز"
            outlined
            @keyup.enter="setStudentScore"
          />
          <div class="d-flex align-center justify-end">
            <v-btn rounded text @click="flag.showScoreDialog = false">انصراف</v-btn>
            <v-btn color="success" depressed large rounded @click="setStudentScore">ثبت امتیاز</v-btn>
          </div>
        </div>
      </v-card>
    </v-dialog>

    <v-dialog v-model="restore.show" content-class="rounded-xl" width="520">
      <v-card v-if="restore.item" class="pa-6 acc-dlg">
        <h3>بازگرداندن دسترسی — {{ restore.item.name }} {{ restore.item.family || '' }}</h3>
        <p>
          دوره با همان پیشرفت، یادداشت‌ها و مدرک قبلی دوباره در پنل دانشجو دیده می‌شود. بعد از پایان این مدت، دوباره
          خودکار پنهان می‌شود.
        </p>
        <div class="acc-dlg__opts">
          <button
            v-for="o in restoreOptions"
            :key="o.months"
            type="button"
            :class="{ on: restore.months === o.months }"
            @click="restore.months = o.months"
          >
            {{ o.label }}
          </button>
        </div>
        <div class="d-flex align-center">
          <v-btn color="black" dark depressed rounded :loading="restore.loading" @click="doRestore">بازگرداندن</v-btn>
          <v-btn class="mr-2" outlined rounded @click="restore.show = false">انصراف</v-btn>
        </div>
      </v-card>
    </v-dialog>

    <ConfirmDialog
      v-if="current"
      :loading="flag.dialogLoading"
      :show="flag.confirmDialog"
      @close="flag.confirmDialog = false"
      @confirm="remove"
    >
      <template #content>
        <span>از حذف دسترسی دانشجو</span>
        <strong class="px-1">{{ current.name }}</strong>
        <span>از این دوره مطمئن هستید؟</span>
      </template>
    </ConfirmDialog>
  </div>
</template>

<script>
import CourseStudentForm from '~/components/forms/CourseStudentForm';
import ConfirmDialog from '~/components/shared/ConfirmDialog';
import CourseMixin from '~/utils/course.mixin';
import CourseStudentExamList from '~/components/shared/CourseStudentExamList';

export default {
  props: { embedded: { type: Boolean, default: false } },
  components: { CourseStudentExamList, ConfirmDialog, CourseStudentForm },
  mixins: [CourseMixin],
  data: () => ({
    flag: {
      loading: false,
      loadingCourse: false,
      isValid: false,
      dialogLoading: false,
      showFormDialog: false,
      showScoreDialog: false,
      showExamDialog: false,
      confirmDialog: false,
      editMode: false
    },
    filter: {
      is_published: null
    },
    model: {
      score: null
    },
    pagination: {
      current_page: 1,
      last_page: 1,
      per_page: 15
    },
    dataTable: {
      items: [],
      headers: [
        { text: '#', align: 'center', value: 'row', sortable: false, width: 50 },
        { text: 'دانشجو', value: 'name', sortable: false },
        { text: 'موبایل', value: 'mobile_number', cellClass: 'ltr', align: 'left', sortable: false },
        { text: 'وضعیت', value: 'status', align: 'center', sortable: false },
        { text: 'دسترسی دوساله', value: 'access', align: 'center', sortable: false },
        { text: 'دسترسی دانشگاه', value: 'university_access', align: 'center', sortable: false },
        { text: '', value: 'action', align: 'left', sortable: false }
      ]
    },
    currentCourse: null,
    current: null,
    restore: { show: false, item: null, months: 6, loading: false },
    restoreOptions: [
      { months: 3, label: '۳ ماه' },
      { months: 6, label: '۶ ماه' },
      { months: 12, label: '۱ سال' },
      { months: 24, label: '۲ سال' },
      { months: 0, label: 'بدون پایان' }
    ]
  }),
  head() {
    return {
      title: 'مدیریت دانشجو‌های دوره'
    };
  },
  computed: {
    hasCourse() {
      return !!this.$route.query.course_id;
    },
    queryGenerator() {
      const searchParams = new URLSearchParams();
      if (this.pagination.current_page > 1) {
        searchParams.set('page', this.pagination.current_page);
      }
      for (const item in this.filter) {
        // check item is not null and has length
        if (this.filter[item] && this.filter[item].length) {
          searchParams.set(`filter[${item}]`, this.filter[item].trim());
        }
      }

      if (this.filter.is_published !== null) {
        searchParams.set('filter[is_published]', this.filter.is_published);
      }
      return '?' + searchParams.toString();
    }
  },
  watch: {
    currentCourse: {
      deep: true,
      handler(val) {
        if (val) {
          if (!this.embedded) this.$router.push({ name: 'course-student', query: { course_id: val.id } });
          setTimeout(() => {
            this.fetchData();
          }, 200);
        }
      }
    }
  },
  created() {
    if (this.$route.params.course) {
      this.currentCourse = this.$route.params.course;
      this.fetchData();
    } else if (this.hasCourse) {
      this.fetchSingleCourse();
      this.fetchData();
    }
  },
  methods: {
    resetAndFetch() {
      setTimeout(() => {
        this.pagination.current_page = 1;
        this.fetchData();
      }, 150);
    },
    async fetchData() {
      try {
        this.flag.loading = true;
        const { data, meta } = await this.$store.dispatch('course/getStudent', {
          id: this.$route.query.course_id,
          query: this.queryGenerator
        });
        this.dataTable.items = this.normalizeDataTable(data, meta);
        if (meta) {
          this.pagination = meta;
        }
      } catch (e) {
        this.errorHandler(e);
      }

      this.flag.loading = false;
    },
    async fetchSingleCourse() {
      if (this.flag.loadingCourse) return;
      this.flag.loadingCourse = true;
      try {
        const { data } = await this.$store.dispatch('course/single', this.$route.query.course_id);
        this.currentCourse = data;
      } catch (e) {
        this.errorHandler(e);
      }
      this.flag.loadingCourse = false;
    },
    handleAdd() {
      this.current = null;
      this.flag.editMode = false;
      this.flag.showFormDialog = true;
    },
    async remove() {
      this.flag.dialogLoading = true;
      try {
        await this.$store.dispatch('course/deleteStudentAccess', {
          id: this.$route.query.course_id,
          modelID: this.current.id
        });
        this.flag.confirmDialog = false;
        await this.fetchData();
      } catch (e) {
        this.errorHandler(e);
      }
      this.flag.dialogLoading = false;
    },
    accessOf(item) {
      return item.access || {};
    },
    faDate(v) {
      const d = new Date(v);
      return Number.isNaN(d.getTime())
        ? ''
        : d.toLocaleDateString('fa-IR-u-nu-arabext', { year: 'numeric', month: '2-digit', day: '2-digit' });
    },
    openRestore(item) {
      this.restore = { show: true, item, months: 6, loading: false };
    },
    async doRestore() {
      this.restore.loading = true;
      try {
        await this.$store.dispatch('course/restoreStudentAccess', {
          id: this.$route.query.course_id,
          modelID: this.restore.item.id,
          months: this.restore.months
        });
        this.$toast.success('دسترسی بازگردانده شد');
        this.restore.show = false;
        await this.fetchData();
      } catch (e) {
        this.errorHandler(e);
      }
      this.restore.loading = false;
    },
    async setStudentScore() {
      this.flag.dialogLoading = true;
      try {
        await this.$store.dispatch('course/setStudentScore', {
          id: this.currentCourse.id,
          modelID: this.current.id,
          body: {
            score: this.model.score
          }
        });
      } catch (e) {
        this.errorHandler(e);
      }
      this.flag.dialogLoading = true;
    }
  }
};
</script>

<style lang="scss" scoped>
.acc {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  flex-wrap: wrap;

  &__chip {
    white-space: nowrap;
    font-size: 12px;
    padding: 3px 10px;
    border-radius: 99px;
    background: #e3f7ef;
    color: #0f6b52;

    &.off {
      background: #eeeae4;
      color: #555;
    }

    &.rs {
      background: #e8f0ff;
      color: #2a4a8a;
    }
  }

  &__link {
    color: #0f6b52;
    font-weight: 700;
    font-size: 13px;
    text-decoration: none;
  }
}

.acc-dlg {
  h3 {
    font-size: 18px;
    margin: 0 0 6px;
  }

  p {
    font-size: 13.5px;
    color: #555;
    line-height: 1.9;
    margin: 0 0 14px;
  }

  &__opts {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    margin-bottom: 18px;

    button {
      border: 1px solid #d9d3c9;
      border-radius: 99px;
      padding: 7px 14px;
      font-size: 13.5px;
      background: #fff;

      &.on {
        background: #111;
        color: #fff;
        border-color: #111;
      }
    }
  }
}
</style>
