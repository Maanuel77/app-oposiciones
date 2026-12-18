// [PROPIA]
package com.salesianostriana.dam.app_oposiciones.auth;

public class EmailAlreadyRegisteredException extends RuntimeException {
    public EmailAlreadyRegisteredException(String email) {
        super("El email ya está registrado: " + email);
    }
}
