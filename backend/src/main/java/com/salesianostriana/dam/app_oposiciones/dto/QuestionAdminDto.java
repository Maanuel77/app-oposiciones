package com.salesianostriana.dam.app_oposiciones.dto;
import com.salesianostriana.dam.app_oposiciones.questions.EtiquetaPregunta;
import java.util.List;
public record QuestionAdminDto(Long id, String enunciado, EtiquetaPregunta etiqueta, String explicacion,
        boolean multirrespuesta, List<AnswerAdminDto> respuestas) {}
