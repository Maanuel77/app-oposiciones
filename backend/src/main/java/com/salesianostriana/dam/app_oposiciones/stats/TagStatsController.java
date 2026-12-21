package com.salesianostriana.dam.app_oposiciones.stats;

import com.salesianostriana.dam.app_oposiciones.stats.dto.TagPerformanceDto;
import java.util.List;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Estadísticas de etiquetas del usuario autenticado (issue #12). */
@RestController
@RequestMapping("/api/stats")
public class TagStatsController {
    private final TagStatsService service;

    public TagStatsController(TagStatsService service) {
        this.service = service;
    }

    @GetMapping("/by-tag")
    public List<TagPerformanceDto> byTag(Authentication authentication) {
        return service.byTag(authentication.getName());
    }
}
