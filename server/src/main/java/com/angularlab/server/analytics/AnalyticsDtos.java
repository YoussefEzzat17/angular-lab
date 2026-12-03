package com.angularlab.server.analytics;

import com.angularlab.server.progress.ProgressDtos;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.Map;
import java.util.UUID;

public final class AnalyticsDtos {

    /** Every kind of event the app records. Anything else is refused, so the table only ever holds these. */
    public static final String TYPES = "topic_started|section_completed|quiz_passed|quiz_failed|editor_run|build_done";
    static final int EVENTS_PER_BATCH = 20;

    private AnalyticsDtos() {
    }

    public record EventDto(@NotBlank @Pattern(regexp = TYPES) String type,
                           @NotBlank @Pattern(regexp = ProgressDtos.ID) String topicId,
                           @Pattern(regexp = ProgressDtos.ID) String sectionId) {
    }

    /** What the browser sends: its random visitor id and up to 20 events collected since the last send. */
    public record EventBatch(@NotNull UUID visitorId,
                             @NotEmpty @Size(max = EVENTS_PER_BATCH) List<@Valid @NotNull EventDto> events) {
    }

    /** Distinct visitors per event type for one lesson, and per section for section_completed. */
    public record TopicStats(String topicId, long started, Map<String, Long> sections, long quizPassed, long quizFailed,
                             long editorRuns, long buildDone) {
    }

    public record DayStats(String date, long visitors) {
    }

    public record Summary(int days, long visitorsToday, long visitorsWeek, long visitorsMonth, long visitorsInRange,
                          long signedInInRange, List<DayStats> daily, List<TopicStats> topics) {
    }
}
