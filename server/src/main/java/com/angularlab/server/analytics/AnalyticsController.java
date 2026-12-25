package com.angularlab.server.analytics;

import com.angularlab.server.analytics.AnalyticsDtos.ErrorReport;
import com.angularlab.server.analytics.AnalyticsDtos.EventBatch;
import com.angularlab.server.analytics.AnalyticsDtos.Summary;
import com.angularlab.server.auth.AppUserPrincipal;
import com.angularlab.server.auth.AuthRateLimiter;
import com.angularlab.server.auth.ClientAddress;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.util.Arrays;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
public class AnalyticsController {

    private final AnalyticsService analytics;
    private final AuthRateLimiter limiter;
    private final int batchesPerVisitor;
    private final int batchesPerIp;
    private final int errorsPerIp;
    private final Set<String> adminEmails;

    public AnalyticsController(AnalyticsService analytics, AuthRateLimiter limiter,
                               @Value("${app.rate-limit.event-batches-per-visitor:60}") int batchesPerVisitor,
                               @Value("${app.rate-limit.event-batches-per-ip:300}") int batchesPerIp,
                               @Value("${app.rate-limit.errors-per-ip:30}") int errorsPerIp,
                               @Value("${app.admin.emails:}") String adminEmails) {
        this.analytics = analytics;
        this.limiter = limiter;
        this.batchesPerVisitor = batchesPerVisitor;
        this.batchesPerIp = batchesPerIp;
        this.errorsPerIp = errorsPerIp;
        this.adminEmails = Arrays.stream(adminEmails.split(","))
                .map(e -> e.trim().toLowerCase(Locale.ROOT)).filter(e -> !e.isEmpty()).collect(Collectors.toUnmodifiableSet());
    }

    /**
     * Open to guests (CSRF still applies). The user id comes from the session when there is one, never from the body.
     * Limits are per visitor id and per address, so one browser or one script cannot fill the table.
     */
    @PostMapping("/api/events")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void record(@Valid @RequestBody EventBatch body, @AuthenticationPrincipal AppUserPrincipal user,
                       HttpServletRequest request) {
        String visitorKey = "events-visitor:" + body.visitorId();
        String ipKey = "events-ip:" + ClientAddress.of(request);
        String peerKey = "events-peer:" + ClientAddress.peer(request);
        refuseIfLimited(visitorKey, batchesPerVisitor);
        refuseIfLimited(ipKey, batchesPerIp);
        refuseIfLimited(peerKey, batchesPerIp * ClientAddress.PEER_FACTOR);
        limiter.record(visitorKey);
        limiter.record(ipKey);
        limiter.record(peerKey);
        analytics.record(body.visitorId(), user == null ? null : user.id(), body.events());
    }

    /** Open to guests, like the events, and limited per address so a loop of errors cannot fill the table. */
    @PostMapping("/api/errors")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void recordError(@Valid @RequestBody ErrorReport body, HttpServletRequest request) {
        String ipKey = "errors-ip:" + ClientAddress.of(request);
        String peerKey = "errors-peer:" + ClientAddress.peer(request);
        refuseIfLimited(ipKey, errorsPerIp);
        refuseIfLimited(peerKey, errorsPerIp * ClientAddress.PEER_FACTOR);
        limiter.record(ipKey);
        limiter.record(peerKey);
        analytics.recordError(body);
    }

    /** For the accounts listed in ADMIN_EMAILS only. Anyone else gets 404, so the page does not reveal it exists. */
    @GetMapping("/api/admin/analytics")
    public Summary summary(@AuthenticationPrincipal AppUserPrincipal user, @RequestParam(defaultValue = "30") int days) {
        if (user == null || !adminEmails.contains(user.email().toLowerCase(Locale.ROOT))) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }
        return analytics.summary(Math.clamp(days, 1, 90));
    }

    private void refuseIfLimited(String key, int limit) {
        long seconds = limiter.retryAfter(key, limit);
        if (seconds > 0) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "Too many events.") {
                @Override
                public HttpHeaders getHeaders() {
                    HttpHeaders headers = new HttpHeaders();
                    headers.set(HttpHeaders.RETRY_AFTER, Long.toString(seconds));
                    return headers;
                }
            };
        }
    }
}
