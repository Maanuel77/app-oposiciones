package com.salesianostriana.dam.app_oposiciones.repository;
import java.util.List;
import java.util.Optional;

import com.salesianostriana.dam.app_oposiciones.questions.Pregunta;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
public interface PreguntaRepository extends JpaRepository<Pregunta, Long> {
 @EntityGraph(attributePaths="respuestas") List<Pregunta> findByTestIdOrderById(Long testId);
 @EntityGraph(attributePaths={"respuestas","test"}) Optional<Pregunta> findWithRespuestasById(Long id);
}
