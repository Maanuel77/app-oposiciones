package com.salesianostriana.dam.app_oposiciones.tests;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TestCatalogService {
    private final TestRepository repository;
    private final int defaultPageSize;
    private final int maxPageSize;

    public TestCatalogService(
            TestRepository repository,
            @Value("${app.pagination.default-page-size:10}") int defaultPageSize,
            @Value("${app.pagination.max-page-size:100}") int maxPageSize) {
        this.repository = repository;
        this.defaultPageSize = defaultPageSize;
        this.maxPageSize = maxPageSize;
    }

    @Transactional(readOnly = true)
    public Page<TestCatalogDto> catalog(String texto, List<Long> etiquetas, Pageable requested) {
        int size = requested.isPaged()
                ? Math.min(requested.getPageSize(), maxPageSize)
                : defaultPageSize;
        Pageable pageable = org.springframework.data.domain.PageRequest.of(
                requested.isPaged() ? requested.getPageNumber() : 0,
                size,
                Sort.by(Sort.Direction.DESC, "id"));

        String normalizedText = texto == null ? "" : texto.trim();
        Set<Long> tagIds = etiquetas == null ? Set.of() : etiquetas.stream()
                .filter(id -> id != null && id > 0)
                .collect(Collectors.toSet());
        Page<Long> idsPage = repository.findCatalogIds(
                normalizedText,
                !tagIds.isEmpty(),
                tagIds.isEmpty() ? Set.of(-1L) : tagIds,
                pageable);

        if (idsPage.isEmpty()) {
            return new PageImpl<>(List.of(), pageable, idsPage.getTotalElements());
        }

        List<Long> ids = idsPage.getContent();
        Map<Long, Test> testsById = repository.findCatalogEntriesWithRelations(ids).stream()
                .collect(Collectors.toMap(Test::getId, Function.identity()));
        Map<Long, Long> questionCounts = questionCounts(ids);
        List<TestCatalogDto> content = ids.stream()
                .map(testsById::get)
                .filter(java.util.Objects::nonNull)
                .map(test -> toCatalogDto(test, questionCounts.getOrDefault(test.getId(), 0L)))
                .toList();
        return new PageImpl<>(content, pageable, idsPage.getTotalElements());
    }

    @Transactional(readOnly = true)
    public TestSummaryDto summary(Long id) {
        Test test = repository.findActiveWithRelationsById(id).orElseThrow(() -> new TestNotFoundException(id));
        return toSummaryDto(test, repository.countQuestionsByTestId(id));
    }

    private Map<Long, Long> questionCounts(List<Long> ids) {
        Map<Long, Long> counts = new HashMap<>();
        for (Object[] row : repository.countQuestionsByTestIds(ids)) {
            counts.put((Long) row[0], (Long) row[1]);
        }
        return counts;
    }

    private TestCatalogDto toCatalogDto(Test test, long questionCount) {
        return new TestCatalogDto(
                test.getId(), test.getNombre(), test.getDescripcion(), test.getTiempoLimiteMinutos(),
                etiquetas(test), questionCount,
                test.getUsuario() == null ? null : test.getUsuario().getId(),
                test.getUsuario() == null ? null : test.getUsuario().getNombre());
    }

    private TestSummaryDto toSummaryDto(Test test, long questionCount) {
        return new TestSummaryDto(
                test.getId(), test.getNombre(), test.getDescripcion(), test.getTiempoLimiteMinutos(),
                etiquetas(test), questionCount,
                test.getUsuario() == null ? null : test.getUsuario().getId(),
                test.getUsuario() == null ? null : test.getUsuario().getNombre());
    }

    private List<TestEtiquetaDto> etiquetas(Test test) {
        return test.getEtiquetas().stream().map(TestEtiquetaDto::from).toList();
    }
}
