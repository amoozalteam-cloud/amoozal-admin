export const COURSE = (payload = '') => `/admin/course/${payload}`;
export const COURSE_STUDENT = (id = '', payload = '') => `/admin/course/${id}/student_profile/${payload}`;
export const COURSE_STUDENT_EXAM = (id = '', studentID = '', payload = '') =>
  `/admin/course/${id}/student_profile/${studentID}/exam/${payload}`;
export const COURSE_STUDENT_CERTIFICATE = (id = '', studentID = '') =>
  `/admin/course/${id}/student_profile/${studentID}/certificate`;
export const COURSE_STUDENT_ACCESS_MANUALLY = (id = '') => `/admin/course/${id}/student_profile/access_manually`;
export const COURSE_STUDENT_UNIVERSITY_ACCESS = (id = '', payloadID = '') =>
  `/admin/course/${id}/student_profile/update_university_access/${payloadID}`;
export const COURSE_STUDENT_EXTEND_MANUALLY = (id = '', payloadID = '') =>
  `/admin/course/${id}/student_profile/extend_manually/${payloadID}`;
export const COURSE_STUDENT_DELETE_ACCESS = (id = '', payloadID = '') =>
  `/admin/course/${id}/student_profile/delete_access/${payloadID}`;
// two-year access: give a hidden course back (months: 3 | 6 | 12 | 24, 0 = no end)
export const COURSE_STUDENT_RESTORE_ACCESS = (id = '', payloadID = '') =>
  `/admin/course/${id}/student_profile/restore_access/${payloadID}`;
export const COURSE_STUDENT_SEASON_EXAM = (id = '', studentID = '', seasonID = '', examID = '') =>
  `/admin/course/${id}/student_profile/${studentID}/season/${seasonID}/exam/${examID}`;
export const COURSE_STUDENT_SCORE_MANUALLY = (id = '', payloadID = '') =>
  `/admin/course/${id}/student_profile/score_manually/${payloadID}`;

export const COURSE_PACKAGE = (id = '', payload = '') => `/admin/course/${id}/package/${payload}`;
export const COURSE_PACKAGE_PUBLISH = (id = '', packageID = '') => `/admin/course/${id}/package/${packageID}/publish`;
export const COURSE_PACKAGE_ONPUBLISH = (id = '', packageID = '') =>
  `/admin/course/${id}/package/${packageID}/onpublish`;
export const COURSE_SAMPLE = (id = '', payload = '') => `/admin/course/${id}/user_sample/${payload}`;
export const COURSE_INVITE_LINK = (id = '', payload = '') => `/admin/course/${id}/invite_link/${payload}`;
export const COURSE_SELL_TYPE = (id = '', payload = '') => `/admin/course/${id}/course_sell_type/${payload}`;
export const COURSE_VIDEO = (courseId = '', id = '', payload = '') =>
  `/admin/course/${courseId}/free_video/${id}${payload}`;
