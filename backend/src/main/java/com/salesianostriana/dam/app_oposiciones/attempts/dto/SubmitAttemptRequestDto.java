package com.salesianostriana.dam.app_oposiciones.attempts.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

import java.util.List;

/**
 * Entrega de un examen (issue #17). El cliente solo envía lo marcado y el tiempo empleado;
 * la corrección y la nota las calcula siempre el servidor (D-01).
 */
public record SubmitAttemptRequestDto(
        @NotNull @PositiveOrZero Integer tiempoEmpleadoSegundos,
        @NotNull List<@NotNull @Valid SelectedAnswersDto> selecciones) {
}
