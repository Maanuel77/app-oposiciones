package com.salesianostriana.dam.app_oposiciones.attempts.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.ErrorResponseException;

/** El test no tiene preguntas: no se puede realizar ni corregir. Responde 400 con ProblemDetail. */
public class TestHasNoQuestionsException extends ErrorResponseException {

    public TestHasNoQuestionsException(Long testId) {
        super(HttpStatus.BAD_REQUEST, problem(testId), null);
    }

    private static ProblemDetail problem(Long testId) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(
                HttpStatus.BAD_REQUEST, "El test " + testId + " no tiene preguntas.");
        problem.setTitle("Test sin preguntas");
        return problem;
    }
}
