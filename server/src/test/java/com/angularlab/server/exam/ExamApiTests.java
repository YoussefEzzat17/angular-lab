package com.angularlab.server.exam;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.angularlab.server.TestBrowser;
import com.angularlab.server.TestBrowser.Reply;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class ExamApiTests extends ExamIntegrationTest {

	@org.springframework.beans.factory.annotation.Autowired
	ExamService examService;

	@BeforeEach
	void bank() {
		ExamFixtures.freshBank(jdbc, 20);
	}

	private static String startBody(String name) {
		return "{\"confirmedName\":\"" + name + "\"}";
	}

	private Reply start(TestBrowser browser) throws Exception {
		return browser.write("POST", "/api/exam/attempts", startBody("Youssef Ezzat"));
	}

	@Test
	void guest_cannot_start() throws Exception {
		assertEquals(401, browser().write("POST", "/api/exam/attempts", startBody("Youssef Ezzat")).status());
		assertEquals(401, browser().get("/api/exam/attempts/" + UUID.randomUUID()).status());
	}

	@Test
	void start_returns_fifty_questions_and_a_75_minute_deadline() throws Exception {
		Reply reply = start(signedIn());
		assertEquals(201, reply.status());
		Instant deadline = Instant.parse(reply.json("$.deadline"));
		Instant now = Instant.parse(reply.json("$.serverNow"));
		long seconds = Duration.between(now, deadline).toSeconds();
		assertTrue(Math.abs(seconds - 75 * 60) <= 5, "deadline is " + seconds + " s after serverNow");
		List<Integer> positions = reply.json("$.questions[*].position");
		assertEquals(50, positions.size());
		assertEquals(java.util.stream.IntStream.range(0, 50).boxed().toList(), positions);
		assertEquals(0, ((java.util.Map<?, ?>) reply.json("$.answers")).size());
	}

	@Test
	void start_stores_one_attempt_with_fifty_shuffled_questions_and_the_trimmed_name() throws Exception {
		Reply reply = signedIn().write("POST", "/api/exam/attempts", startBody("  Youssef Ezzat  "));
		assertEquals(201, reply.status());
		UUID id = UUID.fromString(reply.json("$.id"));
		assertEquals("Youssef Ezzat", jdbc.sql("SELECT holder_name FROM exam_attempts WHERE id = :id").param("id", id)
				.query(String.class).single());
		assertEquals(50, jdbc.sql("SELECT count(*) FROM exam_attempt_questions WHERE attempt_id = :id").param("id", id)
				.query(Integer.class).single());
		assertEquals(50, jdbc.sql("SELECT count(DISTINCT question_id) FROM exam_attempt_questions WHERE attempt_id = :id")
				.param("id", id).query(Integer.class).single());
		// Every question keeps its four choice ids, only in a shuffled order, and at least one is out of the bank's order.
		assertEquals(50, jdbc.sql("""
				SELECT count(*) FROM exam_attempt_questions
				WHERE attempt_id = :id AND cardinality(choice_order) = 4 AND choice_order @> '{a,b,c,d}'""")
				.param("id", id).query(Integer.class).single());
		assertTrue(jdbc.sql("SELECT count(*) FROM exam_attempt_questions WHERE attempt_id = :id AND choice_order <> '{a,b,c,d}'")
				.param("id", id).query(Integer.class).single() > 0);
	}

	@Test
	void view_never_contains_answers() throws Exception {
		Reply reply = start(signedIn());
		String body = reply.body();
		for (String forbidden : List.of("\"correct\"", "\"explanation\"", "choice_order", "choiceOrder", "choiceIds",
				"\"questionId\"", "is_correct", "isCorrect")) {
			assertFalse(body.contains(forbidden), "the view must not contain " + forbidden);
		}
		assertEquals(0, ((List<?>) reply.json("$.questions[*].id")).size(), "questions carry no id");
		// Choices are plain text in the order shown, in both languages.
		assertEquals(List.of("Option A", "Option B", "Option C", "Option D").stream().sorted().toList(),
				((List<String>) reply.<List<String>>json("$.questions[0].en.choices")).stream().sorted().toList());
		assertEquals(4, ((List<?>) reply.json("$.questions[0].ar.choices")).size());
		assertTrue(((String) reply.json("$.questions[0].ar.prompt")).startsWith("سؤال"));
	}

	@Test
	void predict_bug_and_refactor_questions_carry_code_and_the_others_do_not() throws Exception {
		Reply reply = start(signedIn());
		List<String> types = reply.json("$.questions[*].type");
		List<Object> codes = reply.json("$.questions[*].code");
		for (int i = 0; i < types.size(); i++) {
			boolean withCode = List.of("predict", "bug", "refactor").contains(types.get(i));
			assertEquals(withCode, codes.get(i) != null, "question " + i + " is " + types.get(i));
		}
		List<Boolean> multi = reply.json("$.questions[*].multi");
		for (int i = 0; i < types.size(); i++) {
			assertEquals(types.get(i).equals("multi"), multi.get(i));
		}
	}

	@Test
	void start_twice_returns_the_open_attempt() throws Exception {
		TestBrowser browser = signedIn();
		Reply first = start(browser);
		assertEquals(201, first.status());
		Reply second = start(browser);
		assertEquals(409, second.status());
		assertEquals("open_attempt", second.json("$.message"));
		assertEquals(first.<String>json("$.id"), second.<String>json("$.fields.attemptId"));
	}

	@Test
	void two_concurrent_starts_make_exactly_one_attempt() throws Exception {
		TestBrowser browser = signedIn();
		browser.csrfToken();
		ExecutorService pool = Executors.newFixedThreadPool(2);
		try {
			for (int round = 0; round < 3; round++) {
				if (round > 0) {
					jdbc.sql("DELETE FROM exam_attempts").update();
				}
				CountDownLatch go = new CountDownLatch(1);
				List<Future<Reply>> calls = new ArrayList<>();
				for (int i = 0; i < 2; i++) {
					calls.add(pool.submit(() -> {
						go.await();
						return start(browser);
					}));
				}
				go.countDown();
				List<Integer> statuses = new ArrayList<>();
				for (Future<Reply> call : calls) {
					statuses.add(call.get().status());
				}
				assertEquals(List.of(201, 409), statuses.stream().sorted().toList(), "round " + round);
				assertEquals(1, jdbc.sql("SELECT count(*) FROM exam_attempts WHERE status = 'in_progress'")
						.query(Integer.class).single());
			}
		} finally {
			pool.shutdownNow();
		}
	}

	@Test
	void start_rejects_non_latin_name() throws Exception {
		TestBrowser browser = signedIn();
		assertEquals(400, browser.write("POST", "/api/exam/attempts", startBody("يوسف")).status());
		assertEquals(400, browser.write("POST", "/api/exam/attempts", startBody("Y")).status());
		assertEquals(400, browser.write("POST", "/api/exam/attempts", startBody("Youssef 123")).status());
		assertEquals(400, browser.write("POST", "/api/exam/attempts", startBody("A".repeat(61))).status());
		assertEquals(400, browser.write("POST", "/api/exam/attempts", startBody("  ")).status());
		assertEquals(0, jdbc.sql("SELECT count(*) FROM exam_attempts").query(Integer.class).single());
		assertEquals(201, browser.write("POST", "/api/exam/attempts", startBody("Youssef Ezzat")).status());
	}

	@Test
	void start_accepts_apostrophes_dots_hyphens_and_accents() throws Exception {
		for (String name : List.of("Anne-Marie O'Neil", "Dr. José Núñez", "Jo")) {
			jdbc.sql("DELETE FROM exam_attempts").update();
			assertEquals(201, signedIn().write("POST", "/api/exam/attempts", startBody(name)).status(), name);
		}
	}

	@Test
	void bank_not_ready() throws Exception {
		ExamFixtures.reset(jdbc);
		Reply reply = start(signedIn());
		assertEquals(503, reply.status());
		assertEquals("bank_not_ready", reply.json("$.message"));
		assertEquals(0, jdbc.sql("SELECT count(*) FROM exam_attempts").query(Integer.class).single());
	}

	@Test
	void resume_keeps_order_and_deadline() throws Exception {
		TestBrowser browser = signedIn();
		Reply started = start(browser);
		Reply resumed = browser.get("/api/exam/attempts/" + started.json("$.id"));
		assertEquals(200, resumed.status());
		assertEquals(started.<Object>json("$.deadline"), resumed.<Object>json("$.deadline"));
		assertEquals(started.<Object>json("$.id"), resumed.<Object>json("$.id"));
		assertEquals(started.<Object>json("$.questions"), resumed.<Object>json("$.questions"));
		assertNotNull(resumed.<String>json("$.serverNow"));
	}

	// ---- Task 9: saving answers ----

	private static String answerBody(int... choices) {
		return "{\"choices\":" + java.util.Arrays.toString(choices) + "}";
	}

	private Reply save(TestBrowser browser, Object attemptId, int position, int... choices) throws Exception {
		return browser.write("PUT", "/api/exam/attempts/" + attemptId + "/answers/" + position, answerBody(choices));
	}

	/** The first position whose question is (or is not) a multiple-answer one. */
	private static int positionOf(Reply started, boolean multi) {
		List<Boolean> flags = started.json("$.questions[*].multi");
		return flags.indexOf(multi);
	}

	@Test
	void saves_and_returns_answers() throws Exception {
		TestBrowser browser = signedIn();
		Reply started = start(browser);
		String id = started.json("$.id");
		int single = positionOf(started, false);
		int multi = positionOf(started, true);

		assertEquals(204, save(browser, id, single, 2).status());
		assertEquals(204, save(browser, id, multi, 0, 3).status());
		Reply resumed = browser.get("/api/exam/attempts/" + id);
		assertEquals(List.of(2), resumed.json("$.answers['" + single + "']"));
		assertEquals(List.of(0, 3), resumed.json("$.answers['" + multi + "']"));
		assertEquals(2, ((java.util.Map<?, ?>) resumed.json("$.answers")).size());

		// Changing an answer replaces it; an empty list clears it.
		assertEquals(204, save(browser, id, single, 1).status());
		assertEquals(List.of(1), browser.get("/api/exam/attempts/" + id).json("$.answers['" + single + "']"));
		assertEquals(204, save(browser, id, single).status());
		assertEquals(1, ((java.util.Map<?, ?>) browser.get("/api/exam/attempts/" + id).json("$.answers")).size());
	}

	@Test
	void saving_the_same_answer_twice_is_harmless() throws Exception {
		TestBrowser browser = signedIn();
		Reply started = start(browser);
		String id = started.json("$.id");
		assertEquals(204, save(browser, id, 3, 1).status());
		assertEquals(204, save(browser, id, 3, 1).status());
		assertEquals(1, jdbc.sql("SELECT count(*) FROM exam_attempt_questions WHERE attempt_id = CAST(:a AS uuid) AND answer IS NOT NULL")
				.param("a", id).query(Integer.class).single());
	}

	@Test
	void rejects_bad_positions_and_choices() throws Exception {
		TestBrowser browser = signedIn();
		Reply started = start(browser);
		String id = started.json("$.id");
		int single = positionOf(started, false);
		int multi = positionOf(started, true);

		assertEquals(400, save(browser, id, 50, 0).status(), "position 50");
		assertEquals(400, save(browser, id, -1, 0).status(), "position -1");
		assertEquals(400, save(browser, id, single, 4).status(), "choice index 4 of 4");
		assertEquals(400, save(browser, id, single, -1).status(), "negative choice");
		assertEquals(400, save(browser, id, single, 0, 1).status(), "two choices on a single-answer question");
		assertEquals(400, save(browser, id, multi, 1, 1).status(), "the same choice twice");
		assertEquals(400, browser.write("PUT", "/api/exam/attempts/" + id + "/answers/0", "{}").status(), "no choices field");
		assertEquals(400, browser.write("PUT", "/api/exam/attempts/" + id + "/answers/0", "not json").status());
		assertEquals(0, ((java.util.Map<?, ?>) browser.get("/api/exam/attempts/" + id).json("$.answers")).size());
		assertEquals(204, save(browser, id, multi, 0, 1, 2, 3).status(), "a multi question may have every choice picked");
	}

	@Test
	void other_users_attempt_is_404_for_view_and_save() throws Exception {
		Reply started = start(signedIn());
		String id = started.json("$.id");
		TestBrowser stranger = signedIn();
		assertEquals(404, stranger.get("/api/exam/attempts/" + id).status());
		assertEquals(404, save(stranger, id, 0, 1).status());
		assertEquals(404, stranger.get("/api/exam/attempts/" + UUID.randomUUID()).status(), "an id that does not exist looks the same");
		assertEquals(0, jdbc.sql("SELECT count(*) FROM exam_attempt_questions WHERE answer IS NOT NULL").query(Integer.class).single());
	}

	@Test
	void rejects_after_deadline_plus_grace() throws Exception {
		TestBrowser browser = signedIn();
		Reply started = start(browser);
		String id = started.json("$.id");

		jdbc.sql("UPDATE exam_attempts SET deadline = now() - interval '10 seconds' WHERE id = CAST(:a AS uuid)").param("a", id).update();
		assertEquals(204, save(browser, id, 0, 1).status(), "10 s late is inside the 15 s grace");

		jdbc.sql("UPDATE exam_attempts SET deadline = now() - interval '20 seconds' WHERE id = CAST(:a AS uuid)").param("a", id).update();
		Reply late = save(browser, id, 1, 1);
		assertEquals(409, late.status());
		assertEquals("expired", late.json("$.message"));
		assertEquals(1, jdbc.sql("SELECT count(*) FROM exam_attempt_questions WHERE attempt_id = CAST(:a AS uuid) AND answer IS NOT NULL")
				.param("a", id).query(Integer.class).single(), "the late answer was not stored");
	}

	@Test
	void rejects_a_save_on_a_graded_attempt() throws Exception {
		TestBrowser browser = signedIn();
		String id = start(browser).json("$.id");
		jdbc.sql("UPDATE exam_attempts SET status = 'graded', submitted_at = now(), correct_count = 0, percent = 0, passed = false, distinction = false WHERE id = CAST(:a AS uuid)")
				.param("a", id).update();
		Reply reply = save(browser, id, 0, 1);
		assertEquals(409, reply.status());
		assertEquals("graded", reply.json("$.message"));
	}

	// ---- Task 10: grading, expiry and results ----

	/** For each position of an attempt, the choice positions that are right (read straight from the database). */
	private java.util.Map<Integer, List<Integer>> rightPositions(String attemptId) {
		java.util.Map<Integer, List<Integer>> right = new java.util.TreeMap<>();
		jdbc.sql("""
				SELECT aq.position, aq.choice_order, q.correct
				FROM exam_attempt_questions aq JOIN exam_questions q ON q.id = aq.question_id
				WHERE aq.attempt_id = CAST(:a AS uuid) ORDER BY aq.position""")
				.param("a", attemptId)
				.query((rs, n) -> {
					List<String> order = java.util.Arrays.asList((String[]) rs.getArray(2).getArray());
					List<String> correct = java.util.Arrays.asList((String[]) rs.getArray(3).getArray());
					List<Integer> picks = new ArrayList<>();
					for (int i = 0; i < order.size(); i++) {
						if (correct.contains(order.get(i))) {
							picks.add(i);
						}
					}
					right.put(rs.getInt(1), picks);
					return null;
				}).list();
		return right;
	}

	/** A choice position that is wrong for the question at `position`. */
	private int wrongPosition(String attemptId, int position) {
		List<Integer> right = rightPositions(attemptId).get(position);
		return java.util.stream.IntStream.range(0, 4).filter(i -> !right.contains(i)).findFirst().orElseThrow();
	}

	private void saveRight(TestBrowser browser, String attemptId, int howMany) throws Exception {
		for (var entry : rightPositions(attemptId).entrySet()) {
			if (entry.getKey() < howMany) {
				int[] picks = entry.getValue().stream().mapToInt(Integer::intValue).toArray();
				assertEquals(204, save(browser, attemptId, entry.getKey(), picks).status());
			}
		}
	}

	private Reply submit(TestBrowser browser, String attemptId) throws Exception {
		return browser.write("POST", "/api/exam/attempts/" + attemptId + "/submit", null);
	}

	@Test
	void submit_grades_once() throws Exception {
		TestBrowser browser = signedIn();
		String id = start(browser).json("$.id");
		saveRight(browser, id, 50);

		Reply first = submit(browser, id);
		assertEquals(200, first.status());
		assertEquals(100, (int) first.json("$.percent"));
		assertEquals(50, (int) first.json("$.correctCount"));
		assertEquals(50, (int) first.json("$.total"));
		assertEquals(true, first.json("$.passed"));
		assertEquals(true, first.json("$.distinction"));
		assertEquals(id, first.<String>json("$.attemptId"));

		Reply second = submit(browser, id);
		assertEquals(200, second.status());
		assertEquals(first.<String>json("$.submittedAt"), second.<String>json("$.submittedAt"), "the second call changes nothing");
		// Identical apart from the server's clock, which is sent so the page can count the retake wait.
		assertEquals(withoutClock(first.body()), withoutClock(second.body()));
		assertEquals(1, jdbc.sql("SELECT count(*) FROM exam_attempts WHERE id = CAST(:a AS uuid) AND status = 'graded'")
				.param("a", id).query(Integer.class).single());
		assertEquals(50, jdbc.sql("SELECT count(*) FROM exam_attempt_questions WHERE attempt_id = CAST(:a AS uuid) AND is_correct")
				.param("a", id).query(Integer.class).single());
		assertEquals(withoutClock(first.body()), withoutClock(browser.get("/api/exam/attempts/" + id + "/result").body()));
	}

	@Test
	void a_score_of_exactly_seventy_passes_without_distinction() throws Exception {
		TestBrowser browser = signedIn();
		String id = start(browser).json("$.id");
		saveRight(browser, id, 35);
		Reply result = submit(browser, id);
		assertEquals(70, (int) result.json("$.percent"));
		assertEquals(true, result.json("$.passed"));
		assertEquals(false, result.json("$.distinction"));
	}

	@Test
	void sixty_eight_percent_fails_and_comes_with_study_advice() throws Exception {
		TestBrowser browser = signedIn();
		String id = start(browser).json("$.id");
		saveRight(browser, id, 34);
		// One wrong answer on top, so the rest are "wrong" in two ways: unanswered and answered badly.
		assertEquals(204, save(browser, id, 40, wrongPosition(id, 40)).status());
		Reply result = submit(browser, id);
		assertEquals(68, (int) result.json("$.percent"));
		assertEquals(false, result.json("$.passed"));
		assertEquals(false, result.json("$.distinction"));
		List<?> groups = result.json("$.breakdown.groups");
		assertEquals(7, groups.size());
		List<?> study = result.json("$.breakdown.study");
		assertTrue(study.size() >= 1 && study.size() <= 5);
		List<Integer> missed = result.json("$.breakdown.study[*].missed");
		assertEquals(missed.stream().sorted(java.util.Comparator.reverseOrder()).toList(), missed, "most missed first");
		assertTrue(missed.stream().mapToInt(Integer::intValue).sum() <= 16, "no more misses than the 16 wrong answers");
	}

	@Test
	void result_never_contains_answers() throws Exception {
		TestBrowser browser = signedIn();
		String id = start(browser).json("$.id");
		saveRight(browser, id, 20);
		Reply result = submit(browser, id);
		for (Reply reply : List.of(result, browser.get("/api/exam/attempts/" + id + "/result"))) {
			String body = reply.body();
			for (String forbidden : List.of("\"explanation\"", "choice_order", "choiceOrder", "\"questionId\"", "is_correct",
					"isCorrect", "fx-", "\"prompt\"", "\"answer", "\"choices\"")) {
				assertFalse(body.contains(forbidden), "the result must not contain " + forbidden);
			}
			// The only "correct" in a result is a count inside a group's score, never a list of right choices.
			assertFalse(body.matches("(?s).*\"correct\"\\s*:\\s*\\[.*"), "no list of right choices");
		}
	}

	@Test
	void other_users_attempt_is_404_for_submit_and_result_too() throws Exception {
		TestBrowser owner = signedIn();
		String id = start(owner).json("$.id");
		TestBrowser stranger = signedIn();
		assertEquals(404, submit(stranger, id).status());
		assertEquals(404, stranger.get("/api/exam/attempts/" + id + "/result").status());
		assertEquals(404, submit(stranger, UUID.randomUUID().toString()).status());
		assertEquals("in_progress", jdbc.sql("SELECT status FROM exam_attempts WHERE id = CAST(:a AS uuid)").param("a", id)
				.query(String.class).single(), "a stranger's submit did not grade it");
	}

	@Test
	void result_of_an_open_attempt_is_409_in_progress() throws Exception {
		TestBrowser browser = signedIn();
		String id = start(browser).json("$.id");
		Reply reply = browser.get("/api/exam/attempts/" + id + "/result");
		assertEquals(409, reply.status());
		assertEquals("in_progress", reply.json("$.message"));
		jdbc.sql("UPDATE exam_attempts SET deadline = now() - interval '10 seconds' WHERE id = CAST(:a AS uuid)").param("a", id).update();
		assertEquals(409, browser.get("/api/exam/attempts/" + id + "/result").status(), "still inside the grace period");
	}

	@Test
	void view_after_deadline_grades_and_returns_409_graded() throws Exception {
		TestBrowser browser = signedIn();
		String id = start(browser).json("$.id");
		saveRight(browser, id, 10);
		jdbc.sql("UPDATE exam_attempts SET deadline = now() - interval '1 minute' WHERE id = CAST(:a AS uuid)").param("a", id).update();

		Reply reply = browser.get("/api/exam/attempts/" + id);
		assertEquals(409, reply.status());
		assertEquals("graded", reply.json("$.message"));
		assertEquals(id, reply.<String>json("$.fields.attemptId"));
		assertEquals("graded", jdbc.sql("SELECT status FROM exam_attempts WHERE id = CAST(:a AS uuid)").param("a", id)
				.query(String.class).single());
		Reply result = browser.get("/api/exam/attempts/" + id + "/result");
		assertEquals(200, result.status());
		assertEquals(20, (int) result.json("$.percent"), "graded with the 10 answers saved so far");
	}

	@Test
	void result_of_an_expired_attempt_grades_it() throws Exception {
		TestBrowser browser = signedIn();
		String id = start(browser).json("$.id");
		jdbc.sql("UPDATE exam_attempts SET deadline = now() - interval '1 minute' WHERE id = CAST(:a AS uuid)").param("a", id).update();
		Reply result = browser.get("/api/exam/attempts/" + id + "/result");
		assertEquals(200, result.status());
		assertEquals(0, (int) result.json("$.percent"));
	}

	@Test
	void submit_after_the_deadline_still_grades_what_was_saved() throws Exception {
		TestBrowser browser = signedIn();
		String id = start(browser).json("$.id");
		saveRight(browser, id, 25);
		jdbc.sql("UPDATE exam_attempts SET deadline = now() - interval '5 minutes' WHERE id = CAST(:a AS uuid)").param("a", id).update();
		Reply result = submit(browser, id);
		assertEquals(200, result.status());
		assertEquals(50, (int) result.json("$.percent"));
	}

	@Test
	void gradeExpired_grades_abandoned_attempts() throws Exception {
		TestBrowser abandoned = signedIn();
		String old = start(abandoned).json("$.id");
		saveRight(abandoned, old, 30);
		jdbc.sql("UPDATE exam_attempts SET deadline = now() - interval '1 minute' WHERE id = CAST(:a AS uuid)").param("a", old).update();

		TestBrowser inGrace = signedIn();
		String recent = start(inGrace).json("$.id");
		jdbc.sql("UPDATE exam_attempts SET deadline = now() - interval '5 seconds' WHERE id = CAST(:a AS uuid)").param("a", recent).update();
		TestBrowser running = signedIn();
		String live = start(running).json("$.id");

		assertEquals(1, examService.gradeExpired());
		assertEquals("graded", status(old));
		assertEquals(60, jdbc.sql("SELECT percent FROM exam_attempts WHERE id = CAST(:a AS uuid)").param("a", old)
				.query(Integer.class).single());
		assertEquals("in_progress", status(recent), "inside the grace period");
		assertEquals("in_progress", status(live));
		assertEquals(0, examService.gradeExpired(), "nothing left to grade");
	}

	@Test
	void gradeExpired_leaves_the_database_alone_once_no_attempt_is_open() throws Exception {
		TestBrowser browser = signedIn();
		String id = start(browser).json("$.id");
		assertTrue(examService.mayHaveOpenAttempts(), "starting an attempt arms the sweep");
		jdbc.sql("UPDATE exam_attempts SET deadline = now() - interval '1 minute' WHERE id = CAST(:a AS uuid)").param("a", id).update();

		assertEquals(1, examService.gradeExpired());
		assertFalse(examService.mayHaveOpenAttempts(), "nothing open, so the next sweep skips the database");
		assertEquals(0, examService.gradeExpired());

		start(signedIn());
		assertTrue(examService.mayHaveOpenAttempts());
		assertEquals(0, examService.gradeExpired(), "a running attempt is not graded");
		assertTrue(examService.mayHaveOpenAttempts(), "it is still open, so the sweep stays armed");
	}

	@Test
	void starting_again_grades_an_attempt_that_expired_unseen() throws Exception {
		TestBrowser browser = signedIn();
		String old = start(browser).json("$.id");
		jdbc.sql("UPDATE exam_attempts SET deadline = now() - interval '1 minute' WHERE id = CAST(:a AS uuid)").param("a", old).update();
		Reply again = start(browser);
		assertEquals("graded", status(old));
		// Nothing was answered, so the old attempt failed and the retake wait applies to the new one.
		assertEquals(409, again.status());
		assertEquals("cooldown", again.json("$.message"));
	}

	private String status(String attemptId) {
		return jdbc.sql("SELECT status FROM exam_attempts WHERE id = CAST(:a AS uuid)").param("a", attemptId)
				.query(String.class).single();
	}

	// ---- Task 11: retake waits and status ----

	private String userId(TestBrowser browser) throws Exception {
		return browser.get("/api/auth/me").json("$.id");
	}

	/** A finished attempt for the user, `ago` before now. */
	private UUID gradedAttempt(String userId, boolean passed, Duration ago, boolean distinction) {
		return jdbc.sql("""
				INSERT INTO exam_attempts (user_id, holder_name, started_at, deadline, submitted_at, status, correct_count,
				                           total, percent, passed, distinction)
				VALUES (CAST(:u AS uuid), 'Test Holder', now() - CAST(:ago AS interval) - interval '10 minutes',
				        now() - CAST(:ago AS interval) + interval '65 minutes', now() - CAST(:ago AS interval), 'graded',
				        :correct, 50, :percent, :passed, :distinction)
				RETURNING id""")
				.param("u", userId).param("ago", ago.toSeconds() + " seconds").param("correct", passed ? 40 : 10)
				.param("percent", passed ? (distinction ? 95 : 80) : 20).param("passed", passed).param("distinction", distinction)
				.query(UUID.class).single();
	}

	private void certificate(String userId, UUID attemptId, boolean distinction) {
		jdbc.sql("""
				INSERT INTO certificates (id, user_id, attempt_id, holder_name, percent, distinction)
				VALUES (:id, CAST(:u AS uuid), :a, 'Test Holder', :percent, :distinction)""")
				.param("id", "AL-" + UUID.randomUUID().toString().substring(0, 4).toUpperCase() + "-"
						+ UUID.randomUUID().toString().substring(0, 4).toUpperCase())
				.param("u", userId).param("a", attemptId).param("percent", distinction ? 95 : 80).param("distinction", distinction)
				.update();
	}

	@Test
	void status_needs_a_signed_in_user() throws Exception {
		assertEquals(401, browser().get("/api/exam/status").status());
	}

	@Test
	void status_for_a_new_user() throws Exception {
		Reply status = signedIn().get("/api/exam/status");
		assertEquals(200, status.status());
		assertEquals(true, status.json("$.available"));
		assertEquals(true, status.json("$.canStart"));
		assertNull(status.<Object>json("$.cooldownUntil"));
		assertNull(status.<Object>json("$.openAttempt"));
		assertNull(status.<Object>json("$.lastResult"));
		assertEquals(0, ((List<?>) status.json("$.certificates")).size());
		assertEquals(50, (int) status.json("$.rules.questions"));
		assertEquals(75, (int) status.json("$.rules.minutes"));
		assertEquals(70, (int) status.json("$.rules.passPercent"));
		assertEquals(90, (int) status.json("$.rules.distinctionPercent"));
		assertNotNull(status.<String>json("$.serverNow"));
	}

	@Test
	void status_says_coming_soon_when_the_bank_is_not_ready() throws Exception {
		ExamFixtures.reset(jdbc);
		Reply status = signedIn().get("/api/exam/status");
		assertEquals(false, status.json("$.available"));
		assertEquals(false, status.json("$.canStart"));
	}

	@Test
	void status_shows_the_open_attempt() throws Exception {
		TestBrowser browser = signedIn();
		Reply started = start(browser);
		Reply status = browser.get("/api/exam/status");
		assertEquals(started.<String>json("$.id"), status.<String>json("$.openAttempt.id"));
		assertEquals(started.<String>json("$.deadline"), status.<String>json("$.openAttempt.deadline"));
		assertEquals(false, status.json("$.canStart"));
	}

	@Test
	void start_during_cooldown_is_409() throws Exception {
		TestBrowser browser = signedIn();
		String id = start(browser).json("$.id");
		Instant before = Instant.now();
		Reply result = submit(browser, id);
		assertEquals(false, result.json("$.passed"));

		Instant until = Instant.parse(result.json("$.nextAttemptAt"));
		assertTrue(Duration.between(before.plus(Duration.ofDays(1)), until).abs().toSeconds() < 30, "one day after the fail: " + until);

		Reply again = start(browser);
		assertEquals(409, again.status());
		assertEquals("cooldown", again.json("$.message"));
		assertEquals(until, Instant.parse(again.json("$.fields.cooldownUntil")));

		Reply status = browser.get("/api/exam/status");
		assertEquals(false, status.json("$.canStart"));
		assertEquals(until, Instant.parse(status.json("$.cooldownUntil")));
		assertEquals(id, status.<String>json("$.lastResult.attemptId"));
		assertEquals(false, status.json("$.lastResult.passed"));
		assertEquals(0, (int) status.json("$.lastResult.percent"));
	}

	@Test
	void the_wait_ends() throws Exception {
		TestBrowser browser = signedIn();
		String id = start(browser).json("$.id");
		submit(browser, id);
		jdbc.sql("UPDATE exam_attempts SET submitted_at = now() - interval '25 hours' WHERE id = CAST(:a AS uuid)").param("a", id).update();
		assertEquals(true, browser.get("/api/exam/status").json("$.canStart"));
		assertNull(browser.get("/api/exam/status").<Object>json("$.cooldownUntil"));
		assertEquals(201, start(browser).status());
	}

	@Test
	void five_fails_in_a_row_wait_three_days() throws Exception {
		TestBrowser browser = signedIn();
		String user = userId(browser);
		for (int i = 4; i >= 1; i--) {
			gradedAttempt(user, false, Duration.ofDays(5).plusHours(i), false);
		}
		gradedAttempt(user, false, Duration.ofHours(1), false);
		Reply again = start(browser);
		assertEquals(409, again.status());
		Instant until = Instant.parse(again.json("$.fields.cooldownUntil"));
		long hoursFromNow = Duration.between(Instant.now(), until).toHours();
		assertEquals(3 * 24 - 2, hoursFromNow, "five fails: three days after the last, which was an hour ago, is just under 71 hours away");
	}

	@Test
	void six_fails_wait_seven_days() throws Exception {
		TestBrowser browser = signedIn();
		String user = userId(browser);
		for (int i = 6; i >= 1; i--) {
			gradedAttempt(user, false, Duration.ofHours(i * 30L), false);
		}
		long days = Duration.between(Instant.now(), Instant.parse(start(browser).json("$.fields.cooldownUntil"))).toDays();
		assertEquals(5, days, "seven days after a fail 30 hours ago leaves 5 full days");
	}

	@Test
	void a_pass_clears_the_wait_and_the_count() throws Exception {
		TestBrowser browser = signedIn();
		String user = userId(browser);
		for (int i = 6; i >= 1; i--) {
			gradedAttempt(user, false, Duration.ofDays(10).plusHours(i), false);
		}
		gradedAttempt(user, true, Duration.ofHours(2), false);
		assertEquals(201, start(browser).status(), "after a pass the learner may try again for a distinction");
	}

	@Test
	void distinction_holder_cannot_start() throws Exception {
		TestBrowser browser = signedIn();
		String user = userId(browser);
		UUID attempt = gradedAttempt(user, true, Duration.ofDays(3), true);
		certificate(user, attempt, true);
		Reply reply = start(browser);
		assertEquals(409, reply.status());
		assertEquals("has_distinction", reply.json("$.message"));
		Reply status = browser.get("/api/exam/status");
		assertEquals(false, status.json("$.canStart"));
		assertEquals(1, ((List<?>) status.json("$.certificates")).size());
		assertEquals(true, status.json("$.certificates[0].distinction"));
		assertEquals(95, (int) status.json("$.certificates[0].percent"));
	}

	@Test
	void a_plain_certificate_does_not_block_a_retry() throws Exception {
		TestBrowser browser = signedIn();
		String user = userId(browser);
		UUID attempt = gradedAttempt(user, true, Duration.ofDays(3), false);
		certificate(user, attempt, false);
		assertEquals(201, start(browser).status());
	}

	@Test
	void status_grades_an_attempt_that_ran_out_of_time() throws Exception {
		TestBrowser browser = signedIn();
		String id = start(browser).json("$.id");
		jdbc.sql("UPDATE exam_attempts SET deadline = now() - interval '1 minute' WHERE id = CAST(:a AS uuid)").param("a", id).update();
		Reply status = browser.get("/api/exam/status");
		assertNull(status.<Object>json("$.openAttempt"));
		assertEquals(false, status.json("$.lastResult.passed"));
		assertNotNull(status.<String>json("$.cooldownUntil"));
		assertEquals("graded", status(id));
	}

	@Test
	void result_shows_no_wait_after_a_pass() throws Exception {
		TestBrowser browser = signedIn();
		String id = start(browser).json("$.id");
		saveRight(browser, id, 40);
		Reply result = submit(browser, id);
		assertEquals(true, result.json("$.passed"));
		assertNull(result.<Object>json("$.nextAttemptAt"));
	}

	/** A result without `serverNow`, the server's clock at the moment it answered, which differs on every call. */
	private static String withoutClock(String body) {
		return body.replaceAll("\"serverNow\":\"[^\"]*\"", "");
	}
}
