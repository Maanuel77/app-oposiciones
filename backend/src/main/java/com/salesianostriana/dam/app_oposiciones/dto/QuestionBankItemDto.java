package com.salesianostriana.dam.app_oposiciones.dto;

import java.math.BigDecimal;

public record QuestionBankItemDto(Long id, Long testId, String enunciado, BigDecimal puntuacion,
        boolean multirrespuesta) {
    public static QuestionBankItemDto from(QuestionAdminDto question) {
        return new QuestionBankItemDto(question.id(), question.testId(), question.enunciado(),
                question.puntuacion(), question.multirrespuesta());
    }
}
