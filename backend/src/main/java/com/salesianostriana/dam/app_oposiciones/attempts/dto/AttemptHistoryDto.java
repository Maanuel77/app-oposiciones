package com.salesianostriana.dam.app_oposiciones.attempts.dto;

import com.salesianostriana.dam.app_oposiciones.attempts.RealizacionTest;
import com.salesianostriana.dam.app_oposiciones.tags.entity.Etiqueta;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Comparator;
import java.util.List;

/**
 * Fila del historial propio (GET /api/attempts/me, issue #19). Es un resumen: no incluye preguntas ni
 * respuestas, así que no revela ninguna solución (D-03). El detalle corregido está en la issue #18.
 */
public record AttemptHistoryDto(
        Long id,
        Long testId,
        String testNombre,
        List<TagDto> etiquetas,
        Instant fechaRealizacion,
        int tiempoEmpleadoSegundos,
        BigDecimal puntuacionObtenida,
        BigDecimal puntuacionMaxima,
        BigDecimal notaSobreDiez) {

    public record TagDto(Long id, String nombre, String color) {
        static TagDto from(Etiqueta etiqueta) {
            return new TagDto(etiqueta.getId(), etiqueta.getNombre(), etiqueta.getColor());
        }
    }

    /** Requiere {@code test} y {@code test.etiquetas} ya cargados (grafo de entidad del repositorio). */
    public static AttemptHistoryDto from(RealizacionTest intento) {
        return new AttemptHistoryDto(
                intento.getId(),
                intento.getTest().getId(),
                intento.getTest().getNombre(),
                tags(intento),
                intento.getFechaRealizacion(),
                intento.getTiempoEmpleadoSegundos(),
                intento.getPuntuacionObtenida(),
                intento.getPuntuacionMaxima(),
                intento.getNotaSobreDiez());
    }

    static List<TagDto> tags(RealizacionTest intento) {
        return intento.getTest().getEtiquetas().stream()
                .sorted(Comparator.comparing(Etiqueta::getNombre, String.CASE_INSENSITIVE_ORDER))
                .map(TagDto::from)
                .toList();
    }
}
