package com.angularlab.server.exam;

import java.util.ArrayList;
import java.util.List;
import tools.jackson.databind.JsonNode;

/**
 * One question from the bank. `content` holds the code, the choice ids and both languages (with explanations) and never
 * leaves the server as it is; `correct` is the set of right choice ids and is used only for grading.
 */
public record BankQuestion(String id, String topicId, String groupId, String sectionId, String difficulty, String type,
                           JsonNode content, List<String> correct) {

    /** The choice ids in the order the bank wrote them (the exam shuffles them per attempt). */
    public List<String> choiceIds() {
        List<String> ids = new ArrayList<>();
        for (JsonNode choice : content.path("choices")) {
            ids.add(choice.stringValue());
        }
        return ids;
    }

    /** A multiple-choice question where several answers are right. */
    public boolean multi() {
        return "multi".equals(type);
    }
}
