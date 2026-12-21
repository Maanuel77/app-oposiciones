package com.salesianostriana.dam.app_oposiciones.attempts;

import com.salesianostriana.dam.app_oposiciones.attempts.dto.AttemptHistoryAdminDto;

import java.math.BigDecimal;
import java.time.LocalDate;

import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PagedModel;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Historial global (issue #19), solo ADMIN: SecurityConfig exige el rol a /api/admin/** y se repite aquí. */
@RestController
@RequestMapping("/api/admin/attempts")
@PreAuthorize("hasRole('ADMIN')")
public class AdminAttemptHistoryController {

    private final AttemptHistoryService service;

    public AdminAttemptHistoryController(AttemptHistoryService service) {
        this.service = service;
    }

    @GetMapping
    public PagedModel<AttemptHistoryAdminDto> all(
            @RequestParam(required = false) Long usuarioId,
            @RequestParam(required = false) Long testId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fechaDesde,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fechaHasta,
            @RequestParam(required = false) BigDecimal notaMinima,
            @RequestParam(required = false) BigDecimal notaMaxima,
            Pageable pageable) {
        AttemptHistoryFilter filter = new AttemptHistoryFilter(usuarioId, testId, fechaDesde, fechaHasta, notaMinima, notaMaxima);
        return new PagedModel<>(service.all(filter, pageable));
    }
}
