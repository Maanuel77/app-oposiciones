package com.salesianostriana.dam.app_oposiciones.users;

public record UsuarioFilterDto(
        String nombre,
        String email,
        Rol rol
) {}