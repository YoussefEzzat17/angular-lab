package com.angularlab.server.exam;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.angularlab.server.exam.ExamDtos.Grade;
import com.angularlab.server.exam.ExamDtos.GroupScore;
import com.angularlab.server.exam.ExamDtos.StudyTopic;
import com.angularlab.server.exam.Grader.AttemptRow;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

class GraderTests {

	private static final JsonMapper JSON = JsonMapper.builder().build();
	private static final List<String> ABCD = List.of("a", "b", "c", "d");

	private static BankQuestion question(String id, String group, String topic, String section, String type, String... correct) {
		return new BankQuestion(id, topic, group, section, "medium", type,
				JSON.readTree("{\"choices\":[\"a\",\"b\",\"c\",\"d\"]}"), List.of(correct));
	}

	private static AttemptRow row(int position, String questionId, List<Integer> answer) {
		return new AttemptRow(position, questionId, ABCD, answer);
	}

	private static Map<String, BankQuestion> byId(List<BankQuestion> questions) {
		Map<String, BankQuestion> map = new LinkedHashMap<>();
		questions.forEach(q -> map.put(q.id(), q));
		return map;
	}

	/** `total` questions in one group, the first `right` answered right, the rest answered wrong. */
	private static Grade gradeWithScore(int right, int total) {
		List<BankQuestion> questions = new ArrayList<>();
		List<AttemptRow> rows = new ArrayList<>();
		for (int i = 0; i < total; i++) {
			questions.add(question("q" + i, "fundamentals", "fundamentals-t1", "s1", "single", "a"));
			rows.add(row(i, "q" + i, List.of(i < right ? 0 : 1)));
		}
		return Grader.grade(rows, byId(questions));
	}

	@Test
	void single_right_and_wrong() {
		List<BankQuestion> questions = List.of(question("q1", "fundamentals", "t", "s", "single", "b"),
				question("q2", "fundamentals", "t", "s", "single", "b"));
		Grade grade = Grader.grade(List.of(row(0, "q1", List.of(1)), row(1, "q2", List.of(2))), byId(questions));
		assertEquals(1, grade.correctCount());
		assertEquals(2, grade.total());
		assertEquals(50, grade.percent());
	}

	@Test
	void choices_are_mapped_through_the_order_that_was_shown() {
		BankQuestion q = question("q1", "fundamentals", "t", "s", "single", "c");
		// "c" was shown first, so position 0 is the right pick and position 2 (which is "a") is wrong.
		List<String> shown = List.of("c", "a", "b", "d");
		assertEquals(1, Grader.grade(List.of(new AttemptRow(0, "q1", shown, List.of(0))), byId(List.of(q))).correctCount());
		assertEquals(0, Grader.grade(List.of(new AttemptRow(0, "q1", shown, List.of(2))), byId(List.of(q))).correctCount());
	}

	@Test
	void multi_needs_the_exact_set() {
		BankQuestion q = question("q1", "fundamentals", "t", "s", "multi", "a", "c");
		Map<String, BankQuestion> bank = byId(List.of(q));
		assertEquals(1, Grader.grade(List.of(row(0, "q1", List.of(0, 2))), bank).correctCount());
		assertEquals(1, Grader.grade(List.of(row(0, "q1", List.of(2, 0))), bank).correctCount(), "order does not matter");
		assertEquals(0, Grader.grade(List.of(row(0, "q1", List.of(0))), bank).correctCount(), "a subset earns nothing");
		assertEquals(0, Grader.grade(List.of(row(0, "q1", List.of(0, 1, 2))), bank).correctCount(), "a superset earns nothing");
		assertEquals(0, Grader.grade(List.of(row(0, "q1", List.of(0, 3))), bank).correctCount());
	}

	@Test
	void unanswered_is_wrong() {
		BankQuestion q = question("q1", "fundamentals", "t", "s", "single", "a");
		Map<String, BankQuestion> bank = byId(List.of(q));
		assertEquals(0, Grader.grade(List.of(row(0, "q1", null)), bank).correctCount());
		assertEquals(0, Grader.grade(List.of(row(0, "q1", List.of())), bank).correctCount());
	}

	@Test
	void percent_rounds_and_the_thresholds_apply() {
		Grade seventy = gradeWithScore(35, 50);
		assertEquals(70, seventy.percent());
		assertTrue(seventy.passed());
		assertFalse(seventy.distinction());

		Grade sixtyEight = gradeWithScore(34, 50);
		assertEquals(68, sixtyEight.percent());
		assertFalse(sixtyEight.passed());

		Grade ninety = gradeWithScore(45, 50);
		assertEquals(90, ninety.percent());
		assertTrue(ninety.passed());
		assertTrue(ninety.distinction());

		Grade eightyEight = gradeWithScore(44, 50);
		assertEquals(88, eightyEight.percent());
		assertTrue(eightyEight.passed());
		assertFalse(eightyEight.distinction());

		assertEquals(100, gradeWithScore(50, 50).percent());
		assertEquals(0, gradeWithScore(0, 50).percent());
		// A total that does not divide evenly rounds to the nearest whole percent: 2 of 3 is 66.67.
		assertEquals(67, gradeWithScore(2, 3).percent());
	}

	@Test
	void breakdown_is_per_group_in_course_order() {
		List<BankQuestion> questions = List.of(
				question("q1", "advanced", "advanced-t1", "s1", "single", "a"),
				question("q2", "advanced", "advanced-t1", "s1", "single", "a"),
				question("q3", "fundamentals", "fundamentals-t1", "s1", "single", "a"),
				question("q4", "fundamentals", "fundamentals-t2", "s2", "single", "a"),
				question("q5", "fundamentals", "fundamentals-t2", "s2", "single", "a"));
		List<AttemptRow> rows = List.of(row(0, "q1", List.of(0)), row(1, "q2", List.of(1)), row(2, "q3", List.of(0)),
				row(3, "q4", List.of(0)), row(4, "q5", List.of(0)));
		Grade grade = Grader.grade(rows, byId(questions));
		assertEquals(List.of(new GroupScore("fundamentals", 3, 3, 100), new GroupScore("advanced", 1, 2, 50)),
				grade.breakdown().groups());
	}

	@Test
	void study_topics_are_most_missed_first_at_most_five_with_the_sections_to_read() {
		// Wrong answers per topic: t1 5, t2 4, t3 3, t4 2, t5 2, t6 1. Each wrong question sits in its own section.
		int[] wrong = {5, 4, 3, 2, 2, 1};
		List<BankQuestion> questions = new ArrayList<>();
		List<AttemptRow> rows = new ArrayList<>();
		int n = 0;
		for (int topic = 0; topic < wrong.length; topic++) {
			for (int i = 0; i < wrong[topic]; i++) {
				String id = "q" + n;
				questions.add(question(id, "reactivity", "reactivity-t" + (topic + 1), "sec-" + (topic + 1) + "-" + i, "single", "a"));
				rows.add(row(n, id, List.of(1)));
				n++;
			}
		}
		// A right answer in t1 adds nothing to the advice.
		questions.add(question("right", "reactivity", "reactivity-t1", "never-listed", "single", "a"));
		rows.add(row(n, "right", List.of(0)));

		Grade grade = Grader.grade(rows, byId(questions));
		List<StudyTopic> study = grade.breakdown().study();
		assertEquals(5, study.size());
		assertEquals(List.of("reactivity-t1", "reactivity-t2", "reactivity-t3", "reactivity-t4", "reactivity-t5"),
				study.stream().map(StudyTopic::topicId).toList());
		assertEquals(List.of(5, 4, 3, 2, 2), study.stream().map(StudyTopic::missed).toList());
		assertEquals(List.of("sec-1-0", "sec-1-1", "sec-1-2", "sec-1-3", "sec-1-4"), study.getFirst().sectionIds());
		assertFalse(study.getFirst().sectionIds().contains("never-listed"));
	}

	@Test
	void sections_are_listed_once_even_when_several_wrong_questions_share_one() {
		List<BankQuestion> questions = List.of(question("q1", "quality", "quality-t1", "same", "single", "a"),
				question("q2", "quality", "quality-t1", "same", "single", "a"));
		Grade grade = Grader.grade(List.of(row(0, "q1", List.of(1)), row(1, "q2", List.of(1))), byId(questions));
		assertEquals(List.of("same"), grade.breakdown().study().getFirst().sectionIds());
		assertEquals(2, grade.breakdown().study().getFirst().missed());
	}

	@Test
	void a_perfect_score_has_no_study_advice() {
		assertTrue(gradeWithScore(50, 50).breakdown().study().isEmpty());
	}

	@Test
	void the_breakdown_names_no_question_and_no_answer() {
		List<BankQuestion> questions = List.of(question("secret-question-id", "quality", "quality-t1", "sec", "multi", "a", "c"));
		Grade grade = Grader.grade(List.of(row(0, "secret-question-id", List.of(1))), byId(questions));
		String json = JSON.writeValueAsString(grade.breakdown());
		assertFalse(json.contains("secret-question-id"));
		assertFalse(json.contains("\"answer"));
		assertFalse(json.matches("(?s).*\"correct\"\\s*:\\s*\\[.*"), "no list of right choices");
	}

	@Test
	void is_correct_agrees_with_the_grade() {
		BankQuestion q = question("q1", "fundamentals", "t", "s", "multi", "a", "c");
		assertTrue(Grader.isCorrect(row(0, "q1", List.of(0, 2)), q));
		assertFalse(Grader.isCorrect(row(0, "q1", List.of(0)), q));
		assertFalse(Grader.isCorrect(row(0, "q1", null), q));
	}
}
