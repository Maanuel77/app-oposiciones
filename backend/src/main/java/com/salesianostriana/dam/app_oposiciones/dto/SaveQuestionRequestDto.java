package com.salesianostriana.dam.app_oposiciones.dto;

import com.salesianostriana.dam.app_oposiciones.questions.EtiquetaPregunta;
import com.salesianostriana.dam.app_oposiciones.validation.AtLeastOneCorrectAnswer;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;

@AtLeastOneCorrectAnswer
public record SaveQuestionRequestDto(
        @NotBlank @Size(max = 2000) String enunciado,
        @NotNull EtiquetaPregunta etiqueta,
        @Size(max = 2000) String explicacion,
        @NotEmpty @Size(min = 2) List<@NotNull @Valid SaveAnswerRequestDto> respuestas) {}
