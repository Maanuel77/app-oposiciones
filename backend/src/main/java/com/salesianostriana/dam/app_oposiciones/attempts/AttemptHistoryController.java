package com.salesianostriana.dam.app_oposiciones.attempts;

import com.salesianostriana.dam.app_oposiciones.attempts.dto.AttemptHistoryDto;

import java.math.BigDecimal;
import java.time.LocalDate;

import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PagedModel;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Historial propio (issue #19). Controlador separado de {@link AttemptController} (lo edita la #18).
 * Ojo con la #18: GET /api/attempts/{id} convivirá con este /api/attempts/me; Spring da prioridad a la ruta
 * literal, pero el {@code {id}} debe ser numérico para no confundirse.
 */
@RestController
@RequestMapping("/api/attempts/me")
public class AttemptHistoryController {

    private final AttemptHistoryService service;

    public AttemptHistoryController(AttemptHistoryService service) {
        this.service = service;
    }

    /** USER o ADMIN autenticado: siempre y solo sus propios intentos, más recientes primero. */
    @GetMapping
    public PagedModel<AttemptHistoryDto> mine(
            @RequestParam(required = false) Long testId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fechaDesde,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fechaHasta,
            @RequestParam(required = false) BigDecimal notaMinima,
            @RequestParam(required = false) BigDecimal notaMaxima,
            Pageable pageable,
            Authentication authentication) {
        AttemptHistoryFilter filter = new AttemptHistoryFilter(null, testId, fechaDesde, fechaHasta, notaMinima, notaMaxima);
        return new PagedModel<>(service.mine(authentication.getName(), filter, pageable));
    }
}
