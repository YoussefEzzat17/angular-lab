-- The learner's optional study plan, kept with the account so every device shows the same one. Only its settings are
-- stored (pace, start day, first world, when it was last changed, whether it was stopped); the schedule is worked out in
-- the browser. NULL means no plan. A merge replaces it only when the incoming `updatedAt` is newer.
ALTER TABLE users ADD COLUMN study_plan JSONB;

-- Two more kinds of analytics event: a plan started (detail 4 or 8) and a plan pushed back (detail: the weeks moved).
-- Both carry the topic id "study-plan", like the exam events carry "final-exam".
ALTER TABLE analytics_events DROP CONSTRAINT analytics_events_type_check;
ALTER TABLE analytics_events ADD CONSTRAINT analytics_events_type_check CHECK (type IN
    ('visit', 'topic_started', 'section_completed', 'quiz_passed', 'quiz_failed', 'editor_run', 'build_done',
     'exam_started', 'exam_submitted', 'certificate_viewed',
     'hint_step', 'guess_written', 'solution_revealed', 'compare_used', 'check_failed',
     'plan_started', 'plan_pushed'));
