package com.salesianostriana.dam.app_oposiciones.attempts.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.ErrorResponseException;

/** El intento existe pero no es del usuario autenticado y este no es ADMIN (D-02). Responde 403 con ProblemDetail. */
public class AttemptAccessDeniedException extends ErrorResponseException {

    public AttemptAccessDeniedException(Long attemptId) {
        super(HttpStatus.FORBIDDEN, problem(attemptId), null);
    }

    private static ProblemDetail problem(Long attemptId) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(
                HttpStatus.FORBIDDEN, "No tienes permiso para consultar el intento " + attemptId + ".");
        problem.setTitle("Acceso denegado al intento");
        return problem;
    }
}
