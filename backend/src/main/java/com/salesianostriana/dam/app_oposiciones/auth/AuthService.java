// [IA MODIFICADA]
package com.salesianostriana.dam.app_oposiciones.auth;

import com.salesianostriana.dam.app_oposiciones.users.Rol;
import com.salesianostriana.dam.app_oposiciones.users.Usuario;
import com.salesianostriana.dam.app_oposiciones.users.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public AuthResponseDto register(RegisterRequestDto dto) {
        if (usuarioRepository.findByEmail(dto.email()).isPresent()) {
            throw new EmailAlreadyRegisteredException(dto.email());
        }

        Usuario nuevoUsuario = Usuario.builder()
                .nombre(dto.nombre())
                .email(dto.email())
                .passwordHash(passwordEncoder.encode(dto.password()))
                .rol(Rol.USER)
                .activo(true)
                .fechaRegistro(LocalDateTime.now())
                .build();

        Usuario guardado = usuarioRepository.save(nuevoUsuario);
        String token = jwtService.generarToken(guardado);

        return new AuthResponseDto(token, UserResponseDto.fromEntity(guardado));
    }

    public AuthResponseDto login(LoginRequestDto dto) {
        Authentication authentication;
        try {
            authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            dto.email(),
                            dto.password()
                    )
            );
        } catch (AuthenticationException ex) {
            throw new InvalidCredentialsException();
        }

        Usuario usuario = usuarioRepository.findByEmail(authentication.getName())
                .orElseThrow(InvalidCredentialsException::new);

        String token = jwtService.generarToken(usuario);
        return new AuthResponseDto(token, UserResponseDto.fromEntity(usuario));
    }
}