// [PROPIA]
package com.salesianostriana.dam.app_oposiciones.auth;

public record AuthResponseDto(
        String token,
        UserResponseDto usuario
) {
}
