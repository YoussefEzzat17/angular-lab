-- Phase 2: the days a learner was active (for the streak) and their review queue, so both follow the account to any
-- device. Days merge as a union; a review item keeps whichever write is newest (updated_at).
CREATE TABLE active_days (
    user_id UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    day     DATE NOT NULL,
    PRIMARY KEY (user_id, day)
);

CREATE TABLE review_items (
    user_id     UUID        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    question_id TEXT        NOT NULL,
    topic_id    TEXT        NOT NULL,
    level       SMALLINT    NOT NULL CHECK (level BETWEEN 0 AND 4),  -- 4 = mastered, never due again
    due_on      DATE        NOT NULL,
    updated_at  TIMESTAMPTZ NOT NULL,
    PRIMARY KEY (user_id, question_id)
);
