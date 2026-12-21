package com.salesianostriana.dam.app_oposiciones.users;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;

@RestController
@RequestMapping("/api/admin/users")
@RequiredArgsConstructor
public class AdminUserController {

    private final UsuarioService usuarioService;

    @GetMapping
    public Page<UserSummaryDto> listarUsuarios(
            @RequestParam(required = false) String nombre,
            @RequestParam(required = false) String email,
            @RequestParam(required = false) Rol rol,
            Pageable pageable
    ) {
        UsuarioFilterDto filtro = new UsuarioFilterDto(nombre, email, rol);
        return usuarioService.buscarUsuariosFiltro(filtro, pageable);
    }

    @PatchMapping("/{id}/role")
    public UserSummaryDto actualizarRolOEstado(
            @PathVariable Long id,
            @Valid @RequestBody UpdateUserRoleDto dto,
            Principal principal
    ) {
        return usuarioService.actualizarRolOEstado(id, dto, principal.getName());
    }
}