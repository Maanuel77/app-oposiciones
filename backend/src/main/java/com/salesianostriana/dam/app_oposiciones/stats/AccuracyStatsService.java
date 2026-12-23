package com.salesianostriana.dam.app_oposiciones.stats;

import com.salesianostriana.dam.app_oposiciones.stats.dto.AccuracyBreakdownDto;
import com.salesianostriana.dam.app_oposiciones.stats.dto.AccuracyBreakdownDto.TipoPrecisionDto;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AccuracyStatsService {
    private final AccuracyStatsRepository repository;

    public AccuracyStatsService(AccuracyStatsRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public AccuracyBreakdownDto getAccuracy(String email) {
        var simples = repository.countByType(email, false);
        var multiples = repository.countByType(email, true);
        long total = simples.getTotal() + multiples.getTotal();
        long aciertos = value(simples.getAciertos()) + value(multiples.getAciertos());
        long blancos = value(simples.getBlancos()) + value(multiples.getBlancos());
        long fallos = total - aciertos - blancos;
        return new AccuracyBreakdownDto(total, aciertos, fallos, blancos,
                porcentaje(aciertos, total), porcentaje(fallos, total), porcentaje(blancos, total),
                precision(simples), precision(multiples));
    }

    private static TipoPrecisionDto precision(AccuracyStatsRepository.Totals totals) {
        long aciertos = value(totals.getAciertos());
        return new TipoPrecisionDto(totals.getTotal(), aciertos, porcentaje(aciertos, totals.getTotal()));
    }

    private static long value(Long value) {
        return value == null ? 0 : value;
    }

    private static double porcentaje(long parte, long total) {
        return total == 0 ? 0 : 100.0 * parte / total;
    }
}
