package com.salesianostriana.dam.app_oposiciones.attempts.scoring;

import java.math.BigDecimal;
import java.math.MathContext;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;

/**
 * Cálculo puro de la corrección de un intento (issue #17, decisión D-01).
 *
 * <ul>
 *   <li>Una pregunta se acierta solo si el conjunto de opciones marcadas es igual al de correctas;
 *       el orden no importa y no hay aciertos parciales.</li>
 *   <li>Se suman los puntos de las preguntas acertadas; las falladas o sin contestar suman cero.</li>
 *   <li>notaSobreDiez = puntuacionObtenida / puntuacionMaxima * 10.</li>
 * </ul>
 *
 * Sin Spring ni JPA: la validación de pertenencia de opciones, la propiedad y la persistencia son
 * responsabilidad del servicio que la use. El redondeo de presentación está pendiente (P-04): aquí la
 * división solo usa precisión decimal de 16 dígitos (DECIMAL64) para no fallar con cocientes periódicos.
 */
public final class CalculadoraNota {

    private static final BigDecimal DIEZ = BigDecimal.TEN;

    private CalculadoraNota() {
    }

    /**
     * @param preguntas                preguntas del test (al menos una)
     * @param marcadasPorPregunta      opciones marcadas por el usuario, por id de pregunta;
     *                                 una pregunta ausente cuenta como sin contestar
     */
    public static ResultadoCorreccion corregir(List<PreguntaACorregir> preguntas,
                                               Map<Long, Set<Long>> marcadasPorPregunta) {
        Objects.requireNonNull(preguntas, "preguntas");
        Objects.requireNonNull(marcadasPorPregunta, "marcadasPorPregunta");
        if (preguntas.isEmpty()) {
            // La issue #17 trata el test sin preguntas como error (TestHasNoQuestionsException en el servicio)
            throw new IllegalArgumentException("El test no tiene preguntas");
        }

        List<CorreccionPregunta> correcciones = preguntas.stream()
                .map(p -> corregirPregunta(p, marcadasPorPregunta.getOrDefault(p.preguntaId(), Set.of())))
                .toList();

        BigDecimal obtenida = correcciones.stream()
                .map(CorreccionPregunta::puntosObtenidos)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal maxima = preguntas.stream()
                .map(PreguntaACorregir::puntuacion)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal nota = obtenida.multiply(DIEZ).divide(maxima, MathContext.DECIMAL64);
        return new ResultadoCorreccion(correcciones, obtenida, maxima, nota);
    }

    private static CorreccionPregunta corregirPregunta(PreguntaACorregir pregunta, Set<Long> marcadas) {
        // Set.equals compara contenido, no orden: {1,3} y {3,1} son iguales
        boolean acertada = pregunta.respuestasCorrectasIds().equals(Set.copyOf(marcadas));
        BigDecimal puntos = acertada ? pregunta.puntuacion() : BigDecimal.ZERO;
        return new CorreccionPregunta(pregunta.preguntaId(), acertada, puntos);
    }
}
