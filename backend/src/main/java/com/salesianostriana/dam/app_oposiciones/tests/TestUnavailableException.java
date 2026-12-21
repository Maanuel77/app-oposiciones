package com.salesianostriana.dam.app_oposiciones.tests;

import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.ErrorResponseException;

/** Un test desactivado o inexistente no puede iniciar intentos nuevos. */
public class TestUnavailableException extends ErrorResponseException {
    public TestUnavailableException(Long testId) {
        super(HttpStatus.NOT_FOUND, problem(testId), null);
    }

    private static ProblemDetail problem(Long testId) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(
                HttpStatus.NOT_FOUND, "No existe un test activo con id " + testId + ".");
        problem.setTitle("Test no disponible");
        return problem;
    }
}
