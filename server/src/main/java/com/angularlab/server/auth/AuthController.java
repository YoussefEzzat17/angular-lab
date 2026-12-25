package com.angularlab.server.auth;

import com.angularlab.server.auth.GoogleIdTokenVerifier.GoogleIdentity;
import com.angularlab.server.auth.GoogleIdTokenVerifier.InvalidGoogleToken;
import com.angularlab.server.user.User;
import com.angularlab.server.user.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.UUID;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.context.SecurityContextHolderStrategy;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.authentication.logout.SecurityContextLogoutHandler;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.session.FindByIndexNameSessionRepository;
import org.springframework.session.Session;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    // bcrypt only reads the first 72 bytes, so a longer password would be silently truncated.
    static final int PASSWORD_MAX = 72;

    public record RegisterRequest(
            @NotBlank @Email @Size(max = 254) String email,
            @NotBlank @Size(min = 8, max = PASSWORD_MAX) String password,
            @Size(max = 80) String displayName) {
    }

    public record LoginRequest(@NotBlank @Size(max = 254) String email, @NotBlank @Size(max = 200) String password) {
    }

    /** The ID token Google's sign-in button gave the browser. */
    public record GoogleRequest(@NotBlank @Size(max = 4096) String credential) {
    }

    public record UserResponse(UUID id, String email, String displayName) {
    }

    static final int DISPLAY_NAME_MAX = 80;

    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final AuthenticationManager authenticationManager;
    private final SecurityContextRepository contextRepository;
    private final SecurityContextHolderStrategy holder = SecurityContextHolder.getContextHolderStrategy();
    private final AuthRateLimiter limiter;
    private final GoogleIdTokenVerifier google;
    private final int loginFailuresPerEmail;
    private final int loginFailuresPerIp;
    private final int registrationsPerIp;
    private final ObjectProvider<FindByIndexNameSessionRepository<? extends Session>> sessions;

    public AuthController(UserRepository users, PasswordEncoder encoder, AuthenticationManager authenticationManager,
                          SecurityContextRepository contextRepository, AuthRateLimiter limiter, GoogleIdTokenVerifier google,
                          ObjectProvider<FindByIndexNameSessionRepository<? extends Session>> sessions,
                          @Value("${app.rate-limit.login-failures-per-email:5}") int loginFailuresPerEmail,
                          @Value("${app.rate-limit.login-failures-per-ip:20}") int loginFailuresPerIp,
                          @Value("${app.rate-limit.registrations-per-ip:10}") int registrationsPerIp) {
        this.users = users;
        this.encoder = encoder;
        this.authenticationManager = authenticationManager;
        this.contextRepository = contextRepository;
        this.limiter = limiter;
        this.google = google;
        this.loginFailuresPerEmail = loginFailuresPerEmail;
        this.loginFailuresPerIp = loginFailuresPerIp;
        this.registrationsPerIp = registrationsPerIp;
        this.sessions = sessions;
    }

    /** Touching this endpoint makes the server set the XSRF-TOKEN cookie before the first POST. */
    @GetMapping("/csrf")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void csrf() {
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponse register(@Valid @RequestBody RegisterRequest body, HttpServletRequest request,
                                 HttpServletResponse response) {
        String registerKey = "register-ip:" + ClientAddress.of(request);
        String peerKey = "register-peer:" + ClientAddress.peer(request);
        refuseIfLimited(registerKey, registrationsPerIp);
        refuseIfLimited(peerKey, registrationsPerIp * ClientAddress.PEER_FACTOR);
        limiter.record(registerKey);
        limiter.record(peerKey);
        String email = UserRepository.normalize(body.email());
        if (users.existsByEmailIgnoreCase(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email already exists.");
        }
        String name = body.displayName() == null ? "" : body.displayName().trim();
        User user;
        try {
            user = users.saveAndFlush(new User(email, encoder.encode(body.password()), name));
        } catch (DataIntegrityViolationException raced) {
            // Two requests registered the same email at once; the unique index decided which one won.
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email already exists.");
        }
        signIn(AppUserPrincipal.from(user), request, response);
        return toResponse(user);
    }

    @PostMapping("/login")
    public UserResponse login(@Valid @RequestBody LoginRequest body, HttpServletRequest request,
                              HttpServletResponse response) {
        String email = UserRepository.normalize(body.email());
        String emailKey = "login-email:" + email;
        String ipKey = "login-ip:" + ClientAddress.of(request);
        String peerKey = "login-peer:" + ClientAddress.peer(request);
        // Checked before bcrypt runs, so a refused attempt costs the server nothing.
        refuseIfLimited(emailKey, loginFailuresPerEmail);
        refuseIfLimited(ipKey, loginFailuresPerIp);
        refuseIfLimited(peerKey, loginFailuresPerIp * ClientAddress.PEER_FACTOR);
        Authentication authentication;
        try {
            authentication = authenticationManager.authenticate(
                    UsernamePasswordAuthenticationToken.unauthenticated(email, body.password()));
        } catch (AuthenticationException failed) {
            limiter.record(emailKey);
            limiter.record(ipKey);
            limiter.record(peerKey);
            // One message for "no such user" and "wrong password", so the response does not reveal which emails exist.
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Email or password is incorrect.");
        }
        limiter.reset(emailKey);
        AppUserPrincipal principal = (AppUserPrincipal) authentication.getPrincipal();
        signIn(principal, request, response);
        return users.findById(principal.id()).map(AuthController::toResponse)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Email or password is incorrect."));
    }

    /**
     * Sign in with Google. The first time, this either links the Google account to the account that already uses its
     * email (only when Google has verified that the person owns that email) or creates a new account without a password.
     */
    @PostMapping("/google")
    public UserResponse google(@Valid @RequestBody GoogleRequest body, HttpServletRequest request,
                               HttpServletResponse response) {
        String ipKey = "google-ip:" + ClientAddress.of(request);
        String peerKey = "google-peer:" + ClientAddress.peer(request);
        refuseIfLimited(ipKey, loginFailuresPerIp);
        refuseIfLimited(peerKey, loginFailuresPerIp * ClientAddress.PEER_FACTOR);
        GoogleIdentity identity;
        try {
            identity = google.verify(body.credential());
        } catch (InvalidGoogleToken invalid) {
            limiter.record(ipKey);
            limiter.record(peerKey);
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Google sign-in could not be verified. Please try again.");
        }
        User user = users.findByGoogleSub(identity.sub()).orElseGet(() -> linkOrCreate(identity));
        signIn(AppUserPrincipal.from(user), request, response);
        return toResponse(user);
    }

    private User linkOrCreate(GoogleIdentity identity) {
        // An unverified address could belong to someone else, so it may neither take over nor claim an account.
        if (!identity.emailVerified()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,
                    "Google has not verified the email on this Google account, so it cannot be used to sign in.");
        }
        String email = UserRepository.normalize(identity.email());
        User existing = users.findByEmailIgnoreCase(email).orElse(null);
        if (existing != null) {
            if (existing.getGoogleSub() != null) {
                // The email's account is already linked to a different Google account.
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                        "An account with this email already exists. Sign in with your password.");
            }
            // Registering never proved the email, so the account's password may belong to whoever registered first,
            // not to the person Google just vouched for. The password goes and so do any sessions it started: from now
            // on the owner signs in with Google.
            existing.linkGoogle(identity.sub());
            existing.dropPassword();
            User linked = users.saveAndFlush(existing);
            endSessions(email);
            return linked;
        }
        String name = identity.name().trim();
        try {
            return users.saveAndFlush(User.fromGoogle(email, identity.sub(),
                    name.length() > DISPLAY_NAME_MAX ? name.substring(0, DISPLAY_NAME_MAX) : name));
        } catch (DataIntegrityViolationException raced) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This account was just created. Please try again.");
        }
    }

    /** Signs the account out everywhere it is signed in. */
    private void endSessions(String principalName) {
        FindByIndexNameSessionRepository<? extends Session> repository = sessions.getIfAvailable();
        if (repository != null) {
            repository.findByPrincipalName(principalName).keySet().forEach(repository::deleteById);
        }
    }

    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void logout(HttpServletRequest request, HttpServletResponse response, Authentication authentication) {
        new SecurityContextLogoutHandler().logout(request, response, authentication);
    }

    @GetMapping("/me")
    public UserResponse me(@AuthenticationPrincipal AppUserPrincipal principal) {
        return users.findById(principal.id()).map(AuthController::toResponse)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
    }

    /** Stores the login in the session. The session id is replaced first, so an id planted before login is useless. */
    private void signIn(AppUserPrincipal principal, HttpServletRequest request, HttpServletResponse response) {
        if (request.getSession(false) != null) {
            request.changeSessionId();
        }
        Authentication authenticated = UsernamePasswordAuthenticationToken.authenticated(
                principal, null, principal.getAuthorities());
        SecurityContext context = holder.createEmptyContext();
        context.setAuthentication(authenticated);
        holder.setContext(context);
        contextRepository.saveContext(context, request, response);
    }

    private void refuseIfLimited(String key, int limit) {
        long seconds = limiter.retryAfter(key, limit);
        if (seconds > 0) {
            throw new TooManyAttempts(seconds);
        }
    }

    /** A 429 that tells the client how long to wait. */
    static final class TooManyAttempts extends ResponseStatusException {
        private final long retryAfterSeconds;

        TooManyAttempts(long retryAfterSeconds) {
            super(HttpStatus.TOO_MANY_REQUESTS, "Too many attempts. Please wait a few minutes and try again.");
            this.retryAfterSeconds = retryAfterSeconds;
        }

        @Override
        public HttpHeaders getHeaders() {
            HttpHeaders headers = new HttpHeaders();
            headers.set(HttpHeaders.RETRY_AFTER, Long.toString(retryAfterSeconds));
            return headers;
        }
    }

    private static UserResponse toResponse(User user) {
        return new UserResponse(user.getId(), user.getEmail(), user.getDisplayName());
    }
}
