package com.angularlab.server.exam;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.SplittableRandom;
import org.junit.jupiter.api.Test;

class ApportionTests {

	private static LinkedHashMap<String, Integer> weights(Object... pairs) {
		LinkedHashMap<String, Integer> map = new LinkedHashMap<>();
		for (int i = 0; i < pairs.length; i += 2) {
			map.put((String) pairs[i], (Integer) pairs[i + 1]);
		}
		return map;
	}

	@Test
	void todays_topic_counts_give_the_group_quotas() {
		Map<String, Integer> topics = weights("fundamentals", 9, "forms-navigation", 3, "reactivity", 3,
				"services-data", 5, "performance", 4, "quality", 5, "advanced", 5);
		Map<String, Integer> quotas = Apportion.largestRemainder(new LinkedHashMap<>(topics), 50);
		assertEquals(Map.of("fundamentals", 13, "forms-navigation", 5, "reactivity", 5, "services-data", 7,
				"performance", 6, "quality", 7, "advanced", 7), quotas);
	}

	@Test
	void keys_keep_their_order() {
		Map<String, Integer> quotas = Apportion.largestRemainder(weights("z", 1, "a", 1, "m", 1), 3);
		assertEquals(List.of("z", "a", "m"), List.copyOf(quotas.keySet()));
	}

	@Test
	void the_sum_always_equals_the_total() {
		SplittableRandom random = new SplittableRandom(7);
		for (int round = 0; round < 500; round++) {
			LinkedHashMap<String, Integer> input = new LinkedHashMap<>();
			int keys = 1 + random.nextInt(9);
			int sum = 0;
			for (int k = 0; k < keys; k++) {
				int w = random.nextInt(12);
				input.put("k" + k, w);
				sum += w;
			}
			if (sum == 0) {
				continue;
			}
			int total = random.nextInt(120);
			int got = Apportion.largestRemainder(input, total).values().stream().mapToInt(Integer::intValue).sum();
			assertEquals(total, got, "weights " + input + " total " + total);
		}
	}

	@Test
	void a_zero_weight_gets_zero() {
		Map<String, Integer> quotas = Apportion.largestRemainder(weights("a", 5, "none", 0, "b", 3), 50);
		assertEquals(0, quotas.get("none"));
		assertEquals(50, quotas.get("a") + quotas.get("b"));
	}

	@Test
	void equal_remainders_go_to_the_earlier_key() {
		Map<String, Integer> quotas = Apportion.largestRemainder(weights("a", 1, "b", 1, "c", 1), 2);
		assertEquals(Map.of("a", 1, "b", 1, "c", 0), quotas);
	}

	@Test
	void an_exact_split_is_left_alone() {
		assertEquals(Map.of("a", 20, "b", 30), Apportion.largestRemainder(weights("a", 2, "b", 3), 50));
	}

	@Test
	void the_exam_rules_agree_with_each_other() {
		assertEquals(ExamRules.QUESTIONS, ExamRules.DIFFICULTY_SPLIT.values().stream().mapToInt(Integer::intValue).sum());
		assertEquals(50, ExamRules.QUESTIONS);
		assertEquals(75, ExamRules.MINUTES);
		assertEquals(70, ExamRules.PASS_PERCENT);
		assertEquals(90, ExamRules.DISTINCTION_PERCENT);
		assertEquals(15, ExamRules.GRACE.toSeconds());
		assertEquals(350, ExamRules.MIN_BANK);
		assertEquals(List.of("medium", "hard", "very-hard"), ExamRules.DIFFICULTIES);
		assertEquals(7, ExamRules.GROUP_ORDER.size());
	}
}
