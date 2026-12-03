-- Phase 7: what learners do, so the admin page can show where they stop. A visitor is a random id kept in the browser
-- (no name, email or address); user_id is filled in only while that browser is signed in. Rows older than
-- app.analytics.retention-days are deleted every night.
CREATE TABLE analytics_events (
    id         BIGSERIAL PRIMARY KEY,
    visitor_id UUID        NOT NULL,
    user_id    UUID        REFERENCES users (id) ON DELETE SET NULL,
    type       TEXT        NOT NULL CHECK (type IN
                   ('topic_started', 'section_completed', 'quiz_passed', 'quiz_failed', 'editor_run', 'build_done')),
    topic_id   TEXT        NOT NULL,
    section_id TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX analytics_events_created_idx ON analytics_events (created_at);
CREATE INDEX analytics_events_topic_idx ON analytics_events (topic_id, type, created_at);
