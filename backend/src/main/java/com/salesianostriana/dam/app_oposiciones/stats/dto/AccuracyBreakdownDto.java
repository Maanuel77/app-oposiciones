package com.salesianostriana.dam.app_oposiciones.stats.dto;

/** Estadísticas por respuesta a una pregunta, contando cada intento. */
public record AccuracyBreakdownDto(long total, long aciertos, long fallos, long blancos,
                                   double porcentajeAciertos, double porcentajeFallos, double porcentajeBlancos,
                                   TipoPrecisionDto simples, TipoPrecisionDto multiples) {
    public record TipoPrecisionDto(long total, long aciertos, double precision) {
    }
}
