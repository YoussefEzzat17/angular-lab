package com.angularlab.server.exam;

import com.angularlab.server.exam.ExamDtos.AttemptView;
import com.angularlab.server.exam.ExamDtos.Breakdown;
import com.angularlab.server.exam.ExamDtos.CertificateSummary;
import com.angularlab.server.exam.CooldownPolicy.GradedAttempt;
import com.angularlab.server.exam.ExamDtos.Grade;
import com.angularlab.server.exam.ExamDtos.LastResult;
import com.angularlab.server.exam.ExamDtos.OpenAttempt;
import com.angularlab.server.exam.ExamDtos.LocalizedView;
import com.angularlab.server.exam.ExamDtos.QuestionView;
import com.angularlab.server.exam.ExamDtos.ResultView;
import com.angularlab.server.exam.ExamDtos.Rules;
import com.angularlab.server.exam.ExamDtos.StatusView;
import com.angularlab.server.exam.Grader.AttemptRow;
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
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.random.RandomGenerator;
import java.util.regex.Pattern;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;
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

    private static final Logger log = LoggerFactory.getLogger(ExamService.class);

    private final JdbcClient jdbc;
    private final JsonMapper json;
    private final QuestionBank bank;
    private final CertificateService certificates;
    private final TransactionTemplate transaction;
    private final RandomGenerator random = RandomGenerator.getDefault();

    /**
     * Whether an attempt may still be open, so the sweep can skip the database (and let Neon suspend) while nobody is
     * taking the exam. It starts true so attempts left open before a restart are still graded. One server instance only.
     */
    private final AtomicBoolean mayHaveOpenAttempts = new AtomicBoolean(true);

    public ExamService(JdbcClient jdbc, JsonMapper json, QuestionBank bank, CertificateService certificates,
                       PlatformTransactionManager transactions) {
        this.jdbc = jdbc;
        this.json = json;
        this.bank = bank;
        this.certificates = certificates;
        this.transaction = new TransactionTemplate(transactions);
    }

    /**
     * Opens an attempt: picks the questions, shuffles every question's choices and fixes the deadline. An earlier attempt
     * that ran out of time unseen is graded first, in a transaction of its own, so grading it survives even when the new
     * attempt is then refused (a retake wait, say).
     */
    public AttemptView start(UUID userId, String confirmedName) {
        String holder = holderName(confirmedName);
        openAttemptId(userId).ifPresent(id -> transaction.executeWithoutResult(status -> gradeIfExpired(userId, id)));
        AttemptView view = transaction.execute(status -> open(userId, holder));
        // Set after the commit: the sweep clears the flag before it looks, so it either sees this row or sees the flag.
        mayHaveOpenAttempts.set(true);
        return view;
    }

    boolean mayHaveOpenAttempts() {
        return mayHaveOpenAttempts.get();
    }

    private AttemptView open(UUID userId, String holder) {
        openAttemptId(userId).ifPresent(id -> {
            throw openAttempt(id);
        });
        if (holdsDistinction(userId)) {
            throw new ExamException(HttpStatus.CONFLICT, "has_distinction");
        }
        cooldownUntil(userId).ifPresent(until -> {
            throw new ExamException(HttpStatus.CONFLICT, "cooldown", Map.of("cooldownUntil", until.toString()));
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

    /**
     * The attempt as the page needs it to resume: same questions, same order, the answers saved so far. An attempt past its
     * deadline and grace period is graded here, and the caller is told it is graded.
     */
    @Transactional(noRollbackFor = ExamException.class)
    public AttemptView view(UUID userId, UUID attemptId) {
        AttemptState attempt = settleIfExpired(userId, attemptId);
        if (attempt.graded()) {
            throw graded(attemptId);
        }
        return buildView(attemptId, attempt.deadline(), Instant.now());
    }

    /** Everything the exam page needs. An attempt that ran out of time unseen is graded first, so the page is right. */
    @Transactional
    public StatusView status(UUID userId) {
        openAttemptId(userId).ifPresent(id -> gradeIfExpired(userId, id));
        boolean available = bank.ready();

        OpenAttempt open = jdbc.sql("SELECT id, deadline FROM exam_attempts WHERE user_id = :u AND status = 'in_progress'")
                .param("u", userId)
                .query((rs, n) -> new OpenAttempt(rs.getObject(1, UUID.class), rs.getTimestamp(2).toInstant()))
                .optional().orElse(null);
        LastResult last = jdbc.sql("""
                        SELECT id, percent, passed, submitted_at FROM exam_attempts
                        WHERE user_id = :u AND status = 'graded' ORDER BY submitted_at DESC LIMIT 1""")
                .param("u", userId)
                .query((rs, n) -> new LastResult(rs.getObject(1, UUID.class), rs.getInt(2), rs.getBoolean(3),
                        rs.getTimestamp(4).toInstant()))
                .optional().orElse(null);
        List<CertificateSummary> certificates = jdbc.sql(
                        "SELECT id, percent, distinction, issued_at FROM certificates WHERE user_id = :u ORDER BY issued_at")
                .param("u", userId)
                .query((rs, n) -> new CertificateSummary(rs.getString(1), rs.getInt(2), rs.getBoolean(3),
                        rs.getTimestamp(4).toInstant()))
                .list();

        Instant cooldown = cooldownUntil(userId).orElse(null);
        boolean canStart = available && open == null && cooldown == null && certificates.stream().noneMatch(CertificateSummary::distinction);
        return new StatusView(available, canStart, cooldown, open, last, certificates, Instant.now(),
                new Rules(ExamRules.QUESTIONS, ExamRules.MINUTES, ExamRules.PASS_PERCENT, ExamRules.DISTINCTION_PERCENT));
    }

    /** The end of the learner's retake wait, if one is still running. */
    private Optional<Instant> cooldownUntil(UUID userId) {
        List<GradedAttempt> graded = jdbc.sql("""
                        SELECT submitted_at, passed FROM exam_attempts
                        WHERE user_id = :u AND status = 'graded' ORDER BY submitted_at DESC""")
                .param("u", userId)
                .query((rs, n) -> new GradedAttempt(rs.getTimestamp(1).toInstant(), rs.getBoolean(2))).list();
        return CooldownPolicy.nextStart(graded).filter(until -> until.isAfter(Instant.now()));
    }

    private boolean holdsDistinction(UUID userId) {
        return jdbc.sql("SELECT EXISTS (SELECT 1 FROM certificates WHERE user_id = :u AND distinction)")
                .param("u", userId).query(Boolean.class).single();
    }

    /** Finishes the attempt now. Calling it again returns the same result. */
    @Transactional
    public ResultView submit(UUID userId, UUID attemptId) {
        AttemptState attempt = attempt(userId, attemptId, " FOR UPDATE");
        if (!attempt.graded()) {
            grade(userId, attemptId, attempt.holderName());
        }
        return resultOf(userId, attemptId);
    }

    /** The result of a graded attempt. Open attempts have none yet (409), unless they have run out of time. */
    @Transactional(noRollbackFor = ExamException.class)
    public ResultView result(UUID userId, UUID attemptId) {
        AttemptState attempt = settleIfExpired(userId, attemptId);
        if (!attempt.graded()) {
            throw new ExamException(HttpStatus.CONFLICT, "in_progress", Map.of("attemptId", attemptId.toString()));
        }
        return resultOf(userId, attemptId);
    }

    /**
     * Grades every attempt whose deadline and grace period have passed without the learner submitting, so their retake
     * wait and certificate are right even if they never come back. Each attempt is its own transaction, so one bad row
     * cannot hold up the rest. Returns how many were graded. When no attempt can be open it does not touch the database.
     */
    @Scheduled(fixedDelayString = "${app.exam.expiry-sweep:PT5M}", initialDelayString = "${app.exam.expiry-sweep:PT5M}")
    public int gradeExpired() {
        if (!mayHaveOpenAttempts.getAndSet(false)) {
            return 0;
        }
        record Open(UUID id, UUID userId, boolean expired) {
        }
        List<Open> open = jdbc.sql("SELECT id, user_id, deadline < :cutoff FROM exam_attempts WHERE status = 'in_progress'")
                .param("cutoff", Timestamp.from(Instant.now().minus(ExamRules.GRACE)))
                .query((rs, n) -> new Open(rs.getObject(1, UUID.class), rs.getObject(2, UUID.class), rs.getBoolean(3)))
                .list();
        int graded = 0;
        for (Open attempt : open) {
            if (!attempt.expired()) {
                mayHaveOpenAttempts.set(true);
                continue;
            }
            try {
                if (Boolean.TRUE.equals(transaction.execute(status -> gradeIfExpired(attempt.userId(), attempt.id())))) {
                    graded++;
                }
            } catch (RuntimeException failure) {
                mayHaveOpenAttempts.set(true);
                log.error("Could not grade the expired exam attempt {}", attempt.id(), failure);
            }
        }
        return graded;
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
        if (attempt.expired()) {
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

    private record AttemptState(String status, Instant deadline, String holderName) {
        boolean graded() {
            return status.equals("graded");
        }

        /** Past the deadline and the grace period for late saves: nothing more can be saved. */
        boolean expired() {
            return Instant.now().isAfter(deadline.plus(ExamRules.GRACE));
        }
    }

    /** The caller's attempt, or 404 whether it is missing or someone else's. `lock` is "" or a row-lock clause. */
    private AttemptState attempt(UUID userId, UUID attemptId, String lock) {
        return jdbc.sql("SELECT status, deadline, holder_name FROM exam_attempts WHERE id = :id AND user_id = :u" + lock)
                .param("id", attemptId).param("u", userId)
                .query((rs, n) -> new AttemptState(rs.getString(1), rs.getTimestamp(2).toInstant(), rs.getString(3)))
                .optional().orElseThrow(ExamException::notFound);
    }

    /** Grades the attempt if it is open and out of time, and returns its state afterwards. */
    private AttemptState settleIfExpired(UUID userId, UUID attemptId) {
        AttemptState attempt = attempt(userId, attemptId, "");
        if (!attempt.graded() && attempt.expired()) {
            gradeIfExpired(userId, attemptId);
            attempt = attempt(userId, attemptId, "");
        }
        return attempt;
    }

    /** Under the row lock, grades an open attempt that is out of time. True when this call did the grading. */
    private boolean gradeIfExpired(UUID userId, UUID attemptId) {
        AttemptState attempt = attempt(userId, attemptId, " FOR UPDATE");
        if (attempt.graded() || !attempt.expired()) {
            return false;
        }
        grade(userId, attemptId, attempt.holderName());
        return true;
    }

    /** Grades an open attempt (the caller holds its row lock): scores it, marks it graded and issues any certificate. */
    private void grade(UUID userId, UUID attemptId, String holderName) {
        List<AttemptRow> rows = jdbc.sql("""
                        SELECT position, question_id, choice_order, answer FROM exam_attempt_questions
                        WHERE attempt_id = :a ORDER BY position""")
                .param("a", attemptId)
                .query((rs, n) -> new AttemptRow(rs.getInt(1), rs.getString(2), texts(rs.getArray(3)), numbers(rs.getArray(4))))
                .list();
        Map<String, BankQuestion> questions = bank.byIds(rows.stream().map(AttemptRow::questionId).distinct().toList());
        Grade grade = Grader.grade(rows, questions);

        // One statement for every question, not one per question.
        String positions = rows.stream().map(row -> String.valueOf(row.position()))
                .collect(java.util.stream.Collectors.joining(",", "{", "}"));
        String correct = rows.stream().map(row -> Grader.isCorrect(row, questions.get(row.questionId())) ? "t" : "f")
                .collect(java.util.stream.Collectors.joining(",", "{", "}"));
        jdbc.sql("""
                        UPDATE exam_attempt_questions q SET is_correct = v.c
                        FROM unnest(CAST(:positions AS integer[]), CAST(:correct AS boolean[])) AS v(p, c)
                        WHERE q.attempt_id = :a AND q.position = v.p""")
                .param("positions", positions).param("correct", correct).param("a", attemptId).update();
        jdbc.sql("""
                        UPDATE exam_attempts SET status = 'graded', submitted_at = :now, correct_count = :correct,
                            percent = :percent, passed = :passed, distinction = :distinction,
                            breakdown = CAST(:breakdown AS jsonb)
                        WHERE id = :a""")
                .param("now", Timestamp.from(Instant.now().truncatedTo(ChronoUnit.MICROS)))
                .param("correct", grade.correctCount()).param("percent", grade.percent()).param("passed", grade.passed())
                .param("distinction", grade.distinction()).param("breakdown", json.writeValueAsString(grade.breakdown()))
                .param("a", attemptId).update();
        // In the same transaction, so a pass and its certificate appear together or not at all.
        certificates.issueIfEarned(userId, attemptId, grade, holderName);
    }

    /** The stored result of a graded attempt. */
    private ResultView resultOf(UUID userId, UUID attemptId) {
        return jdbc.sql("""
                        SELECT percent, correct_count, total, passed, distinction, breakdown::text, submitted_at
                        FROM exam_attempts WHERE id = :a""")
                .param("a", attemptId)
                .query((rs, n) -> new ResultView(attemptId, rs.getInt(1), rs.getInt(2), rs.getInt(3), rs.getBoolean(4),
                        rs.getBoolean(5), json.readValue(rs.getString(6), Breakdown.class),
                        rs.getTimestamp(7).toInstant(), nextAttemptAt(userId, attemptId),
                        rs.getBoolean(4) ? certificateFor(userId, attemptId) : null, Instant.now()))
                .single();
    }

    /** When a retake becomes possible: only for the learner's newest graded attempt, and only while the wait lasts. */
    private Instant nextAttemptAt(UUID userId, UUID attemptId) {
        boolean newest = jdbc.sql("""
                        SELECT id = :a FROM exam_attempts WHERE user_id = :u AND status = 'graded'
                        ORDER BY submitted_at DESC LIMIT 1""")
                .param("a", attemptId).param("u", userId).query(Boolean.class).optional().orElse(false);
        return newest ? cooldownUntil(userId).orElse(null) : null;
    }

    /**
     * The certificate to show on a passing result: the one this attempt earned or, when it earned none (a second plain
     * pass), the learner's latest, so "View certificate" always has somewhere to go.
     */
    private String certificateFor(UUID userId, UUID attemptId) {
        return jdbc.sql("""
                        SELECT id FROM certificates WHERE user_id = :u
                        ORDER BY (attempt_id = :a) DESC, issued_at DESC LIMIT 1""")
                .param("u", userId).param("a", attemptId).query(String.class).optional().orElse(null);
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
