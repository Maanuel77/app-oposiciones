package com.salesianostriana.dam.app_oposiciones.dto;
import java.math.BigDecimal;
public record TestPreguntaDto(QuestionAdminDto pregunta, BigDecimal puntuacion, int orden) {}
