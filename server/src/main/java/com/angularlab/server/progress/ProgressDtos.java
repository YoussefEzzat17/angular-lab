package com.angularlab.server.progress;

import com.fasterxml.jackson.annotation.JsonInclude;
import jakarta.validation.Valid;
import jakarta.validation.constraints.AssertTrue;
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

    /** The seven world ids of the learning path, as the frontend names them. */
    public static final String GROUP = "fundamentals|forms-navigation|reactivity|services-data|performance|quality|advanced";

    /**
     * The settings of the learner's study plan (the schedule is worked out in the browser). `start` is the day the plan began; `shiftWeeks` (whole weeks pushed back)
     * moves the dates. `stopped` and `shiftWeeks` are left out of the JSON when never set. The newer `updatedAt` wins on a merge.
     */
    public record StudyPlanDto(@NotNull Integer pace,
                               @NotNull LocalDate start,
                               @NotNull @Pattern(regexp = GROUP) String from,
                               @NotNull Instant updatedAt,
                               @JsonInclude(JsonInclude.Include.NON_NULL) Boolean stopped,
                               @Min(0) @Max(520) @JsonInclude(JsonInclude.Include.NON_NULL) Integer shiftWeeks) {

        /** Package-private so it is checked on a request but never written into a response. */
        @AssertTrue(message = "A plan lasts 4 or 8 weeks")
        boolean isPaceAllowed() {
            return pace == null || pace == 4 || pace == 8;
        }
    }

    public static final int MAX_ACTIVE_DAYS = 400;

    /** A drill id: `drill-` plus a slug, so it also fits the review id pattern (ID) used for its review question. */
    public static final String DRILL_ID = "drill-[a-z0-9-]{1,58}";
    public static final int MAX_DRILLS = 50;

    /**
     * `activeDays`, `reviews`, `tourDone`, `placementDone`, `plan` and `drillsSolved` are optional, so a browser that predates them can
     * still merge. The two flags can only be turned on: false or missing leaves the account as it is. The plan replaces
     * the account's only when its `updatedAt` is newer. `drillsSolved` is united with the account's ids, never replaced.
     */
    public record MergeRequest(
            @Size(max = 100) Map<@Pattern(regexp = ID) String, @Valid TopicProgressDto> topics,
            @Size(max = 500) List<@Valid BookmarkDto> bookmarks,
            @Size(max = MAX_ACTIVE_DAYS) List<@NotNull LocalDate> activeDays,
            @Size(max = 1000) List<@Valid ReviewItemDto> reviews,
            Boolean tourDone,
            Boolean placementDone,
            @Valid StudyPlanDto plan,
            @Size(max = MAX_DRILLS) List<@Pattern(regexp = DRILL_ID) String> drillsSolved) {
    }

    public record Snapshot(Map<String, TopicProgressDto> topics, List<BookmarkDto> bookmarks, List<LocalDate> activeDays,
                           List<ReviewItemDto> reviews, boolean tourDone, boolean placementDone,
                           StudyPlanDto plan, List<String> drillsSolved) {
    }
}
