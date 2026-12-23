package com.salesianostriana.dam.app_oposiciones.attempts.scoring;

import java.math.BigDecimal;
import java.util.List;

/**
 * Resultado de corregir un intento completo.
 *
 * @param preguntas          corrección de cada pregunta, en el orden recibido
 * @param puntuacionObtenida suma de los puntos de las preguntas acertadas
 * @param puntuacionMaxima   suma de los puntos de todas las preguntas del test
 * @param notaSobreDiez      puntuacionObtenida / puntuacionMaxima * 10, sin redondeo de presentación (P-04 pendiente)
 */
public record ResultadoCorreccion(
        List<CorreccionPregunta> preguntas,
        BigDecimal puntuacionObtenida,
        BigDecimal puntuacionMaxima,
        BigDecimal notaSobreDiez) {

    public ResultadoCorreccion {
        preguntas = List.copyOf(preguntas);
    }
}
