import {
  ADVERTISEMENT,
  ADVERTISEMENT_MOBILE,
  BANNER,
  BANNER_MOBILE,
  COURSE_CERTIFICATE,
  COURSE_CERTIFICATE_BY,
  COURSE_CONTENT,
  COURSE_CONTENT_MOBILE,
  COURSE_FREE_VIDEO,
  COURSE_FREE_VIDEO_MOBILE,
  COURSE_HEADER,
  COURSE_HEADER_MOBILE,
  COURSE_SYLLABUS_FILE,
  COURSE_SYLLABUS_MEDIA,
  COURSE_THUMBNAIL,
  COURSE_THUMBNAIL_MOBILE,
  COURSE_USER_IMAGE,
  COURSE_USER_IMAGE_MOBILE,
  COURSE_USER_SAMPLE,
  COURSE_USER_SAMPLE_MOBILE,
  DEPARTMENT,
  DEPARTMENT_MOBILE,
  EXAM_ATTACHMENT,
  PACKAGE,
  PACKAGE_HEADER,
  PACKAGE_HEADER_MOBILE,
  PACKAGE_MOBILE,
  PACKAGE_STEP,
  PACKAGE_STEP_MOBILE,
  PACKAGE_THUMBNAIL,
  PACKAGE_THUMBNAIL_MOBILE,
  PARALLEL,
  PARALLEL_MOBILE,
  PARTNER,
  PARTNER_MOBILE,
  PROPERTY,
  QUESTION,
  QUESTION_BOX,
  QUESTION_BOX_MOBILE,
  READING_ATTACHMENT,
  READING_PDF,
  SLIDER,
  SLIDER_LOGO,
  SLIDER_MOBILE,
  TEACHER,
  TEACHER_MOBILE,
  TEACHER_QUOTE,
  TEACHER_QUOTE_MOBILE,
  TEAM,
  TEAM_MOBILE,
  VIDEO,
  VIDEO_ATTACHMENT
} from '~/api/media';

export const state = () => ({});

export const getters = {};

export const mutations = {};

export const actions = {
  slider({ commit }, payload) {
    return this.$axios.$post(SLIDER, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  sliderLogo({ commit }, payload) {
    return this.$axios.$post(SLIDER_LOGO, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  sliderMobile({ commit }, payload) {
    return this.$axios.$post(SLIDER_MOBILE, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  banner({ commit }, payload) {
    return this.$axios.$post(BANNER, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  bannerMobile({ commit }, payload) {
    return this.$axios.$post(BANNER_MOBILE, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  advertisement({ commit }, payload) {
    return this.$axios.$post(ADVERTISEMENT, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  advertisementMobile({ commit }, payload) {
    return this.$axios.$post(ADVERTISEMENT_MOBILE, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  parallel({ commit }, payload) {
    return this.$axios.$post(PARALLEL, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  parallelMobile({ commit }, payload) {
    return this.$axios.$post(PARALLEL_MOBILE, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  teacher({ commit }, payload) {
    return this.$axios.$post(TEACHER, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  teacherMobile({ commit }, payload) {
    return this.$axios.$post(TEACHER_MOBILE, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  property({ commit }, payload) {
    return this.$axios.$post(PROPERTY, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  question({ commit }, payload) {
    return this.$axios.$post(QUESTION, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  video({ commit }, payload) {
    return this.$axios.$post(VIDEO, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  videoAttach({ commit }, payload) {
    return this.$axios.$post(VIDEO_ATTACHMENT, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  examAttach({ commit }, payload) {
    return this.$axios.$post(EXAM_ATTACHMENT, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  readingAttach({ commit }, payload) {
    return this.$axios.$post(READING_ATTACHMENT, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  readingPDF({ commit }, payload) {
    return this.$axios.$post(READING_PDF, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  department({ commit }, payload) {
    return this.$axios.$post(DEPARTMENT, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  departmentMobile({ commit }, payload) {
    return this.$axios.$post(DEPARTMENT_MOBILE, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  packageHeader({ commit }, payload) {
    return this.$axios.$post(PACKAGE_HEADER, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  packageHeaderMobile({ commit }, payload) {
    return this.$axios.$post(PACKAGE_HEADER_MOBILE, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  packageContent({ commit }, payload) {
    return this.$axios.$post(PACKAGE, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  packageContentMobile({ commit }, payload) {
    return this.$axios.$post(PACKAGE_MOBILE, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  packageThumbnail({ commit }, payload) {
    return this.$axios.$post(PACKAGE_THUMBNAIL, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  packageThumbnailMobile({ commit }, payload) {
    return this.$axios.$post(PACKAGE_THUMBNAIL_MOBILE, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  coursePortfolio({ commit }, payload) {
    return this.$axios.$post(COURSE_USER_SAMPLE, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  coursePortfolioMobile({ commit }, payload) {
    return this.$axios.$post(COURSE_USER_SAMPLE_MOBILE, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  courseUserPortfolio({ commit }, payload) {
    return this.$axios.$post(COURSE_USER_IMAGE, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  courseUserPortfolioMobile({ commit }, payload) {
    return this.$axios.$post(COURSE_USER_IMAGE_MOBILE, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  freeVideo({ commit }, payload) {
    return this.$axios.$post(COURSE_FREE_VIDEO, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  freeVideoMobile({ commit }, payload) {
    return this.$axios.$post(COURSE_FREE_VIDEO_MOBILE, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  packageStep({ commit }, payload) {
    return this.$axios.$post(PACKAGE_STEP, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  packageStepMobile({ commit }, payload) {
    return this.$axios.$post(PACKAGE_STEP_MOBILE, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  courseHeader({ commit }, payload) {
    return this.$axios.$post(COURSE_HEADER, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  courseHeaderMobile({ commit }, payload) {
    return this.$axios.$post(COURSE_HEADER_MOBILE, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  courseThumbnail({ commit }, payload) {
    return this.$axios.$post(COURSE_THUMBNAIL, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  courseThumbnailMobile({ commit }, payload) {
    return this.$axios.$post(COURSE_THUMBNAIL_MOBILE, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  courseContent({ commit }, payload) {
    return this.$axios.$post(COURSE_CONTENT, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  courseContentMobile({ commit }, payload) {
    return this.$axios.$post(COURSE_CONTENT_MOBILE, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  courseSyllabusMedia({ commit }, payload) {
    return this.$axios.$post(COURSE_SYLLABUS_MEDIA, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  courseSyllabusFile({ commit }, payload) {
    return this.$axios.$post(COURSE_SYLLABUS_FILE, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  courseCertificateBy({ commit }, payload) {
    return this.$axios.$post(COURSE_CERTIFICATE_BY, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  courseCertificate({ commit }, payload) {
    return this.$axios.$post(COURSE_CERTIFICATE, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  team({ commit }, payload) {
    return this.$axios.$post(TEAM, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  teamMobile({ commit }, payload) {
    return this.$axios.$post(TEAM_MOBILE, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  partner({ commit }, payload) {
    return this.$axios.$post(PARTNER, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  partnerMobile({ commit }, payload) {
    return this.$axios.$post(PARTNER_MOBILE, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  questionBox({ commit }, payload) {
    return this.$axios.$post(QUESTION_BOX, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  questionBoxMobile({ commit }, payload) {
    return this.$axios.$post(QUESTION_BOX_MOBILE, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  teacherQuote({ commit }, payload) {
    return this.$axios.$post(TEACHER_QUOTE, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  teacherQuoteMobile({ commit }, payload) {
    return this.$axios.$post(TEACHER_QUOTE_MOBILE, payload, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  }
};
