package com.angularlab.server.user;

import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, UUID> {

    /** Emails are stored lower-cased, so callers pass {@link #normalize(String)} output. */
    Optional<User> findByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCase(String email);

    Optional<User> findByGoogleSub(String googleSub);

    static String normalize(String email) {
        return email.trim().toLowerCase(java.util.Locale.ROOT);
    }
}
