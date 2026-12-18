package com.salesianostriana.dam.app_oposiciones.attempts;

import com.salesianostriana.dam.app_oposiciones.attempts.dto.AttemptResultDetailDto;
import com.salesianostriana.dam.app_oposiciones.attempts.dto.SubmitAttemptRequestDto;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class AttemptController {

    private final AttemptService service;

    public AttemptController(AttemptService service) {
        this.service = service;
    }

    /** Entrega un examen. USER o ADMIN autenticado (lo exige SecurityConfig para /api/**). */
    @PostMapping("/api/tests/{testId}/attempts")
    @ResponseStatus(HttpStatus.CREATED)
    public AttemptResultDetailDto submit(@PathVariable Long testId,
                                         @Valid @RequestBody SubmitAttemptRequestDto request,
                                         Authentication authentication) {
        // El nombre del principal es el email (CustomUserDetailsService): el usuario sale del token, no del cuerpo
        return service.submit(testId, authentication.getName(), request);
    }
}
