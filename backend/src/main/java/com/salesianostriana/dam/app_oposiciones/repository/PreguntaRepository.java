package com.salesianostriana.dam.app_oposiciones.repository;

import com.salesianostriana.dam.app_oposiciones.questions.EtiquetaPregunta;
import com.salesianostriana.dam.app_oposiciones.questions.Pregunta;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import jakarta.persistence.LockModeType;

public interface PreguntaRepository extends JpaRepository<Pregunta, Long> {
    @Query(value = """
            select p.id from Pregunta p where p.archivada = false
            and (:etiqueta is null or p.etiqueta = :etiqueta)
            and (:texto = '' or lower(p.enunciado) like lower(concat('%', :texto, '%')))
            and (:sinAsignar = false or not exists (select a.id from TestPregunta a where a.pregunta = p))
            and (:propietario = '' or lower(p.propietario.email) = :propietario)
            """,
            countQuery = """
            select count(p) from Pregunta p where p.archivada = false
            and (:etiqueta is null or p.etiqueta = :etiqueta)
            and (:texto = '' or lower(p.enunciado) like lower(concat('%', :texto, '%')))
            and (:sinAsignar = false or not exists (select a.id from TestPregunta a where a.pregunta = p))
            and (:propietario = '' or lower(p.propietario.email) = :propietario)
            """)
    Page<Long> findBankIds(@Param("etiqueta") EtiquetaPregunta etiqueta, @Param("texto") String texto,
                           @Param("sinAsignar") boolean sinAsignar,
                           @Param("propietario") String propietario, Pageable pageable);
    @EntityGraph(attributePaths = "respuestas")
    @Query("select distinct p from Pregunta p where p.id in :ids")
    List<Pregunta> findBankEntries(@Param("ids") List<Long> ids);
    @EntityGraph(attributePaths = "respuestas")
    @Query("select p from Pregunta p where p.id = :id and p.archivada = false")
    Optional<Pregunta> findActive(@Param("id") Long id);
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<Pregunta> findByIdAndArchivadaFalse(Long id);
}
