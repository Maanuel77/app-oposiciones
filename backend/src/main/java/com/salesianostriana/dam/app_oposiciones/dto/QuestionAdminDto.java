package com.salesianostriana.dam.app_oposiciones.dto;

import java.math.BigDecimal;
import java.util.List;

public record QuestionAdminDto(Long id, Long testId, String enunciado, BigDecimal puntuacion, String explicacion,
        boolean multirrespuesta, List<AnswerAdminDto> respuestas) {
}
