package com.salesianostriana.dam.app_oposiciones.stats;

import com.salesianostriana.dam.app_oposiciones.stats.dto.AccuracyBreakdownDto;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/stats")
public class AccuracyStatsController {
    private final AccuracyStatsService service;

    public AccuracyStatsController(AccuracyStatsService service) {
        this.service = service;
    }

    @GetMapping("/accuracy")
    public AccuracyBreakdownDto accuracy(Authentication authentication) {
        return service.getAccuracy(authentication.getName());
    }
}
