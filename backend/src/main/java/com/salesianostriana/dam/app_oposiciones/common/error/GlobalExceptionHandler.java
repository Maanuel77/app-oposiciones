package com.salesianostriana.dam.app_oposiciones.common.error;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.stream.Collectors;

import com.salesianostriana.dam.app_oposiciones.users.IncorrectCurrentPasswordException;
import com.salesianostriana.dam.app_oposiciones.users.SelfRoleModificationException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

@RestControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(
            MethodArgumentNotValidException exception,
            HttpHeaders headers,
            HttpStatusCode status,
            WebRequest request) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(
                status,
                "La solicitud contiene uno o más campos no válidos.");
        problem.setTitle("Error de validación");

        Map<String, String> fieldErrors = exception.getBindingResult().getFieldErrors().stream()
                .collect(Collectors.toMap(
                        error -> error.getField(),
                        error -> error.getDefaultMessage() == null ? "Valor no válido" : error.getDefaultMessage(),
                        (first, next) -> first + "; " + next,
                        LinkedHashMap::new));
        problem.setProperty("errors", fieldErrors);

        return handleExceptionInternal(exception, problem, headers, status, request);
    }

    @ExceptionHandler(IncorrectCurrentPasswordException.class)
    public ProblemDetail passwordActualIncorrecta(IncorrectCurrentPasswordException ex) {
        ProblemDetail problema = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, ex.getMessage());
        problema.setTitle("Contraseña actual incorrecta");
        return problema;
    }

    @ExceptionHandler(SelfRoleModificationException.class)
    public ProblemDetail modificacionPropiaNoPermitida(SelfRoleModificationException ex) {
        ProblemDetail problema = ProblemDetail.forStatusAndDetail(HttpStatus.FORBIDDEN, ex.getMessage());
        problema.setTitle("Operación no permitida");
        return problema;
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ProblemDetail filtroIncorrecto(IllegalArgumentException ex) {
        return problema(ex.getMessage());
    }

    private ProblemDetail problema(String detalle) {
        ProblemDetail problema = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, detalle);
        problema.setTitle("Petición incorrecta");
        return problema;
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Object> handleUnexpectedException(Exception exception, WebRequest request) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(
                HttpStatus.INTERNAL_SERVER_ERROR,
                "Se ha producido un error interno.");
        problem.setTitle("Error interno");
        return handleExceptionInternal(
                exception,
                problem,
                new HttpHeaders(),
                HttpStatus.INTERNAL_SERVER_ERROR,
                request);
    }
}