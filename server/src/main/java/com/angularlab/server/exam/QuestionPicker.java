package com.angularlab.server.exam;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.random.RandomGenerator;

/**
 * Chooses the 50 questions of one exam (spec section 6.3).
 * <p>
 * The group quotas come from the number of topics each group has. The difficulty quotas (20 / 20 / 10) are spread over the
 * groups so that every group keeps its quota. Each (group, difficulty) cell is then filled with questions the learner has
 * never seen; when a cell runs short it uses the least recently seen ones, then a neighbouring difficulty in the same
 * group, then any group. Among equally good candidates the topic picked least so far wins, which spreads the topics.
 * Everything random comes from the generator passed in, so a test can fix the outcome.
 */
public final class QuestionPicker {

    private QuestionPicker() {
    }

    public static List<BankQuestion> pick(List<BankQuestion> bank, Map<String, Integer> topicsPerGroup,
                                          Map<String, Instant> seen, RandomGenerator random) {
        LinkedHashMap<String, Integer> weights = new LinkedHashMap<>();
        ExamRules.GROUP_ORDER.forEach(group -> weights.put(group, topicsPerGroup.getOrDefault(group, 0)));
        Map<String, Map<String, Integer>> cells = cellQuotas(Apportion.largestRemainder(weights, ExamRules.QUESTIONS));

        // One shuffle up front gives every later "first of the equally good" choice a random but repeatable winner.
        List<BankQuestion> shuffled = new ArrayList<>(bank);
        Collections.shuffle(shuffled, random);

        Picking picking = new Picking(shuffled, seen);
        for (String group : ExamRules.GROUP_ORDER) {
            for (String difficulty : ExamRules.DIFFICULTIES) {
                picking.fill(group, difficulty, cells.get(group).get(difficulty));
            }
        }
        List<BankQuestion> chosen = new ArrayList<>(picking.chosen);
        Collections.shuffle(chosen, random);
        return chosen;
    }

    /**
     * How many questions each (group, difficulty) cell needs: every row adds up to the group's quota and every column to
     * the difficulty's share of the exam. A difficulty is spread over the groups in proportion to the room each group still
     * has, which can never exceed a group's quota, and the last difficulty takes exactly what is left.
     */
    static Map<String, Map<String, Integer>> cellQuotas(Map<String, Integer> groupQuota) {
        Map<String, Integer> room = new LinkedHashMap<>(groupQuota);
        Map<String, Map<String, Integer>> cells = new LinkedHashMap<>();
        ExamRules.GROUP_ORDER.forEach(group -> cells.put(group, new LinkedHashMap<>()));
        for (String difficulty : ExamRules.DIFFICULTIES) {
            Map<String, Integer> share = Apportion.largestRemainder(new LinkedHashMap<>(room),
                    ExamRules.DIFFICULTY_SPLIT.get(difficulty));
            for (String group : ExamRules.GROUP_ORDER) {
                cells.get(group).put(difficulty, share.get(group));
                room.merge(group, -share.get(group), Integer::sum);
            }
        }
        return cells;
    }

    /** The difficulties to try for a cell: its own first, then the nearest one, then the farthest. */
    private static List<String> nearestFirst(String difficulty) {
        return switch (difficulty) {
            case "medium" -> List.of("medium", "hard", "very-hard");
            case "hard" -> List.of("hard", "medium", "very-hard");
            default -> List.of("very-hard", "hard", "medium");
        };
    }

    private static final class Picking {
        private final List<BankQuestion> shuffled;
        private final Map<String, Instant> seen;
        private final List<BankQuestion> chosen = new ArrayList<>();
        private final Set<String> chosenIds = new HashSet<>();
        private final Map<String, Integer> topicCounts = new HashMap<>();

        Picking(List<BankQuestion> shuffled, Map<String, Instant> seen) {
            this.shuffled = shuffled;
            this.seen = seen;
        }

        void fill(String group, String difficulty, int need) {
            int target = chosen.size() + need;
            // Same group first (own difficulty, then its neighbours), then any other group the same way.
            for (String d : nearestFirst(difficulty)) {
                takeFrom(q -> q.groupId().equals(group) && q.difficulty().equals(d), target);
            }
            for (String d : nearestFirst(difficulty)) {
                takeFrom(q -> !q.groupId().equals(group) && q.difficulty().equals(d), target);
            }
        }

        private void takeFrom(java.util.function.Predicate<BankQuestion> pool, int target) {
            while (chosen.size() < target) {
                BankQuestion best = null;
                for (BankQuestion q : shuffled) {
                    if (!pool.test(q) || chosenIds.contains(q.id())) {
                        continue;
                    }
                    if (best == null || better(q, best)) {
                        best = q;
                    }
                }
                if (best == null) {
                    return;
                }
                chosen.add(best);
                chosenIds.add(best.id());
                topicCounts.merge(best.topicId(), 1, Integer::sum);
            }
        }

        /** Unseen beats seen; among seen, the longest ago wins; ties go to the topic picked least so far. */
        private boolean better(BankQuestion a, BankQuestion b) {
            Instant seenA = seen.get(a.id());
            Instant seenB = seen.get(b.id());
            if ((seenA == null) != (seenB == null)) {
                return seenA == null;
            }
            if (seenA != null && !seenA.equals(seenB)) {
                return seenA.isBefore(seenB);
            }
            return topicCounts.getOrDefault(a.topicId(), 0) < topicCounts.getOrDefault(b.topicId(), 0);
        }
    }
}
