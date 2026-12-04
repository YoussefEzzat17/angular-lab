-- Analytics v2: a "visit" event says someone opened the site, with where they came from (the referring site's name
-- only, never the full address), a device class from the screen width, and the language. None of it identifies a person.
-- A visit belongs to no lesson, so topic_id may now be empty, but only for visits.
ALTER TABLE analytics_events DROP CONSTRAINT analytics_events_type_check;
ALTER TABLE analytics_events ADD CONSTRAINT analytics_events_type_check CHECK (type IN
    ('visit', 'topic_started', 'section_completed', 'quiz_passed', 'quiz_failed', 'editor_run', 'build_done'));
ALTER TABLE analytics_events ALTER COLUMN topic_id DROP NOT NULL;
ALTER TABLE analytics_events ADD CONSTRAINT analytics_events_topic_check CHECK (type = 'visit' OR topic_id IS NOT NULL);
ALTER TABLE analytics_events
    ADD COLUMN source TEXT,
    ADD COLUMN device TEXT CHECK (device IN ('mobile', 'tablet', 'desktop')),
    ADD COLUMN lang   TEXT CHECK (lang IN ('en', 'ar'));
