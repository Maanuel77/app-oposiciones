package com.salesianostriana.dam.app_oposiciones.dto;

import java.math.BigDecimal;
import java.util.List;

public record QuestionExamDto(Long id, String enunciado, BigDecimal puntuacion, boolean multirrespuesta,
        List<AnswerExamDto> respuestas) {
}
