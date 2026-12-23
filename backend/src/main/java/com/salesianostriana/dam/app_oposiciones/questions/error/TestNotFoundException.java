package com.salesianostriana.dam.app_oposiciones.questions.error;

public class TestNotFoundException extends RuntimeException {
    public TestNotFoundException(Long id) {
        super("No se ha encontrado el test " + id + ".");
    }
}
