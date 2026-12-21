package com.salesianostriana.dam.app_oposiciones.tests;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TestPreguntaRepository extends JpaRepository<TestPregunta, Long> {
    @EntityGraph(attributePaths = {"pregunta", "pregunta.respuestas"})
    List<TestPregunta> findByTestIdOrderByOrdenAscIdAsc(Long testId);
    Optional<TestPregunta> findByTestIdAndPreguntaId(Long testId, Long preguntaId);
    List<TestPregunta> findByPreguntaId(Long preguntaId);
}
