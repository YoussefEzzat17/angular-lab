package com.angularlab.server.auth;

import jakarta.servlet.http.HttpServletRequest;
import java.util.Arrays;

/**
 * Where a request came from, for rate limits. Vercel puts the visitor's address first in X-Forwarded-For and Render adds
 * the address that really connected to it last. A caller that reaches Render directly can write anything in front, so
 * the first entry alone is not trusted: limits also count the connecting address ({@link #peer}), with more room
 * because every visitor coming through Vercel shares a few of its addresses.
 */
public final class ClientAddress {

    /** How many times the per-visitor limit the connecting address gets. */
    public static final int PEER_FACTOR = 20;

    private ClientAddress() {
    }

    /** The visitor's address as the proxy in front of us reported it. */
    public static String of(HttpServletRequest request) {
        String[] hops = hops(request);
        return hops.length > 0 ? hops[0] : request.getRemoteAddr();
    }

    /** The address that connected to the proxy in front of us: the one a caller cannot choose. */
    public static String peer(HttpServletRequest request) {
        String[] hops = hops(request);
        return hops.length > 0 ? hops[hops.length - 1] : request.getRemoteAddr();
    }

    private static String[] hops(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded == null || forwarded.isBlank()) {
            return new String[0];
        }
        return Arrays.stream(forwarded.split(",")).map(String::trim).filter(s -> !s.isEmpty()).toArray(String[]::new);
    }
}
