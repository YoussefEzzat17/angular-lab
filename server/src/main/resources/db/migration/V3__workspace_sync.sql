-- Cross-device sync of the learner's code project. One row per user holds the revision that guards against two devices
-- overwriting each other; the files themselves stay in learner_files.
CREATE TABLE workspaces (
    user_id     UUID        PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
    revision    INTEGER     NOT NULL DEFAULT 0,
    active_path TEXT,
    -- Lessons whose Build it task was finished, as comma-separated slugs. Only ever grows.
    built_tasks TEXT        NOT NULL DEFAULT '',
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- What the learner was given for each file, so a second device can tell the learner's edits from the lesson's starter.
-- NULL for a file the learner added.
ALTER TABLE learner_files ADD COLUMN base_content TEXT;
