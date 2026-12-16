// [PROPIA]
package com.salesianostriana.dam.app_oposiciones.repository;

import com.salesianostriana.dam.app_oposiciones.entity.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    Optional<Usuario> findByEmail(String email);

    boolean existsByEmail(String email);

}