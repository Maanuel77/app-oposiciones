package com.salesianostriana.dam.app_oposiciones.repository;

import java.util.List;
import java.util.Optional;

import com.salesianostriana.dam.app_oposiciones.questions.Pregunta;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;

public interface PreguntaRepository extends JpaRepository<Pregunta, Long> {
    @EntityGraph(attributePaths = "respuestas")
    List<Pregunta> findByTestIdAndArchivadaFalseOrderById(Long testId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<Pregunta> findByIdAndArchivadaFalse(Long id);
}
