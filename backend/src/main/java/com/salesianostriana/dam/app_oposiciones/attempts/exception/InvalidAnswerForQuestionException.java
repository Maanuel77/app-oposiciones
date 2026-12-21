package com.salesianostriana.dam.app_oposiciones.attempts.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.ErrorResponseException;

/**
 * La entrega referencia una pregunta que no es del test o una opción que no es de su pregunta.
 * Responde 400 con ProblemDetail.
 */
public class InvalidAnswerForQuestionException extends ErrorResponseException {

    public InvalidAnswerForQuestionException(String detalle) {
        super(HttpStatus.BAD_REQUEST, problem(detalle), null);
    }

    private static ProblemDetail problem(String detalle) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, detalle);
        problem.setTitle("Respuesta no válida para la pregunta");
        return problem;
    }
}
