-- The debugging drills the learner has solved, kept with the account so XP agrees on every device. A JSON array of drill
-- ids (at most 50, sorted); the drill's code stays in the browser. NULL means none. A merge unites it with the incoming
-- ids, so a drill solved on any device stays solved, and "reset progress" sets it back to NULL.
ALTER TABLE users ADD COLUMN drills_solved JSONB;

-- Two more kinds of analytics event: a drill page opened, and a drill solved (detail: the Runs it took, 1 or 2 digits).
-- Both carry the drill id as the topic id, like the plan events carry "study-plan".
ALTER TABLE analytics_events DROP CONSTRAINT analytics_events_type_check;
ALTER TABLE analytics_events ADD CONSTRAINT analytics_events_type_check CHECK (type IN
    ('visit', 'topic_started', 'section_completed', 'quiz_passed', 'quiz_failed', 'editor_run', 'build_done',
     'exam_started', 'exam_submitted', 'certificate_viewed',
     'hint_step', 'guess_written', 'solution_revealed', 'compare_used', 'check_failed',
     'plan_started', 'plan_pushed',
     'drill_opened', 'drill_solved'));
