package com.salesianostriana.dam.app_oposiciones.stats;

import com.salesianostriana.dam.app_oposiciones.stats.dto.ActivityStatsDto;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@Validated
@RequestMapping("/api/stats")
public class ActivityStatsController {
    private final ActivityStatsService service;

    public ActivityStatsController(ActivityStatsService service) {
        this.service = service;
    }

    @GetMapping("/activity")
    public ResponseEntity<ActivityStatsDto> activity(Authentication authentication,
            @RequestParam(defaultValue = "7")
            @Min(value = 1, message = "{stats.activity.dias.min}")
            @Max(value = 90, message = "{stats.activity.dias.max}") int dias) {
        return ResponseEntity.ok(service.activity(authentication.getName(), dias));
    }
}
