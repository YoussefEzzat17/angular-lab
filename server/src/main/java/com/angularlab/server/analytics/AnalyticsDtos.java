package com.angularlab.server.analytics;

import com.angularlab.server.progress.ProgressDtos;
import jakarta.validation.Valid;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.UUID;

public final class AnalyticsDtos {

    /**
     * Every kind of event the app records. Anything else is refused, so the table only ever holds these. The three exam
     * events always carry the topic id "final-exam" (the column cannot be empty); the lesson funnels ignore them. The
     * five hint events belong to a Build it task and carry its topic id; `hint_step` and `check_failed` add a detail.
     * The two plan events carry the topic id "study-plan" and a detail: the pace (4 or 8), or the weeks pushed back.
     * The two drill events carry the drill id as the topic id; `drill_solved` adds a detail: the Runs it took (1 or 2 digits).
     */
    public static final String TYPES = "visit|topic_started|section_completed|quiz_passed|quiz_failed|editor_run|build_done"
            + "|exam_started|exam_submitted|certificate_viewed"
            + "|hint_step|guess_written|solution_revealed|compare_used|check_failed"
            + "|plan_started|plan_pushed|drill_opened|drill_solved";
    static final int EVENTS_PER_BATCH = 20;

    private AnalyticsDtos() {
    }

    /**
     * A lesson event names its lesson. A visit names none; it carries the referring site's name (never the address),
     * a device class and the language instead, and those fields are ignored on every other type. The detail is a
     * number (the hint step reached, the failing check's index) and is kept only for `hint_step`, `check_failed` and the two plan events.
     */
    public record EventDto(@NotBlank @Pattern(regexp = TYPES) String type,
                           @Pattern(regexp = ProgressDtos.ID) String topicId,
                           @Pattern(regexp = ProgressDtos.ID) String sectionId,
                           @Pattern(regexp = "[a-z0-9.-]{1,100}") String source,
                           @Pattern(regexp = "mobile|tablet|desktop") String device,
                           @Pattern(regexp = "en|ar") String lang,
                           @Pattern(regexp = "[0-9]{1,2}") String detail) {

        @AssertTrue(message = "A lesson event needs a lesson")
        public boolean isComplete() {
            return isVisit() || topicId != null;
        }

        boolean isVisit() {
            return "visit".equals(type);
        }
    }

    /** What the browser sends: its random visitor id and up to 20 events collected since the last send. */
    public record EventBatch(@NotNull UUID visitorId,
                             @NotEmpty @Size(max = EVENTS_PER_BATCH) List<@Valid @NotNull EventDto> events) {
    }

    /** How many learners took exactly this route through a lesson: the sections they finished, and whether they passed. */
    public record Path(List<String> sections, boolean passed, long learners) {
    }

    /**
     * One lesson, counting only people who opened it in the period (so a step can never have more people than the
     * one before it). `paths` lets the page work out who reached each step, including people who skipped some.
     */
    public record TopicStats(String topicId, long started, long quizPassed, long quizFailed, long editorRuns,
                             long buildDone, List<Path> paths) {
    }

    public record DayStats(String date, long visitors) {
    }

    /** A name (a site, a device class, a language) and how many people. */
    public record Bucket(String name, long visitors) {
    }

    /**
     * Learners whose first finished section was at least 7 days ago (so each had a full week), and how many of them
     * were active on at least 3 different days (UTC) of the 7 days starting with the day of that first section, which
     * counts as day 1. Any event counts as activity, a plain visit too.
     */
    public record FirstWeek(long cohort, long active) {
    }

    /** A check that people failed first after pressing Run, and how many people (not presses) it stopped. */
    public record CheckStats(String topicId, int checkIndex, long people) {
    }

    /** How many people used each kind of help on one task: its first hint, its third hint, the solution, a written guess. */
    public record HelpStats(String topicId, long firstHint, long thirdHint, long solution, long guesses) {
    }

    /** Final exam attempts started in the period: how many, how many were graded, and how many of those passed. */
    public record ExamStats(long started, long submitted, long passed) {
    }

    /**
     * An exam question that most learners get right or most get wrong, once enough have answered it: worth reading
     * again, since it may be too easy, too hard or unclear.
     */
    public record ExamQuestionStats(String questionId, String topicId, String difficulty, long seen, long right) {
    }

    /** One error message from learners' browsers: how often, when last, and on which page it was last seen. */
    public record ErrorStats(String message, long count, String lastPath, java.time.Instant lastAt) {
    }

    /** What a browser reports when the app throws. The path has no query string, so it cannot carry anything personal. */
    public record ErrorReport(@NotBlank @Size(max = 300) String message,
                              @Pattern(regexp = "/[A-Za-z0-9/_.-]{0,200}") String path,
                              @Size(max = 2000) String stack) {
    }

    /** Every count is of people (a signed-in account is one person on all of its browsers), except the exam's attempts. */
    public record Summary(int days, long visitorsToday, long visitorsWeek, long visitorsMonth, long visitorsInRange,
                          long learnersInRange, long signedInInRange, List<DayStats> daily, List<TopicStats> topics,
                          List<Bucket> sources, List<Bucket> devices, List<Bucket> languages, FirstWeek firstWeek,
                          List<CheckStats> failingChecks, List<HelpStats> help, ExamStats exam, List<ExamQuestionStats> examQuestions, List<ErrorStats> errors) {
    }
}
