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

    /** The choice positions picked for one question (positions into the order shown). An empty list clears the answer. */
    public record SaveAnswerRequest(@NotNull List<Integer> choices) {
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
}
