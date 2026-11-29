<template>
  <div>
    <v-card class="pa-2 pa-md-4 rounded-xl mh-screen" flat>
      <div class="d-flex flex-column">
        <div class="d-flex justify-space-between mb-4">
          <div class="d-flex align-center">
            <h4 class="px-4">امتحانات {{ student.name }}</h4>
          </div>
          <v-spacer />
          <v-form class="filters d-flex align-center justify-end" @submit.prevent="resetAndFetch">
            <v-btn :disabled="flag.loading" color="secondary" depressed fab small type="submit">
              <v-icon :class="{ spinner: flag.loading }">mdi-cached</v-icon>
            </v-btn>
          </v-form>
        </div>
        <v-data-table
          :expanded.sync="dataTable.expanded"
          :headers="dataTable.headers"
          :items="dataTable.items"
          :loading="flag.loading"
          disable-filtering
          disable-pagination
          hide-default-footer
          show-expand
          single-expand
          @click:row="handleExpand"
        >
          <template #expanded-item="{ item, headers }">
            <td :colspan="headers.length">
              <p class="text-justify my-3">
                {{ item.descriptions }}
              </p>
            </td>
          </template>
          <template #item.score="{ item }">
            <v-btn color="success" icon @click.stop="showScoreForm(item)">
              <v-icon>mdi-pencil-circle</v-icon>
            </v-btn>
            {{ item.score || 'بدون نمره' }}
          </template>
          <template #item.action="{ item }">
            <div class="d-flex align-center justify-end">
              <v-btn :href="item.attachment_url" class="ml-2" outlined rounded target="_blank">
                <v-icon class="ml-1">mdi-cloud-download</v-icon>
                <span>پیوست</span>
              </v-btn>
              <v-btn :href="item.answer" class="accent" depressed rounded target="_blank">
                <v-icon class="ml-1">mdi-cloud-download</v-icon>
                <span>پاسخ</span>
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
      </div>
    </v-card>

    <v-dialog v-if="flag.showSetScoreDialog" v-model="flag.showSetScoreDialog" content-class="rounded-xl" width="500">
      <v-card v-if="current" class="pa-6">
        <div class="d-flex flex-column">
          <h4 class="mb-4">ثبت امتیاز برای {{ student.name }}</h4>
          <v-text-field
            v-model="model.score"
            autofocus
            class="text-justify-center"
            label="نمره"
            outlined
            @keyup.enter="setStudentExamScore"
          />
          <div class="d-flex align-center justify-end">
            <v-btn rounded text @click="flag.showSetScoreDialog = false">انصراف</v-btn>
            <v-btn color="success" depressed large rounded @click="setStudentExamScore">ثبت نمره</v-btn>
          </div>
        </div>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
export default {
  name: 'CourseStudentExamList',
  props: {
    student: {
      type: Object,
      required: true
    }
  },
  data: () => ({
    flag: {
      loading: false,
      dialogLoading: false,
      isValid: false,
      showSetScoreDialog: false
    },
    pagination: {
      current_page: 1,
      last_page: 1,
      per_page: 15
    },
    dataTable: {
      items: [],
      headers: [
        { text: 'عنوان', value: 'title', align: 'right', sortable: false },
        { text: 'نمره', value: 'score', align: 'center', sortable: false, width: 220 },
        { text: 'بیشترین نمره', value: 'max_score', align: 'center', sortable: false, width: 120 },
        { text: 'وزن', value: 'weight', align: 'center', sortable: false, width: 120 },
        { text: '', value: 'action', align: 'center', sortable: false, width: 120 }
      ]
    },
    model: {
      score: null
    },
    current: null
  }),
  computed: {
    hasCourse() {
      return !!this.$route.query.course_id;
    },
    queryGenerator() {
      const searchParams = new URLSearchParams();
      if (this.pagination.current_page > 1) {
        searchParams.set('page', this.pagination.current_page);
      }
      return '?' + searchParams.toString();
    }
  },
  created() {
    this.fetchData();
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
        const { data, meta } = await this.$store.dispatch('course/getStudentExam', {
          id: this.$route.query.course_id,
          modelID: this.student.id,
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
    showScoreForm(item) {
      this.current = { ...item };
      this.flag.showSetScoreDialog = true;
    },
    async setStudentExamScore() {
      this.flag.dialogLoading = true;
      try {
        await this.$store.dispatch('course/setStudentExamScore', {
          id: this.current.course_id,
          studentID: this.student.id,
          seasonID: this.current.season_id,
          examID: this.current.id,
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

<style scoped></style>
