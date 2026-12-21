package com.salesianostriana.dam.app_oposiciones.tags.error;

public class DuplicateTagNameException extends RuntimeException {
    public DuplicateTagNameException(String nombre) {
        super("Ya existe una etiqueta con el nombre «" + nombre + "».");
    }
}
