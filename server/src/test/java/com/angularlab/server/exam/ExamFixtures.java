package com.angularlab.server.exam;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.jdbc.core.simple.JdbcClient;
import tools.jackson.databind.json.JsonMapper;

/** Generated questions for the tests. Nothing here is real exam content: every prompt just names its own id. */
final class ExamFixtures {

	/** Today's topic counts per group, in the order the exam uses them. */
	static final Map<String, Integer> TOPICS_PER_GROUP = topicsPerGroup();

	static final List<String> DIFFICULTIES = List.of("medium", "hard", "very-hard");

	private static final String[] LETTERS = {"a", "b", "c", "d"};
	private static final JsonMapper JSON = JsonMapper.builder().build();

	private ExamFixtures() {
	}

	private static Map<String, Integer> topicsPerGroup() {
		Map<String, Integer> counts = new LinkedHashMap<>();
		counts.put("fundamentals", 9);
		counts.put("forms-navigation", 3);
		counts.put("reactivity", 3);
		counts.put("services-data", 5);
		counts.put("performance", 4);
		counts.put("quality", 5);
		counts.put("advanced", 5);
		return counts;
	}

	/** Removes every attempt, certificate and question (users stay), so a test starts from an empty exam. */
	static void reset(JdbcClient jdbc) {
		jdbc.sql("DELETE FROM certificates").update();
		jdbc.sql("DELETE FROM exam_attempt_questions").update();
		jdbc.sql("DELETE FROM exam_attempts").update();
		jdbc.sql("DELETE FROM exam_questions").update();
	}

	/**
	 * A full bank of `perCell` questions per cell and no attempts. Reuses the rows of an earlier test when they are still
	 * exactly that, so a class of many tests does not re-insert 400 questions each time.
	 */
	static void freshBank(JdbcClient jdbc, int perCell) {
		int expected = TOPICS_PER_GROUP.size() * DIFFICULTIES.size() * perCell;
		int total = jdbc.sql("SELECT count(*) FROM exam_questions").query(Integer.class).single();
		int retired = jdbc.sql("SELECT count(*) FROM exam_questions WHERE retired").query(Integer.class).single();
		jdbc.sql("DELETE FROM certificates").update();
		jdbc.sql("DELETE FROM exam_attempt_questions").update();
		jdbc.sql("DELETE FROM exam_attempts").update();
		if (total != expected || retired != 0 || jdbc.sql("SELECT count(*) FROM exam_questions WHERE id LIKE 'fx-%'")
				.query(Integer.class).single() != expected) {
			jdbc.sql("DELETE FROM exam_questions").update();
			seedBank(jdbc, perCell);
		}
	}

	/**
	 * Inserts `perCell` questions for every group and difficulty, ids `fx-<group>-<difficulty>-<n>`, topics
	 * `<group>-t1..tN`. Types rotate single, multi, predict, bug, refactor; the correct choice rotates over a to d.
	 */
	static void seedBank(JdbcClient jdbc, int perCell) {
		for (Map.Entry<String, Integer> group : TOPICS_PER_GROUP.entrySet()) {
			for (String difficulty : DIFFICULTIES) {
				for (int n = 1; n <= perCell; n++) {
					insert(jdbc, group.getKey(), group.getValue(), difficulty, n);
				}
			}
		}
	}

	private static void insert(JdbcClient jdbc, String group, int topics, String difficulty, int n) {
		String type = new String[] {"single", "multi", "predict", "bug", "refactor"}[(n - 1) % 5];
		insertQuestion(jdbc, "fx-" + group + "-" + difficulty + "-" + n, group + "-t" + (n % topics + 1), group, difficulty,
				type, type.equals("multi") ? "{a,c}" : "{" + LETTERS[n % 4] + "}", false);
	}

	/** One generated question. `correct` is a Postgres array literal such as "{a}" or "{a,c}". */
	static void insertQuestion(JdbcClient jdbc, String id, String topicId, String group, String difficulty, String type,
			String correct, boolean retired) {
		jdbc.sql("""
				INSERT INTO exam_questions (id, topic_id, group_id, section_id, difficulty, type, content, correct, retired)
				VALUES (:id, :topic, :group, 's1', :difficulty, :type, CAST(:content AS jsonb), CAST(:correct AS text[]), :retired)
				ON CONFLICT (id) DO NOTHING""")
				.param("id", id).param("topic", topicId).param("group", group).param("difficulty", difficulty)
				.param("type", type).param("content", content(id, type)).param("correct", correct)
				.param("retired", retired).update();
	}

	private static String content(String id, String type) {
		Map<String, Object> content = new LinkedHashMap<>();
		if (type.equals("predict") || type.equals("bug") || type.equals("refactor")) {
			content.put("code", "const fixture = 1;");
		}
		content.put("choices", List.of(LETTERS));
		content.put("en", language("Fixture question " + id, "Option"));
		content.put("ar", language("سؤال تجريبي " + id, "خيار"));
		return JSON.writeValueAsString(content);
	}

	/** An in-memory question for the picker's unit tests (no database). */
	static BankQuestion bankQuestion(String id, String topicId, String group, String difficulty) {
		return new BankQuestion(id, topicId, group, "s1", difficulty, "single",
				JSON.readTree("{\"choices\":[\"a\",\"b\",\"c\",\"d\"]}"), List.of("a"));
	}

	/** `perCell` in-memory questions per group and difficulty, topics spread round-robin over each group's topics. */
	static List<BankQuestion> bankInMemory(int perCell) {
		List<BankQuestion> bank = new java.util.ArrayList<>();
		TOPICS_PER_GROUP.forEach((group, topics) -> {
			for (String difficulty : DIFFICULTIES) {
				for (int n = 1; n <= perCell; n++) {
					bank.add(bankQuestion("fx-" + group + "-" + difficulty + "-" + n, group + "-t" + (n % topics + 1), group,
							difficulty));
				}
			}
		});
		return bank;
	}

	private static Map<String, Object> language(String prompt, String optionWord) {
		Map<String, String> choices = new LinkedHashMap<>();
		for (String letter : LETTERS) {
			choices.put(letter, optionWord + " " + letter.toUpperCase());
		}
		Map<String, Object> block = new LinkedHashMap<>();
		block.put("prompt", prompt);
		block.put("choices", choices);
		block.put("explanation", "For reviewers only");
		return block;
	}
}
