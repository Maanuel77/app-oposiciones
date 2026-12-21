package com.salesianostriana.dam.app_oposiciones.stats;

import com.salesianostriana.dam.app_oposiciones.attempts.RealizacionTest;
import java.time.Instant;
import java.util.List;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

public interface ActivityStatsRepository extends Repository<RealizacionTest, Long> {
    record DailyCount(Long epochDay, Long total) {}

    // Una fila por día; la historia completa permite calcular la racha aunque supere el periodo visible.
    @Query("""
            select new com.salesianostriana.dam.app_oposiciones.stats.ActivityStatsRepository$DailyCount(
                cast(floor(extract(epoch from r.fechaRealizacion) / 86400.0) as Long), count(r))
            from RealizacionTest r
            where r.usuario.email = :email and r.fechaRealizacion <= :hasta
            group by cast(floor(extract(epoch from r.fechaRealizacion) / 86400.0) as Long)
            """)
    List<DailyCount> findDailyCounts(@Param("email") String email, @Param("hasta") Instant hasta);
}
