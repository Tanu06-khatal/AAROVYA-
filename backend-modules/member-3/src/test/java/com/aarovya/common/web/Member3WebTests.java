package com.aarovya.common.web;

import static org.junit.jupiter.api.Assertions.*;
import java.time.Duration;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.SliceImpl;
import org.springframework.http.HttpStatus;
import com.aarovya.record.exception.RecordException;

class Member3WebTests {
    @Test
    void rateLimitIsActorAndRouteScopedAndResets() {
        Member3RateLimiter limiter = new Member3RateLimiter();
        long now = 100;
        limiter.check(1L, "read", 1, now);
        assertEquals(HttpStatus.TOO_MANY_REQUESTS, assertThrows(RecordException.class,
                () -> limiter.check(1L, "read", 1, now)).getStatus());
        limiter.check(2L, "read", 1, now);
        limiter.check(1L, "write", 1, now);
        limiter.check(1L, "read", 1, now + Duration.ofMinutes(1).toNanos());
    }

    @Test
    void authorizedPagesCountAcrossSlices() {
        var page = AuthorizedPages.read(PageRequest.of(1, 1), batch ->
                batch.getPageNumber() == 0 ? new SliceImpl<>(List.of(1, 2, 3), batch, true)
                        : new SliceImpl<>(List.of(4, 5, 6), batch, false),
                value -> value % 2 == 0, Object::toString);
        assertEquals(List.of("4"), page.getContent());
        assertEquals(3, page.getTotalElements());
    }
}
