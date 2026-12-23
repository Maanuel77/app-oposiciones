package com.salesianostriana.dam.app_oposiciones.users;

public record UpdateUserRoleDto(
        Rol rol,
        Boolean activo
) {}