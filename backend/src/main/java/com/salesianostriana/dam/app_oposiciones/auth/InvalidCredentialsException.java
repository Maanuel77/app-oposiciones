// [PROPIA]
package com.salesianostriana.dam.app_oposiciones.auth;

public class InvalidCredentialsException extends RuntimeException {
    public InvalidCredentialsException() {
        super("Credenciales inválidas o usuario inactivo");
    }
}