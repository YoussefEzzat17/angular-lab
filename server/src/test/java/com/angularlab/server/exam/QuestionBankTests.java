package com.angularlab.server.exam;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Instant;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

class QuestionBankTests extends ExamIntegrationTest {

	@Autowired
	QuestionBank bank;

	@BeforeEach
	void clean() {
		ExamFixtures.reset(jdbc);
	}

	/** `count` questions spread evenly over the groups and difficulties named, one topic each. */
	private void seed(int count, java.util.List<String> groups, java.util.List<String> difficulties) {
		int i = 0;
		while (i < count) {
			for (String group : groups) {
				for (String difficulty : difficulties) {
					if (i == count) {
						return;
					}
					ExamFixtures.insertQuestion(jdbc, "q-" + i, group + "-t1", group, difficulty, "single", "{a}", false);
					i++;
				}
			}
		}
	}

	private static final java.util.List<String> GROUPS = ExamRules.GROUP_ORDER;
	private static final java.util.List<String> DIFFICULTIES = ExamRules.DIFFICULTIES;

	@Test
	void ready_needs_350_and_every_cell() {
		seed(349, GROUPS, DIFFICULTIES);
		assertFalse(bank.ready(), "349 questions, every cell filled");

		ExamFixtures.reset(jdbc);
		seed(350, GROUPS, DIFFICULTIES.subList(0, 2)); // no very-hard anywhere
		assertFalse(bank.ready(), "350 questions but a difficulty is empty");

		ExamFixtures.reset(jdbc);
		seed(350, GROUPS.subList(0, 6), DIFFICULTIES); // no questions in the last group
		assertFalse(bank.ready(), "350 questions but a group is empty");

		ExamFixtures.reset(jdbc);
		seed(350, GROUPS, DIFFICULTIES);
		assertTrue(bank.ready(), "350 questions, every cell filled");

		ExamFixtures.reset(jdbc);
		ExamFixtures.seedBank(jdbc, 20);
		assertTrue(bank.ready());
	}

	@Test
	void retired_questions_are_not_active() {
		ExamFixtures.insertQuestion(jdbc, "live-1", "advanced-t1", "advanced", "hard", "single", "{a}", false);
		ExamFixtures.insertQuestion(jdbc, "live-2", "advanced-t2", "advanced", "hard", "multi", "{a,c}", false);
		ExamFixtures.insertQuestion(jdbc, "gone-1", "advanced-t1", "advanced", "hard", "single", "{b}", true);
		assertEquals(java.util.List.of("live-1", "live-2"), bank.active().stream().map(BankQuestion::id).sorted().toList());
		assertEquals(2, bank.active().stream().filter(q -> q.id().startsWith("live")).count());
	}

	@Test
	void retired_questions_do_not_count_towards_ready() {
		ExamFixtures.seedBank(jdbc, 20);
		jdbc.sql("UPDATE exam_questions SET retired = true WHERE group_id = 'advanced'").update();
		assertFalse(bank.ready());
	}

	@Test
	void active_reads_the_question_with_its_choices_and_correct_set() {
		ExamFixtures.insertQuestion(jdbc, "live-1", "advanced-t1", "advanced", "hard", "multi", "{a,c}", false);
		BankQuestion q = bank.active().getFirst();
		assertEquals("live-1", q.id());
		assertEquals("advanced", q.groupId());
		assertEquals("multi", q.type());
		assertEquals(java.util.List.of("a", "b", "c", "d"), q.choiceIds());
		assertEquals(java.util.List.of("a", "c"), q.correct());
		assertEquals("Fixture question live-1", q.content().path("en").path("prompt").stringValue());
	}

	@Test
	void topicsPerGroup_counts_distinct_active_topics_in_group_order() {
		ExamFixtures.insertQuestion(jdbc, "a1", "fundamentals-t1", "fundamentals", "hard", "single", "{a}", false);
		ExamFixtures.insertQuestion(jdbc, "a2", "fundamentals-t1", "fundamentals", "hard", "single", "{a}", false);
		ExamFixtures.insertQuestion(jdbc, "a3", "fundamentals-t2", "fundamentals", "hard", "single", "{a}", false);
		ExamFixtures.insertQuestion(jdbc, "b1", "advanced-t1", "advanced", "hard", "single", "{a}", false);
		ExamFixtures.insertQuestion(jdbc, "b2", "advanced-t9", "advanced", "hard", "single", "{a}", true); // retired
		var topics = bank.topicsPerGroup();
		assertEquals(ExamRules.GROUP_ORDER, java.util.List.copyOf(topics.keySet()));
		assertEquals(2, topics.get("fundamentals"));
		assertEquals(1, topics.get("advanced"));
		assertEquals(0, topics.get("quality"));
	}

	@Test
	void seenBy_gives_the_latest_start_of_each_question_a_learner_met() {
		ExamFixtures.insertQuestion(jdbc, "q-1", "advanced-t1", "advanced", "hard", "single", "{a}", false);
		ExamFixtures.insertQuestion(jdbc, "q-2", "advanced-t1", "advanced", "hard", "single", "{a}", false);
		ExamFixtures.insertQuestion(jdbc, "q-3", "advanced-t1", "advanced", "hard", "single", "{a}", false);
		UUID learner = insertUser();
		UUID other = insertUser();
		Instant older = Instant.parse("2026-03-01T10:00:00Z");
		Instant newer = Instant.parse("2026-04-01T10:00:00Z");
		attempt(learner, older, "q-1", "q-2");
		attempt(learner, newer, "q-2");
		attempt(other, newer, "q-3");

		var seen = bank.seenBy(learner);
		assertEquals(older, seen.get("q-1"));
		assertEquals(newer, seen.get("q-2"));
		assertFalse(seen.containsKey("q-3"), "another learner's attempts do not count");
	}

	private void attempt(UUID user, Instant startedAt, String... questionIds) {
		UUID id = jdbc.sql("""
				INSERT INTO exam_attempts (user_id, holder_name, started_at, deadline, submitted_at, status, total)
				VALUES (:u, 'Test Holder', CAST(:s AS timestamptz), CAST(:s AS timestamptz) + interval '75 minutes',
						CAST(:s AS timestamptz) + interval '10 minutes', 'graded', :n)
				RETURNING id""")
				.param("u", user).param("s", java.sql.Timestamp.from(startedAt)).param("n", questionIds.length)
				.query(UUID.class).single();
		for (int i = 0; i < questionIds.length; i++) {
			jdbc.sql("INSERT INTO exam_attempt_questions (attempt_id, position, question_id, choice_order) VALUES (:a, :p, :q, '{a,b,c,d}')")
					.param("a", id).param("p", i).param("q", questionIds[i]).update();
		}
	}
}
