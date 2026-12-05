package com.angularlab.server.exam;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.dao.DataIntegrityViolationException;

class ExamSchemaTests extends ExamIntegrationTest {

	@BeforeEach
	void clean() {
		ExamFixtures.reset(jdbc);
	}

	private void insertAttempt(UUID userId, String status) {
		jdbc.sql("""
				INSERT INTO exam_attempts (user_id, holder_name, deadline, status, total)
				VALUES (:u, 'Test Holder', now() + interval '75 minutes', :status, 50)""")
				.param("u", userId).param("status", status).update();
	}

	@Test
	void second_open_attempt_is_rejected() {
		UUID user = insertUser();
		insertAttempt(user, "in_progress");
		assertThrows(DataIntegrityViolationException.class, () -> insertAttempt(user, "in_progress"));
	}

	@Test
	void a_graded_attempt_does_not_block_a_new_open_one() {
		UUID user = insertUser();
		insertAttempt(user, "graded");
		insertAttempt(user, "graded");
		assertDoesNotThrow(() -> insertAttempt(user, "in_progress"));
	}

	@Test
	void two_users_can_each_have_an_open_attempt() {
		insertAttempt(insertUser(), "in_progress");
		assertDoesNotThrow(() -> insertAttempt(insertUser(), "in_progress"));
	}

	@Test
	void analytics_accepts_the_exam_events() {
		for (String type : new String[] {"exam_started", "exam_submitted", "certificate_viewed"}) {
			assertDoesNotThrow(() -> jdbc.sql("""
					INSERT INTO analytics_events (visitor_id, type, topic_id) VALUES (gen_random_uuid(), :t, 'final-exam')""")
					.param("t", type).update(), type);
		}
	}

	@Test
	void seedBank_fills_every_group_and_difficulty() {
		ExamFixtures.seedBank(jdbc, 2);
		assertEquals(7 * 3 * 2, jdbc.sql("SELECT count(*) FROM exam_questions").query(Integer.class).single());
		assertEquals(3, jdbc.sql("SELECT count(DISTINCT difficulty) FROM exam_questions WHERE group_id = 'advanced'")
				.query(Integer.class).single());
	}
}
