package com.salesianostriana.dam.app_oposiciones.attempts.validation;

import com.salesianostriana.dam.app_oposiciones.attempts.dto.SelectedAnswersDto;
import com.salesianostriana.dam.app_oposiciones.attempts.exception.InvalidAnswerForQuestionException;
import com.salesianostriana.dam.app_oposiciones.attempts.exception.TestHasNoQuestionsException;

import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * Comprueba que lo enviado por el cliente es coherente con el test antes de corregir (issue #17).
 * Sin JPA ni Spring: el servicio le pasa las opciones existentes de cada pregunta del test.
 *
 * <p>Pendiente P-04: no decide qué ocurre con preguntas u opciones repetidas en la petición.
 */
public final class SeleccionesValidator {

    private SeleccionesValidator() {
    }

    /**
     * @param testId              test que se está entregando
     * @param opcionesPorPregunta todas las opciones del test, por id de pregunta (solo las del test)
     * @param selecciones         lo marcado por el usuario
     * @return opciones marcadas por id de pregunta, listas para {@code CalculadoraNota.corregir}
     */
    public static Map<Long, Set<Long>> validar(Long testId,
                                               Map<Long, Set<Long>> opcionesPorPregunta,
                                               List<SelectedAnswersDto> selecciones) {
        if (opcionesPorPregunta.isEmpty()) {
            throw new TestHasNoQuestionsException(testId);
        }
        Map<Long, Set<Long>> marcadas = new LinkedHashMap<>();
        for (SelectedAnswersDto seleccion : selecciones) {
            Set<Long> opcionesDePregunta = opcionesPorPregunta.get(seleccion.preguntaId());
            if (opcionesDePregunta == null) {
                throw new InvalidAnswerForQuestionException(
                        "La pregunta " + seleccion.preguntaId() + " no pertenece al test " + testId + ".");
            }
            for (Long respuestaId : seleccion.respuestaIds()) {
                if (!opcionesDePregunta.contains(respuestaId)) {
                    throw new InvalidAnswerForQuestionException(
                            "La opción " + respuestaId + " no pertenece a la pregunta "
                                    + seleccion.preguntaId() + ".");
                }
            }
            marcadas.put(seleccion.preguntaId(), new HashSet<>(seleccion.respuestaIds()));
        }
        return marcadas;
    }
}
