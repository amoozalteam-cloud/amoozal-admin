<template>
  <v-card class="pa-6">
    <h3 class="mb-6">
      <span v-if="editMode">ویرایش ویدئو رایگان</span>
      <span v-else>ثبت ویدئو جدید رایگان</span>
    </h3>
    <v-form v-model="flag.isValid" @submit.prevent="submitForm">
      <v-row dense>
        <v-col cols="12" md="6">
          <ImageField
            v-model="model.thumbnail_url"
            :image-path="model.thumbnail_url ? model.thumbnail_url : null"
            form-data="thumbnail_url"
            height="200"
            media-action="freeVideo"
            required
            title="تصویر"
            @change="mediaChange.thumbnail_url = true"
          />
        </v-col>
        <v-col cols="12" md="6">
          <ImageField
            v-model="model.mobile_thumbnail_url"
            :image-path="model.mobile_thumbnail_url ? model.mobile_thumbnail_url : null"
            form-data="mobile_thumbnail_url"
            height="200"
            media-action="freeVideoMobile"
            title="تصویر موبایل"
            @change="mediaChange.mobile_thumbnail_url = true"
          />
        </v-col>
        <v-col cols="12">
          <v-text-field
            v-model="model.title"
            :rules="[(v) => !!v || 'عنوان الزامیست']"
            hide-details="auto"
            label="عنوان"
            outlined
          />
        </v-col>
        <v-col cols="12">
          <v-autocomplete
            v-model="model.video_id"
            :items="videos"
            :loading="flag.courseLoading"
            :search-input.sync="searchVideo"
            hide-details="auto"
            item-text="title"
            item-value="id"
            label="جستجو و انتخاب ویدیو"
            outlined
            single-line
          >
            <template #selection="{ item }">
              <span class="d-inline-block">{{ item.title }}</span>
            </template>
            <template #item="{ item }">
              <div class="d-flex flex-column w-full">
                <div class="d-flex w-full">
                  <span class="d-inline-block">{{ item.title }}</span>
                  <v-spacer />
                  <span class="d-inline-block mr-2 info--text">({{ secondsToTime(item.duration) }})</span>
                </div>
                <small class="grey--text">{{ item.descriptions }}</small>
                <small class="grey--text">{{ item.admin_desc }}</small>
              </div>
            </template>
          </v-autocomplete>
        </v-col>
      </v-row>

      <v-divider class="my-6" />

      <div class="d-flex align-center">
        <v-spacer />
        <v-btn class="px-6 ml-2" large rounded text @click="$emit('close')"> انصراف</v-btn>
        <v-btn
          :disabled="!flag.isValid"
          :loading="flag.loading"
          class="px-12 text-h6"
          color="success"
          depressed
          large
          rounded
          type="submit"
        >
          ثبت
        </v-btn>
      </div>
    </v-form>
  </v-card>
</template>

<script>
import ImageField from '~/components/shared/ImageField';

export default {
  components: { ImageField },
  props: {
    data: {
      type: Object,
      default: null
    },
    isPackage: {
      type: Boolean,
      default: false
    },
    editMode: {
      type: Boolean,
      default: false
    }
  },
  watch: {
    searchVideo: {
      immediate: true,
      handler() {
        this.getVideo();
      }
    }
  },
  data() {
    return {
      flag: {
        isValid: false,
        loading: false
      },
      searchVideo: '',
      videos: [],
      mediaChange: {
        thumbnail_url: false,
        mobile_thumbnail_url: false
      },
      model: {
        thumbnail_url: '',
        mobile_thumbnail_url: '',
        title: '',
        video_id: '',
        ...this.data
      }
    };
  },
  created() {
    if (this.editMode) {
      this.model.video_id = this.data.video.id;
      this.searchVideo = this.data.video.title;
    }
  },
  methods: {
    normalizeModel() {
      const body = { ...this.model };
      for (const [key, value] of Object.entries(this.mediaChange)) {
        if (!value && body[key]) {
          body[key] = body[key].split('/').pop();
        }
      }
      return body;
    },
    async getVideo() {
      try {
        const searchParams = new URLSearchParams();
        searchParams.set('filter[title]', this.searchVideo.trim());
        searchParams.set('filter[is_published]', 'true');
        searchParams.set('filter[is_free]', 'true');
        const payload = '?' + searchParams.toString();

        const { data } = await this.$store.dispatch('video/get', payload);
        this.videos = data;
      } catch (e) {
        this.errorHandler(e);
      }
    },
    async submitForm() {
      try {
        this.flag.loading = true;
        const body = this.normalizeModel();
        if (this.editMode) {
          const url = this.isPackage ? 'package/freeVideoUpdate' : 'course/freeVideoUpdate';
          await this.$store.dispatch(
            url,
            this.isPackage
              ? {
                  packageId: this.$route.query.package_id,
                  id: this.data.id,
                  body
                }
              : {
                  courseId: this.$route.query.course_id,
                  id: this.data.id,
                  body
                }
          );
        } else {
          const url = this.isPackage ? 'package/freeVideoAdd' : 'course/freeVideoAdd';
          await this.$store.dispatch(
            url,
            this.isPackage
              ? { packageId: this.$route.query.package_id, body }
              : { courseId: this.$route.query.course_id, body }
          );
        }

        this.$toast.success('عملیات با موفقیت انجام شد!');
        this.$emit('done');
        this.$emit('close');
      } catch (e) {
        this.errorHandler(e);
      }
      this.flag.loading = false;
    }
  }
};
</script>

<style scoped></style>
