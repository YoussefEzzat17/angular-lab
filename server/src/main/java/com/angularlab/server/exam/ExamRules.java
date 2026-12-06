package com.angularlab.server.exam;

import java.time.Duration;
import java.util.List;
import java.util.Map;

/** The numbers that define the final exam. Changing one here changes the rules everywhere. */
public final class ExamRules {

    public static final int QUESTIONS = 50;
    public static final int MINUTES = 75;
    public static final int PASS_PERCENT = 70;
    public static final int DISTINCTION_PERCENT = 90;

    /** Saves that arrive this long after the deadline are still accepted (network delays, the free server waking up). */
    public static final Duration GRACE = Duration.ofSeconds(15);

    /** The exam opens once the bank holds this many active questions, with every group and difficulty covered. */
    public static final int MIN_BANK = 350;

    public static final List<String> DIFFICULTIES = List.of("medium", "hard", "very-hard");

    /** How many of the 50 questions come from each difficulty. */
    public static final Map<String, Integer> DIFFICULTY_SPLIT = Map.of("medium", 20, "hard", 20, "very-hard", 10);

    /** The groups in the order the course shows them. Quotas and breakdowns keep this order. */
    public static final List<String> GROUP_ORDER = List.of("fundamentals", "forms-navigation", "reactivity",
            "services-data", "performance", "quality", "advanced");

    private ExamRules() {
    }
}
