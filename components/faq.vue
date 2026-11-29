<template>
  <div>
    <div class="d-flex flex-column">
      <div :class="['d-flex', withAction ? 'mb-4' : '']">
        <template v-if="withAction">
          <h2 class="px-4">سوالات متداول دوره و پکیج</h2>
          <v-btn color="primary" depressed rounded @click="handleAdd">
            <v-icon small>mdi-plus</v-icon>
            <span class="mr-2">افزودن سوال/جواب</span>
          </v-btn>
        </template>

        <v-spacer />

        <v-form class="filters d-flex align-center justify-end" @submit.prevent="resetAndFetch">
          <v-text-field
            v-model="filter.question"
            class="ml-2"
            clearable
            dense
            flat
            hide-details="auto"
            label="سوال"
            solo-inverted
            style="max-width: 200px"
            @click:clear="resetAndFetch"
          />

          <template v-if="withAction">
            <v-btn :disabled="flag.loading" color="secondary" depressed fab small type="submit">
              <v-icon :class="{ spinner: flag.loading }">mdi-cached</v-icon>
            </v-btn>
          </template>
        </v-form>
      </div>

      <v-data-table
        :expanded.sync="dataTable.expanded"
        :headers="dataTable.headers"
        :items="dataTable.items"
        :loading="flag.loading"
        :options.sync="dataTable.options"
        :show-expand="withAction"
        :single-expand="withAction"
        class="w-full"
        disable-filtering
        disable-pagination
        disable-sort
        hide-default-footer
        sort-desc
      >
        <template #item.image="{ item }">
          <v-img :src="imageURL(item.file.path)" contain height="30" width="50" />
        </template>
        <template #item.action="{ item }">
          <div class="d-flex align-center">
            <v-spacer />
            <template v-if="withAction">
              <v-btn class="ml-2" color="black" dark depressed fab x-small @click="handleEdit(item)">
                <v-icon>mdi-pencil</v-icon>
              </v-btn>
              <v-btn
                color="error"
                dark
                depressed
                fab
                x-small
                @click="
                  current = { ...item };
                  flag.confirmDialog = true;
                "
              >
                <v-icon>mdi-trash-can-outline</v-icon>
              </v-btn>
            </template>
            <template v-else>
              <v-btn v-tippy content="انتخاب" icon @click="$emit('update', item)">
                <v-icon>mdi-check</v-icon>
              </v-btn>
            </template>
          </div>
        </template>
        <template v-if="withAction" #expanded-item="{ headers, item }">
          <td :colspan="headers.length">
            <v-container>
              <div class="answer">
                <p class="ma-0 text-justify grey--text text--darken-2">{{ item.answer }}</p>
              </div>
            </v-container>
          </td>
        </template>
      </v-data-table>

      <div v-if="pagination.last_page > 1" class="text-center pt-2">
        <v-pagination
          v-model="pagination.current_page"
          :disabled="flag.loading"
          :length="pagination.last_page"
          :total-visible="withAction ? 14 : 7"
          circle
          color="secondary"
          @input="fetchData"
          @page-count="pagination.last_page = $event"
        />
      </div>
    </div>

    <v-dialog v-if="flag.faqFormDialog" v-model="flag.faqFormDialog" content-class="rounded-xl" width="500">
      <FaqForm :data="current" :editMode="flag.isEdit" @close="flag.faqFormDialog = false" @done="complete" />
    </v-dialog>

    <ConfirmDialog
      v-if="current"
      :loading="flag.dialogLoading"
      :name="current.question"
      :show="flag.confirmDialog"
      @close="flag.confirmDialog = false"
      @confirm="remove"
    />
  </div>
</template>

<script>
import FaqForm from '@/components/forms/FaqForm';
import ConfirmDialog from '~/components/shared/ConfirmDialog';

export default {
  components: { ConfirmDialog, FaqForm },
  props: {
    withAction: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      flag: {
        loading: true,
        confirmDialog: false,
        dialogLoading: false,
        faqFormDialog: false,
        isEdit: false
      },
      filter: {
        question: ''
      },
      pagination: {
        current_page: 1,
        per_page: 15
      },
      dataTable: {
        options: {},
        search: {},
        expanded: [],
        items: [],
        headers: [
          { text: '#', align: 'center', value: 'row', sortable: false, width: 50 },
          {
            text: 'عنوان سوال',
            cellClass: 'px-2',
            align: 'right',
            value: 'question',
            sortable: false
          },
          { text: '', align: 'left', sortable: false, value: 'action' }
        ]
      },
      current: null
    };
  },
  computed: {
    queryGenerator() {
      const searchParams = new URLSearchParams();
      for (const item in this.filter) {
        if (this.filter[item] && this.filter[item].length) {
          searchParams.set(`filter[${item}]`, this.filter[item].trim());
        }
      }

      searchParams.set('per_page', this.pagination.per_page);
      if (this.pagination.current_page > 1) {
        searchParams.set('page', this.pagination.current_page);
      }
      return '?' + searchParams.toString();
    }
  },
  created() {
    this.pagination.per_page = this.withAction ? 15 : 7;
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
      this.flag.loading = true;
      try {
        const { data, meta } = await this.$store.dispatch('faq/get', this.queryGenerator);
        this.dataTable.items = this.normalizeDataTable(data, meta);

        if (meta) this.pagination = { ...meta, per_page: Number(meta.per_page) };
      } catch (e) {
        this.errorHandler(e);
      }
      this.flag.loading = false;
    },
    handleAdd() {
      this.current = null;
      this.flag.isEdit = false;
      this.flag.faqFormDialog = true;
    },
    handleEdit(faq) {
      this.current = faq;
      this.flag.isEdit = true;
      this.flag.faqFormDialog = true;
    },
    complete() {
      this.fetchData();
      this.current = null;
      this.flag.faqFormDialog = false;
    },
    async remove() {
      this.flag.dialogLoading = true;
      try {
        await this.$store.dispatch('faq/delete', this.current.id);
        this.flag.confirmDialog = false;
        await this.fetchData();
      } catch (e) {
        this.errorHandler(e);
      }
      this.flag.dialogLoading = false;
    }
  }
};
</script>

<style lang="scss" scoped>
.answer {
  p {
    white-space: pre-wrap;
  }
}
</style>
