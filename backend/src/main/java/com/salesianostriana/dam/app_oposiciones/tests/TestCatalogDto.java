package com.salesianostriana.dam.app_oposiciones.tests;

import java.util.List;

public record TestCatalogDto(
        Long id,
        String nombre,
        String descripcion,
        Integer tiempoLimiteMinutos,
        List<TestEtiquetaDto> etiquetas,
        long numeroPreguntas,
        Long creadorId,
        String creadorNombre,
        boolean activo) {
}
