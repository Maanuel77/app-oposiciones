package com.salesianostriana.dam.app_oposiciones.questions.error;

import com.salesianostriana.dam.app_oposiciones.controller.QuestionController;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice(assignableTypes = QuestionController.class)
@Order(Ordered.HIGHEST_PRECEDENCE)
public class QuestionExceptionHandler {
    @ExceptionHandler({ QuestionNotFoundException.class, TestNotFoundException.class })
    public ProblemDetail handleNotFound(RuntimeException exception) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, exception.getMessage());
        problem.setTitle("Recurso no encontrado");
        return problem;
    }

    @ExceptionHandler(InvalidQuestionConfigurationException.class)
    public ProblemDetail handleInvalidConfiguration(InvalidQuestionConfigurationException exception) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, exception.getMessage());
        problem.setTitle("Configuración de pregunta inválida");
        return problem;
    }
}
