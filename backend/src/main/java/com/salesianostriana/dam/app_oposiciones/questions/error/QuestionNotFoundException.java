package com.salesianostriana.dam.app_oposiciones.questions.error;

public class QuestionNotFoundException extends RuntimeException {
    public QuestionNotFoundException(Long id) {
        super("No se ha encontrado la pregunta " + id + ".");
    }
}
