package com.salesianostriana.dam.app_oposiciones.attempts.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.ErrorResponseException;

/** El intento no existe. Responde 404 con ProblemDetail. */
public class AttemptNotFoundException extends ErrorResponseException {

    public AttemptNotFoundException(Long attemptId) {
        super(HttpStatus.NOT_FOUND, problem(attemptId), null);
    }

    private static ProblemDetail problem(Long attemptId) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(
                HttpStatus.NOT_FOUND, "No existe el intento " + attemptId + ".");
        problem.setTitle("Intento no encontrado");
        return problem;
    }
}
