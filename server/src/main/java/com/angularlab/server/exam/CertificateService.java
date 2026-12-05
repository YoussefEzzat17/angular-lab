package com.angularlab.server.exam;

import com.angularlab.server.exam.ExamDtos.CertificateView;
import com.angularlab.server.exam.ExamDtos.Grade;
import java.security.SecureRandom;
import java.util.Optional;
import java.util.UUID;
import java.util.random.RandomGenerator;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;

/**
 * Issues and looks up certificates. A certificate is issued inside the grading transaction of a passing attempt, so a pass
 * and its certificate always appear together. Earlier certificates are never changed or removed.
 */
@Service
public class CertificateService {

    /** How many ids to try before giving up. A collision in 32^8 ids is astronomically rare, so one retry is plenty. */
    private static final int ATTEMPTS = 10;

    private final JdbcClient jdbc;
    private final RandomGenerator random;

    @Autowired
    public CertificateService(JdbcClient jdbc) {
        this(jdbc, new SecureRandom());
    }

    CertificateService(JdbcClient jdbc, RandomGenerator random) {
        this.jdbc = jdbc;
        this.random = random;
    }

    /**
     * On a pass: the learner's first certificate is issued; later, a pass with distinction issues a new certificate if none
     * of theirs has distinction yet. Anything else issues nothing. Returns the new certificate's id, or null.
     * `holderName` is copied from the attempt, so the certificate carries the name confirmed before the exam.
     */
    public String issueIfEarned(UUID userId, UUID attemptId, Grade grade, String holderName) {
        if (!grade.passed()) {
            return null;
        }
        boolean hasAny = jdbc.sql("SELECT EXISTS (SELECT 1 FROM certificates WHERE user_id = :u)")
                .param("u", userId).query(Boolean.class).single();
        boolean hasDistinction = jdbc.sql("SELECT EXISTS (SELECT 1 FROM certificates WHERE user_id = :u AND distinction)")
                .param("u", userId).query(Boolean.class).single();
        boolean earnsOne = !hasAny || (grade.distinction() && !hasDistinction);
        return earnsOne ? insert(userId, attemptId, grade, holderName) : null;
    }

    private String insert(UUID userId, UUID attemptId, Grade grade, String holderName) {
        for (int attempt = 0; attempt < ATTEMPTS; attempt++) {
            Optional<String> id = jdbc.sql("""
                            INSERT INTO certificates (id, user_id, attempt_id, holder_name, percent, distinction)
                            VALUES (:id, :u, :a, :name, :percent, :distinction)
                            ON CONFLICT (id) DO NOTHING RETURNING id""")
                    .param("id", CertificateIds.next(random)).param("u", userId).param("a", attemptId)
                    .param("name", holderName).param("percent", grade.percent()).param("distinction", grade.distinction())
                    .query(String.class).optional();
            if (id.isPresent()) {
                return id.get();
            }
        }
        throw new IllegalStateException("Could not find a free certificate id");
    }

    /** The public facts of one certificate. No account detail is ever read, so none can leak. */
    public Optional<CertificateView> find(String id) {
        return jdbc.sql("SELECT id, holder_name, percent, distinction, issued_at FROM certificates WHERE id = :id")
                .param("id", id)
                .query((rs, n) -> new CertificateView(rs.getString(1), rs.getString(2), rs.getInt(3), rs.getBoolean(4),
                        rs.getTimestamp(5).toInstant()))
                .optional();
    }
}
