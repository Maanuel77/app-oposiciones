package com.salesianostriana.dam.app_oposiciones.stats;

import com.salesianostriana.dam.app_oposiciones.attempts.RealizacionTest;
import com.salesianostriana.dam.app_oposiciones.tags.entity.Etiqueta;
import java.util.List;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

/** Proyección agregada propia de las estadísticas por etiqueta. */
public interface TagStatsRepository extends Repository<RealizacionTest, Long> {

    interface TagTotals {
        Long getEtiquetaId();
        String getEtiquetaNombre();
        Double getNotaMedia();
        Long getTotalIntentos();
    }

    /** Los intentos con versión conservan las etiquetas que tenía el test al entregarse. */
    @Query("""
            select tag.id as etiquetaId,
                   coalesce(currentTag.nombre, tag.nombre) as etiquetaNombre,
                   avg(r.notaSobreDiez) as notaMedia,
                   count(r) as totalIntentos
            from RealizacionTest r
            join r.version version
            join version.etiquetas tag
            left join Etiqueta currentTag on currentTag.id = tag.id
            where r.usuario.email = :email
            group by tag.id, coalesce(currentTag.nombre, tag.nombre)
            order by coalesce(currentTag.nombre, tag.nombre) asc, tag.id asc
            """)
    List<TagTotals> findVersionedPerformanceByTagForUser(@Param("email") String email);

    /** Compatibilidad con intentos históricos del seed, creados antes de guardar una versión del test. */
    @Query("""
            select tag.id as etiquetaId,
                   tag.nombre as etiquetaNombre,
                   avg(r.notaSobreDiez) as notaMedia,
                   count(r) as totalIntentos
            from RealizacionTest r
            join r.test test
            join test.etiquetas tag
            where r.usuario.email = :email
              and r.version is null
            group by tag.id, tag.nombre
            order by tag.nombre asc, tag.id asc
            """)
    List<TagTotals> findLegacyPerformanceByTagForUser(@Param("email") String email);
}
