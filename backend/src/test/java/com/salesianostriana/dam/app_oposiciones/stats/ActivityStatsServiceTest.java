package com.salesianostriana.dam.app_oposiciones.stats;

import static org.assertj.core.api.Assertions.assertThat;

import com.salesianostriana.dam.app_oposiciones.stats.ActivityStatsRepository.DailyCount;
import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import org.junit.jupiter.api.Test;

class ActivityStatsServiceTest {
    private static final LocalDate HOY = LocalDate.of(2026, 12, 21);

    private static DailyCount dia(int dia, long total) {
        return new DailyCount(LocalDate.of(2026, 12, dia).toEpochDay(), total);
    }

    @Test
    void sinDatosYFilasNulas() {
        var dto = ActivityStatsService.convertir(Arrays.asList(null, new DailyCount(null, 1L)), HOY, 7);
        assertThat(dto.serie()).isEmpty();
        assertThat(dto.racha().dias()).isZero();
        assertThat(ActivityStatsService.convertir(null, HOY, 7).serie()).isEmpty();
    }

    @Test
    void completaDiasYCalculaRachaAunqueSupereElPeriodo() {
        var dto = ActivityStatsService.convertir(List.of(
                dia(21, 3), dia(20, 1), dia(19, 2), dia(18, 1), dia(16, 5)), HOY, 4);
        assertThat(dto.serie()).extracting(p -> p.total()).containsExactly(1L, 2L, 1L, 3L);
        assertThat(dto.racha().dias()).isEqualTo(4);
        assertThat(ActivityStatsService.convertir(List.of(dia(21, 1)), HOY, 3)
                .serie()).extracting(p -> p.total()).containsExactly(0L, 0L, 1L);
    }

    @Test
    void rachaVigenteAyerYRotaTrasUnDiaSinEstudiar() {
        var filas = List.of(dia(20, 2), dia(19, 1), dia(17, 1));
        assertThat(ActivityStatsService.convertir(filas, HOY, 2).racha().dias()).isEqualTo(2);
        assertThat(ActivityStatsService.convertir(filas, HOY.plusDays(1), 2).racha().dias()).isZero();
    }
}
