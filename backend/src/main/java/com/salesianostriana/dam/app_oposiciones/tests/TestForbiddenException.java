package com.salesianostriana.dam.app_oposiciones.tests;

public class TestForbiddenException extends RuntimeException {
    public TestForbiddenException() {
        super("Solo ADMIN o el creador pueden gestionar este test.");
    }
}
