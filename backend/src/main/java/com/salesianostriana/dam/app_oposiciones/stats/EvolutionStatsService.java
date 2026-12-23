package com.salesianostriana.dam.app_oposiciones.stats;

import com.salesianostriana.dam.app_oposiciones.stats.dto.ScoreEvolutionDto;
import com.salesianostriana.dam.app_oposiciones.stats.dto.ScoreEvolutionDto.ScorePointDto;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Evolución de notas del usuario autenticado (issue #20). Una sola consulta trae la serie; media, total y
 * mejor nota se calculan sobre esa misma lista, así que los números siempre cuadran con los puntos de la
 * gráfica. Las notas ya vienen calculadas por el servidor al entregar el examen (D-01).
 *
 * <p>Decisión del responsable: «tests completados» cuenta intentos, de modo que repetir un test suma otro.
 */
@Service
public class EvolutionStatsService {

    private final EvolutionStatsRepository repository;

    public EvolutionStatsService(EvolutionStatsRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public ScoreEvolutionDto evolution(String emailUsuario) {
        List<ScorePointDto> serie = repository.findSerieByUsuarioEmail(emailUsuario);
        if (serie.isEmpty()) {
            return new ScoreEvolutionDto(List.of(), null, 0, null);
        }

        BigDecimal suma = BigDecimal.ZERO;
        BigDecimal mejor = serie.get(0).notaSobreDiez();
        for (ScorePointDto punto : serie) {
            suma = suma.add(punto.notaSobreDiez());
            if (punto.notaSobreDiez().compareTo(mejor) > 0) {
                mejor = punto.notaSobreDiez();
            }
        }
        BigDecimal media = suma.divide(BigDecimal.valueOf(serie.size()), 2, RoundingMode.HALF_UP);
        return new ScoreEvolutionDto(serie, media, serie.size(), mejor);
    }
}
