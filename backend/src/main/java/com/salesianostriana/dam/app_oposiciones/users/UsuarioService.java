package com.salesianostriana.dam.app_oposiciones.users;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.PredicateSpecification;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional(readOnly = true)
    public UserProfileDto obtenerPerfil(String emailAutenticado) {
        Usuario usuario = usuarioRepository.findByEmail(emailAutenticado)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado"));
        return convertirAPerfilDto(usuario);
    }

    @Transactional
    public void cambiarPassword(String emailAutenticado, ChangePasswordRequestDto dto) {
        Usuario usuario = usuarioRepository.findByEmail(emailAutenticado)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado"));

        if (!passwordEncoder.matches(dto.passwordActual(), usuario.getPasswordHash())) {
            throw new IncorrectCurrentPasswordException("La contraseña actual no es correcta");
        }

        if (!dto.nuevaPassword().equals(dto.confirmacionPassword())) {
            throw new IllegalArgumentException("La nueva contraseña y su confirmación no coinciden");
        }

        usuario.setPasswordHash(passwordEncoder.encode(dto.nuevaPassword()));
    }

    @Transactional(readOnly = true)
    public Page<UserSummaryDto> buscarUsuariosFiltro(UsuarioFilterDto filtro, Pageable pageable) {
        PredicateSpecification<Usuario> spec = UsuarioSpecifications.conFiltroDinamico(filtro);

        Page<Usuario> paginaEntidades = usuarioRepository.findBy(spec, query -> query.page(pageable));
        return paginaEntidades.map(this::convertirAResumenDto);
    }

    @Transactional
    public UserSummaryDto actualizarRolOEstado(Long id, UpdateUserRoleDto dto, String emailAutenticado) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado"));

        boolean esMismoUsuario = usuario.getEmail().equals(emailAutenticado);
        boolean cambiaRol = dto.rol() != null && dto.rol() != usuario.getRol();
        boolean cambiaEstado = dto.activo() != null && dto.activo() != usuario.isActivo();

        if (esMismoUsuario && (cambiaRol || cambiaEstado)) {
            throw new SelfRoleModificationException("No puedes modificar tu propio rol ni el estado de tu cuenta");
        }

        if (dto.rol() != null) {
            usuario.setRol(dto.rol());
        }

        if (dto.activo() != null) {
            usuario.setActivo(dto.activo());
        }

        return convertirAResumenDto(usuario);
    }

    private UserProfileDto convertirAPerfilDto(Usuario u) {
        return new UserProfileDto(u.getId(), u.getNombre(), u.getEmail(), u.getRol(), u.isActivo());
    }

    private UserSummaryDto convertirAResumenDto(Usuario u) {
        return new UserSummaryDto(u.getId(), u.getNombre(), u.getEmail(), u.getRol(), u.isActivo());
    }
}