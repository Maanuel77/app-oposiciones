package com.salesianostriana.dam.app_oposiciones.dto;

import jakarta.validation.constraints.NotBlank;

public record SaveAnswerRequestDto(@NotBlank String texto, boolean esCorrecta) {}
