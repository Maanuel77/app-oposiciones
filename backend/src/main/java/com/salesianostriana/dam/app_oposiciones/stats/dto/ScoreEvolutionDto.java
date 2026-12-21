package com.salesianostriana.dam.app_oposiciones.stats.dto;

import com.fasterxml.jackson.annotation.JsonInclude;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

/**
 * Evolución de las notas del usuario autenticado (issue #20).
 *
 * <p>Con cero intentos: {@code serie} vacía, {@code totalTestsCompletados} 0 y {@code notaMedia} y
 * {@code mejorNota} a {@code null} (no hay nota que mostrar, y un 0 sería una nota falsa).
 *
 * @param serie                  un punto por intento, en orden cronológico ascendente
 * @param notaMedia              media de las notas sobre 10 de todos los intentos (2 decimales)
 * @param totalTestsCompletados  nº de intentos entregados; un reintento cuenta como otro intento
 * @param mejorNota              nota máxima sobre 10 de todos los intentos
 */
// ALWAYS: el proyecto omite los nulos por defecto y aquí el cliente necesita ver `notaMedia: null` y `mejorNota: null`.
@JsonInclude(JsonInclude.Include.ALWAYS)
public record ScoreEvolutionDto(
        List<ScorePointDto> serie,
        BigDecimal notaMedia,
        long totalTestsCompletados,
        BigDecimal mejorNota) {

    /** Un intento en la serie. La nota la calculó el servidor al entregar (D-01). */
    public record ScorePointDto(
            Long intentoId,
            Long testId,
            String testNombre,
            Instant fecha,
            BigDecimal notaSobreDiez) {
    }
}
