package com.angularlab.server.auth;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import org.junit.jupiter.api.Test;

class AuthRateLimiterTests {

	/** A clock the test moves by hand. */
	static final class ManualClock extends Clock {
		private Instant now = Instant.parse("2026-01-01T00:00:00Z");

		void advance(Duration by) {
			now = now.plus(by);
		}

		@Override
		public ZoneId getZone() {
			return ZoneOffset.UTC;
		}

		@Override
		public Clock withZone(ZoneId zone) {
			return this;
		}

		@Override
		public Instant instant() {
			return now;
		}
	}

	private final ManualClock clock = new ManualClock();
	private final AuthRateLimiter limiter = new AuthRateLimiter(Duration.ofMinutes(15), clock);

	@Test
	void allowsUpToTheLimitThenRefuses() {
		for (int i = 0; i < 3; i++) {
			assertEquals(0, limiter.retryAfter("k", 3));
			limiter.record("k");
		}
		assertTrue(limiter.retryAfter("k", 3) > 0);
	}

	@Test
	void tellsHowLongIsLeftInTheWindow() {
		for (int i = 0; i < 3; i++) limiter.record("k");
		clock.advance(Duration.ofMinutes(10));
		assertEquals(300, limiter.retryAfter("k", 3));
	}

	@Test
	void aNewWindowStartsOnceTheOldOneEnds() {
		for (int i = 0; i < 3; i++) limiter.record("k");
		clock.advance(Duration.ofMinutes(15));
		assertEquals(0, limiter.retryAfter("k", 3));
		limiter.record("k");
		assertEquals(0, limiter.retryAfter("k", 3));
	}

	@Test
	void resetForgetsTheKeyAndKeysAreIndependent() {
		for (int i = 0; i < 3; i++) limiter.record("a");
		assertEquals(0, limiter.retryAfter("b", 3));
		limiter.reset("a");
		assertEquals(0, limiter.retryAfter("a", 3));
	}
}
