package com.salesianostriana.dam.app_oposiciones.attempts.scoring;

import static org.assertj.core.api.Assertions.assertThat;

import com.salesianostriana.dam.app_oposiciones.attempts.dto.SelectedAnswersDto;
import com.salesianostriana.dam.app_oposiciones.attempts.validation.SeleccionesValidator;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.junit.jupiter.api.Test;

/**
 * Escenarios con los valores reales del test demo del seed (puntuaciones 0,50 / 0,75 / 1,00 / 1,50 = 3,75;
 * la cuarta es multirrespuesta con dos correctas). Los ids son ficticios: NO leen la base de datos ni
 * pasan por el endpoint; comprueban validador + calculadora de extremo a extremo en memoria.
 */
class EscenarioTestDemoTest {

    private static final List<PreguntaACorregir> DEMO = List.of(
            new PreguntaACorregir(1L, new BigDecimal("0.50"), Set.of(13L)),
            new PreguntaACorregir(2L, new BigDecimal("0.75"), Set.of(23L)),
            new PreguntaACorregir(3L, new BigDecimal("1.00"), Set.of(34L)),
            new PreguntaACorregir(4L, new BigDecimal("1.50"), Set.of(41L, 42L)));

    private static final Map<Long, Set<Long>> OPCIONES = Map.of(
            1L, Set.of(11L, 12L, 13L, 14L),
            2L, Set.of(21L, 22L, 23L, 24L),
            3L, Set.of(31L, 32L, 33L, 34L),
            4L, Set.of(41L, 42L, 43L, 44L));

    private ResultadoCorreccion corregir(List<SelectedAnswersDto> selecciones) {
        return CalculadoraNota.corregir(DEMO, SeleccionesValidator.validar(1L, OPCIONES, selecciones));
    }

    @Test
    void todoCorrectoDa10() {
        ResultadoCorreccion r = corregir(List.of(
                new SelectedAnswersDto(1L, List.of(13L)),
                new SelectedAnswersDto(2L, List.of(23L)),
                new SelectedAnswersDto(3L, List.of(34L)),
                new SelectedAnswersDto(4L, List.of(41L, 42L))));

        assertThat(r.puntuacionObtenida()).isEqualByComparingTo("3.75");
        assertThat(r.puntuacionMaxima()).isEqualByComparingTo("3.75");
        assertThat(r.notaSobreDiez()).isEqualByComparingTo("10");
    }

    @Test
    void tresPrimerasBienYFaltaUnaCorrectaEnLaUltimaDa6() {
        ResultadoCorreccion r = corregir(List.of(
                new SelectedAnswersDto(1L, List.of(13L)),
                new SelectedAnswersDto(2L, List.of(23L)),
                new SelectedAnswersDto(3L, List.of(34L)),
                new SelectedAnswersDto(4L, List.of(41L))));

        assertThat(r.puntuacionObtenida()).isEqualByComparingTo("2.25");
        assertThat(r.notaSobreDiez()).isEqualByComparingTo("6");
        assertThat(r.preguntas().get(3).acertada()).isFalse();
    }
}
