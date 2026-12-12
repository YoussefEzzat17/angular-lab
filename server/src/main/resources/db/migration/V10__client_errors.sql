-- Errors thrown in learners' browsers, so a broken page shows up on the admin page instead of going unnoticed.
-- Only the message, the page path (no query string) and the start of the stack: no ids, names or addresses.
-- Deleted after app.analytics.retention-days, like the events.
CREATE TABLE client_errors (
    id         BIGSERIAL PRIMARY KEY,
    message    TEXT        NOT NULL,
    path       TEXT,
    stack      TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX client_errors_created_idx ON client_errors (created_at);
