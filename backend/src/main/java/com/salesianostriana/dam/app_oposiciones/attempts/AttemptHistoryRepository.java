package com.salesianostriana.dam.app_oposiciones.attempts;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

/**
 * Consultas del historial paginado (issue #19). Repositorio propio para no editar
 * {@link RealizacionTestRepository}, que modifica la #18; cuando esta entre en develop se pueden unificar.
 *
 * <p>D-12: como el grafo incluye {@code test.etiquetas} (colección), no se pagina el fetch: una consulta
 * devuelve la página de IDs (con el total) y otra carga esas filas con su grafo. Los filtros opcionales
 * usan banderas booleanas con valores centinela en lugar de {@code :x is null}, como el catálogo, para no
 * depender de cómo tipa PostgreSQL un parámetro nulo.
 */
public interface AttemptHistoryRepository extends Repository<RealizacionTest, Long> {

    String FILTROS = """
            where (:filtrarUsuario = false or r.usuario.id = :usuarioId)
              and (:filtrarTest = false or r.test.id = :testId)
              and (:filtrarDesde = false or r.fechaRealizacion >= :desde)
              and (:filtrarHasta = false or r.fechaRealizacion < :hasta)
              and (:filtrarNotaMin = false or r.notaSobreDiez >= :notaMin)
              and (:filtrarNotaMax = false or r.notaSobreDiez <= :notaMax)
            """;

    /** Página de IDs, más recientes primero. El orden va en la consulta: el cliente no elige columnas. */
    @Query(value = "select r.id from RealizacionTest r " + FILTROS + " order by r.fechaRealizacion desc, r.id desc",
            countQuery = "select count(r) from RealizacionTest r " + FILTROS)
    Page<Long> findHistoryIds(
            @Param("filtrarUsuario") boolean filtrarUsuario, @Param("usuarioId") Long usuarioId,
            @Param("filtrarTest") boolean filtrarTest, @Param("testId") Long testId,
            @Param("filtrarDesde") boolean filtrarDesde, @Param("desde") Instant desde,
            @Param("filtrarHasta") boolean filtrarHasta, @Param("hasta") Instant hasta,
            @Param("filtrarNotaMin") boolean filtrarNotaMin, @Param("notaMin") BigDecimal notaMin,
            @Param("filtrarNotaMax") boolean filtrarNotaMax, @Param("notaMax") BigDecimal notaMax,
            Pageable pageable);

    @EntityGraph(attributePaths = {"test", "test.etiquetas", "usuario", "version"})
    @Query("select distinct r from RealizacionTest r where r.id in :ids")
    List<RealizacionTest> findHistoryWithRelations(@Param("ids") List<Long> ids);
}
