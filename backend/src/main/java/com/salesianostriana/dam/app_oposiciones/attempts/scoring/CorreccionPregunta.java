package com.salesianostriana.dam.app_oposiciones.attempts.scoring;

import java.math.BigDecimal;

/**
 * Resultado de corregir una pregunta.
 *
 * @param preguntaId      identificador de la pregunta
 * @param acertada        true solo si lo marcado coincide exactamente con las correctas (D-01)
 * @param puntosObtenidos puntuación de la pregunta si se acierta; cero si no
 */
public record CorreccionPregunta(Long preguntaId, boolean acertada, BigDecimal puntosObtenidos) {
}
