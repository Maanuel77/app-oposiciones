package com.salesianostriana.dam.app_oposiciones.tags.error;

public class TagNotFoundException extends RuntimeException {
    public TagNotFoundException(Long id) {
        super("No existe la etiqueta con id " + id + ".");
    }
}
