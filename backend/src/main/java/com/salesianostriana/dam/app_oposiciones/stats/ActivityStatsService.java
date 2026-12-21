package com.salesianostriana.dam.app_oposiciones.stats;

import com.salesianostriana.dam.app_oposiciones.stats.dto.ActivityStatsDto;
import com.salesianostriana.dam.app_oposiciones.stats.dto.ActivityStatsDto.ActivityPointDto;
import com.salesianostriana.dam.app_oposiciones.stats.dto.ActivityStatsDto.StreakDto;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ActivityStatsService {
    private final ActivityStatsRepository repository;

    public ActivityStatsService(ActivityStatsRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public ActivityStatsDto activity(String email, int dias) {
        if (email == null || email.isBlank()) {
            return new ActivityStatsDto(List.of(), new StreakDto(0));
        }
        Instant ahora = Instant.now();
        return convertir(repository.findDailyCounts(email, ahora), ahora.atZone(ZoneOffset.UTC).toLocalDate(), dias);
    }

    static ActivityStatsDto convertir(List<ActivityStatsRepository.DailyCount> filas, LocalDate hoy, int dias) {
        Map<LocalDate, Long> counts = new HashMap<>();
        if (filas != null) {
            for (var fila : filas) {
                if (fila != null && fila.epochDay() != null && fila.total() != null && fila.total() > 0) {
                    counts.put(LocalDate.ofEpochDay(fila.epochDay()), fila.total());
                }
            }
        }
        if (counts.isEmpty()) {
            return new ActivityStatsDto(List.of(), new StreakDto(0));
        }
        List<ActivityPointDto> serie = new ArrayList<>();
        boolean hayActividadEnPeriodo = false;
        for (int i = dias - 1; i >= 0; i--) {
            LocalDate fecha = hoy.minusDays(i);
            long total = counts.getOrDefault(fecha, 0L);
            hayActividadEnPeriodo |= total > 0;
            serie.add(new ActivityPointDto(fecha, total));
        }
        if (!hayActividadEnPeriodo) {
            serie.clear();
        }
        // La racha sigue vigente si el último día de estudio fue ayer.
        LocalDate dia = counts.getOrDefault(hoy, 0L) > 0
                ? hoy
                : counts.getOrDefault(hoy.minusDays(1), 0L) > 0
                    ? hoy.minusDays(1)
                    : null;
        int racha = 0;
        while (dia != null && counts.getOrDefault(dia, 0L) > 0) {
            racha++;
            dia = dia.minusDays(1);
        }
        return new ActivityStatsDto(List.copyOf(serie), new StreakDto(racha));
    }
}
