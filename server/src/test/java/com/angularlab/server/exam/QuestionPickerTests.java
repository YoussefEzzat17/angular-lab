package com.angularlab.server.exam;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Instant;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.SplittableRandom;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.junit.jupiter.api.Test;

class QuestionPickerTests {

	private static final Map<String, Integer> TOPICS = ExamFixtures.TOPICS_PER_GROUP;
	private static final Instant BASE = Instant.parse("2026-01-01T00:00:00Z");

	private static List<BankQuestion> pick(List<BankQuestion> bank, Map<String, Instant> seen, long seed) {
		return QuestionPicker.pick(bank, TOPICS, seen, new SplittableRandom(seed));
	}

	private static Map<String, Long> count(List<BankQuestion> picked, Function<BankQuestion, String> by) {
		return picked.stream().collect(Collectors.groupingBy(by, Collectors.counting()));
	}

	@Test
	void picks_fifty_with_group_quotas() {
		List<BankQuestion> picked = pick(ExamFixtures.bankInMemory(100), Map.of(), 42);
		assertEquals(50, picked.size());
		Map<String, Long> groups = count(picked, BankQuestion::groupId);
		assertEquals(Map.of("fundamentals", 13L, "forms-navigation", 5L, "reactivity", 5L, "services-data", 7L,
				"performance", 6L, "quality", 7L, "advanced", 7L), groups);
	}

	@Test
	void picks_difficulty_split() {
		List<BankQuestion> picked = pick(ExamFixtures.bankInMemory(100), Map.of(), 42);
		assertEquals(Map.of("medium", 20L, "hard", 20L, "very-hard", 10L), count(picked, BankQuestion::difficulty));
	}

	@Test
	void prefers_unseen() {
		List<BankQuestion> bank = ExamFixtures.bankInMemory(100);
		Map<String, Instant> seen = new HashMap<>();
		List<String> seenIds = bank.stream()
				.filter(q -> q.groupId().equals("fundamentals") && q.difficulty().equals("hard"))
				.limit(60).map(BankQuestion::id).toList();
		seenIds.forEach(id -> seen.put(id, BASE));
		for (long seed = 1; seed <= 20; seed++) {
			List<BankQuestion> picked = pick(bank, seen, seed);
			assertTrue(picked.stream().noneMatch(q -> seen.containsKey(q.id())), "seed " + seed);
		}
	}

	@Test
	void falls_back_to_least_recently_seen() {
		List<BankQuestion> bank = ExamFixtures.bankInMemory(30);
		Map<String, Instant> seen = new HashMap<>();
		List<BankQuestion> cell = bank.stream()
				.filter(q -> q.groupId().equals("reactivity") && q.difficulty().equals("medium")).toList();
		for (int i = 0; i < cell.size(); i++) {
			seen.put(cell.get(i).id(), BASE.plusSeconds(60L * i));
		}
		List<BankQuestion> picked = pick(bank, seen, 5);
		List<String> fromCell = picked.stream()
				.filter(q -> q.groupId().equals("reactivity") && q.difficulty().equals("medium"))
				.map(BankQuestion::id).sorted().toList();
		assertTrue(fromCell.size() > 0);
		// The oldest ones, whatever the random order: ids were seen in list order, so the first k of the cell.
		List<String> oldest = cell.stream().limit(fromCell.size()).map(BankQuestion::id).sorted().toList();
		assertEquals(oldest, fromCell);
	}

	@Test
	void borrows_a_neighbour_difficulty_when_a_cell_is_empty() {
		List<BankQuestion> bank = ExamFixtures.bankInMemory(40).stream()
				.filter(q -> !(q.groupId().equals("advanced") && q.difficulty().equals("very-hard"))).toList();
		List<BankQuestion> picked = pick(bank, Map.of(), 42);
		assertEquals(50, picked.size());
		assertEquals(7L, count(picked, BankQuestion::groupId).get("advanced"));
		assertEquals(0L, picked.stream().filter(q -> q.groupId().equals("advanced") && q.difficulty().equals("very-hard")).count());
	}

	@Test
	void borrows_from_another_group_when_a_whole_group_is_missing() {
		List<BankQuestion> bank = ExamFixtures.bankInMemory(40).stream()
				.filter(q -> !q.groupId().equals("quality")).toList();
		List<BankQuestion> picked = pick(bank, Map.of(), 42);
		assertEquals(50, picked.size());
		assertEquals(0L, picked.stream().filter(q -> q.groupId().equals("quality")).count());
	}

	@Test
	void spreads_topics() {
		for (long seed = 1; seed <= 30; seed++) {
			List<BankQuestion> picked = pick(ExamFixtures.bankInMemory(100), Map.of(), seed);
			long most = count(picked, BankQuestion::topicId).values().stream().mapToLong(Long::longValue).max().orElseThrow();
			assertTrue(most <= 3, "seed " + seed + " picked one topic " + most + " times");
		}
	}

	@Test
	void no_duplicates() {
		for (long seed = 1; seed <= 20; seed++) {
			List<BankQuestion> picked = pick(ExamFixtures.bankInMemory(5), Map.of(), seed);
			Set<String> ids = new HashSet<>(picked.stream().map(BankQuestion::id).toList());
			assertEquals(picked.size(), ids.size());
		}
	}

	@Test
	void same_seed_same_pick_and_a_different_seed_differs() {
		List<BankQuestion> bank = ExamFixtures.bankInMemory(100);
		List<String> first = pick(bank, Map.of(), 42).stream().map(BankQuestion::id).toList();
		assertEquals(first, pick(bank, Map.of(), 42).stream().map(BankQuestion::id).toList());
		assertNotEquals(first, pick(bank, Map.of(), 43).stream().map(BankQuestion::id).toList());
	}

	@Test
	void a_small_bank_gives_what_it_has() {
		List<BankQuestion> bank = ExamFixtures.bankInMemory(1);
		assertEquals(21, pick(bank, Map.of(), 1).size());
	}
}
