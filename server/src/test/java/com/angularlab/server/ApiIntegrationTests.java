package com.angularlab.server;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;

import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;

import com.angularlab.server.analytics.AnalyticsService;
import com.angularlab.server.auth.GoogleIdTokenVerifier;
import com.angularlab.server.auth.GoogleIdTokenVerifier.GoogleIdentity;
import com.angularlab.server.TestBrowser.Reply;
import com.angularlab.server.auth.GoogleIdTokenVerifier.InvalidGoogleToken;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

/**
 * Talks to a real running server over HTTP with a cookie jar, the way a browser does, so the session cookie, the CSRF
 * handshake and the Postgres-backed session are all exercised together.
 */
@Import(TestcontainersConfiguration.class)
// Every test calls from localhost, so the per-address limits are raised here; the per-email limit keeps its default.
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = {
		"app.rate-limit.registrations-per-ip=1000", "app.rate-limit.login-failures-per-ip=1000",
		"app.rate-limit.event-batches-per-ip=1000", "app.admin.emails=Admin@Example.com",
		// The test client talks plain HTTP to localhost, so the session cookie cannot be Secure here (it is in production).
		"server.servlet.session.cookie.secure=false"})
class ApiIntegrationTests {

	private static final String PASSWORD = TestBrowser.PASSWORD;

	@LocalServerPort
	int port;

	/** Stands in for Google: a "credential" here is "sub|email|verified|name", and anything else is a bad token. */
	@MockitoBean
	GoogleIdTokenVerifier google;

	@Autowired
	AnalyticsService analytics;

	@Autowired
	JdbcClient jdbc;

	@BeforeEach
	void fakeGoogle() {
		when(google.verify(anyString())).thenAnswer(call -> {
			String[] parts = call.getArgument(0, String.class).split("\\|", -1);
			if (parts.length != 4) {
				throw new InvalidGoogleToken("bad token", null);
			}
			return new GoogleIdentity(parts[0], parts[1], Boolean.parseBoolean(parts[2]), parts[3]);
		});
	}

	/** One browser talking to this test's server. */
	final class Browser extends TestBrowser {
		Browser() {
			super(port);
		}
	}

	private static String uniqueEmail() {
		return TestBrowser.uniqueEmail();
	}

	private Browser registeredBrowser() throws Exception {
		Browser browser = new Browser();
		assertEquals(201, browser.register(uniqueEmail()).status());
		return browser;
	}

	@Test
	void registerLogsInAndMeReturnsTheUserLowerCased() throws Exception {
		Browser browser = new Browser();
		String email = uniqueEmail();
		assertEquals(201, browser.register(email.toUpperCase()).status());
		Reply me = browser.get("/api/auth/me");
		assertEquals(200, me.status());
		assertEquals(email, me.json("$.email"));
	}

	@Test
	void theSessionCookieIsHttpOnlyAndTheCsrfCookieIsNot() throws Exception {
		Browser browser = new Browser();
		browser.register(uniqueEmail());
		var session = browser.cookies.getCookieStore().getCookies().stream()
				.filter(c -> c.getName().equals("al_session")).findFirst().orElseThrow();
		var csrf = browser.cookies.getCookieStore().getCookies().stream()
				.filter(c -> c.getName().equals("XSRF-TOKEN")).findFirst().orElseThrow();
		org.junit.jupiter.api.Assertions.assertTrue(session.isHttpOnly());
		org.junit.jupiter.api.Assertions.assertFalse(csrf.isHttpOnly());
	}

	@Test
	void duplicateEmailIgnoringCaseIsRejected() throws Exception {
		String email = uniqueEmail();
		assertEquals(201, new Browser().register(email).status());
		assertEquals(409, new Browser().register(email.toUpperCase()).status());
	}

	@Test
	void shortPasswordIsRejectedWithAFieldError() throws Exception {
		Reply reply = new Browser().write("POST", "/api/auth/register",
				"{\"email\":\"" + uniqueEmail() + "\",\"password\":\"short\"}");
		assertEquals(400, reply.status());
		org.junit.jupiter.api.Assertions.assertNotNull(reply.<String>json("$.fields.password"));
	}

	@Test
	void wrongPasswordAndUnknownEmailGiveTheSameAnswer() throws Exception {
		String email = uniqueEmail();
		assertEquals(201, new Browser().register(email).status());
		Reply wrong = new Browser().login(email, "not-the-password");
		Reply unknown = new Browser().login(uniqueEmail(), "not-the-password");
		assertEquals(401, wrong.status());
		assertEquals(wrong, unknown);
	}

	@Test
	void repeatedWrongPasswordsLockTheEmailForAWhile() throws Exception {
		String email = uniqueEmail();
		assertEquals(201, new Browser().register(email).status());
		for (int i = 0; i < 5; i++) {
			assertEquals(401, new Browser().login(email, "not-the-password").status());
		}
		Browser browser = new Browser();
		Reply locked = browser.login(email, PASSWORD);
		assertEquals(429, locked.status());
		org.junit.jupiter.api.Assertions.assertNotNull(locked.<String>json("$.message"));
	}

	@Test
	void aSuccessfulLoginClearsTheFailureCount() throws Exception {
		String email = uniqueEmail();
		assertEquals(201, new Browser().register(email).status());
		for (int i = 0; i < 4; i++) {
			new Browser().login(email, "not-the-password");
		}
		assertEquals(200, new Browser().login(email, PASSWORD).status());
		for (int i = 0; i < 4; i++) {
			assertEquals(401, new Browser().login(email, "not-the-password").status());
		}
	}

	@Test
	void loginWorksAfterLogoutAndLogoutEndsTheSession() throws Exception {
		Browser browser = new Browser();
		String email = uniqueEmail();
		browser.register(email);
		assertEquals(204, browser.write("POST", "/api/auth/logout", null).status());
		assertEquals(401, browser.get("/api/auth/me").status());
		assertEquals(200, browser.login(email, PASSWORD).status());
		assertEquals(200, browser.get("/api/auth/me").status());
	}

	@Test
	void loginReplacesTheSessionId() throws Exception {
		Browser browser = new Browser();
		String email = uniqueEmail();
		browser.register(email);
		browser.write("POST", "/api/auth/logout", null);
		browser.get("/api/auth/csrf");
		String before = browser.cookie("al_session");
		browser.login(email, PASSWORD);
		assertNotEquals(before, browser.cookie("al_session"));
	}

	@Test
	void writesWithoutACsrfTokenAreRejected() throws Exception {
		Browser browser = registeredBrowser();
		Reply reply = browser.send("PUT", "/api/progress/topics/http/sections/intro", null, false);
		org.junit.jupiter.api.Assertions.assertTrue(reply.status() == 401 || reply.status() == 403, "was " + reply.status());
		assertEquals(0, ((java.util.Map<?, ?>) browser.get("/api/progress").json("$.topics")).size());
	}

	@Test
	void progressRequiresLogin() throws Exception {
		assertEquals(401, new Browser().get("/api/progress").status());
	}

	@Test
	void completingASectionTwiceRecordsItOnce() throws Exception {
		Browser browser = registeredBrowser();
		assertEquals(204, browser.write("PUT", "/api/progress/topics/http/sections/intro", null).status());
		assertEquals(204, browser.write("PUT", "/api/progress/topics/http/sections/intro", null).status());
		assertEquals(1, ((java.util.List<?>) browser.get("/api/progress").json("$.topics.http.sectionsDone")).size());
	}

	@Test
	void usersNeverSeeEachOthersProgress() throws Exception {
		Browser alice = registeredBrowser();
		Browser bob = registeredBrowser();
		alice.write("PUT", "/api/progress/topics/http/sections/intro", null);
		alice.write("PUT", "/api/progress/bookmarks/http/intro", null);
		Reply theirs = bob.get("/api/progress");
		assertEquals(0, ((java.util.Map<?, ?>) theirs.json("$.topics")).size());
		assertEquals(0, ((java.util.List<?>) theirs.json("$.bookmarks")).size());
	}

	@Test
	void mergingTheSameLocalProgressTwiceChangesNothingAndKeepsTheBestValues() throws Exception {
		Browser browser = registeredBrowser();
		String local = """
				{"topics":{"http":{"firstVisitedAt":"2026-01-01T10:00:00Z","sectionsDone":["intro","fetch"],
				 "lastSectionId":"fetch","completedAt":"2026-01-03T10:00:00Z","completedVia":"quiz","bestScore":5,
				 "attempts":[{"id":"att-1","topicId":"http","bankVersion":1,"submittedAt":"2026-01-03T10:00:00Z",
				   "score":5,"total":6,"passed":true}]}},
				 "bookmarks":[{"topicId":"http","sectionId":"fetch","at":"2026-01-02T11:00:00Z"}]}""";
		String worse = """
				{"topics":{"http":{"bestScore":2,"completedAt":"2026-02-01T10:00:00Z","completedVia":"legacy"}}}""";
		assertEquals(200, browser.write("POST", "/api/progress/merge", local).status());
		assertEquals(200, browser.write("POST", "/api/progress/merge", local).status());
		Reply merged = browser.write("POST", "/api/progress/merge", worse);
		assertEquals(200, merged.status());
		assertEquals(2, ((java.util.List<?>) merged.json("$.topics.http.sectionsDone")).size());
		assertEquals(1, ((java.util.List<?>) merged.json("$.topics.http.attempts")).size());
		assertEquals(5, (int) merged.json("$.topics.http.bestScore"));
		assertEquals("2026-01-03T10:00:00Z", merged.json("$.topics.http.completedAt"));
		assertEquals("quiz", merged.json("$.topics.http.completedVia"));
		assertEquals(1, ((java.util.List<?>) merged.json("$.bookmarks")).size());
	}

	@Test
	void streakDaysAndReviewItemsFollowTheAccountAndTheNewerReviewWins() throws Exception {
		Browser phone = registeredBrowser();
		String first = """
				{"topics":{},"bookmarks":[],"activeDays":["2026-12-01","2026-12-02"],
				 "reviews":[{"questionId":"signals-03","topicId":"signals","level":1,"due":"2026-12-05","updatedAt":"2026-12-02T10:00:00Z"}]}""";
		String later = """
				{"activeDays":["2026-12-02","2026-12-05"],
				 "reviews":[{"questionId":"signals-03","topicId":"signals","level":2,"due":"2026-12-12","updatedAt":"2026-12-05T10:00:00Z"}]}""";
		String stale = """
				{"reviews":[{"questionId":"signals-03","topicId":"signals","level":0,"due":"2026-12-03","updatedAt":"2026-12-02T12:00:00Z"}]}""";
		assertEquals(200, phone.write("POST", "/api/progress/merge", first).status());
		assertEquals(200, phone.write("POST", "/api/progress/merge", later).status());
		Reply merged = phone.write("POST", "/api/progress/merge", stale);

		assertEquals(java.util.List.of("2026-12-01", "2026-12-02", "2026-12-05"), merged.json("$.activeDays"));
		assertEquals(2, (int) merged.json("$.reviews[0].level"));
		assertEquals("2026-12-12", merged.json("$.reviews[0].due"));

		assertEquals(204, phone.write("DELETE", "/api/progress", null).status());
		Reply cleared = phone.get("/api/progress");
		assertEquals(0, ((java.util.List<?>) cleared.json("$.activeDays")).size());
		assertEquals(0, ((java.util.List<?>) cleared.json("$.reviews")).size());
	}

	@Test
	void theTourAndThePlacementFollowTheAccountAndCanOnlyBeTurnedOn() throws Exception {
		Browser laptop = registeredBrowser();
		Reply fresh = laptop.get("/api/progress");
		assertEquals(false, fresh.json("$.tourDone"));
		assertEquals(false, fresh.json("$.placementDone"));

		Reply toured = laptop.write("POST", "/api/progress/merge", """
				{"tourDone":true}""");
		assertEquals(true, toured.json("$.tourDone"));
		assertEquals(false, toured.json("$.placementDone"));

		// A browser that has not seen them, or an older one that does not send them, cannot turn them off.
		Reply stale = laptop.write("POST", "/api/progress/merge", """
				{"tourDone":false,"placementDone":true}""");
		assertEquals(true, stale.json("$.tourDone"));
		assertEquals(true, stale.json("$.placementDone"));
		Reply old = laptop.write("POST", "/api/progress/merge", """
				{"topics":{}}""");
		assertEquals(true, old.json("$.tourDone"));
		assertEquals(true, old.json("$.placementDone"));
	}

	private static String plan(int pace, String updatedAt, boolean stopped) {
		return "{\"pace\":" + pace + ",\"start\":\"2027-01-04\",\"from\":\"reactivity\",\"updatedAt\":\"" + updatedAt + "\""
				+ (stopped ? ",\"stopped\":true" : "") + "}";
	}

	@Test
	void theStudyPlanFollowsTheAccountAndTheNewerWins() throws Exception {
		Browser laptop = registeredBrowser();
		org.junit.jupiter.api.Assertions.assertNull(laptop.get("/api/progress").<Object>json("$.plan"));

		Reply first = laptop.write("POST", "/api/progress/merge", "{\"plan\":" + plan(8, "2027-01-04T10:00:00Z", false) + "}");
		assertEquals(200, first.status());
		assertEquals(8, (int) first.json("$.plan.pace"));
		assertEquals("reactivity", first.json("$.plan.from"));
		assertEquals("2027-01-04", first.json("$.plan.start"));
		// Exactly the client's fields: no `stopped` while it was never set, and no helper property.
		assertEquals(java.util.Set.of("pace", "start", "from", "updatedAt"), first.<java.util.Map<String, Object>>json("$.plan").keySet());

		// An older plan from a browser that merges late does not replace it, and a merge without a plan leaves it alone.
		Reply older = laptop.write("POST", "/api/progress/merge", "{\"plan\":" + plan(4, "2027-01-03T10:00:00Z", false) + "}");
		assertEquals(8, (int) older.json("$.plan.pace"));
		Reply none = laptop.write("POST", "/api/progress/merge", "{\"topics\":{}}");
		assertEquals(8, (int) none.json("$.plan.pace"));

		// A stop made later on another device wins.
		Reply stopped = laptop.write("POST", "/api/progress/merge", "{\"plan\":" + plan(8, "2027-01-05T10:00:00Z", true) + "}");
		assertEquals(true, stopped.json("$.plan.stopped"));
		assertEquals(true, laptop.get("/api/progress").json("$.plan.stopped"));

		// The weeks pushed back make the round trip, and an impossible number is refused.
		Reply shifted = laptop.write("POST", "/api/progress/merge",
				"{\"plan\":" + plan(8, "2027-01-06T10:00:00Z", false).replace("}", ",\"shiftWeeks\":3}") + "}");
		assertEquals(3, (int) shifted.json("$.plan.shiftWeeks"));
		assertEquals(400, laptop.write("POST", "/api/progress/merge",
				"{\"plan\":" + plan(8, "2027-01-07T10:00:00Z", false).replace("}", ",\"shiftWeeks\":521}") + "}").status());
	}

	@Test
	void aStudyPlanWithAnUnknownPaceIsRejected() throws Exception {
		Browser browser = registeredBrowser();
		assertEquals(400, browser.write("POST", "/api/progress/merge", "{\"plan\":" + plan(6, "2027-01-04T10:00:00Z", false) + "}").status());
		assertEquals(400, browser.write("POST", "/api/progress/merge",
				"{\"plan\":{\"pace\":8,\"start\":\"2027-01-04\",\"from\":\"nowhere\",\"updatedAt\":\"2027-01-04T10:00:00Z\"}}").status());
		org.junit.jupiter.api.Assertions.assertNull(browser.get("/api/progress").<Object>json("$.plan"));
	}

	@Test
	void resetAlsoClearsTheStudyPlan() throws Exception {
		Browser browser = registeredBrowser();
		browser.write("POST", "/api/progress/merge", "{\"plan\":" + plan(8, "2027-01-04T10:00:00Z", false) + "}");
		assertEquals(8, (int) browser.get("/api/progress").json("$.plan.pace"));
		assertEquals(204, browser.write("DELETE", "/api/progress", null).status());
		org.junit.jupiter.api.Assertions.assertNull(browser.get("/api/progress").<Object>json("$.plan"));
	}

	@Test
	void thePlanEventsAreAccepted() throws Exception {
		String visitor = UUID.randomUUID().toString();
		String started = "{\"type\":\"plan_started\",\"topicId\":\"study-plan\",\"detail\":\"8\"}";
		String pushed = "{\"type\":\"plan_pushed\",\"topicId\":\"study-plan\",\"detail\":\"12\"}";
		assertEquals(204, new Browser().write("POST", "/api/events", batch(visitor, started, pushed)).status());
		assertEquals("8", jdbc.sql("SELECT detail FROM analytics_events WHERE visitor_id = CAST(:v AS uuid) AND type = 'plan_started'")
				.param("v", visitor).query(String.class).single());
		assertEquals("12", jdbc.sql("SELECT detail FROM analytics_events WHERE visitor_id = CAST(:v AS uuid) AND type = 'plan_pushed'")
				.param("v", visitor).query(String.class).single());
	}

	@Test
	void drillsSolvedAreUnitedAcrossMerges() throws Exception {
		Browser laptop = registeredBrowser();
		assertEquals(java.util.List.of(), laptop.get("/api/progress").<java.util.List<String>>json("$.drillsSolved"));

		// Two devices each solved a different drill, plus one both solved: the account keeps all of them, sorted, once each.
		laptop.write("POST", "/api/progress/merge", "{\"drillsSolved\":[\"drill-leak\",\"drill-bad-track\"]}");
		Reply phone = laptop.write("POST", "/api/progress/merge", "{\"drillsSolved\":[\"drill-leak\",\"drill-wrong-route\"]}");
		assertEquals(200, phone.status());
		assertEquals(java.util.List.of("drill-bad-track", "drill-leak", "drill-wrong-route"), phone.<java.util.List<String>>json("$.drillsSolved"));

		// A merge without the field (an older browser) leaves them alone.
		Reply none = laptop.write("POST", "/api/progress/merge", "{\"topics\":{}}");
		assertEquals(3, none.<java.util.List<String>>json("$.drillsSolved").size());
	}

	@Test
	void badDrillIdIsRejected() throws Exception {
		Browser browser = registeredBrowser();
		assertEquals(400, browser.write("POST", "/api/progress/merge", "{\"drillsSolved\":[\"Drill X\"]}").status());
		assertEquals(java.util.List.of(), browser.get("/api/progress").<java.util.List<String>>json("$.drillsSolved"));
	}

	@Test
	void resetClearsDrills() throws Exception {
		Browser browser = registeredBrowser();
		browser.write("POST", "/api/progress/merge", "{\"drillsSolved\":[\"drill-leak\"]}");
		assertEquals(1, browser.get("/api/progress").<java.util.List<String>>json("$.drillsSolved").size());
		assertEquals(204, browser.write("DELETE", "/api/progress", null).status());
		assertEquals(java.util.List.of(), browser.get("/api/progress").<java.util.List<String>>json("$.drillsSolved"));
	}

	@Test
	void drillSolvedEventKeepsItsDetail() throws Exception {
		String visitor = UUID.randomUUID().toString();
		String opened = "{\"type\":\"drill_opened\",\"topicId\":\"drill-leak\"}";
		String solved = "{\"type\":\"drill_solved\",\"topicId\":\"drill-leak\",\"detail\":\"7\"}";
		assertEquals(204, new Browser().write("POST", "/api/events", batch(visitor, opened, solved)).status());
		assertEquals("7", jdbc.sql("SELECT detail FROM analytics_events WHERE visitor_id = CAST(:v AS uuid) AND type = 'drill_solved'")
				.param("v", visitor).query(String.class).single());
		assertEquals(1, jdbc.sql("SELECT count(*) FROM analytics_events WHERE visitor_id = CAST(:v AS uuid) AND type = 'drill_opened'")
				.param("v", visitor).query(Integer.class).single());
	}

	@Test
	void aReviewItemWithAnImpossibleLevelIsRejected() throws Exception {
		Browser browser = registeredBrowser();
		assertEquals(400, browser.write("POST", "/api/progress/merge", """
				{"reviews":[{"questionId":"signals-03","topicId":"signals","level":9,"due":"2026-12-05","updatedAt":"2026-12-02T10:00:00Z"}]}""").status());
	}

	@Test
	void malformedIdsAreRejected() throws Exception {
		Browser browser = registeredBrowser();
		assertEquals(400, browser.write("PUT", "/api/progress/topics/HTTP/sections/intro", null).status());
		assertEquals(400, browser.write("POST", "/api/progress/merge", "{\"topics\":{\"Bad Id\":{}}}").status());
	}

	@Test
	void resetDeletesProgressButKeepsTheAccount() throws Exception {
		Browser browser = registeredBrowser();
		browser.write("PUT", "/api/progress/topics/http/sections/intro", null);
		assertEquals(204, browser.write("DELETE", "/api/progress", null).status());
		assertEquals(0, ((java.util.Map<?, ?>) browser.get("/api/progress").json("$.topics")).size());
		assertEquals(200, browser.get("/api/auth/me").status());
	}

	@Test
	void corsAllowsOnlyTheConfiguredFrontendOrigin() throws Exception {
		HttpClient http = HttpClient.newHttpClient();
		for (String origin : new String[] {"http://localhost:4200", "https://evil.example"}) {
			HttpResponse<String> response = http.send(HttpRequest.newBuilder(URI.create("http://localhost:" + port + "/api/auth/csrf"))
					.header("Origin", origin).GET().build(), HttpResponse.BodyHandlers.ofString());
			String allowed = response.headers().firstValue("Access-Control-Allow-Origin").orElse(null);
			if (origin.equals("http://localhost:4200")) {
				assertEquals(origin, allowed);
			} else {
				assertEquals(null, allowed);
			}
		}
	}

	private static String project(int baseRevision, String content, String built) {
		return "{\"baseRevision\":" + baseRevision + ",\"active\":\"app.ts\",\"files\":["
				+ "{\"path\":\"app.ts\",\"content\":\"" + content + "\",\"base\":\"start\"},"
				+ "{\"path\":\"ui/card.ts\",\"content\":\"card\",\"base\":null}],\"built\":[" + built + "]}";
	}

	@Test
	void aNewAccountHasAnEmptyProjectAtRevisionZero() throws Exception {
		Reply reply = registeredBrowser().get("/api/workspace");
		assertEquals(200, reply.status());
		assertEquals(0, (int) reply.<Integer>json("$.revision"));
		assertEquals(0, ((java.util.List<?>) reply.json("$.files")).size());
	}

	@Test
	void aSavedProjectComesBackWholeOnAnotherDevice() throws Exception {
		String email = uniqueEmail();
		Browser laptop = new Browser();
		assertEquals(201, laptop.register(email).status());
		Reply saved = laptop.write("PUT", "/api/workspace", project(0, "v1", "\"http\""));
		assertEquals(200, saved.status());
		assertEquals(1, (int) saved.<Integer>json("$.revision"));

		Browser phone = new Browser();
		assertEquals(200, phone.login(email, PASSWORD).status());
		Reply loaded = phone.get("/api/workspace");
		assertEquals("v1", loaded.json("$.files[0].content"));
		assertEquals("start", loaded.json("$.files[0].base"));
		assertEquals("ui/card.ts", loaded.json("$.files[1].path"));
		org.junit.jupiter.api.Assertions.assertNull(loaded.json("$.files[1].base"));
		assertEquals("app.ts", loaded.json("$.active"));
		assertEquals("http", loaded.json("$.built[0]"));
	}

	@Test
	void aSaveFromAnOutOfDateRevisionIsRefusedAndShowsWhatIsThere() throws Exception {
		Browser browser = registeredBrowser();
		assertEquals(200, browser.write("PUT", "/api/workspace", project(0, "from the laptop", "\"http\"")).status());

		Reply stale = browser.write("PUT", "/api/workspace", project(0, "from the phone", "\"forms\""));
		assertEquals(409, stale.status());
		assertEquals("from the laptop", stale.json("$.files[0].content"));
		assertEquals(1, (int) stale.<Integer>json("$.revision"));
		// Nothing was overwritten, but a finished task is never lost: both devices' ticks are kept.
		assertEquals(2, ((java.util.List<?>) stale.json("$.built")).size());
		assertEquals("from the laptop", browser.get("/api/workspace").json("$.files[0].content"));

		assertEquals(200, browser.write("PUT", "/api/workspace", project(1, "merged", "")).status());
		assertEquals(2, (int) browser.get("/api/workspace").<Integer>json("$.revision"));
	}

	@Test
	void savingTheSameProjectTwiceKeepsOneCopyOfEachFile() throws Exception {
		Browser browser = registeredBrowser();
		browser.write("PUT", "/api/workspace", project(0, "same", ""));
		browser.write("PUT", "/api/workspace", project(1, "same", ""));
		assertEquals(2, ((java.util.List<?>) browser.get("/api/workspace").json("$.files")).size());
	}

	@Test
	void projectsAreKeptApartBetweenAccounts() throws Exception {
		registeredBrowser().write("PUT", "/api/workspace", project(0, "private", ""));
		Reply other = registeredBrowser().get("/api/workspace");
		assertEquals(0, ((java.util.List<?>) other.json("$.files")).size());
	}

	@Test
	void unsafePathsDuplicatesAndOversizedProjectsAreRejected() throws Exception {
		Browser browser = registeredBrowser();
		for (String path : new String[] {"../secret.ts", "/abs.ts", "a//b.ts", "notes.txt", "a b.ts"}) {
			String body = "{\"baseRevision\":0,\"files\":[{\"path\":\"" + path + "\",\"content\":\"x\"}]}";
			assertEquals(400, browser.write("PUT", "/api/workspace", body).status(), path);
		}
		String twice = "{\"baseRevision\":0,\"files\":[{\"path\":\"a.ts\",\"content\":\"x\"},{\"path\":\"a.ts\",\"content\":\"y\"}]}";
		assertEquals(400, browser.write("PUT", "/api/workspace", twice).status());
		String nul = "{\"baseRevision\":0,\"files\":[{\"path\":\"a.ts\",\"content\":\"x\\u0000\"}]}";
		assertEquals(400, browser.write("PUT", "/api/workspace", nul).status());
		String big = "x".repeat(190_000);
		StringBuilder files = new StringBuilder();
		for (int i = 0; i < 11; i++) {
			files.append(i == 0 ? "" : ",").append("{\"path\":\"f").append(i).append(".ts\",\"content\":\"").append(big).append("\"}");
		}
		assertEquals(400, browser.write("PUT", "/api/workspace", "{\"baseRevision\":0,\"files\":[" + files + "]}").status());
		assertEquals(0, (int) browser.get("/api/workspace").<Integer>json("$.revision"));
	}

	@Test
	void theWorkspaceNeedsASignedInUserAndACsrfToken() throws Exception {
		assertEquals(401, new Browser().get("/api/workspace").status());
		Reply noToken = registeredBrowser().send("PUT", "/api/workspace", project(0, "x", ""), false);
		org.junit.jupiter.api.Assertions.assertTrue(noToken.status() == 401 || noToken.status() == 403, "was " + noToken.status());
	}
	@Test
	void livenessIsPublicAndUp() throws Exception {
		Reply liveness = new Browser().get("/actuator/health/liveness");
		assertEquals(200, liveness.status());
		assertEquals("UP", liveness.json("$.status"));
	}

	@Test
	void googleCreatesAnAccountThatHasNoPassword() throws Exception {
		Browser browser = new Browser();
		String email = uniqueEmail();
		Reply signedIn = browser.google(UUID.randomUUID().toString(), email.toUpperCase(), true);
		assertEquals(200, signedIn.status());
		Reply me = browser.get("/api/auth/me");
		assertEquals(email, me.json("$.email"));
		assertEquals("Google Name", me.json("$.displayName"));
		assertEquals(401, new Browser().login(email, PASSWORD).status());
	}

	@Test
	void googleFindsTheSameAccountByItsIdEvenAfterTheEmailChanged() throws Exception {
		String sub = UUID.randomUUID().toString();
		String id = new Browser().google(sub, uniqueEmail(), true).json("$.id");
		assertEquals(id, new Browser().google(sub, uniqueEmail(), true).<String>json("$.id"));
	}

	@Test
	void googleLinksToTheAccountWithTheSameVerifiedEmailAndRetiresItsUnverifiedPassword() throws Exception {
		String email = uniqueEmail();
		Browser first = new Browser();
		String id = first.register(email).json("$.id");
		String sub = UUID.randomUUID().toString();
		assertEquals(id, new Browser().google(sub, email.toUpperCase(), true).<String>json("$.id"));
		// Whoever registered first chose that password without proving the email; it must not stay a way in.
		assertEquals(401, new Browser().login(email, PASSWORD).status());
		assertEquals(401, first.get("/api/auth/me").status(), "the session the password started has ended");
		assertEquals(id, new Browser().google(sub, email, true).<String>json("$.id"));
	}

	@Test
	void anUnverifiedGoogleEmailNeitherLinksNorCreatesAnAccount() throws Exception {
		String email = uniqueEmail();
		assertEquals(201, new Browser().register(email).status());
		String sub = UUID.randomUUID().toString();
		assertEquals(401, new Browser().google(sub, email, false).status());
		assertEquals(401, new Browser().google(UUID.randomUUID().toString(), uniqueEmail(), false).status());
		// Nothing was linked, so the same Google account is still refused.
		assertEquals(401, new Browser().google(sub, email, false).status());
	}

	@Test
	void anAccountLinkedToOneGoogleAccountIsNotTakenByAnother() throws Exception {
		String email = uniqueEmail();
		assertEquals(200, new Browser().google(UUID.randomUUID().toString(), email, true).status());
		assertEquals(409, new Browser().google(UUID.randomUUID().toString(), email, true).status());
	}

	@Test
	void anInvalidGoogleTokenIsRefusedAndSignsNobodyIn() throws Exception {
		Browser browser = new Browser();
		assertEquals(401, browser.write("POST", "/api/auth/google", "{\"credential\":\"forged\"}").status());
		assertEquals(401, browser.get("/api/auth/me").status());
		assertEquals(400, browser.write("POST", "/api/auth/google", "{}").status());
	}

	@Test
	void googleSignInNeedsACsrfToken() throws Exception {
		Reply noToken = new Browser().send("POST", "/api/auth/google",
				"{\"credential\":\"" + UUID.randomUUID() + "|" + uniqueEmail() + "|true|x\"}", false);
		org.junit.jupiter.api.Assertions.assertTrue(noToken.status() == 401 || noToken.status() == 403, "was " + noToken.status());
	}
	private static String batch(String visitorId, String... events) {
		return "{\"visitorId\":\"" + visitorId + "\",\"events\":[" + String.join(",", events) + "]}";
	}

	private static String event(String type, String topic, String section) {
		return "{\"type\":\"" + type + "\",\"topicId\":\"" + topic + "\""
				+ (section == null ? "" : ",\"sectionId\":\"" + section + "\"") + "}";
	}

	private Browser adminBrowser() throws Exception {
		Browser admin = new Browser();
		Reply registered = admin.register("admin@example.com");
		if (registered.status() == 409) {
			assertEquals(200, admin.login("admin@example.com", PASSWORD).status());
		}
		return admin;
	}

	@SuppressWarnings("unchecked")
	private java.util.Map<String, Object> topicStats(Browser admin, String topic) throws Exception {
		Reply summary = admin.get("/api/admin/analytics?days=7");
		assertEquals(200, summary.status());
		java.util.List<java.util.Map<String, Object>> found = summary.json("$.topics[?(@.topicId == '" + topic + "')]");
		return found.isEmpty() ? java.util.Map.of() : found.get(0);
	}

	@Test
	void guestEventsAreCountedOncePerVisitorInTheAdminSummary() throws Exception {
		String topic = "t-" + UUID.randomUUID().toString().substring(0, 8);
		String guest = UUID.randomUUID().toString();
		Browser browser = new Browser();
		assertEquals(204, browser.write("POST", "/api/events", batch(guest,
				event("topic_started", topic, null), event("topic_started", topic, null),
				event("section_completed", topic, "intro"), event("quiz_failed", topic, null))).status());
		assertEquals(204, new Browser().write("POST", "/api/events", batch(UUID.randomUUID().toString(),
				event("topic_started", topic, null))).status());

		var stats = topicStats(adminBrowser(), topic);
		assertEquals(2, ((Number) stats.get("started")).intValue());
		var paths = (java.util.List<java.util.Map<String, Object>>) stats.get("paths");
		assertEquals(1, paths.stream().filter(p -> p.get("sections").equals(java.util.List.of("intro"))).count());
		assertEquals(1, ((Number) stats.get("quizFailed")).intValue());
		assertEquals(0, ((Number) stats.get("quizPassed")).intValue());
	}

	private static String visit(String source, String device, String lang) {
		return "{\"type\":\"visit\"" + (source == null ? "" : ",\"source\":\"" + source + "\"")
				+ ",\"device\":\"" + device + "\",\"lang\":\"" + lang + "\"}";
	}

	@SuppressWarnings("unchecked")
	private long bucket(Browser admin, String list, String name) throws Exception {
		java.util.List<java.util.Map<String, Object>> found = admin.get("/api/admin/analytics?days=7")
				.json("$." + list + "[?(@.name == '" + name + "')]");
		return found.isEmpty() ? 0 : ((Number) found.get(0).get("visitors")).longValue();
	}

	@Test
	void aVisitRecordsWhereFromWhichDeviceAndWhichLanguageButNoLesson() throws Exception {
		String source = "src-" + UUID.randomUUID().toString().substring(0, 8) + ".test";
		Browser admin = adminBrowser();
		assertEquals(204, new Browser().write("POST", "/api/events", batch(UUID.randomUUID().toString(),
				visit(source, "mobile", "ar"))).status());
		assertEquals(204, new Browser().write("POST", "/api/events", batch(UUID.randomUUID().toString(),
				visit(source, "desktop", "en"))).status());
		assertEquals(2, bucket(admin, "sources", source));
		assertEquals(0, (int) jdbc.sql("SELECT count(*) FROM analytics_events WHERE type = 'visit' AND source = :s AND topic_id IS NOT NULL")
				.param("s", source).query(Integer.class).single());
	}

	@Test
	void aVisitWithoutASourceCountsAsDirect() throws Exception {
		assertEquals(204, new Browser().write("POST", "/api/events", batch(UUID.randomUUID().toString(),
				visit(null, "tablet", "en"))).status());
		org.junit.jupiter.api.Assertions.assertTrue(bucket(adminBrowser(), "sources", "direct") >= 1);
	}

	private long[] firstWeek(Browser admin) throws Exception {
		Reply summary = admin.get("/api/admin/analytics?days=30");
		return new long[] { ((Number) summary.json("$.firstWeek.cohort")).longValue(), ((Number) summary.json("$.firstWeek.active")).longValue() };
	}

	private void eventDaysAgo(UUID visitor, String type, int daysAgo) {
		eventDaysAgo(visitor, type, "signals", null, daysAgo);
	}

	private void eventDaysAgo(UUID visitor, String type, String topic, String detail, int daysAgo) {
		jdbc.sql("INSERT INTO analytics_events (visitor_id, type, topic_id, detail, created_at) VALUES (:v, :t, :topic, :detail, now() - make_interval(days => :d))")
				.param("v", visitor).param("t", type).param("topic", topic).param("detail", detail).param("d", daysAgo).update();
	}

	@Test
	void aLearnerIsActiveInTheFirstWeekOnlyWithThreeDaysOutOfSeven() throws Exception {
		Browser admin = adminBrowser();
		long[] before = firstWeek(admin);
		UUID active = UUID.randomUUID();
		eventDaysAgo(active, "section_completed", 12);
		eventDaysAgo(active, "visit", 11);      // a plain visit counts as activity
		eventDaysAgo(active, "visit", 10);
		UUID tooFew = UUID.randomUUID();
		eventDaysAgo(tooFew, "section_completed", 15);
		eventDaysAgo(tooFew, "visit", 14);
		eventDaysAgo(tooFew, "visit", 3);       // two days in the week, the later day is outside it
		eventDaysAgo(UUID.randomUUID(), "section_completed", 3); // too recent to judge
		long[] after = firstWeek(admin);
		assertEquals(2, after[0] - before[0]);
		assertEquals(1, after[1] - before[1]);
	}

	@Test
	void theChecksThatFailMostCountPeopleNotPresses() throws Exception {
		String topic = "t-" + UUID.randomUUID().toString().substring(0, 8);
		String detail = "\"detail\":\"0\"";
		String failed = "{\"type\":\"check_failed\",\"topicId\":\"" + topic + "\"," + detail + "}";
		assertEquals(204, new Browser().write("POST", "/api/events", batch(UUID.randomUUID().toString(), failed, failed, failed)).status());
		assertEquals(204, new Browser().write("POST", "/api/events", batch(UUID.randomUUID().toString(), failed)).status());
		java.util.List<java.util.Map<String, Object>> found = adminBrowser().get("/api/admin/analytics?days=7")
				.json("$.failingChecks[?(@.topicId == '" + topic + "')]");
		assertEquals(1, found.size());
		assertEquals(0, ((Number) found.get(0).get("checkIndex")).intValue());
		assertEquals(2, ((Number) found.get(0).get("people")).intValue());
	}

	@Test
	void helpPerTaskCountsHintsSolutionsAndGuesses() throws Exception {
		String topic = "t-" + UUID.randomUUID().toString().substring(0, 8);
		String base = "{\"type\":\"%s\",\"topicId\":\"" + topic + "\"%s}";
		assertEquals(204, new Browser().write("POST", "/api/events", batch(UUID.randomUUID().toString(),
				base.formatted("hint_step", ",\"detail\":\"1\""), base.formatted("hint_step", ",\"detail\":\"3\""),
				base.formatted("guess_written", ""), base.formatted("solution_revealed", ""))).status());
		java.util.List<java.util.Map<String, Object>> found = adminBrowser().get("/api/admin/analytics?days=7")
				.json("$.help[?(@.topicId == '" + topic + "')]");
		assertEquals(1, found.size());
		for (String key : new String[] { "firstHint", "thirdHint", "solution", "guesses" }) {
			assertEquals(1, ((Number) found.get(0).get(key)).intValue(), key);
		}
		assertEquals(0, (int) jdbc.sql("SELECT count(*) FROM analytics_events WHERE topic_id = :t AND type IN ('guess_written', 'solution_revealed') AND detail IS NOT NULL")
				.param("t", topic).query(Integer.class).single());
	}

	@Test
	void aDetailThatIsNotASmallNumberIsRefused() throws Exception {
		String bad = "{\"type\":\"hint_step\",\"topicId\":\"signals\",\"detail\":\"abc\"}";
		assertEquals(400, new Browser().write("POST", "/api/events", batch(UUID.randomUUID().toString(), bad)).status());
	}

	@Test
	@SuppressWarnings("unchecked")
	void browserErrorsAreGroupedByMessageOnTheAdminPageAndBadPathsAreRefused() throws Exception {
		String message = "TypeError: x is undefined " + UUID.randomUUID();
		Browser guest = new Browser();
		String report = "{\"message\":\"" + message + "\",\"path\":\"/learn/signals/intro\",\"stack\":\"at f (main.js:1:2)\"}";
		assertEquals(204, guest.write("POST", "/api/errors", report).status());
		assertEquals(204, guest.write("POST", "/api/errors", report).status());
		assertEquals(400, guest.write("POST", "/api/errors", "{\"message\":\"x\",\"path\":\"https://evil.test/?email=a@b\"}").status());

		java.util.List<java.util.Map<String, Object>> found = adminBrowser().get("/api/admin/analytics?days=7")
				.json("$.errors[?(@.message == '" + message + "')]");
		assertEquals(2, ((Number) found.get(0).get("count")).intValue());
		assertEquals("/learn/signals/intro", found.get(0).get("lastPath"));
	}

	@Test
	@SuppressWarnings("unchecked")
	void anExamQuestionThatEveryoneGetsWrongIsListedForReview() throws Exception {
		registeredBrowser();
		UUID user = jdbc.sql("SELECT id FROM users LIMIT 1").query(UUID.class).single();
		String question = "qa-" + UUID.randomUUID().toString().substring(0, 8);
		jdbc.sql("""
				INSERT INTO exam_questions (id, topic_id, group_id, section_id, difficulty, type, content, correct)
				VALUES (:id, 'signals', 'reactivity', 's1', 'hard', 'single', '{"choices":["a","b"]}'::jsonb, '{a}')""")
				.param("id", question).update();
		for (int i = 0; i < 5; i++) {
			UUID attempt = jdbc.sql("""
					INSERT INTO exam_attempts (user_id, holder_name, deadline, submitted_at, status, total)
					VALUES (:u, 'Test', now(), now(), 'graded', 50) RETURNING id""")
					.param("u", user).query(UUID.class).single();
			jdbc.sql("""
					INSERT INTO exam_attempt_questions (attempt_id, position, question_id, choice_order, is_correct)
					VALUES (:a, 0, :q, '{a,b}', false)""")
					.param("a", attempt).param("q", question).update();
		}

		java.util.List<java.util.Map<String, Object>> found = adminBrowser().get("/api/admin/analytics?days=7")
				.json("$.examQuestions[?(@.questionId == '" + question + "')]");
		assertEquals(5, ((Number) found.get(0).get("seen")).intValue());
		assertEquals(0, ((Number) found.get(0).get("right")).intValue());
	}

	@Test
	void badVisitFieldsAndLessonEventsWithoutALessonAreRejected() throws Exception {
		Browser browser = new Browser();
		String visitor = UUID.randomUUID().toString();
		assertEquals(400, browser.write("POST", "/api/events", batch(visitor, visit("a.test", "phone", "en"))).status());
		assertEquals(400, browser.write("POST", "/api/events", batch(visitor, visit("https://a.test/x?y=1", "mobile", "en"))).status());
		assertEquals(400, browser.write("POST", "/api/events", batch(visitor, "{\"type\":\"topic_started\"}")).status());
	}

	@Test
	@SuppressWarnings("unchecked")
	void theFunnelCountsOnlyPeopleWhoOpenedTheLessonAndKeepsEachRoute() throws Exception {
		String topic = "t-" + UUID.randomUUID().toString().substring(0, 8);
		Browser browser = new Browser();
		String steady = UUID.randomUUID().toString();
		assertEquals(204, browser.write("POST", "/api/events", batch(steady, event("topic_started", topic, null),
				event("section_completed", topic, "a"), event("section_completed", topic, "b"))).status());
		String skipper = UUID.randomUUID().toString();
		assertEquals(204, browser.write("POST", "/api/events", batch(skipper, event("topic_started", topic, null),
				event("section_completed", topic, "b"), event("quiz_passed", topic, null))).status());
		// Opened the lesson before the period: has no topic_started inside it, so is not in this lesson's funnel.
		assertEquals(204, browser.write("POST", "/api/events", batch(UUID.randomUUID().toString(),
				event("section_completed", topic, "a"))).status());

		var stats = topicStats(adminBrowser(), topic);
		assertEquals(2, ((Number) stats.get("started")).intValue());
		assertEquals(1, ((Number) stats.get("quizPassed")).intValue());
		var paths = (java.util.List<java.util.Map<String, Object>>) stats.get("paths");
		assertEquals(2, paths.size());
		assertEquals(1, paths.stream().filter(p -> p.get("sections").equals(java.util.List.of("a", "b")) && !(Boolean) p.get("passed")).count());
		assertEquals(1, paths.stream().filter(p -> p.get("sections").equals(java.util.List.of("b")) && (Boolean) p.get("passed")).count());
	}

	@Test
	@SuppressWarnings("unchecked")
	void oneAccountOnTwoBrowsersIsOnePerson() throws Exception {
		String topic = "t-" + UUID.randomUUID().toString().substring(0, 8);
		Browser account = registeredBrowser();
		assertEquals(204, account.write("POST", "/api/events", batch(UUID.randomUUID().toString(), event("topic_started", topic, null))).status());
		assertEquals(204, account.write("POST", "/api/events", batch(UUID.randomUUID().toString(), event("topic_started", topic, null))).status());
		assertEquals(1, ((Number) topicStats(adminBrowser(), topic).get("started")).intValue());
	}

	@Test
	void eventsFromASignedInBrowserAreLinkedToTheAccount() throws Exception {
		String topic = "t-" + UUID.randomUUID().toString().substring(0, 8);
		Browser browser = registeredBrowser();
		String userId = browser.get("/api/auth/me").json("$.id");
		assertEquals(204, browser.write("POST", "/api/events", batch(UUID.randomUUID().toString(),
				event("build_done", topic, null))).status());
		String stored = jdbc.sql("SELECT user_id::text FROM analytics_events WHERE topic_id = :t").param("t", topic)
				.query(String.class).single();
		assertEquals(userId, stored);
	}

	@Test
	void eventsFromADeletedAccountsSessionAreKeptAsAGuest() throws Exception {
		String topic = "t-" + UUID.randomUUID().toString().substring(0, 8);
		Browser browser = registeredBrowser();
		String userId = browser.get("/api/auth/me").json("$.id");
		jdbc.sql("DELETE FROM users WHERE id = :id::uuid").param("id", userId).update();
		assertEquals(204, browser.write("POST", "/api/events", batch(UUID.randomUUID().toString(),
				event("topic_started", topic, null))).status());
		assertEquals(0, (int) jdbc.sql("SELECT count(*) FROM analytics_events WHERE topic_id = :t AND user_id IS NOT NULL")
				.param("t", topic).query(Integer.class).single());
	}

	@Test
	void unknownTypesBadIdsAndOversizedBatchesAreRejected() throws Exception {
		Browser browser = new Browser();
		String visitor = UUID.randomUUID().toString();
		assertEquals(400, browser.write("POST", "/api/events", batch(visitor, event("page_view", "binding", null))).status());
		assertEquals(400, browser.write("POST", "/api/events", batch(visitor, event("topic_started", "../etc", null))).status());
		assertEquals(400, browser.write("POST", "/api/events", batch("not-a-uuid", event("topic_started", "binding", null))).status());
		assertEquals(400, browser.write("POST", "/api/events", batch(visitor)).status());
		String[] many = new String[21];
		java.util.Arrays.fill(many, event("topic_started", "binding", null));
		assertEquals(400, browser.write("POST", "/api/events", batch(visitor, many)).status());
	}

	@Test
	void examEventsAreAcceptedAgainstTheFinalExamTopic() throws Exception {
		Browser browser = new Browser();
		String visitor = UUID.randomUUID().toString();
		assertEquals(204, browser.write("POST", "/api/events", batch(visitor,
				event("exam_started", "final-exam", null),
				event("exam_submitted", "final-exam", null),
				event("certificate_viewed", "final-exam", null))).status());
		assertEquals(3, (int) jdbc.sql("SELECT count(*) FROM analytics_events WHERE visitor_id = :v AND topic_id = 'final-exam'")
				.param("v", UUID.fromString(visitor)).query(Integer.class).single());
		// An exam event, like any lesson event, has to name its topic.
		assertEquals(400, browser.write("POST", "/api/events",
				batch(visitor, "{\"type\":\"exam_started\"}")).status());
	}

	@Test
	void oneVisitorCannotSendWithoutLimit() throws Exception {
		Browser browser = new Browser();
		String visitor = UUID.randomUUID().toString();
		String body = batch(visitor, event("editor_run", "binding", null));
		for (int i = 0; i < 60; i++) {
			assertEquals(204, browser.write("POST", "/api/events", body).status());
		}
		assertEquals(429, browser.write("POST", "/api/events", body).status());
	}

	@Test
	void eventsNeedACsrfToken() throws Exception {
		Reply noToken = new Browser().send("POST", "/api/events",
				batch(UUID.randomUUID().toString(), event("topic_started", "binding", null)), false);
		org.junit.jupiter.api.Assertions.assertTrue(noToken.status() == 401 || noToken.status() == 403, "was " + noToken.status());
	}

	@Test
	void theAdminSummaryIsHiddenFromGuestsAndOrdinaryAccounts() throws Exception {
		assertEquals(401, new Browser().get("/api/admin/analytics").status());
		assertEquals(404, registeredBrowser().get("/api/admin/analytics").status());
		assertEquals(200, adminBrowser().get("/api/admin/analytics").status());
	}

	@Test
	void eventsOlderThanTheRetentionPeriodAreDeleted() throws Exception {
		String topic = "t-" + UUID.randomUUID().toString().substring(0, 8);
		jdbc.sql("""
				INSERT INTO analytics_events (visitor_id, type, topic_id, created_at)
				VALUES (gen_random_uuid(), 'topic_started', :t, now() - interval '91 days'),
				       (gen_random_uuid(), 'topic_started', :t, now() - interval '89 days')""").param("t", topic).update();
		analytics.deleteExpired();
		assertEquals(1, (int) jdbc.sql("SELECT count(*) FROM analytics_events WHERE topic_id = :t").param("t", topic)
				.query(Integer.class).single());
	}
}
