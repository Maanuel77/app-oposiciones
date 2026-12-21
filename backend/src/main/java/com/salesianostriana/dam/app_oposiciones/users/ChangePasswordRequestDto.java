package com.salesianostriana.dam.app_oposiciones.users;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ChangePasswordRequestDto(
        @NotBlank(message = "La contraseña actual es obligatoria")
        String passwordActual,

        @NotBlank(message = "La nueva contraseña es obligatoria")
        @Size(min = 8, max = 100, message = "La nueva contraseña debe tener entre 8 y 100 caracteres")
        String nuevaPassword,

        @NotBlank(message = "La confirmación de contraseña es obligatoria")
        String confirmacionPassword
) {}