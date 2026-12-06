package com.angularlab.server.exam;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.angularlab.server.TestBrowser;
import com.angularlab.server.TestBrowser.Reply;
import com.angularlab.server.exam.ExamDtos.Breakdown;
import com.angularlab.server.exam.ExamDtos.Grade;
import java.util.List;
import java.util.SplittableRandom;
import java.util.UUID;
import java.util.regex.Pattern;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

class CertificateApiTests extends ExamIntegrationTest {

	private static final Pattern ID = Pattern.compile("^AL-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}$");

	@Autowired
	CertificateService certificates;

	@BeforeEach
	void bank() {
		ExamFixtures.freshBank(jdbc, 20);
	}

	private Reply start(TestBrowser browser, String name) throws Exception {
		return browser.write("POST", "/api/exam/attempts", "{\"confirmedName\":\"" + name + "\"}");
	}

	/** Starts an attempt, answers the first `right` questions right, submits, and returns the result. */
	private Reply takeExam(TestBrowser browser, String name, int right) throws Exception {
		Reply started = start(browser, name);
		assertEquals(201, started.status(), started.body());
		String id = started.json("$.id");
		jdbc.sql("""
				SELECT aq.position, aq.choice_order, q.correct FROM exam_attempt_questions aq
				JOIN exam_questions q ON q.id = aq.question_id WHERE aq.attempt_id = CAST(:a AS uuid)""")
				.param("a", id)
				.query((rs, n) -> {
					int position = rs.getInt(1);
					if (position >= right) {
						return null;
					}
					List<String> order = java.util.Arrays.asList((String[]) rs.getArray(2).getArray());
					List<String> correct = java.util.Arrays.asList((String[]) rs.getArray(3).getArray());
					String picks = java.util.stream.IntStream.range(0, order.size()).filter(i -> correct.contains(order.get(i)))
							.mapToObj(String::valueOf).collect(java.util.stream.Collectors.joining(","));
					try {
						browser.write("PUT", "/api/exam/attempts/" + id + "/answers/" + position, "{\"choices\":[" + picks + "]}");
					} catch (Exception e) {
						throw new IllegalStateException(e);
					}
					return null;
				}).list();
		return browser.write("POST", "/api/exam/attempts/" + id + "/submit", null);
	}

	private int certificateCount(String userId) {
		return jdbc.sql("SELECT count(*) FROM certificates WHERE user_id = CAST(:u AS uuid)").param("u", userId)
				.query(Integer.class).single();
	}

	private String userId(TestBrowser browser) throws Exception {
		return browser.get("/api/auth/me").json("$.id");
	}

	@Test
	void the_first_pass_issues_a_certificate_with_the_confirmed_name() throws Exception {
		TestBrowser browser = signedIn();
		Reply result = takeExam(browser, "Youssef Ezzat", 40);
		assertEquals(true, result.json("$.passed"));
		String certificateId = result.json("$.certificateId");
		assertTrue(ID.matcher(certificateId).matches(), certificateId);

		assertEquals(1, certificateCount(userId(browser)));
		assertEquals("Youssef Ezzat", jdbc.sql("SELECT holder_name FROM certificates WHERE id = :id").param("id", certificateId)
				.query(String.class).single());
		assertEquals(80, jdbc.sql("SELECT percent FROM certificates WHERE id = :id").param("id", certificateId)
				.query(Integer.class).single());
		assertEquals(false, jdbc.sql("SELECT distinction FROM certificates WHERE id = :id").param("id", certificateId)
				.query(Boolean.class).single());
	}

	@Test
	void a_first_pass_with_distinction_issues_a_distinction_certificate() throws Exception {
		TestBrowser browser = signedIn();
		Reply result = takeExam(browser, "Youssef Ezzat", 46);
		assertEquals(true, result.json("$.distinction"));
		assertEquals(1, certificateCount(userId(browser)));
		assertEquals(true, jdbc.sql("SELECT distinction FROM certificates WHERE id = :id").param("id", result.<String>json("$.certificateId"))
				.query(Boolean.class).single());
	}

	@Test
	void a_fail_issues_nothing() throws Exception {
		TestBrowser browser = signedIn();
		Reply result = takeExam(browser, "Youssef Ezzat", 34);
		assertEquals(false, result.json("$.passed"));
		assertNull(result.<Object>json("$.certificateId"));
		assertEquals(0, certificateCount(userId(browser)));
	}

	@Test
	void a_second_plain_pass_issues_none_and_a_later_distinction_issues_a_new_one() throws Exception {
		TestBrowser browser = signedIn();
		String user = userId(browser);
		Reply first = takeExam(browser, "Youssef Ezzat", 40);
		String firstId = first.json("$.certificateId");

		Reply second = takeExam(browser, "Youssef Ezzat", 38);
		assertEquals(true, second.json("$.passed"));
		assertEquals(1, certificateCount(user), "a second plain pass adds no certificate");
		assertEquals(firstId, second.<String>json("$.certificateId"), "the result points at the certificate the learner already holds");

		Reply third = takeExam(browser, "Youssef Ezzat", 47);
		assertEquals(true, third.json("$.distinction"));
		assertEquals(2, certificateCount(user), "a distinction pass issues a new certificate");
		assertNotEquals(firstId, third.<String>json("$.certificateId"));
		assertEquals(1, jdbc.sql("SELECT count(*) FROM certificates WHERE id = :id AND NOT distinction").param("id", firstId)
				.query(Integer.class).single(), "the first certificate stays, as it was");

		Reply blocked = start(browser, "Youssef Ezzat");
		assertEquals(409, blocked.status());
		assertEquals("has_distinction", blocked.json("$.message"));
	}

	@Test
	void certificates_are_listed_in_the_status() throws Exception {
		TestBrowser browser = signedIn();
		Reply result = takeExam(browser, "Youssef Ezzat", 40);
		Reply status = browser.get("/api/exam/status");
		assertEquals(result.<String>json("$.certificateId"), status.<String>json("$.certificates[0].id"));
		assertEquals(80, (int) status.json("$.certificates[0].percent"));
	}

	@Test
	void the_certificate_page_data_is_public_and_holds_no_email() throws Exception {
		TestBrowser owner = browser();
		String email = TestBrowser.uniqueEmail();
		assertEquals(201, owner.register(email).status());
		String id = takeExam(owner, "Youssef Ezzat", 45).json("$.certificateId");

		Reply reply = browser().get("/api/certificates/" + id);
		assertEquals(200, reply.status());
		assertEquals(id, reply.<String>json("$.id"));
		assertEquals("Youssef Ezzat", reply.<String>json("$.holderName"), "the name confirmed at the exam, not the account's name");
		assertEquals(90, (int) reply.json("$.percent"));
		assertEquals(true, reply.json("$.distinction"));
		assertNotNull(reply.<String>json("$.issuedAt"));
		assertFalse(reply.body().toLowerCase().contains("email"), reply.body());
		assertFalse(reply.body().contains(email));
		assertFalse(reply.body().contains("userId"));
		assertFalse(reply.body().contains(userId(owner)));
		assertEquals(5, ((java.util.Map<?, ?>) reply.json("$")).size(), "id, holderName, percent, distinction, issuedAt");
	}

	@Test
	void the_id_lookup_ignores_case() throws Exception {
		TestBrowser owner = signedIn();
		String id = takeExam(owner, "Youssef Ezzat", 40).json("$.certificateId");
		assertEquals(200, browser().get("/api/certificates/" + id.toLowerCase()).status());
	}

	@Test
	void an_unknown_or_malformed_id_is_404() throws Exception {
		assertEquals(404, browser().get("/api/certificates/AL-0000-0000").status());
		assertEquals(404, browser().get("/api/certificates/not-an-id").status());
		assertEquals(404, browser().get("/api/certificates/AL-0000-000I").status());
	}

	@Test
	void exam_endpoints_still_need_a_login() throws Exception {
		assertEquals(401, browser().get("/api/exam/status").status());
	}

	@Test
	void a_taken_id_is_skipped_and_the_next_one_is_used() {
		UUID user = insertUser();
		UUID attempt = jdbc.sql("""
				INSERT INTO exam_attempts (user_id, holder_name, started_at, deadline, submitted_at, status, correct_count, total, percent, passed, distinction)
				VALUES (:u, 'Test Holder', now(), now(), now(), 'graded', 40, 50, 80, true, false) RETURNING id""")
				.param("u", user).query(UUID.class).single();
		String taken = CertificateIds.next(new SplittableRandom(1));
		jdbc.sql("""
				INSERT INTO certificates (id, user_id, attempt_id, holder_name, percent, distinction)
				VALUES (:id, :u, :a, 'Someone Else', 90, true)""")
				.param("id", taken).param("u", insertUser()).param("a", attempt).update();

		CertificateService service = new CertificateService(jdbc, new SplittableRandom(1));
		Grade grade = new Grade(40, 50, 80, true, false, new Breakdown(List.of(), List.of()));
		String issued = service.issueIfEarned(user, attempt, grade, "Test Holder");
		assertNotNull(issued);
		assertNotEquals(taken, issued);
		assertEquals(CertificateIds.next(new SplittableRandom(1)).length(), issued.length());
	}

	@Test
	void issueIfEarned_follows_the_rules() {
		UUID user = insertUser();
		UUID attempt = jdbc.sql("""
				INSERT INTO exam_attempts (user_id, holder_name, started_at, deadline, submitted_at, status, correct_count, total, percent, passed, distinction)
				VALUES (:u, 'Test Holder', now(), now(), now(), 'graded', 40, 50, 80, true, false) RETURNING id""")
				.param("u", user).query(UUID.class).single();
		Breakdown empty = new Breakdown(List.of(), List.of());
		Grade fail = new Grade(10, 50, 20, false, false, empty);
		Grade pass = new Grade(40, 50, 80, true, false, empty);
		Grade distinction = new Grade(46, 50, 92, true, true, empty);

		assertNull(certificates.issueIfEarned(user, attempt, fail, "Test Holder"));
		assertNotNull(certificates.issueIfEarned(user, attempt, pass, "Test Holder"));
		assertNull(certificates.issueIfEarned(user, attempt, pass, "Test Holder"));
		assertNotNull(certificates.issueIfEarned(user, attempt, distinction, "Test Holder"));
		assertNull(certificates.issueIfEarned(user, attempt, distinction, "Test Holder"), "only one distinction certificate");
		assertEquals(2, jdbc.sql("SELECT count(*) FROM certificates WHERE user_id = :u").param("u", user).query(Integer.class).single());
		assertTrue(certificates.find("AL-0000-0000").isEmpty());
	}
}
