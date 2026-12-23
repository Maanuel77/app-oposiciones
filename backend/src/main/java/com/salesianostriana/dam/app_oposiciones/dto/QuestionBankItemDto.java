package com.salesianostriana.dam.app_oposiciones.dto;
import com.salesianostriana.dam.app_oposiciones.questions.EtiquetaPregunta;
public record QuestionBankItemDto(Long id, String enunciado, EtiquetaPregunta etiqueta, boolean multirrespuesta) {
    public static QuestionBankItemDto from(QuestionAdminDto q) {
        return new QuestionBankItemDto(q.id(), q.enunciado(), q.etiqueta(), q.multirrespuesta());
    }
}
