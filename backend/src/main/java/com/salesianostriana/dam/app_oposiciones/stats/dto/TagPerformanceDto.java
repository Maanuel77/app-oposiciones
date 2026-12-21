package com.salesianostriana.dam.app_oposiciones.stats.dto;

import java.math.BigDecimal;

/** Rendimiento de un usuario en una etiqueta, usando los intentos guardados por el servidor. */
public record TagPerformanceDto(
        Long etiquetaId,
        String etiquetaNombre,
        BigDecimal notaMedia,
        long totalIntentos) {
}
