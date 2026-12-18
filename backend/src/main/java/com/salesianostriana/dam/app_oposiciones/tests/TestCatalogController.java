package com.salesianostriana.dam.app_oposiciones.tests;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PagedModel;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/tests")
public class TestCatalogController {
    private final TestCatalogService service;

    public TestCatalogController(TestCatalogService service) {
        this.service = service;
    }

    @GetMapping
    public PagedModel<TestCatalogDto> catalog(
            @RequestParam(required = false) String texto,
            @RequestParam(required = false, name = "etiqueta") List<Long> etiquetas,
            Pageable pageable) {
        Page<TestCatalogDto> result = service.catalog(texto, etiquetas, pageable);
        return new PagedModel<>(result);
    }

    @GetMapping("/{id}")
    public TestSummaryDto summary(@PathVariable Long id) {
        return service.summary(id);
    }

    @ExceptionHandler(TestNotFoundException.class)
    ResponseEntity<ProblemDetail> handleNotFound(TestNotFoundException exception) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, exception.getMessage());
        problem.setTitle("Test no encontrado");
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(problem);
    }
}
