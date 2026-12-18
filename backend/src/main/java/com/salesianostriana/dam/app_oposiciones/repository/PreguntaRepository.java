package com.salesianostriana.dam.app_oposiciones.repository;

import java.util.List;
import java.util.Optional;

import com.salesianostriana.dam.app_oposiciones.questions.Pregunta;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface PreguntaRepository extends JpaRepository<Pregunta, Long> {
    @Query(value = """
            select p.id from Pregunta p
            where p.archivada = false
              and (:testId is null or p.test.id = :testId)
              and (:texto = '' or lower(p.enunciado) like lower(concat('%', :texto, '%')))
              and (:tipo = '' or
                  (:tipo = 'UNICA' and (select count(r) from Respuesta r where r.pregunta = p and r.esCorrecta = true) = 1) or
                  (:tipo = 'MULTIPLE' and (select count(r) from Respuesta r where r.pregunta = p and r.esCorrecta = true) > 1))
            """,
            countQuery = """
            select count(p) from Pregunta p
            where p.archivada = false
              and (:testId is null or p.test.id = :testId)
              and (:texto = '' or lower(p.enunciado) like lower(concat('%', :texto, '%')))
              and (:tipo = '' or
                  (:tipo = 'UNICA' and (select count(r) from Respuesta r where r.pregunta = p and r.esCorrecta = true) = 1) or
                  (:tipo = 'MULTIPLE' and (select count(r) from Respuesta r where r.pregunta = p and r.esCorrecta = true) > 1))
            """)
    Page<Long> findBankIds(@Param("testId") Long testId, @Param("texto") String texto,
            @Param("tipo") String tipo, Pageable pageable);

    @EntityGraph(attributePaths = {"respuestas", "test"})
    @Query("select distinct p from Pregunta p where p.id in :ids")
    List<Pregunta> findBankEntries(@Param("ids") List<Long> ids);

    @EntityGraph(attributePaths = "respuestas")
    List<Pregunta> findByTestIdAndArchivadaFalseOrderById(Long testId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<Pregunta> findByIdAndArchivadaFalse(Long id);
}
