package com.salesianostriana.dam.app_oposiciones.stats;

import static org.assertj.core.api.Assertions.assertThat;

import com.salesianostriana.dam.app_oposiciones.stats.dto.ScoreEvolutionDto;
import com.salesianostriana.dam.app_oposiciones.stats.dto.ScoreEvolutionDto.ScorePointDto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

import org.junit.jupiter.api.Test;

/** Cálculos de la #20 sin base de datos: el repositorio se sustituye por una lista fija. */
class EvolutionStatsServiceTest {

    private static ScorePointDto punto(long id, String nota) {
        return new ScorePointDto(id, 1L, "Test", Instant.parse("2026-12-01T10:00:00Z").plusSeconds(id), new BigDecimal(nota));
    }

    private static EvolutionStatsService servicio(List<ScorePointDto> serie) {
        return new EvolutionStatsService(email -> serie);
    }

    @Test
    void sinIntentosDevuelveSerieVaciaYSinNotaMediaNiMejor() {
        ScoreEvolutionDto dto = servicio(List.of()).evolution("a@a.es");

        assertThat(dto.serie()).isEmpty();
        assertThat(dto.totalTestsCompletados()).isZero();
        assertThat(dto.notaMedia()).isNull();
        assertThat(dto.mejorNota()).isNull();
    }

    @Test
    void calculaMediaTotalYMejorNota() {
        ScoreEvolutionDto dto = servicio(List.of(punto(1, "5.00"), punto(2, "6.67"), punto(3, "10.00"))).evolution("a@a.es");

        assertThat(dto.totalTestsCompletados()).isEqualTo(3);
        assertThat(dto.notaMedia()).isEqualByComparingTo("7.22"); // 21,67 / 3 = 7,2233
        assertThat(dto.mejorNota()).isEqualByComparingTo("10.00");
        assertThat(dto.serie()).hasSize(3);
    }

    @Test
    void laMediaRedondeaAMitadHaciaArriba() {
        ScoreEvolutionDto dto = servicio(List.of(punto(1, "1.00"), punto(2, "1.01"))).evolution("a@a.es");

        assertThat(dto.notaMedia()).isEqualByComparingTo("1.01"); // 1,005
    }

    @Test
    void conUnSoloIntentoLaMediaYLaMejorNotaCoinciden() {
        ScoreEvolutionDto dto = servicio(List.of(punto(1, "0.00"))).evolution("a@a.es");

        assertThat(dto.notaMedia()).isEqualByComparingTo("0.00");
        assertThat(dto.mejorNota()).isEqualByComparingTo("0.00");
        assertThat(dto.totalTestsCompletados()).isEqualTo(1);
    }
}
