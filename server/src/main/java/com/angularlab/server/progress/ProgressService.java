package com.angularlab.server.progress;

import com.angularlab.server.progress.ProgressDtos.BookmarkDto;
import com.angularlab.server.progress.ProgressDtos.MergeRequest;
import com.angularlab.server.progress.ProgressDtos.QuizAttemptDto;
import com.angularlab.server.progress.ProgressDtos.ReviewItemDto;
import com.angularlab.server.progress.ProgressDtos.Snapshot;
import com.angularlab.server.progress.ProgressDtos.StudyPlanDto;
import com.angularlab.server.progress.ProgressDtos.TopicProgressDto;
import java.sql.Timestamp;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.JacksonException;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;

/**
 * Every statement here is scoped by the user id passed in, which always comes from the session and never from the request.
 * Writes are upserts that only ever move state forward (earliest completion, highest score, union of sections), so
 * repeating a request, retrying after a failure or merging the same local data twice gives the same result.
 */
@Service
public class ProgressService {

    private static final int ATTEMPTS_RETURNED_PER_TOPIC = 5;
    private static final TypeReference<Map<String, Object>> DETAILS = new TypeReference<>() {
    };

    private final JdbcClient jdbc;
    private final JsonMapper json;

    public ProgressService(JdbcClient jdbc, JsonMapper json) {
        this.jdbc = jdbc;
        this.json = json;
    }

    @Transactional(readOnly = true)
    public Snapshot snapshot(UUID userId) {
        Map<String, TopicProgressDto> topics = new LinkedHashMap<>();
        Map<String, List<String>> sections = new LinkedHashMap<>();
        jdbc.sql("SELECT topic_id, section_id FROM section_completions WHERE user_id = :u ORDER BY completed_at, section_id")
                .param("u", userId)
                .query((rs, n) -> Map.entry(rs.getString(1), rs.getString(2)))
                .list()
                .forEach(e -> sections.computeIfAbsent(e.getKey(), k -> new ArrayList<>()).add(e.getValue()));

        Map<String, List<QuizAttemptDto>> attempts = new LinkedHashMap<>();
        jdbc.sql("""
                        SELECT id, topic_id, bank_version, submitted_at, score, total, passed, details::text
                        FROM (SELECT *, row_number() OVER (PARTITION BY topic_id ORDER BY submitted_at DESC) AS rn
                              FROM quiz_attempts WHERE user_id = :u) q
                        WHERE rn <= :limit ORDER BY submitted_at""")
                .param("u", userId).param("limit", ATTEMPTS_RETURNED_PER_TOPIC)
                .query((rs, n) -> readAttempt(rs.getString(1), rs.getString(2), rs.getInt(3), rs.getTimestamp(4),
                        rs.getInt(5), rs.getInt(6), rs.getBoolean(7), rs.getString(8)))
                .list()
                .forEach(a -> attempts.computeIfAbsent(a.topicId(), k -> new ArrayList<>()).add(a));

        jdbc.sql("""
                        SELECT topic_id, first_visited_at, last_visited_at, last_section_id, completed_at, completed_via, best_score
                        FROM topic_progress WHERE user_id = :u""")
                .param("u", userId)
                .query((rs, n) -> {
                    String topicId = rs.getString("topic_id");
                    return Map.entry(topicId, new TopicProgressDto(
                            instant(rs.getTimestamp("first_visited_at")), instant(rs.getTimestamp("last_visited_at")),
                            sections.getOrDefault(topicId, List.of()), rs.getString("last_section_id"),
                            instant(rs.getTimestamp("completed_at")), rs.getString("completed_via"),
                            (Integer) rs.getObject("best_score"), attempts.getOrDefault(topicId, List.of())));
                })
                .list()
                .forEach(e -> topics.put(e.getKey(), e.getValue()));

        // A topic can have sections or attempts without a topic_progress row only through a bug; still return them.
        sections.keySet().forEach(id -> topics.computeIfAbsent(id, k -> new TopicProgressDto(null, null,
                sections.get(k), null, null, null, null, attempts.getOrDefault(k, List.of()))));

        List<BookmarkDto> bookmarks = jdbc.sql(
                        "SELECT topic_id, section_id, created_at FROM bookmarks WHERE user_id = :u ORDER BY created_at")
                .param("u", userId)
                .query((rs, n) -> new BookmarkDto(rs.getString(1), rs.getString(2), rs.getTimestamp(3).toInstant()))
                .list();
        List<LocalDate> days = jdbc.sql("""
                        SELECT day FROM (SELECT day FROM active_days WHERE user_id = :u ORDER BY day DESC LIMIT :limit) d
                        ORDER BY day""")
                .param("u", userId).param("limit", ProgressDtos.MAX_ACTIVE_DAYS)
                .query((rs, n) -> rs.getDate(1).toLocalDate()).list();
        List<ReviewItemDto> reviews = jdbc.sql(
                        "SELECT question_id, topic_id, level, due_on, updated_at FROM review_items WHERE user_id = :u ORDER BY question_id")
                .param("u", userId)
                .query((rs, n) -> new ReviewItemDto(rs.getString(1), rs.getString(2), rs.getInt(3),
                        rs.getDate(4).toLocalDate(), rs.getTimestamp(5).toInstant()))
                .list();
        boolean[] flags = jdbc.sql("SELECT tour_done, placement_done FROM users WHERE id = :u")
                .param("u", userId)
                .query((rs, n) -> new boolean[] {rs.getBoolean(1), rs.getBoolean(2)})
                .optional().orElse(new boolean[] {false, false});
        return new Snapshot(topics, bookmarks, days, reviews, flags[0], flags[1], readPlan(userId), readDrills(userId));
    }

    /** Folds local data into the account. Used on first login and as the recovery path after a failed save. */
    @Transactional
    public Snapshot merge(UUID userId, MergeRequest request) {
        if (request.topics() != null) {
            request.topics().forEach((topicId, topic) -> applyTopic(userId, topicId, topic));
        }
        if (request.bookmarks() != null) {
            request.bookmarks().forEach(b -> addBookmark(userId, b.topicId(), b.sectionId(), b.at()));
        }
        if (request.activeDays() != null) {
            // One statement for all the days (up to a year of them), not one per day.
            jdbc.sql("INSERT INTO active_days (user_id, day) SELECT :u, d FROM unnest(CAST(:days AS date[])) AS d ON CONFLICT DO NOTHING")
                    .param("u", userId).param("days", arrayLiteral(request.activeDays().stream().map(LocalDate::toString).toList()))
                    .update();
        }
        if (request.reviews() != null) {
            request.reviews().forEach(r -> saveReview(userId, r));
        }
        boolean tour = Boolean.TRUE.equals(request.tourDone());
        boolean placement = Boolean.TRUE.equals(request.placementDone());
        if (tour || placement) {
            jdbc.sql("UPDATE users SET tour_done = tour_done OR :tour, placement_done = placement_done OR :placement WHERE id = :u")
                    .param("u", userId).param("tour", tour).param("placement", placement)
                    .update();
        }
        if (request.plan() != null) {
            saveStudyPlan(userId, request.plan());
        }
        if (request.drillsSolved() != null && !request.drillsSolved().isEmpty()) {
            uniteDrills(userId, request.drillsSolved());
        }
        return snapshot(userId);
    }

    /** The newer `updatedAt` wins, so a stop on one device is not undone by an older plan merged late from another. */
    private void saveStudyPlan(UUID userId, StudyPlanDto plan) {
        String text;
        try {
            text = json.writeValueAsString(plan);
        } catch (JacksonException e) {
            throw new IllegalStateException("Could not serialise study plan", e);
        }
        jdbc.sql("""
                        UPDATE users SET study_plan = CAST(:p AS jsonb)
                        WHERE id = :u AND (study_plan IS NULL OR (study_plan->>'updatedAt')::timestamptz < :t)""")
                .param("u", userId).param("p", text).param("t", ts(plan.updatedAt()))
                .update();
    }

    /** A drill solved on any device stays solved: the stored ids and the incoming ones, each once, sorted, at most 50. */
    private void uniteDrills(UUID userId, List<String> ids) {
        jdbc.sql("""
                        UPDATE users SET drills_solved = (
                            SELECT COALESCE(jsonb_agg(d ORDER BY d), '[]'::jsonb) FROM (
                                SELECT d FROM (
                                    SELECT jsonb_array_elements_text(COALESCE(users.drills_solved, '[]'::jsonb)) AS d
                                    UNION SELECT unnest(CAST(:ids AS text[]))) all_ids
                                ORDER BY d LIMIT :max) kept)
                        WHERE id = :u""")
                .param("u", userId).param("ids", arrayLiteral(ids)).param("max", ProgressDtos.MAX_DRILLS)
                .update();
    }

    /** The solved drill ids, never null. */
    private List<String> readDrills(UUID userId) {
        String text = jdbc.sql("SELECT drills_solved::text FROM users WHERE id = :u")
                .param("u", userId)
                .query((rs, n) -> rs.getString(1))
                .list().stream().filter(java.util.Objects::nonNull).findFirst().orElse(null);
        if (text == null) {
            return List.of();
        }
        try {
            return json.readValue(text, new TypeReference<List<String>>() { });
        } catch (JacksonException e) {
            return List.of();
        }
    }

    private StudyPlanDto readPlan(UUID userId) {
        String text = jdbc.sql("SELECT study_plan::text FROM users WHERE id = :u")
                .param("u", userId)
                .query((rs, n) -> rs.getString(1))
                .list().stream().filter(java.util.Objects::nonNull).findFirst().orElse(null);
        if (text == null) {
            return null;
        }
        try {
            return json.readValue(text, StudyPlanDto.class);
        } catch (JacksonException e) {
            return null;
        }
    }

    /** The newer write wins, so an old browser merging late cannot undo a review done on another device. */
    private void saveReview(UUID userId, ReviewItemDto r) {
        jdbc.sql("""
                        INSERT INTO review_items (user_id, question_id, topic_id, level, due_on, updated_at)
                        VALUES (:u, :q, :t, :level, :due, :at)
                        ON CONFLICT (user_id, question_id) DO UPDATE SET
                            topic_id = EXCLUDED.topic_id, level = EXCLUDED.level, due_on = EXCLUDED.due_on,
                            updated_at = EXCLUDED.updated_at
                        WHERE EXCLUDED.updated_at > review_items.updated_at""")
                .param("u", userId).param("q", r.questionId()).param("t", r.topicId()).param("level", r.level())
                .param("due", r.due()).param("at", ts(r.updatedAt()))
                .update();
    }

    @Transactional
    public void applyTopic(UUID userId, String topicId, TopicProgressDto t) {
        jdbc.sql("""
                        INSERT INTO topic_progress (user_id, topic_id, first_visited_at, last_visited_at, last_section_id,
                                                    completed_at, completed_via, best_score)
                        VALUES (:u, :topic, :first, :last, :lastSection, :completed, :via, :best)
                        ON CONFLICT (user_id, topic_id) DO UPDATE SET
                            first_visited_at = LEAST(topic_progress.first_visited_at, EXCLUDED.first_visited_at),
                            last_visited_at  = GREATEST(topic_progress.last_visited_at, EXCLUDED.last_visited_at),
                            last_section_id  = CASE
                                WHEN EXCLUDED.last_section_id IS NULL THEN topic_progress.last_section_id
                                WHEN topic_progress.last_section_id IS NULL THEN EXCLUDED.last_section_id
                                WHEN COALESCE(EXCLUDED.last_visited_at, '-infinity') >= COALESCE(topic_progress.last_visited_at, '-infinity')
                                    THEN EXCLUDED.last_section_id
                                ELSE topic_progress.last_section_id END,
                            completed_at     = LEAST(topic_progress.completed_at, EXCLUDED.completed_at),
                            completed_via    = CASE
                                WHEN 'quiz' IN (topic_progress.completed_via, EXCLUDED.completed_via) THEN 'quiz'
                                ELSE COALESCE(topic_progress.completed_via, EXCLUDED.completed_via) END,
                            best_score       = GREATEST(topic_progress.best_score, EXCLUDED.best_score)""")
                .param("u", userId).param("topic", topicId)
                .param("first", ts(t.firstVisitedAt())).param("last", ts(t.lastVisitedAt()))
                .param("lastSection", t.lastSectionId())
                .param("completed", ts(t.completedAt())).param("via", t.completedVia())
                .param("best", t.bestScore())
                .update();
        if (t.sectionsDone() != null && !t.sectionsDone().isEmpty()) {
            // The topic row exists (the upsert above), so the sections go in with one statement.
            jdbc.sql("""
                            INSERT INTO section_completions (user_id, topic_id, section_id)
                            SELECT :u, :t, s FROM unnest(CAST(:sections AS text[])) AS s ON CONFLICT DO NOTHING""")
                    .param("u", userId).param("t", topicId).param("sections", arrayLiteral(t.sectionsDone())).update();
        }
        if (t.attempts() != null) {
            t.attempts().forEach(a -> addAttempt(userId, topicId, a));
        }
    }

    @Transactional
    public void completeSection(UUID userId, String topicId, String sectionId) {
        // The topic row must exist for the "continue where you left off" lookup, so create it if this is the first touch.
        jdbc.sql("INSERT INTO topic_progress (user_id, topic_id, first_visited_at, last_visited_at) VALUES (:u, :t, now(), now()) ON CONFLICT DO NOTHING")
                .param("u", userId).param("t", topicId).update();
        jdbc.sql("INSERT INTO section_completions (user_id, topic_id, section_id) VALUES (:u, :t, :s) ON CONFLICT DO NOTHING")
                .param("u", userId).param("t", topicId).param("s", sectionId).update();
    }

    @Transactional
    public void clearCompletion(UUID userId, String topicId) {
        jdbc.sql("UPDATE topic_progress SET completed_at = NULL, completed_via = NULL WHERE user_id = :u AND topic_id = :t")
                .param("u", userId).param("t", topicId).update();
    }

    @Transactional
    public void addBookmark(UUID userId, String topicId, String sectionId, Instant at) {
        jdbc.sql("""
                        INSERT INTO bookmarks (user_id, topic_id, section_id, created_at) VALUES (:u, :t, :s, :at)
                        ON CONFLICT DO NOTHING""")
                .param("u", userId).param("t", topicId).param("s", sectionId).param("at", ts(at == null ? Instant.now() : at))
                .update();
    }

    @Transactional
    public void removeBookmark(UUID userId, String topicId, String sectionId) {
        jdbc.sql("DELETE FROM bookmarks WHERE user_id = :u AND topic_id = :t AND section_id = :s")
                .param("u", userId).param("t", topicId).param("s", sectionId).update();
    }

    /** Wipes this user's progress, bookmarks, streak days, review queue and study plan and solved drills (the app's "reset progress"). The account stays. */
    @Transactional
    public void reset(UUID userId) {
        for (String table : List.of("section_completions", "quiz_attempts", "bookmarks", "topic_progress", "active_days", "review_items")) {
            jdbc.sql("DELETE FROM " + table + " WHERE user_id = :u").param("u", userId).update();
        }
        jdbc.sql("UPDATE users SET study_plan = NULL, drills_solved = NULL WHERE id = :u").param("u", userId).update();
    }

    private void addAttempt(UUID userId, String topicId, QuizAttemptDto a) {
        String details;
        try {
            details = json.writeValueAsString(Map.of(
                    "questionIds", a.questionIds() == null ? List.of() : a.questionIds(),
                    "choiceOrder", a.choiceOrder() == null ? Map.of() : a.choiceOrder(),
                    "answers", a.answers() == null ? Map.of() : a.answers(),
                    "correctIds", a.correctIds() == null ? List.of() : a.correctIds()));
        } catch (JacksonException e) {
            throw new IllegalStateException("Could not serialise quiz attempt", e);
        }
        // The topic in the URL wins over the one inside the body, so an attempt cannot be filed under another topic.
        jdbc.sql("""
                        INSERT INTO quiz_attempts (user_id, id, topic_id, bank_version, submitted_at, score, total, passed, details)
                        VALUES (:u, :id, :t, :bank, :at, :score, :total, :passed, CAST(:details AS jsonb))
                        ON CONFLICT (user_id, id) DO NOTHING""")
                .param("u", userId).param("id", a.id()).param("t", topicId).param("bank", a.bankVersion())
                .param("at", ts(a.submittedAt())).param("score", a.score()).param("total", a.total())
                .param("passed", a.passed()).param("details", details)
                .update();
    }

    private QuizAttemptDto readAttempt(String id, String topicId, int bank, Timestamp at, int score, int total,
                                       boolean passed, String details) {
        Map<String, Object> d;
        try {
            d = json.readValue(details, DETAILS);
        } catch (JacksonException e) {
            d = Map.of();
        }
        return new QuizAttemptDto(id, topicId, bank, at.toInstant(), score, total, passed,
                json.convertValue(d.get("questionIds"), new TypeReference<List<String>>() {}),
                json.convertValue(d.get("choiceOrder"), new TypeReference<Map<String, List<String>>>() {}),
                json.convertValue(d.get("answers"), new TypeReference<Map<String, List<String>>>() {}),
                json.convertValue(d.get("correctIds"), new TypeReference<List<String>>() {}));
    }

    private static Timestamp ts(Instant i) {
        return i == null ? null : Timestamp.from(i);
    }

    private static Instant instant(Timestamp t) {
        return t == null ? null : t.toInstant();
    }

    /** A Postgres array literal. Only for values the request already checked against a strict pattern (ids, dates). */
    private static String arrayLiteral(List<String> values) {
        return "{" + String.join(",", values) + "}";
    }
}
