package com.salesianostriana.dam.app_oposiciones.stats;

import com.salesianostriana.dam.app_oposiciones.stats.dto.TagPerformanceDto;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TagStatsService {
    private final TagStatsRepository repository;

    public TagStatsService(TagStatsRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<TagPerformanceDto> byTag(String emailUsuario) {
        Map<Long, Aggregate> byTagId = new HashMap<>();
        addRows(byTagId, repository.findVersionedPerformanceByTagForUser(emailUsuario));
        addRows(byTagId, repository.findLegacyPerformanceByTagForUser(emailUsuario));

        return byTagId.entrySet().stream()
                .map(entry -> new TagPerformanceDto(entry.getKey(), entry.getValue().name(),
                        entry.getValue().average(), entry.getValue().attempts()))
                .sorted(java.util.Comparator.comparing(TagPerformanceDto::etiquetaNombre,
                        String.CASE_INSENSITIVE_ORDER).thenComparing(TagPerformanceDto::etiquetaId))
                .toList();
    }

    private static void addRows(Map<Long, Aggregate> byTagId, List<TagStatsRepository.TagTotals> rows) {
        for (TagStatsRepository.TagTotals row : rows) {
            byTagId.compute(row.getEtiquetaId(), (id, current) -> current == null
                    ? Aggregate.from(row)
                    : current.add(row));
        }
    }

    private record Aggregate(String name, BigDecimal weightedTotal, long attempts) {
        static Aggregate from(TagStatsRepository.TagTotals row) {
            long count = row.getTotalIntentos();
            return new Aggregate(row.getEtiquetaNombre(), BigDecimal.valueOf(row.getNotaMedia())
                    .multiply(BigDecimal.valueOf(count)), count);
        }

        Aggregate add(TagStatsRepository.TagTotals row) {
            long count = row.getTotalIntentos();
            return new Aggregate(row.getEtiquetaNombre(), weightedTotal.add(BigDecimal.valueOf(row.getNotaMedia())
                    .multiply(BigDecimal.valueOf(count))), attempts + count);
        }

        BigDecimal average() {
            return weightedTotal.divide(BigDecimal.valueOf(attempts), 2, RoundingMode.HALF_UP);
        }
    }
}
