package com.angularlab.server.analytics;

import com.angularlab.server.analytics.AnalyticsDtos.Bucket;
import com.angularlab.server.analytics.AnalyticsDtos.CheckStats;
import com.angularlab.server.analytics.AnalyticsDtos.DayStats;
import com.angularlab.server.analytics.AnalyticsDtos.ErrorReport;
import com.angularlab.server.analytics.AnalyticsDtos.ErrorStats;
import com.angularlab.server.analytics.AnalyticsDtos.ExamQuestionStats;
import com.angularlab.server.analytics.AnalyticsDtos.EventDto;
import com.angularlab.server.analytics.AnalyticsDtos.ExamStats;
import com.angularlab.server.analytics.AnalyticsDtos.FirstWeek;
import com.angularlab.server.analytics.AnalyticsDtos.HelpStats;
import com.angularlab.server.analytics.AnalyticsDtos.Path;
import com.angularlab.server.analytics.AnalyticsDtos.Summary;
import com.angularlab.server.analytics.AnalyticsDtos.TopicStats;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Stores events with the server's own clock (the browser's is not trusted) and adds them up for the admin page. */
@Service
public class AnalyticsService {

    private static final Logger log = LoggerFactory.getLogger(AnalyticsService.class);

    /**
     * The events of the last :d days, each with the person who did it. A signed-in account is one person on every
     * browser, and a browser that signed in later keeps its earlier guest events with that account. Everyone else is
     * the browser's random id.
     */
    private static final String EVENTS = """
            WITH ev AS (
                SELECT e.type, e.topic_id, e.section_id, e.detail, e.source, e.device, e.lang, e.created_at,
                       COALESCE(e.user_id::text, m.user_id::text, e.visitor_id::text) AS person,
                       COALESCE(e.user_id, m.user_id) IS NOT NULL AS signed_in
                FROM analytics_events e
                LEFT JOIN (SELECT visitor_id, (array_agg(user_id))[1] AS user_id
                           FROM analytics_events WHERE user_id IS NOT NULL GROUP BY visitor_id) m
                       ON m.visitor_id = e.visitor_id
                WHERE e.created_at > now() - make_interval(days => :d))
            """;

    /** The only event types whose small numeric detail is stored; on any other type it is dropped. */
    private static final java.util.Set<String> DETAIL_TYPES = java.util.Set.of("hint_step", "check_failed", "plan_started", "plan_pushed", "drill_solved");

    private final JdbcClient jdbc;
    private final int retentionDays;

    public AnalyticsService(JdbcClient jdbc, @Value("${app.analytics.retention-days:90}") int retentionDays) {
        this.jdbc = jdbc;
        this.retentionDays = retentionDays;
    }

    /** An account that no longer exists (its session outlived it) is recorded as a plain visitor, not as an error. */
    @Transactional
    public void record(UUID visitorId, UUID userId, List<EventDto> events) {
        for (EventDto e : events) {
            boolean visit = e.isVisit();
            jdbc.sql("""
                            INSERT INTO analytics_events (visitor_id, user_id, type, topic_id, section_id, source, device, lang, detail)
                            VALUES (:v, (SELECT id FROM users WHERE id = :u), :type, :topic, :section, :source, :device, :lang, :detail)""")
                    .param("v", visitorId).param("u", userId).param("type", e.type())
                    .param("topic", visit ? null : e.topicId())
                    .param("section", e.type().equals("section_completed") ? e.sectionId() : null)
                    .param("source", visit ? e.source() : null)
                    .param("device", visit ? e.device() : null)
                    .param("lang", visit ? e.lang() : null)
                    .param("detail", DETAIL_TYPES.contains(e.type()) ? e.detail() : null)
                    .update();
        }
    }

    @Transactional(readOnly = true)
    public Summary summary(int days) {
        long signedIn = count("SELECT count(DISTINCT person) FROM ev WHERE signed_in", days);
        long learners = count("SELECT count(DISTINCT person) FROM ev WHERE type <> 'visit'", days);
        List<DayStats> daily = jdbc.sql(EVENTS + """
                        SELECT to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD') AS day, count(DISTINCT person)
                        FROM ev GROUP BY day ORDER BY day""")
                .param("d", days).query((rs, n) -> new DayStats(rs.getString(1), rs.getLong(2))).list();
        return new Summary(days, count(null, 1), count(null, 7), count(null, 30), count(null, days), learners, signedIn,
                daily, topics(days),
                buckets("COALESCE(source, 'direct')", "type = 'visit'", days, 8),
                buckets("device", "type = 'visit' AND device IS NOT NULL", days, 3),
                buckets("lang", "type = 'visit' AND lang IS NOT NULL", days, 2),
                firstWeek(days), failingChecks(days), help(days), exam(days), examQuestions(days), errors(days));
    }

    /** At least this many graded answers before a question's rate means anything. */
    static final int MIN_ANSWERS = 5;

    /** Questions right for fewer than 20% or more than 95% of learners, hardest first. */
    private List<ExamQuestionStats> examQuestions(int days) {
        return jdbc.sql("""
                        SELECT q.question_id, eq.topic_id, eq.difficulty, count(*) AS seen,
                               count(*) FILTER (WHERE q.is_correct) AS right_count
                        FROM exam_attempt_questions q
                        JOIN exam_attempts a ON a.id = q.attempt_id
                        JOIN exam_questions eq ON eq.id = q.question_id
                        WHERE a.status = 'graded' AND a.started_at > now() - make_interval(days => :d)
                        GROUP BY q.question_id, eq.topic_id, eq.difficulty
                        HAVING count(*) >= :min
                           AND (count(*) FILTER (WHERE q.is_correct) < 0.2 * count(*)
                                OR count(*) FILTER (WHERE q.is_correct) > 0.95 * count(*))
                        ORDER BY count(*) FILTER (WHERE q.is_correct)::float / count(*), q.question_id
                        LIMIT 20""")
                .param("d", days).param("min", MIN_ANSWERS)
                .query((rs, n) -> new ExamQuestionStats(rs.getString(1), rs.getString(2), rs.getString(3), rs.getLong(4), rs.getLong(5)))
                .list();
    }

    private List<ErrorStats> errors(int days) {
        return jdbc.sql("""
                        SELECT message, count(*), (array_agg(path ORDER BY created_at DESC))[1], max(created_at)
                        FROM client_errors WHERE created_at > now() - make_interval(days => :d)
                        GROUP BY message ORDER BY count(*) DESC, max(created_at) DESC LIMIT 10""")
                .param("d", days)
                .query((rs, n) -> new ErrorStats(rs.getString(1), rs.getLong(2), rs.getString(3), rs.getTimestamp(4).toInstant()))
                .list();
    }

    @Transactional
    public void recordError(ErrorReport report) {
        jdbc.sql("INSERT INTO client_errors (message, path, stack) VALUES (:m, :p, :s)")
                .param("m", report.message()).param("p", report.path()).param("s", report.stack())
                .update();
    }

    /**
     * Days count in UTC, like the daily chart. The first section's day is day 1; the learner is active when events fall
     * on at least 3 different days of the 7 that start there. Any event counts, a plain visit too.
     */
    private FirstWeek firstWeek(int days) {
        return jdbc.sql(EVENTS + """
                        , firsts AS (SELECT person, date_trunc('day', min(created_at) AT TIME ZONE 'UTC') AS first_day
                                     FROM ev WHERE type = 'section_completed' GROUP BY person
                                     HAVING min(created_at) < now() - interval '7 days')
                        SELECT count(*), count(*) FILTER (WHERE (
                            SELECT count(DISTINCT date_trunc('day', w.created_at AT TIME ZONE 'UTC'))
                            FROM ev w WHERE w.person = f.person
                              AND w.created_at AT TIME ZONE 'UTC' >= f.first_day
                              AND w.created_at AT TIME ZONE 'UTC' <  f.first_day + interval '7 days') >= 3)
                        FROM firsts f""")
                .param("d", days).query((rs, n) -> new FirstWeek(rs.getLong(1), rs.getLong(2))).single();
    }

    /** The checks that stopped the most people (the first failing check after a Run), at most 10. */
    private List<CheckStats> failingChecks(int days) {
        return jdbc.sql(EVENTS + """
                        SELECT topic_id, detail::int, count(DISTINCT person)
                        FROM ev WHERE type = 'check_failed' AND detail IS NOT NULL
                        GROUP BY topic_id, detail::int
                        ORDER BY 3 DESC, topic_id, 2 LIMIT 10""")
                .param("d", days).query((rs, n) -> new CheckStats(rs.getString(1), rs.getInt(2), rs.getLong(3))).list();
    }

    /** People who used each kind of help, per task, the tasks with most revealed solutions first, at most 10. */
    private List<HelpStats> help(int days) {
        return jdbc.sql(EVENTS + """
                        SELECT topic_id,
                               count(DISTINCT person) FILTER (WHERE type = 'hint_step' AND detail = '1'),
                               count(DISTINCT person) FILTER (WHERE type = 'hint_step' AND detail = '3'),
                               count(DISTINCT person) FILTER (WHERE type = 'solution_revealed'),
                               count(DISTINCT person) FILTER (WHERE type = 'guess_written')
                        FROM ev WHERE type IN ('hint_step', 'solution_revealed', 'guess_written')
                        GROUP BY topic_id
                        HAVING count(*) FILTER (WHERE type <> 'hint_step' OR detail IN ('1', '3')) > 0
                        ORDER BY 4 DESC, topic_id LIMIT 10""")
                .param("d", days)
                .query((rs, n) -> new HelpStats(rs.getString(1), rs.getLong(2), rs.getLong(3), rs.getLong(4), rs.getLong(5)))
                .list();
    }

    private ExamStats exam(int days) {
        return jdbc.sql("""
                        SELECT count(*), count(*) FILTER (WHERE status = 'graded'), count(*) FILTER (WHERE passed)
                        FROM exam_attempts WHERE started_at > now() - make_interval(days => :d)""")
                .param("d", days).query((rs, n) -> new ExamStats(rs.getLong(1), rs.getLong(2), rs.getLong(3))).single();
    }

    private long count(String select, int days) {
        return jdbc.sql(EVENTS + (select == null ? "SELECT count(DISTINCT person) FROM ev" : select))
                .param("d", days).query(Long.class).single();
    }

    private List<Bucket> buckets(String column, String where, int days, int limit) {
        return jdbc.sql(EVENTS + "SELECT " + column + " AS name, count(DISTINCT person) FROM ev WHERE " + where
                        + " GROUP BY name ORDER BY 2 DESC, name LIMIT " + limit)
                .param("d", days).query((rs, n) -> new Bucket(rs.getString(1), rs.getLong(2))).list();
    }

    /** One entry per lesson that someone opened in the period (or that someone ran code in), in the order found. */
    private List<TopicStats> topics(int days) {
        Map<String, long[]> totals = new LinkedHashMap<>();           // started, passed, failed, built
        Map<String, Map<Path, Long>> routes = new LinkedHashMap<>();
        jdbc.sql(EVENTS + """
                        , cohort AS (SELECT DISTINCT person, topic_id FROM ev WHERE type = 'topic_started'),
                        per AS (
                            SELECT c.topic_id,
                                   array_agg(DISTINCT ev.section_id) FILTER (WHERE ev.type = 'section_completed') AS sections,
                                   COALESCE(bool_or(ev.type = 'quiz_passed'), false) AS passed,
                                   COALESCE(bool_or(ev.type = 'quiz_failed'), false) AS failed,
                                   COALESCE(bool_or(ev.type = 'build_done'), false) AS built
                            FROM cohort c JOIN ev ON ev.person = c.person AND ev.topic_id = c.topic_id
                            GROUP BY c.person, c.topic_id)
                        SELECT topic_id, sections, passed, failed, built, count(*)
                        FROM per GROUP BY topic_id, sections, passed, failed, built""")
                .param("d", days)
                .query(rs -> {
                    String topic = rs.getString(1);
                    boolean passed = rs.getBoolean(3);
                    long learners = rs.getLong(6);
                    long[] t = totals.computeIfAbsent(topic, k -> new long[4]);
                    t[0] += learners;
                    t[1] += passed ? learners : 0;
                    t[2] += rs.getBoolean(4) ? learners : 0;
                    t[3] += rs.getBoolean(5) ? learners : 0;
                    routes.computeIfAbsent(topic, k -> new LinkedHashMap<>())
                            .merge(new Path(sectionsOf(rs.getArray(2)), passed, 0), learners, Long::sum);
                });
        Map<String, Long> runs = new LinkedHashMap<>();
        jdbc.sql(EVENTS + "SELECT topic_id, count(DISTINCT person) FROM ev WHERE type = 'editor_run' GROUP BY topic_id")
                .param("d", days).query(rs -> {
                    runs.put(rs.getString(1), rs.getLong(2));
                });
        runs.keySet().forEach(topic -> totals.computeIfAbsent(topic, k -> new long[4]));

        List<TopicStats> topics = new ArrayList<>();
        totals.forEach((topic, t) -> {
            List<Path> paths = routes.getOrDefault(topic, Map.of()).entrySet().stream()
                    .map(e -> new Path(e.getKey().sections(), e.getKey().passed(), e.getValue())).toList();
            topics.add(new TopicStats(topic, t[0], t[1], t[2], runs.getOrDefault(topic, 0L), t[3], paths));
        });
        return topics;
    }

    private static List<String> sectionsOf(java.sql.Array array) throws SQLException {
        return array == null ? List.of() : Arrays.asList((String[]) array.getArray());
    }

    /** Runs every night; keeps only the last retention-days of events. */
    @Scheduled(cron = "${app.analytics.cleanup-cron:0 30 3 * * *}", zone = "UTC")
    @Transactional
    public int deleteExpired() {
        int deleted = jdbc.sql("DELETE FROM analytics_events WHERE created_at < now() - make_interval(days => :d)")
                .param("d", retentionDays).update();
        deleted += jdbc.sql("DELETE FROM client_errors WHERE created_at < now() - make_interval(days => :d)")
                .param("d", retentionDays).update();
        if (deleted > 0) {
            log.info("Deleted {} analytics events older than {} days", deleted, retentionDays);
        }
        return deleted;
    }
}
