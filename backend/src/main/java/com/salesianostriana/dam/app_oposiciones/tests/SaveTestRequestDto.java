package com.salesianostriana.dam.app_oposiciones.tests;

import java.util.List;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

/** Metadatos de un test; las preguntas se administran desde su propio contrato. */
public record SaveTestRequestDto(
        @NotBlank(message = "El nombre del test es obligatorio.")
        @Size(max = 255, message = "El nombre no puede superar los 255 caracteres.")
        String nombre,
        @Size(max = 300, message = "La descripción no puede superar los 300 caracteres.")
        String descripcion,
        @PositiveOrZero(message = "El tiempo límite debe ser cero o un número positivo.")
        Integer tiempoLimiteMinutos,
        @NotNull(message = "La lista de etiquetas es obligatoria.")
        List<@NotNull(message = "El identificador de etiqueta es obligatorio.") @Positive(message = "El identificador de etiqueta debe ser positivo.") Long> etiquetas,
        Boolean activo) {
    public SaveTestRequestDto(String nombre, String descripcion, Integer tiempoLimiteMinutos, List<Long> etiquetas) {
        this(nombre, descripcion, tiempoLimiteMinutos, etiquetas, null);
    }
}
