package com.salesianostriana.dam.app_oposiciones.stats.dto;

import java.time.LocalDate;
import java.util.List;

public record ActivityStatsDto(
        List<ActivityPointDto> serie,
        StreakDto racha
) {
    public record ActivityPointDto(LocalDate fecha, long total) {}

    public record StreakDto(int dias) {}
}
