package com.angularlab.server.analytics;

import com.angularlab.server.analytics.AnalyticsDtos.DayStats;
import com.angularlab.server.analytics.AnalyticsDtos.EventDto;
import com.angularlab.server.analytics.AnalyticsDtos.Summary;
import com.angularlab.server.analytics.AnalyticsDtos.TopicStats;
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

    private final JdbcClient jdbc;
    private final int retentionDays;

    public AnalyticsService(JdbcClient jdbc, @Value("${app.analytics.retention-days:90}") int retentionDays) {
        this.jdbc = jdbc;
        this.retentionDays = retentionDays;
    }

    @Transactional
    public void record(UUID visitorId, UUID userId, List<EventDto> events) {
        for (EventDto e : events) {
            jdbc.sql("""
                            INSERT INTO analytics_events (visitor_id, user_id, type, topic_id, section_id)
                            VALUES (:v, :u, :type, :topic, :section)""")
                    .param("v", visitorId).param("u", userId).param("type", e.type())
                    .param("topic", e.topicId()).param("section", e.type().equals("section_completed") ? e.sectionId() : null)
                    .update();
        }
    }

    /** Every count is of distinct visitors, so a learner who repeats something is still one learner. */
    @Transactional(readOnly = true)
    public Summary summary(int days) {
        long today = visitorsSince(1);
        long week = visitorsSince(7);
        long month = visitorsSince(30);
        long inRange = visitorsSince(days);
        long signedIn = jdbc.sql("""
                        SELECT count(DISTINCT user_id) FROM analytics_events
                        WHERE user_id IS NOT NULL AND created_at > now() - make_interval(days => :d)""")
                .param("d", days).query(Long.class).single();
        List<DayStats> daily = jdbc.sql("""
                        SELECT to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD') AS day, count(DISTINCT visitor_id)
                        FROM analytics_events WHERE created_at > now() - make_interval(days => :d)
                        GROUP BY day ORDER BY day""")
                .param("d", days).query((rs, n) -> new DayStats(rs.getString(1), rs.getLong(2))).list();

        Map<String, long[]> perTopic = new LinkedHashMap<>();
        Map<String, Map<String, Long>> perSection = new LinkedHashMap<>();
        jdbc.sql("""
                        SELECT topic_id, type, section_id, count(DISTINCT visitor_id)
                        FROM analytics_events WHERE created_at > now() - make_interval(days => :d)
                        GROUP BY topic_id, type, section_id""")
                .param("d", days)
                .query(rs -> {
                    String topic = rs.getString(1);
                    String type = rs.getString(2);
                    long count = rs.getLong(4);
                    long[] totals = perTopic.computeIfAbsent(topic, k -> new long[5]);
                    switch (type) {
                        case "topic_started" -> totals[0] += count;
                        case "quiz_passed" -> totals[1] += count;
                        case "quiz_failed" -> totals[2] += count;
                        case "editor_run" -> totals[3] += count;
                        case "build_done" -> totals[4] += count;
                        case "section_completed" -> perSection.computeIfAbsent(topic, k -> new LinkedHashMap<>())
                                .put(rs.getString(3), count);
                        default -> {
                        }
                    }
                });
        perSection.keySet().forEach(topic -> perTopic.computeIfAbsent(topic, k -> new long[5]));
        List<TopicStats> topics = perTopic.entrySet().stream()
                .map(e -> new TopicStats(e.getKey(), e.getValue()[0], perSection.getOrDefault(e.getKey(), Map.of()),
                        e.getValue()[1], e.getValue()[2], e.getValue()[3], e.getValue()[4]))
                .toList();
        return new Summary(days, today, week, month, inRange, signedIn, daily, topics);
    }

    /** Runs every night; keeps only the last retention-days of events. */
    @Scheduled(cron = "${app.analytics.cleanup-cron:0 30 3 * * *}", zone = "UTC")
    @Transactional
    public int deleteExpired() {
        int deleted = jdbc.sql("DELETE FROM analytics_events WHERE created_at < now() - make_interval(days => :d)")
                .param("d", retentionDays).update();
        if (deleted > 0) {
            log.info("Deleted {} analytics events older than {} days", deleted, retentionDays);
        }
        return deleted;
    }

    private long visitorsSince(int days) {
        return jdbc.sql("SELECT count(DISTINCT visitor_id) FROM analytics_events WHERE created_at > now() - make_interval(days => :d)")
                .param("d", days).query(Long.class).single();
    }
}
