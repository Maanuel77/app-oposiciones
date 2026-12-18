package com.salesianostriana.dam.app_oposiciones.attempts.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

/**
 * Resultado detallado de un intento ya entregado. Lo devuelve el POST de la #17 y lo reutilizará el
 * GET de la #18. Contiene {@code esCorrecta} porque solo se envía DESPUÉS de entregar el examen.
 */
public record AttemptResultDetailDto(
        Long id,
        Long testId,
        String testNombre,
        Instant fechaRealizacion,
        int tiempoEmpleadoSegundos,
        BigDecimal puntuacionObtenida,
        BigDecimal puntuacionMaxima,
        BigDecimal notaSobreDiez,
        List<QuestionResultDto> preguntas) {

    public record QuestionResultDto(
            Long preguntaId,
            String enunciado,
            String explicacion,
            BigDecimal puntuacion,
            boolean acertada,
            BigDecimal puntosObtenidos,
            List<AnswerResultDto> respuestas) {
    }

    public record AnswerResultDto(
            Long id,
            String texto,
            boolean esCorrecta,
            boolean seleccionada) {
    }
}
