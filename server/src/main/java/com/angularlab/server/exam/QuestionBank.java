package com.angularlab.server.exam;

import java.sql.Array;
import java.sql.SQLException;
import java.time.Instant;
import java.util.Arrays;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;
import tools.jackson.databind.json.JsonMapper;

/** Reads the exam questions from Neon. Retired questions (removed from the bank's files) are never offered. */
@Component
public class QuestionBank {

    private final JdbcClient jdbc;
    private final JsonMapper json;

    public QuestionBank(JdbcClient jdbc, JsonMapper json) {
        this.jdbc = jdbc;
        this.json = json;
    }

    /** Every question that can appear in an exam now, with its correct answers. */
    public List<BankQuestion> active() {
        return jdbc.sql("""
                        SELECT id, topic_id, group_id, section_id, difficulty, type, content::text, correct
                        FROM exam_questions WHERE NOT retired ORDER BY id""")
                .query((rs, n) -> new BankQuestion(rs.getString("id"), rs.getString("topic_id"), rs.getString("group_id"),
                        rs.getString("section_id"), rs.getString("difficulty"), rs.getString("type"),
                        json.readTree(rs.getString(7)), texts(rs.getArray("correct"))))
                .list();
    }

    /** The given questions whether or not they are retired: an attempt must be gradable after its question leaves the bank. */
    public Map<String, BankQuestion> byIds(java.util.Collection<String> ids) {
        Map<String, BankQuestion> found = new HashMap<>();
        if (ids.isEmpty()) {
            return found;
        }
        jdbc.sql("""
                        SELECT id, topic_id, group_id, section_id, difficulty, type, content::text, correct
                        FROM exam_questions WHERE id IN (:ids)""")
                .param("ids", ids)
                .query((rs, n) -> new BankQuestion(rs.getString("id"), rs.getString("topic_id"), rs.getString("group_id"),
                        rs.getString("section_id"), rs.getString("difficulty"), rs.getString("type"),
                        json.readTree(rs.getString(7)), texts(rs.getArray("correct"))))
                .list().forEach(q -> found.put(q.id(), q));
        return found;
    }

    /** Distinct topics that have an active question, per group, in the course's group order (0 when a group has none). */
    public Map<String, Integer> topicsPerGroup() {
        Map<String, Integer> found = new HashMap<>();
        jdbc.sql("SELECT group_id, count(DISTINCT topic_id) FROM exam_questions WHERE NOT retired GROUP BY group_id")
                .query((rs, n) -> {
                    found.put(rs.getString(1), rs.getInt(2));
                    return null;
                }).list();
        Map<String, Integer> result = new LinkedHashMap<>();
        ExamRules.GROUP_ORDER.forEach(group -> result.put(group, found.getOrDefault(group, 0)));
        return result;
    }

    /** The exam opens with enough questions and every group and difficulty covered. */
    public boolean ready() {
        int total = jdbc.sql("SELECT count(*) FROM exam_questions WHERE NOT retired").query(Integer.class).single();
        if (total < ExamRules.MIN_BANK) {
            return false;
        }
        int cells = jdbc.sql("""
                        SELECT count(*) FROM (SELECT DISTINCT group_id, difficulty FROM exam_questions
                        WHERE NOT retired AND group_id IN (:groups) AND difficulty IN (:difficulties)) c""")
                .param("groups", ExamRules.GROUP_ORDER).param("difficulties", ExamRules.DIFFICULTIES)
                .query(Integer.class).single();
        return cells == ExamRules.GROUP_ORDER.size() * ExamRules.DIFFICULTIES.size();
    }

    /** Question id to the latest time this learner started an attempt that contained it. */
    public Map<String, Instant> seenBy(UUID userId) {
        Map<String, Instant> seen = new HashMap<>();
        jdbc.sql("""
                        SELECT aq.question_id, max(a.started_at)
                        FROM exam_attempt_questions aq JOIN exam_attempts a ON a.id = aq.attempt_id
                        WHERE a.user_id = :u GROUP BY aq.question_id""")
                .param("u", userId)
                .query((rs, n) -> {
                    seen.put(rs.getString(1), rs.getTimestamp(2).toInstant());
                    return null;
                }).list();
        return seen;
    }

    private static List<String> texts(Array array) throws SQLException {
        return Arrays.asList((String[]) array.getArray());
    }
}
