package com.angularlab.server.auth;

import java.util.List;
import java.util.Set;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.OAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.security.oauth2.jwt.JwtTimestampValidator;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

/**
 * Checks the ID token that Google's sign-in button hands the browser: signed by one of Google's published keys, issued
 * by Google, meant for this app (its "aud" is our client ID) and not expired. Only then are its claims trusted.
 */
@Component
public class GoogleIdTokenVerifier {

    /** Google rotates these keys; the decoder fetches and caches them. */
    static final String GOOGLE_KEYS = "https://www.googleapis.com/oauth2/v3/certs";
    private static final Set<String> GOOGLE_ISSUERS = Set.of("accounts.google.com", "https://accounts.google.com");

    /** What the app learns from a valid token. */
    public record GoogleIdentity(String sub, String email, boolean emailVerified, String name) {
    }

    /** The token is forged, expired, meant for another app or not a token at all. */
    public static final class InvalidGoogleToken extends RuntimeException {
        public InvalidGoogleToken(String message, Throwable cause) {
            super(message, cause);
        }
    }

    private final JwtDecoder decoder;

    @Autowired
    public GoogleIdTokenVerifier(@Value("${app.google.client-id}") String clientId) {
        this(withValidators(NimbusJwtDecoder.withJwkSetUri(GOOGLE_KEYS).build(), clientId));
    }

    GoogleIdTokenVerifier(JwtDecoder decoder) {
        this.decoder = decoder;
    }

    static NimbusJwtDecoder withValidators(NimbusJwtDecoder decoder, String clientId) {
        decoder.setJwtValidator(validator(clientId));
        return decoder;
    }

    static OAuth2TokenValidator<Jwt> validator(String clientId) {
        OAuth2TokenValidator<Jwt> issuer = jwt -> GOOGLE_ISSUERS.contains(jwt.getClaimAsString("iss"))
                ? OAuth2TokenValidatorResult.success()
                : failure("The token was not issued by Google.");
        OAuth2TokenValidator<Jwt> audience = jwt -> jwt.getAudience() != null && jwt.getAudience().contains(clientId)
                ? OAuth2TokenValidatorResult.success()
                : failure("The token was issued for another app.");
        return new DelegatingOAuth2TokenValidator<>(List.of(new JwtTimestampValidator(), issuer, audience));
    }

    public GoogleIdentity verify(String credential) {
        Jwt jwt;
        try {
            jwt = decoder.decode(credential);
        } catch (JwtException invalid) {
            throw new InvalidGoogleToken("Google sign-in could not be verified.", invalid);
        }
        String email = jwt.getClaimAsString("email");
        if (!StringUtils.hasText(jwt.getSubject()) || !StringUtils.hasText(email)) {
            throw new InvalidGoogleToken("The Google token has no account id or email.", null);
        }
        Boolean verified = jwt.getClaimAsBoolean("email_verified");
        String name = jwt.getClaimAsString("name");
        return new GoogleIdentity(jwt.getSubject(), email, Boolean.TRUE.equals(verified), name == null ? "" : name);
    }

    private static OAuth2TokenValidatorResult failure(String description) {
        return OAuth2TokenValidatorResult.failure(new OAuth2Error("invalid_token", description, null));
    }
}
