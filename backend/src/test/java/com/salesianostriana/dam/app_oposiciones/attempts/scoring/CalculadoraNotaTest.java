package com.salesianostriana.dam.app_oposiciones.attempts.scoring;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/**
 * Pruebas unitarias puras (sin Spring ni JPA) de la regla D-01 de la issue #17.
 * Los importes decimales se comparan con isEqualByComparingTo: 10 y 10.0 son la misma nota.
 */
@DisplayName("CalculadoraNota (D-01)")
class CalculadoraNotaTest {

    private static PreguntaACorregir pregunta(long id, String puntos, Long... correctas) {
        return new PreguntaACorregir(id, new BigDecimal(puntos), Set.of(correctas));
    }

    @Nested
    @DisplayName("Respuesta única")
    class RespuestaUnica {

        private final PreguntaACorregir p1 = pregunta(1L, "2", 11L); // opciones 10, 11, 12; correcta 11

        @Test
        @DisplayName("marcar la correcta acierta y da todos los puntos")
        void aciertaConLaCorrecta() {
            ResultadoCorreccion r = CalculadoraNota.corregir(List.of(p1), Map.of(1L, Set.of(11L)));

            assertThat(r.preguntas()).singleElement().satisfies(c -> {
                assertThat(c.acertada()).isTrue();
                assertThat(c.puntosObtenidos()).isEqualByComparingTo("2");
            });
            assertThat(r.puntuacionObtenida()).isEqualByComparingTo("2");
            assertThat(r.puntuacionMaxima()).isEqualByComparingTo("2");
            assertThat(r.notaSobreDiez()).isEqualByComparingTo("10");
        }

        @Test
        @DisplayName("marcar otra opción falla y suma cero")
        void fallaConOtraOpcion() {
            ResultadoCorreccion r = CalculadoraNota.corregir(List.of(p1), Map.of(1L, Set.of(12L)));

            assertThat(r.preguntas().getFirst().acertada()).isFalse();
            assertThat(r.preguntas().getFirst().puntosObtenidos()).isEqualByComparingTo("0");
            assertThat(r.notaSobreDiez()).isEqualByComparingTo("0");
        }
    }

    @Nested
    @DisplayName("Multirrespuesta")
    class Multirrespuesta {

        // Opciones 20, 21, 22, 23; correctas 20 y 22
        private final PreguntaACorregir p2 = pregunta(2L, "3", 20L, 22L);

        @Test
        @DisplayName("marcar exactamente las correctas acierta")
        void aciertaConConjuntoExacto() {
            ResultadoCorreccion r = CalculadoraNota.corregir(List.of(p2), Map.of(2L, Set.of(20L, 22L)));

            assertThat(r.preguntas().getFirst().acertada()).isTrue();
            assertThat(r.puntuacionObtenida()).isEqualByComparingTo("3");
            assertThat(r.notaSobreDiez()).isEqualByComparingTo("10");
        }

        @Test
        @DisplayName("el orden en que se marcan las opciones no importa")
        void ordenDistintoAcierta() {
            Set<Long> marcadasEnOtroOrden = new LinkedHashSet<>(List.of(22L, 20L));

            ResultadoCorreccion r = CalculadoraNota.corregir(List.of(p2), Map.of(2L, marcadasEnOtroOrden));

            assertThat(r.preguntas().getFirst().acertada()).isTrue();
            assertThat(r.puntuacionObtenida()).isEqualByComparingTo("3");
        }

        @Test
        @DisplayName("omitir una correcta falla: no hay aciertos parciales")
        void omitirUnaCorrectaFalla() {
            ResultadoCorreccion r = CalculadoraNota.corregir(List.of(p2), Map.of(2L, Set.of(20L)));

            assertThat(r.preguntas().getFirst().acertada()).isFalse();
            assertThat(r.preguntas().getFirst().puntosObtenidos()).isEqualByComparingTo("0");
            assertThat(r.notaSobreDiez()).isEqualByComparingTo("0");
        }

        @Test
        @DisplayName("añadir una incorrecta a las correctas falla")
        void incorrectaExtraFalla() {
            ResultadoCorreccion r = CalculadoraNota.corregir(List.of(p2), Map.of(2L, Set.of(20L, 22L, 23L)));

            assertThat(r.preguntas().getFirst().acertada()).isFalse();
            assertThat(r.preguntas().getFirst().puntosObtenidos()).isEqualByComparingTo("0");
        }
    }

    @Nested
    @DisplayName("Puntuación y nota")
    class PuntuacionYNota {

        @Test
        @DisplayName("suma solo los puntos de las acertadas, ponderados por pregunta")
        void sumaPonderada() {
            List<PreguntaACorregir> test = List.of(
                    pregunta(1L, "1", 11L),          // fallada
                    pregunta(2L, "2.5", 20L, 22L),   // acertada (multirrespuesta)
                    pregunta(3L, "1.5", 31L));       // acertada
            Map<Long, Set<Long>> marcadas = Map.of(
                    1L, Set.of(12L),
                    2L, Set.of(22L, 20L),
                    3L, Set.of(31L));

            ResultadoCorreccion r = CalculadoraNota.corregir(test, marcadas);

            assertThat(r.preguntas()).extracting(CorreccionPregunta::acertada).containsExactly(false, true, true);
            assertThat(r.preguntas()).extracting(CorreccionPregunta::puntosObtenidos)
                    .usingComparatorForType(BigDecimal::compareTo, BigDecimal.class)
                    .containsExactly(BigDecimal.ZERO, new BigDecimal("2.5"), new BigDecimal("1.5"));
            assertThat(r.puntuacionObtenida()).isEqualByComparingTo("4");
            assertThat(r.puntuacionMaxima()).isEqualByComparingTo("5");
            // 4 / 5 * 10 = 8
            assertThat(r.notaSobreDiez()).isEqualByComparingTo("8");
        }

        @Test
        @DisplayName("una pregunta sin contestar cuenta como no acertada")
        void sinContestarSumaCero() {
            List<PreguntaACorregir> test = List.of(pregunta(1L, "1", 11L), pregunta(2L, "3", 21L));

            ResultadoCorreccion r = CalculadoraNota.corregir(test, Map.of(2L, Set.of(21L)));

            assertThat(r.preguntas().getFirst().acertada()).isFalse();
            assertThat(r.puntuacionObtenida()).isEqualByComparingTo("3");
            // 3 / 4 * 10 = 7.5
            assertThat(r.notaSobreDiez()).isEqualByComparingTo("7.5");
        }

        @Test
        @DisplayName("un test sin preguntas se rechaza")
        void testSinPreguntas() {
            assertThatThrownBy(() -> CalculadoraNota.corregir(List.of(), Map.of()))
                    .isInstanceOf(IllegalArgumentException.class);
        }
    }
}
