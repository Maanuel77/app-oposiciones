package com.salesianostriana.dam.app_oposiciones.attempts.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

import java.util.List;

/**
 * Opciones marcadas por el usuario en una pregunta. Una lista vacía significa "sin contestar".
 */
public record SelectedAnswersDto(
        @NotNull @PositiveOrZero Long preguntaId,
        @NotNull List<@NotNull @PositiveOrZero Long> respuestaIds) {
}
