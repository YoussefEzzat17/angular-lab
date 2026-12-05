package com.angularlab.server.exam;

import com.angularlab.server.exam.ExamDtos.AttemptView;
import com.angularlab.server.exam.ExamDtos.LocalizedView;
import com.angularlab.server.exam.ExamDtos.QuestionView;
import java.sql.Array;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.time.Duration;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.random.RandomGenerator;
import java.util.regex.Pattern;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/**
 * Every statement is scoped by the user id from the session. An attempt that is not the caller's is reported as missing
 * (404), never as forbidden, so ids reveal nothing. The server owns the deadline and the shuffle; the browser only ever
 * learns positions.
 */
@Service
public class ExamService {

    /** Latin letters, then letters, spaces, apostrophes, dots and hyphens: 2 to 60 characters in all. */
    private static final Pattern HOLDER_NAME = Pattern.compile("^[\\p{IsLatin}][\\p{IsLatin} .'\\-]{1,59}$");

    private final JdbcClient jdbc;
    private final JsonMapper json;
    private final QuestionBank bank;
    private final RandomGenerator random = RandomGenerator.getDefault();

    public ExamService(JdbcClient jdbc, JsonMapper json, QuestionBank bank) {
        this.jdbc = jdbc;
        this.json = json;
        this.bank = bank;
    }

    /** Opens an attempt: picks the questions, shuffles every question's choices and fixes the deadline. */
    @Transactional
    public AttemptView start(UUID userId, String confirmedName) {
        String holder = holderName(confirmedName);
        openAttemptId(userId).ifPresent(id -> {
            throw openAttempt(id);
        });
        if (!bank.ready()) {
            throw new ExamException(HttpStatus.SERVICE_UNAVAILABLE, "bank_not_ready");
        }

        // Microsecond precision, so the deadline we return equals the one the database stores and a resume matches.
        Instant now = Instant.now().truncatedTo(ChronoUnit.MICROS);
        Instant deadline = now.plus(Duration.ofMinutes(ExamRules.MINUTES));

        // ON CONFLICT DO NOTHING (rather than catching the unique violation) keeps the transaction usable, so a double
        // click or a second tab finds the first attempt and gets a clean 409 instead of an error.
        Optional<UUID> created = jdbc.sql("""
                        INSERT INTO exam_attempts (user_id, holder_name, started_at, deadline, status, total)
                        VALUES (:u, :name, :started, :deadline, 'in_progress', :total)
                        ON CONFLICT DO NOTHING RETURNING id""")
                .param("u", userId).param("name", holder).param("started", Timestamp.from(now))
                .param("deadline", Timestamp.from(deadline)).param("total", ExamRules.QUESTIONS)
                .query(UUID.class).optional();
        UUID attemptId = created.orElseThrow(() -> openAttemptId(userId).map(ExamService::openAttempt)
                .orElseGet(() -> new ExamException(HttpStatus.CONFLICT, "open_attempt")));

        List<BankQuestion> picked = QuestionPicker.pick(bank.active(), bank.topicsPerGroup(), bank.seenBy(userId), random);
        if (picked.size() < ExamRules.QUESTIONS) {
            throw new ExamException(HttpStatus.SERVICE_UNAVAILABLE, "bank_not_ready");
        }
        for (int position = 0; position < picked.size(); position++) {
            BankQuestion question = picked.get(position);
            List<String> order = new ArrayList<>(question.choiceIds());
            Collections.shuffle(order, random);
            jdbc.sql("""
                            INSERT INTO exam_attempt_questions (attempt_id, position, question_id, choice_order)
                            VALUES (:a, :p, :q, CAST(:order AS text[]))""")
                    .param("a", attemptId).param("p", position).param("q", question.id())
                    .param("order", textArray(order)).update();
        }
        return buildView(attemptId, deadline, now);
    }

    /** The attempt as the page needs it to resume: same questions, same order, the answers saved so far. */
    @Transactional(readOnly = true)
    public AttemptView view(UUID userId, UUID attemptId) {
        AttemptState attempt = attempt(userId, attemptId, "");
        if (attempt.graded()) {
            throw graded(attemptId);
        }
        return buildView(attemptId, attempt.deadline(), Instant.now());
    }

    /**
     * Stores one answer. It is accepted until the deadline plus the grace period (network delays, the free server waking
     * up), and only while the attempt is still open. Positions are into the order the attempt showed.
     */
    @Transactional
    public void saveAnswer(UUID userId, UUID attemptId, int position, List<Integer> choices) {
        // FOR SHARE: grading locks the same row, so a save and a submit never interleave.
        AttemptState attempt = attempt(userId, attemptId, " FOR SHARE");
        if (attempt.graded()) {
            throw graded(attemptId);
        }
        if (Instant.now().isAfter(attempt.deadline().plus(ExamRules.GRACE))) {
            throw new ExamException(HttpStatus.CONFLICT, "expired", Map.of("attemptId", attemptId.toString()));
        }

        record Slot(int choiceCount, String type) {
        }
        Slot slot = jdbc.sql("""
                        SELECT cardinality(aq.choice_order), q.type
                        FROM exam_attempt_questions aq JOIN exam_questions q ON q.id = aq.question_id
                        WHERE aq.attempt_id = :a AND aq.position = :p""")
                .param("a", attemptId).param("p", position)
                .query((rs, n) -> new Slot(rs.getInt(1), rs.getString(2))).optional()
                .orElseThrow(() -> new ExamException(HttpStatus.BAD_REQUEST, "invalid_position"));

        List<Integer> picked = choices.stream().filter(java.util.Objects::nonNull).distinct().sorted().toList();
        boolean repeated = picked.size() != choices.size();
        boolean outOfRange = picked.stream().anyMatch(index -> index < 0 || index >= slot.choiceCount());
        boolean tooMany = !slot.type().equals("multi") && picked.size() > 1;
        if (repeated || outOfRange || tooMany) {
            throw new ExamException(HttpStatus.BAD_REQUEST, "invalid_choices");
        }

        if (picked.isEmpty()) {
            jdbc.sql("UPDATE exam_attempt_questions SET answer = NULL, answered_at = NULL WHERE attempt_id = :a AND position = :p")
                    .param("a", attemptId).param("p", position).update();
        } else {
            jdbc.sql("""
                            UPDATE exam_attempt_questions SET answer = CAST(:answer AS integer[]), answered_at = now()
                            WHERE attempt_id = :a AND position = :p""")
                    .param("a", attemptId).param("p", position)
                    .param("answer", "{" + picked.stream().map(String::valueOf).collect(java.util.stream.Collectors.joining(",")) + "}")
                    .update();
        }
    }

    private record AttemptState(String status, Instant deadline) {
        boolean graded() {
            return status.equals("graded");
        }
    }

    /** The caller's attempt, or 404 whether it is missing or someone else's. `lock` is "" or a row-lock clause. */
    private AttemptState attempt(UUID userId, UUID attemptId, String lock) {
        return jdbc.sql("SELECT status, deadline FROM exam_attempts WHERE id = :id AND user_id = :u" + lock)
                .param("id", attemptId).param("u", userId)
                .query((rs, n) -> new AttemptState(rs.getString(1), rs.getTimestamp(2).toInstant()))
                .optional().orElseThrow(ExamException::notFound);
    }

    private static ExamException graded(UUID attemptId) {
        return new ExamException(HttpStatus.CONFLICT, "graded", Map.of("attemptId", attemptId.toString()));
    }

    private AttemptView buildView(UUID attemptId, Instant deadline, Instant now) {
        record Row(int position, String type, String topicId, String content, List<String> order, List<Integer> answer) {
        }
        List<Row> rows = jdbc.sql("""
                        SELECT aq.position, q.type, q.topic_id, q.content::text, aq.choice_order, aq.answer
                        FROM exam_attempt_questions aq JOIN exam_questions q ON q.id = aq.question_id
                        WHERE aq.attempt_id = :a ORDER BY aq.position""")
                .param("a", attemptId)
                .query((rs, n) -> new Row(rs.getInt(1), rs.getString(2), rs.getString(3), rs.getString(4),
                        texts(rs.getArray(5)), numbers(rs.getArray(6))))
                .list();

        List<QuestionView> questions = new ArrayList<>();
        Map<Integer, List<Integer>> answers = new LinkedHashMap<>();
        for (Row row : rows) {
            JsonNode content = json.readTree(row.content());
            JsonNode code = content.path("code");
            questions.add(new QuestionView(row.position(), row.type(), row.type().equals("multi"), row.topicId(),
                    code.isString() ? code.stringValue() : null,
                    localized(content.path("en"), row.order()), localized(content.path("ar"), row.order())));
            if (row.answer() != null) {
                answers.put(row.position(), row.answer());
            }
        }
        return new AttemptView(attemptId, deadline, now, questions, answers);
    }

    /** The prompt and the choice texts, laid out in the order this attempt shows them. */
    private static LocalizedView localized(JsonNode language, List<String> order) {
        List<String> choices = new ArrayList<>();
        for (String id : order) {
            choices.add(language.path("choices").path(id).stringValue());
        }
        return new LocalizedView(language.path("prompt").stringValue(), choices);
    }

    private Optional<UUID> openAttemptId(UUID userId) {
        return jdbc.sql("SELECT id FROM exam_attempts WHERE user_id = :u AND status = 'in_progress'")
                .param("u", userId).query(UUID.class).optional();
    }

    private static ExamException openAttempt(UUID attemptId) {
        return new ExamException(HttpStatus.CONFLICT, "open_attempt", Map.of("attemptId", attemptId.toString()));
    }

    private static String holderName(String confirmedName) {
        String name = confirmedName == null ? "" : confirmedName.trim();
        if (!HOLDER_NAME.matcher(name).matches()) {
            throw new ExamException(HttpStatus.BAD_REQUEST, "invalid_name");
        }
        return name;
    }

    /** A Postgres array literal. Choice ids are single letters a to e, so nothing needs quoting. */
    private static String textArray(List<String> values) {
        return "{" + String.join(",", values) + "}";
    }

    private static List<String> texts(Array array) throws SQLException {
        return Arrays.asList((String[]) array.getArray());
    }

    private static List<Integer> numbers(Array array) throws SQLException {
        return array == null ? null : Arrays.asList((Integer[]) array.getArray());
    }
}
