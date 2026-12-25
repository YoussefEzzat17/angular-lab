package com.angularlab.server.exam;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * What the exam API sends and receives. Nothing here carries a question id, a choice id, a correct answer or an
 * explanation: the browser sees prompts, choice text in the order shown, and choice positions.
 */
public final class ExamDtos {

    private ExamDtos() {
    }

    /** The name the certificate will carry. The service checks it is in Latin letters. */
    public record StartRequest(@NotBlank @Size(max = 200) String confirmedName) {
    }

    /**
     * The choice positions picked for one question (positions into the order shown). An empty list clears the answer.
     * No question has more than a handful of choices, so a longer list is refused before any work is done.
     */
    public record SaveAnswerRequest(@NotNull @Size(max = 8) List<@NotNull Integer> choices) {
    }

    /** A prompt and its choices (text only, in the order shown) in one language. */
    public record LocalizedView(String prompt, List<String> choices) {
    }

    /** `code` is shared by both languages; it is null for questions that have none. */
    public record QuestionView(int position, String type, boolean multi, String topicId, String code,
                               LocalizedView en, LocalizedView ar) {
    }

    /** `answers` maps a question position to the choice positions the learner picked. */
    public record AttemptView(UUID id, Instant deadline, Instant serverNow, List<QuestionView> questions,
                              Map<Integer, List<Integer>> answers) {
    }

    /** How the learner did in one group of the course. `correct` is a count of right answers, never which ones. */
    public record GroupScore(String groupId, int correct, int total, int percent) {
    }

    /** A topic with wrong answers, and the sections of the lessons to read again. `missed` is how many were wrong. */
    public record StudyTopic(String topicId, List<String> sectionIds, int missed) {
    }

    /** Per-group scores in course order, and up to five topics to study, most missed first. No question detail. */
    public record Breakdown(List<GroupScore> groups, List<StudyTopic> study) {
    }

    /** The outcome of grading an attempt. */
    public record Grade(int correctCount, int total, int percent, boolean passed, boolean distinction,
                        Breakdown breakdown) {
    }

    /**
     * What the learner sees after an attempt is graded. `nextAttemptAt` is when a retake becomes possible (null after a
     * pass); `certificateId` is the certificate this attempt earned, if any. `serverNow` lets the page count the wait
     * by the server's clock, not the device's.
     */
    public record ResultView(UUID attemptId, int percent, int correctCount, int total, boolean passed,
                             boolean distinction, Breakdown breakdown, Instant submittedAt, Instant nextAttemptAt,
                             String certificateId, Instant serverNow) {
    }

    /** The attempt the learner can pick up again. */
    public record OpenAttempt(UUID id, Instant deadline) {
    }

    /** The newest graded attempt, for the "your last result" line on the exam page. */
    public record LastResult(UUID attemptId, int percent, boolean passed, Instant submittedAt) {
    }

    public record CertificateSummary(String id, int percent, boolean distinction, Instant issuedAt) {
    }

    /** The rules the exam page states, so the numbers live on the server only. */
    public record Rules(int questions, int minutes, int passPercent, int distinctionPercent) {
    }

    /**
     * What the exam page needs in one call. `available` is false while the bank is too small ("coming soon");
     * `cooldownUntil` is set only while a retake wait is running; `openAttempt` and `lastResult` are null when there is none.
     */
    public record StatusView(boolean available, boolean canStart, Instant cooldownUntil, OpenAttempt openAttempt,
                             LastResult lastResult, List<CertificateSummary> certificates, Instant serverNow, Rules rules) {
    }

    /** What the public verification page shows. It carries no email and no account id on purpose. */
    public record CertificateView(String id, String holderName, int percent, boolean distinction, Instant issuedAt) {
    }
}
