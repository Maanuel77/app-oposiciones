package com.salesianostriana.dam.app_oposiciones.dto;

import java.math.BigDecimal;
import java.util.List;

import com.salesianostriana.dam.app_oposiciones.validation.AtLeastOneCorrectAnswer;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

@AtLeastOneCorrectAnswer
public record SaveQuestionRequestDto(
                @NotBlank String enunciado,
                @NotNull @DecimalMin("0.1") BigDecimal puntuacion,
                String explicacion,
                @NotEmpty @Size(min = 2) List<@NotNull @Valid SaveAnswerRequestDto> respuestas) {
}
