package com.salesianostriana.dam.app_oposiciones.users;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UsuarioService usuarioService;

    @GetMapping("/me")
    public UserProfileDto miPerfil(Principal principal) {
        return usuarioService.obtenerPerfil(principal.getName());
    }

    @PutMapping("/me/password")
    public ResponseEntity<Void> cambiarPassword(
            Principal principal,
            @Valid @RequestBody ChangePasswordRequestDto dto
    ) {
        usuarioService.cambiarPassword(principal.getName(), dto);
        return ResponseEntity.noContent().build();
    }
}