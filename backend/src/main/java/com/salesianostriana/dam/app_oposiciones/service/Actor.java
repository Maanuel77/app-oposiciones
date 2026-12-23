package com.salesianostriana.dam.app_oposiciones.service;

import com.salesianostriana.dam.app_oposiciones.users.Usuario;
import org.springframework.security.core.Authentication;

/** Usuario autenticado que realiza la operación. Gestiona lo propio, o todo si es ADMIN (D-13). */
public record Actor(String email, boolean admin) {

    public static Actor de(Authentication authentication) {
        return new Actor(authentication.getName(), authentication.getAuthorities().stream()
                .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority())));
    }

    public boolean puedeGestionar(Usuario propietario) {
        return admin || (propietario != null && propietario.getEmail().equalsIgnoreCase(email));
    }
}
