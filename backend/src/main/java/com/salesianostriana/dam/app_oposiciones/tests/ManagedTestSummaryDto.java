package com.salesianostriana.dam.app_oposiciones.tests;

import java.util.List;

public record ManagedTestSummaryDto(Long id, String nombre, String descripcion, Integer tiempoLimiteMinutos,
        List<TestEtiquetaDto> etiquetas, long numeroPreguntas, Long creadorId, String creadorNombre,
        boolean activo, TestManagementInfoDto gestion) {
    public static ManagedTestSummaryDto from(TestSummaryDto test, TestManagementInfoDto info) {
        return new ManagedTestSummaryDto(test.id(), test.nombre(), test.descripcion(), test.tiempoLimiteMinutos(),
                test.etiquetas(), test.numeroPreguntas(), test.creadorId(), test.creadorNombre(), test.activo(), info);
    }
}
