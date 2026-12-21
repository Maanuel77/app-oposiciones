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
import org.springframework.security.core.Authentication;

@RestController
@RequestMapping("/api/tests")
public class TestCatalogController {
    private final TestCatalogService service;
    private final TestManagementService management;

    public TestCatalogController(TestCatalogService service, TestManagementService management) {
        this.service = service;
        this.management = management;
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

    @GetMapping("/gestion")
    public PagedModel<TestCatalogDto> managedCatalog(
            @RequestParam(required = false) String texto,
            @RequestParam(required = false, name = "etiqueta") List<Long> etiquetas,
            Pageable pageable, Authentication authentication) {
        return new PagedModel<>(service.managedCatalog(texto, etiquetas, pageable,
                authentication.getName(), isAdmin(authentication)));
    }

    @GetMapping("/gestion/{id}")
    public ManagedTestSummaryDto managedSummary(@PathVariable Long id, Authentication authentication) {
        return management.managedView(id, authentication.getName(), isAdmin(authentication));
    }

    @GetMapping("/gestion/{id}/resumen")
    public TestManagementInfoDto managementInfo(@PathVariable Long id, Authentication authentication) {
        return management.managementInfo(id, authentication.getName(), isAdmin(authentication));
    }

    private boolean isAdmin(Authentication authentication) {
        return authentication.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }

    @org.springframework.web.bind.annotation.PostMapping
    public ResponseEntity<TestSummaryDto> create(@jakarta.validation.Valid @org.springframework.web.bind.annotation.RequestBody SaveTestRequestDto request,
                                                  Authentication authentication) {
        TestSummaryDto created = management.create(request, authentication.getName());
        return ResponseEntity.created(java.net.URI.create("/api/tests/" + created.id())).body(created);
    }

    @org.springframework.web.bind.annotation.PutMapping("/{id}")
    public TestSummaryDto update(@PathVariable Long id,
                                 @jakarta.validation.Valid @org.springframework.web.bind.annotation.RequestBody SaveTestRequestDto request,
                                 Authentication authentication) {
        boolean admin = authentication.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        return management.update(id, request, authentication.getName(), admin);
    }

    @org.springframework.web.bind.annotation.DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id, Authentication authentication) {
        boolean admin = authentication.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        management.delete(id, authentication.getName(), admin);
        return ResponseEntity.noContent().build();
    }

    @ExceptionHandler(TestNotFoundException.class)
    ResponseEntity<ProblemDetail> handleNotFound(TestNotFoundException exception) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, exception.getMessage());
        problem.setTitle("Test no encontrado");
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(problem);
    }

    @ExceptionHandler(TestForbiddenException.class)
    ResponseEntity<ProblemDetail> handleForbidden(TestForbiddenException exception) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.FORBIDDEN, exception.getMessage());
        problem.setTitle("Sin permiso para gestionar el test");
        return ResponseEntity.status(HttpStatus.FORBIDDEN).body(problem);
    }

    @ExceptionHandler(TestTagsNotFoundException.class)
    ResponseEntity<ProblemDetail> handleInvalidTags(TestTagsNotFoundException exception) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, exception.getMessage());
        problem.setTitle("Etiquetas no válidas");
        return ResponseEntity.badRequest().body(problem);
    }
}
