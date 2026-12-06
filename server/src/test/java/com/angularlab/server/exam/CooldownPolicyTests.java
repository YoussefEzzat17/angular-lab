package com.angularlab.server.exam;

import static org.junit.jupiter.api.Assertions.assertEquals;

import com.angularlab.server.exam.CooldownPolicy.GradedAttempt;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;

class CooldownPolicyTests {

	private static final Instant T = Instant.parse("2026-06-01T12:00:00Z");

	/** Attempts one hour apart, oldest first as written here: "F" failed, "P" passed. Returned newest first. */
	private static List<GradedAttempt> history(String outcomes) {
		List<GradedAttempt> oldestFirst = new ArrayList<>();
		for (int i = 0; i < outcomes.length(); i++) {
			oldestFirst.add(new GradedAttempt(T.plus(Duration.ofHours(i)), outcomes.charAt(i) == 'P'));
		}
		return oldestFirst.reversed();
	}

	private static Instant lastOf(String outcomes) {
		return T.plus(Duration.ofHours(outcomes.length() - 1));
	}

	@Test
	void no_attempts_means_no_wait() {
		assertEquals(Optional.empty(), CooldownPolicy.nextStart(List.of()));
	}

	@Test
	void the_first_three_fails_wait_one_day_each() {
		for (String outcomes : List.of("F", "FF", "FFF")) {
			assertEquals(Optional.of(lastOf(outcomes).plus(Duration.ofDays(1))), CooldownPolicy.nextStart(history(outcomes)), outcomes);
		}
	}

	@Test
	void the_fourth_and_fifth_fails_wait_three_days() {
		for (String outcomes : List.of("FFFF", "FFFFF")) {
			assertEquals(Optional.of(lastOf(outcomes).plus(Duration.ofDays(3))), CooldownPolicy.nextStart(history(outcomes)), outcomes);
		}
	}

	@Test
	void the_sixth_fail_and_later_wait_seven_days() {
		for (String outcomes : List.of("FFFFFF", "FFFFFFF", "FFFFFFFFFFFF")) {
			assertEquals(Optional.of(lastOf(outcomes).plus(Duration.ofDays(7))), CooldownPolicy.nextStart(history(outcomes)), outcomes);
		}
	}

	@Test
	void a_pass_resets_the_count() {
		// fail, fail, pass, fail: one fail since the pass, so one day.
		assertEquals(Optional.of(lastOf("FFPF").plus(Duration.ofDays(1))), CooldownPolicy.nextStart(history("FFPF")));
		// five fails, a pass, then three fails: three since the pass, still one day.
		assertEquals(Optional.of(lastOf("FFFFFPFFF").plus(Duration.ofDays(1))), CooldownPolicy.nextStart(history("FFFFFPFFF")));
		// and the count grows again from there.
		assertEquals(Optional.of(lastOf("FFFFFPFFFF").plus(Duration.ofDays(3))), CooldownPolicy.nextStart(history("FFFFFPFFFF")));
	}

	@Test
	void no_wait_after_a_pass() {
		assertEquals(Optional.empty(), CooldownPolicy.nextStart(history("P")));
		assertEquals(Optional.empty(), CooldownPolicy.nextStart(history("FFFFFFP")));
		assertEquals(Optional.empty(), CooldownPolicy.nextStart(history("PP")));
	}
}
