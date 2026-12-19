package com.aarovya.common.web;

import java.util.ArrayList;
import java.util.List;
import java.util.function.Function;
import java.util.function.Predicate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Slice;

/** Scan bounded database batches and count only authorized rows before returning the requested page. */
public final class AuthorizedPages {
    private AuthorizedPages() {
    }

    public static <T, R> Page<R> read(Pageable requested, Function<Pageable, Slice<T>> query,
            Predicate<T> authorized, Function<T, R> mapper) {
        Pageable batch = PageRequest.of(0, 100);
        List<R> content = new ArrayList<>();
        long total = 0;
        Slice<T> slice;
        do {
            slice = query.apply(batch);
            for (T row : slice) {
                if (authorized.test(row)) {
                    if (total >= requested.getOffset() && content.size() < requested.getPageSize())
                        content.add(mapper.apply(row));
                    total++;
                }
            }
            batch = slice.nextPageable();
        } while (slice.hasNext());
        return new PageImpl<>(content, requested, total);
    }
}
