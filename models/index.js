export class ExamModel {
  title = '';
  descriptions = '';
  attachment_url = '';
  max_score = '';
  min_req_score = '';
  due_date = '';
  allowed_time = '';
  questions = [];
  is_published = true;
}

export class ExamQuestionModel {
  id = null;
  weight = '';
}

export class LessonModel {
  type = '';
  weight = '';
  order = 1;
  seasonable_id = 1;
}

export class SourceModel {
  type = '';
  order = 1;
}
