package com.salesianostriana.dam.app_oposiciones.stats;

import com.salesianostriana.dam.app_oposiciones.stats.dto.ScoreEvolutionDto;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Controlador de Manuel bajo {@code /api/stats}; los otros tres (Javier, Daniel, Miguel Ángel) son independientes. */
@RestController
@RequestMapping("/api/stats")
public class EvolutionStatsController {

    private final EvolutionStatsService service;

    public EvolutionStatsController(EvolutionStatsService service) {
        this.service = service;
    }

    /**
     * Evolución de notas del usuario autenticado. USER o ADMIN (lo exige SecurityConfig para /api/**).
     * El usuario sale del token, no hay parámetro para consultar a otro: ni un ADMIN ve las notas ajenas aquí.
     */
    @GetMapping("/evolution")
    public ScoreEvolutionDto evolution(Authentication authentication) {
        return service.evolution(authentication.getName());
    }
}
