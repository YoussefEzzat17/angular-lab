package com.angularlab.server.exam;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Optional;

/**
 * How long a learner waits after failing the exam. The wait grows with the fails in a row since the last pass: the first
 * three wait a day each, the fourth and fifth three days, the sixth and later seven days. A pass clears the count and
 * there is no wait after one.
 */
public final class CooldownPolicy {

    private CooldownPolicy() {
    }

    /** A finished attempt: when it was graded and whether it passed. */
    public record GradedAttempt(Instant submittedAt, boolean passed) {
    }

    /**
     * The earliest moment the next attempt may start, given the graded attempts newest first; empty when there is no
     * wait (no attempts, or the newest one passed). The moment may already be in the past; the caller compares it to now.
     */
    public static Optional<Instant> nextStart(List<GradedAttempt> newestFirst) {
        if (newestFirst.isEmpty() || newestFirst.getFirst().passed()) {
            return Optional.empty();
        }
        int failsInARow = 0;
        for (GradedAttempt attempt : newestFirst) {
            if (attempt.passed()) {
                break;
            }
            failsInARow++;
        }
        return Optional.of(newestFirst.getFirst().submittedAt().plus(wait(failsInARow)));
    }

    private static Duration wait(int failsInARow) {
        if (failsInARow <= 3) {
            return Duration.ofDays(1);
        }
        return failsInARow <= 5 ? Duration.ofDays(3) : Duration.ofDays(7);
    }
}
