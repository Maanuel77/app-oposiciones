package com.salesianostriana.dam.app_oposiciones.questions.error;

import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.ErrorResponseException;

/** La pregunta o el test no es del usuario autenticado y este no es ADMIN (D-13). Responde 403 con ProblemDetail. */
public class QuestionForbiddenException extends ErrorResponseException {

    private QuestionForbiddenException(String detalle) {
        super(HttpStatus.FORBIDDEN, problem(detalle), null);
    }

    public static QuestionForbiddenException pregunta(Long id) {
        return new QuestionForbiddenException("No tienes permiso para gestionar la pregunta " + id + ".");
    }

    public static QuestionForbiddenException test(Long id) {
        return new QuestionForbiddenException("No tienes permiso para gestionar las preguntas del test " + id + ".");
    }

    private static ProblemDetail problem(String detalle) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.FORBIDDEN, detalle);
        problem.setTitle("Acceso denegado");
        return problem;
    }
}
