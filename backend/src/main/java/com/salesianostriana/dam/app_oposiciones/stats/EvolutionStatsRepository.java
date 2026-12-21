package com.salesianostriana.dam.app_oposiciones.stats;

import com.salesianostriana.dam.app_oposiciones.attempts.RealizacionTest;
import com.salesianostriana.dam.app_oposiciones.stats.dto.ScoreEvolutionDto.ScorePointDto;

import java.util.List;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

/**
 * Consulta propia de las estadísticas de evolución. Es un repositorio aparte para no tocar
 * {@code RealizacionTestRepository} (de la issue #17) y porque solo hace falta una proyección de lectura.
 */
public interface EvolutionStatsRepository extends Repository<RealizacionTest, Long> {

    /**
     * Intentos del usuario con ese email, del más antiguo al más reciente. El filtro por usuario va en
     * la propia consulta: no existe forma de que devuelva intentos ajenos. {@code r.id} desempata dos
     * intentos con la misma fecha para que el orden sea siempre el mismo.
     *
     * <p>Proyección directa a DTO: no se cargan entidades, así que el LAZY de {@code usuario} y
     * {@code test} no provoca consultas adicionales; el nombre del test viaja en el mismo SELECT.
     */
    @Query("""
            select new com.salesianostriana.dam.app_oposiciones.stats.dto.ScoreEvolutionDto$ScorePointDto(
                r.id, t.id, t.nombre, r.fechaRealizacion, r.notaSobreDiez)
            from RealizacionTest r
            join r.test t
            where r.usuario.email = :email
            order by r.fechaRealizacion asc, r.id asc
            """)
    List<ScorePointDto> findSerieByUsuarioEmail(@Param("email") String email);
}
