package com.salesianostriana.dam.app_oposiciones.stats;

import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.salesianostriana.dam.app_oposiciones.stats.dto.ActivityStatsDto;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.validation.beanvalidation.LocalValidatorFactoryBean;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

class ActivityStatsEndpointTest {
    @Test
    void validaPeriodo() throws Exception {
        var service = mock(ActivityStatsService.class);
        when(service.activity("usuario@example.test", 7))
                .thenReturn(new ActivityStatsDto(List.of(), new ActivityStatsDto.StreakDto(0)));
        var mvc = MockMvcBuilders
                .standaloneSetup(new ActivityStatsController(service))
                .setValidator(new LocalValidatorFactoryBean())
                .build();

        mvc.perform(get("/api/stats/activity")
                .param("dias", "7")
                .principal(new UsernamePasswordAuthenticationToken("usuario@example.test", "n/a")))
                .andExpect(status().isOk());
        mvc.perform(get("/api/stats/activity")
                .param("dias", "no-numero")
                .principal(new UsernamePasswordAuthenticationToken("usuario@example.test", "n/a")))
                .andExpect(status().isBadRequest());
    }
}
