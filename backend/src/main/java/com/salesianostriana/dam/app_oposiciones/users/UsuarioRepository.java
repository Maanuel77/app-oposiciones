package com.salesianostriana.dam.app_oposiciones.users;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.PredicateSpecification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.List;
import java.util.Optional;

public interface UsuarioRepository extends JpaRepository<Usuario, Long>, JpaSpecificationExecutor<Usuario> {

    Optional<Usuario> findByEmail(String email);

    @Override
    @EntityGraph(attributePaths = {})
    List<Usuario> findAll(PredicateSpecification<Usuario> spec);

    @EntityGraph(attributePaths = {})
    Page<Usuario> findAll(PredicateSpecification<Usuario> spec, Pageable pageable);
}