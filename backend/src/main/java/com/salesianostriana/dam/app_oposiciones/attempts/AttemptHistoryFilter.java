package com.salesianostriana.dam.app_oposiciones.attempts;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Filtros opcionales del historial (todos los nulos se ignoran). Las fechas son días naturales en
 * Europe/Madrid, ambos extremos incluidos; las notas son sobre 10, ambos extremos incluidos.
 */
public record AttemptHistoryFilter(
        Long usuarioId,
        Long testId,
        LocalDate fechaDesde,
        LocalDate fechaHasta,
        BigDecimal notaMinima,
        BigDecimal notaMaxima) {

    public AttemptHistoryFilter withUsuarioId(Long id) {
        return new AttemptHistoryFilter(id, testId, fechaDesde, fechaHasta, notaMinima, notaMaxima);
    }
}
