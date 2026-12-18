package com.salesianostriana.dam.app_oposiciones.attempts.validation;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.salesianostriana.dam.app_oposiciones.attempts.dto.SelectedAnswersDto;
import com.salesianostriana.dam.app_oposiciones.attempts.exception.InvalidAnswerForQuestionException;
import com.salesianostriana.dam.app_oposiciones.attempts.exception.TestHasNoQuestionsException;

import java.util.List;
import java.util.Map;
import java.util.Set;

import org.junit.jupiter.api.Test;

class SeleccionesValidatorTest {

    // Pregunta 1 con opciones 10-13; pregunta 2 con opciones 20-23
    private static final Map<Long, Set<Long>> OPCIONES = Map.of(
            1L, Set.of(10L, 11L, 12L, 13L),
            2L, Set.of(20L, 21L, 22L, 23L));

    @Test
    void devuelveLoMarcadoPorPreguntaCuandoTodoPerteneceAlTest() {
        Map<Long, Set<Long>> marcadas = SeleccionesValidator.validar(7L, OPCIONES, List.of(
                new SelectedAnswersDto(1L, List.of(12L)),
                new SelectedAnswersDto(2L, List.of(20L, 22L))));

        assertThat(marcadas).containsEntry(1L, Set.of(12L)).containsEntry(2L, Set.of(20L, 22L));
    }

    @Test
    void preguntaSinContestarPuedeVenirConListaVaciaOAusente() {
        Map<Long, Set<Long>> marcadas = SeleccionesValidator.validar(7L, OPCIONES, List.of(
                new SelectedAnswersDto(1L, List.of())));

        assertThat(marcadas).containsEntry(1L, Set.of()).doesNotContainKey(2L);
    }

    @Test
    void testSinPreguntasLanzaTestHasNoQuestions() {
        assertThatThrownBy(() -> SeleccionesValidator.validar(7L, Map.of(), List.of()))
                .isInstanceOf(TestHasNoQuestionsException.class)
                .hasMessageContaining("7");
    }

    @Test
    void preguntaQueNoEsDelTestLanzaInvalidAnswer() {
        assertThatThrownBy(() -> SeleccionesValidator.validar(7L, OPCIONES, List.of(
                new SelectedAnswersDto(99L, List.of(10L)))))
                .isInstanceOf(InvalidAnswerForQuestionException.class)
                .hasMessageContaining("99");
    }

    @Test
    void opcionDeOtraPreguntaDelMismoTestLanzaInvalidAnswer() {
        // 20 existe en el test, pero es de la pregunta 2, no de la 1
        assertThatThrownBy(() -> SeleccionesValidator.validar(7L, OPCIONES, List.of(
                new SelectedAnswersDto(1L, List.of(10L, 20L)))))
                .isInstanceOf(InvalidAnswerForQuestionException.class)
                .hasMessageContaining("20");
    }

    @Test
    void opcionInexistenteLanzaInvalidAnswer() {
        assertThatThrownBy(() -> SeleccionesValidator.validar(7L, OPCIONES, List.of(
                new SelectedAnswersDto(2L, List.of(9999L)))))
                .isInstanceOf(InvalidAnswerForQuestionException.class);
    }
}
