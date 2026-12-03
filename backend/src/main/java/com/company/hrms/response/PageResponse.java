package com.company.hrms.response;

import java.util.List;
import java.util.function.Function;
import org.springframework.data.domain.Page;

public record PageResponse<T>(
        List<T> content,
        int page,
        int size,
        long totalElements,
        int totalPages,
        boolean last
) {
    public static <E, D> PageResponse<D> from(Page<E> source, Function<E, D> mapper) {
        List<D> mapped = source.getContent().stream().map(mapper).toList();
        return new PageResponse<>(
                mapped,
                source.getNumber(),
                source.getSize(),
                source.getTotalElements(),
                source.getTotalPages(),
                source.isLast()
        );
    }
}
