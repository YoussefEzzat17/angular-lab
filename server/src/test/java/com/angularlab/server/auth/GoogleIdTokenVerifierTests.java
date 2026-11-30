package com.angularlab.server.auth;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.angularlab.server.auth.GoogleIdTokenVerifier.GoogleIdentity;
import com.angularlab.server.auth.GoogleIdTokenVerifier.InvalidGoogleToken;
import com.nimbusds.jose.JWSAlgorithm;
import com.nimbusds.jose.JWSHeader;
import com.nimbusds.jose.crypto.RSASSASigner;
import com.nimbusds.jose.jwk.RSAKey;
import com.nimbusds.jose.jwk.gen.RSAKeyGenerator;
import com.nimbusds.jwt.JWTClaimsSet;
import com.nimbusds.jwt.SignedJWT;
import java.time.Instant;
import java.util.Date;
import java.util.function.UnaryOperator;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;

/** Signs tokens with a key of our own standing in for Google's, so every check runs without the network. */
class GoogleIdTokenVerifierTests {

    private static final String CLIENT_ID = "test-client.apps.googleusercontent.com";
    private static RSAKey googleKey;
    private static RSAKey otherKey;
    private static GoogleIdTokenVerifier verifier;

    @BeforeAll
    static void keys() throws Exception {
        googleKey = new RSAKeyGenerator(2048).keyID("google").generate();
        otherKey = new RSAKeyGenerator(2048).keyID("google").generate();
        verifier = new GoogleIdTokenVerifier(GoogleIdTokenVerifier.withValidators(
                NimbusJwtDecoder.withPublicKey(googleKey.toRSAPublicKey()).build(), CLIENT_ID));
    }

    private static String token(RSAKey key, UnaryOperator<JWTClaimsSet.Builder> change) throws Exception {
        Instant now = Instant.now();
        JWTClaimsSet.Builder claims = new JWTClaimsSet.Builder()
                .issuer("https://accounts.google.com")
                .audience(CLIENT_ID)
                .subject("110248495921238986420")
                .claim("email", "Ann@Gmail.com")
                .claim("email_verified", true)
                .claim("name", "Ann Lee")
                .issueTime(Date.from(now))
                .expirationTime(Date.from(now.plusSeconds(3600)));
        SignedJWT jwt = new SignedJWT(new JWSHeader.Builder(JWSAlgorithm.RS256).keyID(key.getKeyID()).build(),
                change.apply(claims).build());
        jwt.sign(new RSASSASigner(key));
        return jwt.serialize();
    }

    @Test
    void aValidTokenGivesTheGoogleAccount() throws Exception {
        GoogleIdentity identity = verifier.verify(token(googleKey, c -> c));
        assertEquals("110248495921238986420", identity.sub());
        assertEquals("Ann@Gmail.com", identity.email());
        assertTrue(identity.emailVerified());
        assertEquals("Ann Lee", identity.name());
    }

    @Test
    void theIssuerMayComeWithoutTheScheme() throws Exception {
        assertEquals("110248495921238986420", verifier.verify(token(googleKey, c -> c.issuer("accounts.google.com"))).sub());
    }

    @Test
    void anUnverifiedEmailIsReportedAsSuch() throws Exception {
        assertFalse(verifier.verify(token(googleKey, c -> c.claim("email_verified", false))).emailVerified());
    }

    @Test
    void aTokenForAnotherAppIsRejected() {
        assertThrows(InvalidGoogleToken.class, () -> verifier.verify(token(googleKey, c -> c.audience("someone-else"))));
    }

    @Test
    void aTokenFromAnotherIssuerIsRejected() {
        assertThrows(InvalidGoogleToken.class, () -> verifier.verify(token(googleKey, c -> c.issuer("https://evil.example"))));
    }

    @Test
    void anExpiredTokenIsRejected() {
        Instant past = Instant.now().minusSeconds(7200);
        assertThrows(InvalidGoogleToken.class, () -> verifier.verify(token(googleKey,
                c -> c.issueTime(Date.from(past)).expirationTime(Date.from(past.plusSeconds(3600))))));
    }

    @Test
    void aTokenSignedWithAnotherKeyIsRejected() {
        assertThrows(InvalidGoogleToken.class, () -> verifier.verify(token(otherKey, c -> c)));
    }

    @Test
    void somethingThatIsNotATokenIsRejected() {
        assertThrows(InvalidGoogleToken.class, () -> verifier.verify("not-a-token"));
    }

    @Test
    void aTokenWithoutAnEmailIsRejected() {
        assertThrows(InvalidGoogleToken.class, () -> verifier.verify(token(googleKey, c -> c.claim("email", null))));
    }
}
