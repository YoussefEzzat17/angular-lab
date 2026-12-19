package com.angularlab.server.progress;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

/** The JSON shapes of the progress API. Field names match the frontend's TopicProgress / QuizAttempt models. */
public final class ProgressDtos {

    private ProgressDtos() {
    }

    /** Topic and section ids are slugs chosen by the frontend, so anything else is rejected rather than stored. */
    public static final String ID = "^[a-z0-9][a-z0-9-]{0,63}$";

    public record QuizAttemptDto(
            @NotBlank @Size(max = 64) String id,
            @NotBlank @Pattern(regexp = ID) String topicId,
            @Min(0) int bankVersion,
            @NotNull Instant submittedAt,
            @Min(0) @Max(1000) int score,
            @Min(1) @Max(1000) int total,
            boolean passed,
            @Size(max = 50) List<@Size(max = 64) String> questionIds,
            @Size(max = 50) Map<@Size(max = 64) String, @Size(max = 20) List<@Size(max = 64) String>> choiceOrder,
            @Size(max = 50) Map<@Size(max = 64) String, @Size(max = 20) List<@Size(max = 64) String>> answers,
            @Size(max = 50) List<@Size(max = 64) String> correctIds) {
    }

    public record TopicProgressDto(
            Instant firstVisitedAt,
            Instant lastVisitedAt,
            @Size(max = 200) List<@Pattern(regexp = ID) String> sectionsDone,
            @Pattern(regexp = ID) String lastSectionId,
            Instant completedAt,
            @Pattern(regexp = "quiz|legacy") String completedVia,
            @Min(0) @Max(1000) Integer bestScore,
            @Size(max = 20) List<@Valid QuizAttemptDto> attempts) {
    }

    public record BookmarkDto(@NotBlank @Pattern(regexp = ID) String topicId,
                              @NotBlank @Pattern(regexp = ID) String sectionId,
                              @NotNull Instant at) {
    }

    /** One quiz question in the learner's review queue. Level 4 is mastered; `due` is the learner's own calendar day. */
    public record ReviewItemDto(@NotBlank @Pattern(regexp = ID) String questionId,
                                @NotBlank @Pattern(regexp = ID) String topicId,
                                @Min(0) @Max(4) int level,
                                @NotNull LocalDate due,
                                @NotNull Instant updatedAt) {
    }

    public static final int MAX_ACTIVE_DAYS = 400;

    /**
     * `activeDays`, `reviews`, `tourDone` and `placementDone` are optional, so a browser that predates them can still
     * merge. The two flags can only be turned on: false or missing leaves the account as it is.
     */
    public record MergeRequest(
            @Size(max = 100) Map<@Pattern(regexp = ID) String, @Valid TopicProgressDto> topics,
            @Size(max = 500) List<@Valid BookmarkDto> bookmarks,
            @Size(max = MAX_ACTIVE_DAYS) List<@NotNull LocalDate> activeDays,
            @Size(max = 1000) List<@Valid ReviewItemDto> reviews,
            Boolean tourDone,
            Boolean placementDone) {
    }

    public record Snapshot(Map<String, TopicProgressDto> topics, List<BookmarkDto> bookmarks, List<LocalDate> activeDays,
                           List<ReviewItemDto> reviews, boolean tourDone, boolean placementDone) {
    }
}
