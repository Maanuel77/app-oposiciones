package com.salesianostriana.dam.app_oposiciones.attempts;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

/**
 * Consulta de detalle de un intento (#18) en tres pasos, siempre dentro de la misma transacción del servicio.
 *
 * <p>Por qué no una sola consulta: {@code RealizacionTest.respuestasSeleccionadas} y {@code Pregunta.respuestas} son
 * dos {@code List} (bags) y Hibernate no permite recuperar dos bags a la vez ({@code MultipleBagFetchException}).
 * Además, un bag con otra colección unida en la misma consulta se multiplica por fila y devuelve elementos
 * duplicados. Por eso cada paso trae como mucho una colección nueva y las instancias se completan en el contexto de
 * persistencia. El número de consultas es constante, sea cual sea el número de preguntas (sin N+1).
 */
public interface RealizacionTestRepository extends JpaRepository<RealizacionTest, Long> {
    @org.springframework.data.jpa.repository.EntityGraph(attributePaths = {"version", "version.etiquetas"})
    java.util.Optional<RealizacionTest> findWithVersionById(Long id);

    boolean existsByTest_Id(Long testId);

    java.util.List<RealizacionTest> findAllByTest_IdAndVersionIsNull(Long testId);

    /**
     * Paso 1: el intento con su test, su usuario, una selección por pregunta y la pregunta de cada selección.
     * La única colección es {@code respuestasSeleccionadas}.
     */
    @EntityGraph(attributePaths = {"test", "usuario", "version", "respuestasSeleccionadas", "respuestasSeleccionadas.pregunta"})
    @Query("select r from RealizacionTest r where r.id = :id")
    Optional<RealizacionTest> findDetalleById(@Param("id") Long id);

    /**
     * Paso 2: todas las opciones de cada pregunta del intento (no solo las marcadas), para mostrar la corrección
     * completa. Rellena {@code Pregunta.respuestas} de las mismas instancias del paso 1.
     *
     * <p>Usa {@code join fetch} y no {@code @EntityGraph}: en un repositorio de {@code RealizacionTest} el grafo
     * se resuelve contra esa entidad, y esta consulta tiene como raíz {@code RespuestaSeleccionada}.
     */
    @Query("""
            select rs from RespuestaSeleccionada rs
            join fetch rs.pregunta p
            join fetch p.respuestas
            where rs.realizacion.id = :id
            order by rs.id""")
    List<RespuestaSeleccionada> findPreguntasConOpciones(@Param("id") Long id);

    /**
     * Paso 3: las opciones que marcó el alumno en cada selección ({@code Set}, no genera duplicados). Una
     * selección en blanco no tiene opciones, de ahí el {@code left join}.
     */
    @Query("""
            select distinct rs from RespuestaSeleccionada rs
            left join fetch rs.respuestas
            where rs.realizacion.id = :id""")
    List<RespuestaSeleccionada> findSeleccionesConMarcadas(@Param("id") Long id);
}
