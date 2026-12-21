package com.salesianostriana.dam.app_oposiciones.attempts.scoring;

import java.math.BigDecimal;
import java.util.Objects;
import java.util.Set;

/**
 * Datos mínimos de una pregunta para corregirla, sin depender de JPA.
 *
 * @param preguntaId             identificador de la pregunta
 * @param puntuacion             puntos de la pregunta dentro del test
 * @param respuestasCorrectasIds identificadores de las opciones correctas (una o varias)
 */
public record PreguntaACorregir(Long preguntaId, BigDecimal puntuacion, Set<Long> respuestasCorrectasIds) {

    public PreguntaACorregir {
        Objects.requireNonNull(preguntaId, "preguntaId");
        Objects.requireNonNull(puntuacion, "puntuacion");
        respuestasCorrectasIds = Set.copyOf(Objects.requireNonNull(respuestasCorrectasIds, "respuestasCorrectasIds"));
    }
}
