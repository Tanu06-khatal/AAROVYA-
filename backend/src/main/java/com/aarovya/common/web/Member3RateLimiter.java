package com.aarovya.common.web;

import java.time.Duration;
import java.util.HashMap;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import com.aarovya.record.exception.RecordException;

/** Bounded local fixed-window protection. Distributed enforcement is a shared deployment concern. */
@Component
public class Member3RateLimiter {
    private static final int MAX_BUCKETS = 10000;
    private static final long WINDOW = Duration.ofMinutes(1).toNanos();
    private final Map<String, Bucket> buckets = new HashMap<>();
    private long lastCleanup;

    public synchronized void check(Long actor, String action, int limit, long now) {
        if (limit < 1) {
            throw new RecordException(HttpStatus.SERVICE_UNAVAILABLE, "RATE_LIMIT_UNAVAILABLE", "Rate limit configuration is unavailable.");
        }
        if (now - lastCleanup >= WINDOW || buckets.size() >= MAX_BUCKETS) {
            buckets.values().removeIf(bucket -> now - bucket.started >= WINDOW);
            lastCleanup = now;
        }
        String key = actor + ":" + action;
        Bucket bucket = buckets.get(key);
        if (bucket == null || now - bucket.started >= WINDOW) {
            if (bucket == null && buckets.size() >= MAX_BUCKETS) throw limited();
            bucket = new Bucket(now);
            buckets.put(key, bucket);
        }
        if (bucket.count >= limit) throw limited();
        bucket.count++;
    }

    private RecordException limited() {
        return new RecordException(HttpStatus.TOO_MANY_REQUESTS, "RATE_LIMIT", "Request rate limit reached.");
    }

    private static class Bucket {
        private final long started;
        private int count;
        private Bucket(long started) {
            this.started = started;
        }
    }
}
