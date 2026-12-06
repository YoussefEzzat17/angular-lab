-- "Improve the code" questions: working code, and the learner picks the best change. Still multiple choice.
ALTER TABLE exam_questions DROP CONSTRAINT exam_questions_type_check;
ALTER TABLE exam_questions ADD CONSTRAINT exam_questions_type_check
    CHECK (type IN ('single', 'multi', 'predict', 'bug', 'refactor'));
