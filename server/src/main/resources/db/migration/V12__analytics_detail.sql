-- Analytics: a small detail on some events (the hint step reached, the failing check's index) and five more kinds of
-- event for the hint ladder. The detail is a one or two digit number, checked by the API; nothing a learner typed.
ALTER TABLE analytics_events ADD COLUMN detail TEXT;
ALTER TABLE analytics_events DROP CONSTRAINT analytics_events_type_check;
ALTER TABLE analytics_events ADD CONSTRAINT analytics_events_type_check CHECK (type IN
    ('visit', 'topic_started', 'section_completed', 'quiz_passed', 'quiz_failed', 'editor_run', 'build_done',
     'exam_started', 'exam_submitted', 'certificate_viewed',
     'hint_step', 'guess_written', 'solution_revealed', 'compare_used', 'check_failed'));
