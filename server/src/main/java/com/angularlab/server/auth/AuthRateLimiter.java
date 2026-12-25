package com.angularlab.server.auth;

import java.time.Clock;
import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/**
 * Counts attempts per key in fixed windows, so one address or one account cannot try passwords without end. It lives in
 * memory, which is enough for a single instance; a restart forgets the counts, which only ever helps the visitor.
 */
@Component
public class AuthRateLimiter {

    /** Old windows are swept once the map grows past this, so a flood of fake keys cannot exhaust memory. */
    private static final int SWEEP_ABOVE = 10_000;
    /**
     * If a flood inside one window still leaves more keys than this after the sweep, the counts are dropped, like a
     * restart would: memory stays bounded, and the connecting-address limits fill up again within moments.
     */
    static final int HARD_CAP = 100_000;

    private record Window(long startedAt, int count) {
    }

    private final Map<String, Window> windows = new ConcurrentHashMap<>();
    private final Clock clock;
    private final long windowMillis;

    @Autowired
    public AuthRateLimiter(@Value("${app.rate-limit.window:15m}") Duration window) {
        this(window, Clock.systemUTC());
    }

    AuthRateLimiter(Duration window, Clock clock) {
        this.windowMillis = window.toMillis();
        this.clock = clock;
    }

    /** Seconds until the key may try again, or 0 when it is still under its limit. */
    public long retryAfter(String key, int limit) {
        Window w = windows.get(key);
        long now = clock.millis();
        if (w == null || now - w.startedAt() >= windowMillis || w.count() < limit) {
            return 0;
        }
        return Math.max(1, (w.startedAt() + windowMillis - now + 999) / 1000);
    }

    public void record(String key) {
        long now = clock.millis();
        if (windows.size() > SWEEP_ABOVE) {
            windows.values().removeIf(w -> now - w.startedAt() >= windowMillis);
            if (windows.size() > HARD_CAP) {
                windows.clear();
            }
        }
        windows.compute(key, (k, w) -> w == null || now - w.startedAt() >= windowMillis
                ? new Window(now, 1)
                : new Window(w.startedAt(), w.count() + 1));
    }

    public void reset(String key) {
        windows.remove(key);
    }
}
