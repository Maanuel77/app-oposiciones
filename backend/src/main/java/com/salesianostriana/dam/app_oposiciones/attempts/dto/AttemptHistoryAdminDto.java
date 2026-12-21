package com.salesianostriana.dam.app_oposiciones.attempts.dto;

import com.salesianostriana.dam.app_oposiciones.attempts.RealizacionTest;
import com.salesianostriana.dam.app_oposiciones.attempts.dto.AttemptHistoryDto.TagDto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

/**
 * Fila del historial global (GET /api/admin/attempts, solo ADMIN, issue #19): lo mismo que
 * {@link AttemptHistoryDto} más los datos del alumno. Nunca incluye el hash de la contraseña ni el rol.
 */
public record AttemptHistoryAdminDto(
        Long id,
        Long testId,
        String testNombre,
        List<TagDto> etiquetas,
        Instant fechaRealizacion,
        int tiempoEmpleadoSegundos,
        BigDecimal puntuacionObtenida,
        BigDecimal puntuacionMaxima,
        BigDecimal notaSobreDiez,
        Long usuarioId,
        String usuarioNombre,
        String usuarioEmail) {

    /** Requiere {@code test}, {@code test.etiquetas} y {@code usuario} ya cargados. */
    public static AttemptHistoryAdminDto from(RealizacionTest intento) {
        return new AttemptHistoryAdminDto(
                intento.getId(),
                intento.getTest().getId(),
                AttemptHistoryDto.testName(intento),
                AttemptHistoryDto.tags(intento),
                intento.getFechaRealizacion(),
                intento.getTiempoEmpleadoSegundos(),
                intento.getPuntuacionObtenida(),
                intento.getPuntuacionMaxima(),
                intento.getNotaSobreDiez(),
                intento.getUsuario().getId(),
                intento.getUsuario().getNombre(),
                intento.getUsuario().getEmail());
    }
}
