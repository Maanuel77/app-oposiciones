package com.salesianostriana.dam.app_oposiciones.tests;

public class TestNotFoundException extends RuntimeException {
    public TestNotFoundException(Long id) {
        super("No existe un test activo con id " + id);
    }
}
