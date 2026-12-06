-- Phase 8: the final exam and its certificate.
-- Questions are written in a separate private repository and imported here; the server reads them only from this table.
-- `correct` never leaves the server. An attempt stores the learner's answers as positions into the order that was shown.

CREATE TABLE exam_questions (
    id         TEXT PRIMARY KEY,
    topic_id   TEXT        NOT NULL,
    group_id   TEXT        NOT NULL,
    section_id TEXT        NOT NULL,
    difficulty TEXT        NOT NULL CHECK (difficulty IN ('medium', 'hard', 'very-hard')),
    type       TEXT        NOT NULL CHECK (type IN ('single', 'multi', 'predict', 'bug')),
    content    JSONB       NOT NULL,  -- { "code"?, "choices": [ids], "en": {...}, "ar": {...} }, without "correct"
    correct    TEXT[]      NOT NULL,  -- choice ids
    retired    BOOLEAN     NOT NULL DEFAULT false,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX exam_questions_pick ON exam_questions (group_id, difficulty) WHERE NOT retired;

CREATE TABLE exam_attempts (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id       UUID        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    holder_name   TEXT        NOT NULL,  -- the name confirmed for the certificate, in Latin letters
    started_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
    deadline      TIMESTAMPTZ NOT NULL,
    submitted_at  TIMESTAMPTZ,           -- set when graded, by submit or by expiry
    status        TEXT        NOT NULL CHECK (status IN ('in_progress', 'graded')),
    correct_count INTEGER,
    total         INTEGER     NOT NULL,
    percent       INTEGER,
    passed        BOOLEAN,
    distinction   BOOLEAN,
    breakdown     JSONB                  -- per group and per topic
);
-- One open attempt per learner. A double click or a second tab cannot open another.
CREATE UNIQUE INDEX exam_attempts_one_open ON exam_attempts (user_id) WHERE status = 'in_progress';
CREATE INDEX exam_attempts_user ON exam_attempts (user_id, started_at DESC);

CREATE TABLE exam_attempt_questions (
    attempt_id   UUID        NOT NULL REFERENCES exam_attempts (id) ON DELETE CASCADE,
    position     INTEGER     NOT NULL,   -- 0..49, the order shown
    question_id  TEXT        NOT NULL REFERENCES exam_questions (id),
    choice_order TEXT[]      NOT NULL,   -- choice ids in the order shown; the browser only ever sees positions
    answer       INTEGER[],              -- positions the learner chose (into choice_order); null if unanswered
    answered_at  TIMESTAMPTZ,
    is_correct   BOOLEAN,                -- set at grading
    PRIMARY KEY (attempt_id, position)
);
CREATE INDEX exam_attempt_questions_question ON exam_attempt_questions (question_id);

CREATE TABLE certificates (
    id          TEXT PRIMARY KEY,        -- AL-XXXX-XXXX
    user_id     UUID        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    attempt_id  UUID        NOT NULL REFERENCES exam_attempts (id),
    holder_name TEXT        NOT NULL,    -- frozen at issue
    percent     INTEGER     NOT NULL,
    distinction BOOLEAN     NOT NULL,
    issued_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX certificates_user ON certificates (user_id);

-- Analytics: three more kinds of event. They carry no lesson, so the exam uses the topic id 'final-exam'.
ALTER TABLE analytics_events DROP CONSTRAINT analytics_events_type_check;
ALTER TABLE analytics_events ADD CONSTRAINT analytics_events_type_check CHECK (type IN
    ('visit', 'topic_started', 'section_completed', 'quiz_passed', 'quiz_failed', 'editor_run', 'build_done',
     'exam_started', 'exam_submitted', 'certificate_viewed'));
