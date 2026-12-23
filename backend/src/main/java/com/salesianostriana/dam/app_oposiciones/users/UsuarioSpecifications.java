package com.salesianostriana.dam.app_oposiciones.users;

import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.PredicateSpecification;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

public class UsuarioSpecifications {

    public static PredicateSpecification<Usuario> conFiltroDinamico(UsuarioFilterDto filtro) {
        return (root, builder) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (filtro.nombre() != null && !filtro.nombre().isBlank()) {
                predicates.add(builder.like(
                        builder.lower(root.get("nombre")),
                        "%" + filtro.nombre().toLowerCase(Locale.ROOT) + "%"
                ));
            }

            if (filtro.email() != null && !filtro.email().isBlank()) {
                predicates.add(builder.like(
                        builder.lower(root.get("email")),
                        "%" + filtro.email().toLowerCase(Locale.ROOT) + "%"
                ));
            }

            if (filtro.rol() != null) {
                predicates.add(builder.equal(root.get("rol"), filtro.rol()));
            }

            return builder.and(predicates.toArray(new Predicate[0]));
        };
    }
}
