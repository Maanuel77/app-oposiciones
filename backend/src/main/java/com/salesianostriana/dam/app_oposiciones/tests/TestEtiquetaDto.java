package com.salesianostriana.dam.app_oposiciones.tests;

import com.salesianostriana.dam.app_oposiciones.tags.entity.Etiqueta;

public record TestEtiquetaDto(Long id, String nombre, String color) {
    static TestEtiquetaDto from(Etiqueta etiqueta) {
        return new TestEtiquetaDto(etiqueta.getId(), etiqueta.getNombre(), etiqueta.getColor());
    }
}
