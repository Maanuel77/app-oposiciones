// [PROPIA]
package com.salesianostriana.dam.app_oposiciones.auth;

import com.salesianostriana.dam.app_oposiciones.users.Rol;
import com.salesianostriana.dam.app_oposiciones.users.Usuario;

import java.time.LocalDateTime;

public record UserResponseDto(
        Long id,
        String nombre,
        String email,
        Rol rol,
        boolean activo,
        LocalDateTime fechaRegistro
) {
    public static UserResponseDto fromEntity(Usuario usuario) {
        return new UserResponseDto(
                usuario.getId(),
                usuario.getNombre(),
                usuario.getEmail(),
                usuario.getRol(),
                usuario.isActivo(),
                usuario.getFechaRegistro()
        );
    }
}