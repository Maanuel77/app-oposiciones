package com.salesianostriana.dam.app_oposiciones.dto;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
public record EditarAsignacionDto(
        @DecimalMin(value = "0", inclusive = false) @Digits(integer = 4, fraction = 2) BigDecimal puntuacion,
        @PositiveOrZero Integer orden) {}
