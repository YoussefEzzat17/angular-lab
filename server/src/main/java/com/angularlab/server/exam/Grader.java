package com.angularlab.server.exam;

import com.angularlab.server.exam.ExamDtos.Breakdown;
import com.angularlab.server.exam.ExamDtos.Grade;
import com.angularlab.server.exam.ExamDtos.GroupScore;
import com.angularlab.server.exam.ExamDtos.StudyTopic;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * Turns an attempt's saved answers into a score. A question counts only when the chosen positions, mapped back through the
 * order that was shown, are exactly the right set: no partial credit, and no answer is wrong. The breakdown it builds names
 * groups, topics and lesson sections, never a question or an answer.
 */
public final class Grader {

    private Grader() {
    }

    /** One question of an attempt as stored: the order the choices were shown in and the positions the learner picked. */
    public record AttemptRow(int position, String questionId, List<String> choiceOrder, List<Integer> answer) {
    }

    public static boolean isCorrect(AttemptRow row, BankQuestion question) {
        if (row.answer() == null || row.answer().isEmpty()) {
            return false;
        }
        Set<String> chosen = new HashSet<>();
        for (int index : row.answer()) {
            if (index < 0 || index >= row.choiceOrder().size()) {
                return false;
            }
            chosen.add(row.choiceOrder().get(index));
        }
        return chosen.equals(new HashSet<>(question.correct()));
    }

    public static Grade grade(List<AttemptRow> rows, Map<String, BankQuestion> questions) {
        int correctCount = 0;
        Map<String, int[]> perGroup = new LinkedHashMap<>(); // group -> {correct, total}
        Map<String, Missed> perTopic = new LinkedHashMap<>(); // topic -> misses, in the order they first happen

        for (AttemptRow row : rows.stream().sorted(java.util.Comparator.comparingInt(AttemptRow::position)).toList()) {
            BankQuestion question = questions.get(row.questionId());
            if (question == null) {
                throw new IllegalStateException("Question " + row.questionId() + " is missing from the bank");
            }
            boolean right = isCorrect(row, question);
            int[] counts = perGroup.computeIfAbsent(question.groupId(), g -> new int[2]);
            counts[1]++;
            if (right) {
                correctCount++;
                counts[0]++;
            } else {
                Missed missed = perTopic.computeIfAbsent(question.topicId(), t -> new Missed());
                missed.count++;
                missed.sections.add(question.sectionId());
            }
        }

        int total = rows.size();
        int percent = percent(correctCount, total);

        List<GroupScore> groups = new ArrayList<>();
        for (String group : ExamRules.GROUP_ORDER) {
            int[] counts = perGroup.get(group);
            if (counts != null) {
                groups.add(new GroupScore(group, counts[0], counts[1], percent(counts[0], counts[1])));
            }
        }

        // A stable sort keeps topics that tie in the order their first wrong answer appeared.
        List<StudyTopic> study = perTopic.entrySet().stream()
                .sorted((a, b) -> Integer.compare(b.getValue().count, a.getValue().count))
                .limit(5)
                .map(e -> new StudyTopic(e.getKey(), List.copyOf(e.getValue().sections), e.getValue().count))
                .toList();

        return new Grade(correctCount, total, percent, percent >= ExamRules.PASS_PERCENT,
                percent >= ExamRules.DISTINCTION_PERCENT, new Breakdown(groups, study));
    }

    private static int percent(int correct, int total) {
        return total == 0 ? 0 : (int) Math.round(correct * 100.0 / total);
    }

    private static final class Missed {
        int count;
        final Set<String> sections = new LinkedHashSet<>();
    }
}
