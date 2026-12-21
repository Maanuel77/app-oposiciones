package com.salesianostriana.dam.app_oposiciones.tags.error;

import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import com.salesianostriana.dam.app_oposiciones.tags.TagController;

@RestControllerAdvice(assignableTypes = TagController.class)
@Order(Ordered.HIGHEST_PRECEDENCE)
public class TagExceptionHandler {

    @ExceptionHandler(TagNotFoundException.class)
    public ProblemDetail handleNotFound(TagNotFoundException exception) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, exception.getMessage());
        problem.setTitle("Etiqueta no encontrada");
        return problem;
    }

    @ExceptionHandler(DuplicateTagNameException.class)
    public ProblemDetail handleDuplicate(DuplicateTagNameException exception) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, exception.getMessage());
        problem.setTitle("Nombre de etiqueta duplicado");
        return problem;
    }
}
