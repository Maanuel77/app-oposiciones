package com.salesianostriana.dam.app_oposiciones.tests;

import java.math.BigDecimal;
import java.time.Instant;

public record TestManagementInfoDto(long intentos, BigDecimal puntuacionTotal, Instant fechaCreacion) {
}
