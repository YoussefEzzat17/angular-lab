package com.angularlab.server.user;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private String email;

    /** Null for an account made through Google, which then cannot sign in with a password. */
    @Column(name = "password_hash")
    private String passwordHash;

    @Column(name = "display_name", nullable = false)
    private String displayName;

    /** Google's user id for the linked Google account, or null. */
    @Column(name = "google_sub")
    private String googleSub;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    protected User() {
    }

    public User(String email, String passwordHash, String displayName) {
        this.email = email;
        this.passwordHash = passwordHash;
        this.displayName = displayName;
    }

    /** An account made through Google: no password, linked to that Google account from the start. */
    public static User fromGoogle(String email, String googleSub, String displayName) {
        User user = new User(email, null, displayName);
        user.googleSub = googleSub;
        return user;
    }

    public void linkGoogle(String googleSub) {
        this.googleSub = googleSub;
    }

    /**
     * Removes the password. Used when Google proves who owns the email of an account that was registered with a
     * password nobody verified: that password may have been set by someone else to wait for the real owner.
     */
    public void dropPassword() {
        this.passwordHash = null;
    }

    public String getGoogleSub() {
        return googleSub;
    }

    public UUID getId() {
        return id;
    }

    public String getEmail() {
        return email;
    }

    public String getPasswordHash() {
        return passwordHash;
    }

    public String getDisplayName() {
        return displayName;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
