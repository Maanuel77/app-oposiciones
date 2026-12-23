package com.salesianostriana.dam.app_oposiciones.users;

public record UserProfileDto(
        Long id,
        String nombre,
        String email,
        Rol rol,
        boolean activo
) {}