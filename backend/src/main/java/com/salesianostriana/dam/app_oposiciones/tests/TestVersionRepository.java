package com.salesianostriana.dam.app_oposiciones.tests;

import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TestVersionRepository extends JpaRepository<TestVersion, Long> {
    @EntityGraph(attributePaths = "etiquetas")
    java.util.List<TestVersion> findAllByIdIn(java.util.Collection<Long> ids);
    @EntityGraph(attributePaths = "etiquetas")
    Optional<TestVersion> findByTest_IdAndNumero(Long testId, int numero);
}
