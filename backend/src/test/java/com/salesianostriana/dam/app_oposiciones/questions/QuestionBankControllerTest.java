package com.salesianostriana.dam.app_oposiciones.questions;

import com.salesianostriana.dam.app_oposiciones.service.Actor;
import org.springframework.security.authentication.TestingAuthenticationToken;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.math.BigDecimal;
import java.util.List;

import com.salesianostriana.dam.app_oposiciones.controller.QuestionBankController;
import com.salesianostriana.dam.app_oposiciones.dto.QuestionAdminDto;
import com.salesianostriana.dam.app_oposiciones.service.QuestionBankService;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.web.PageableHandlerMethodArgumentResolver;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

class QuestionBankControllerTest {
    @Test
    void returnsPaginatedBankItems() throws Exception {
        var service = mock(QuestionBankService.class);
        var item = new QuestionAdminDto(1L, "Pregunta", EtiquetaPregunta.FACIL, null, false, List.of());
        when(service.bank(eq("Pregunta"), eq(EtiquetaPregunta.FACIL), eq(true), any(), eq(new Actor("ana@opos.es", false))))
                .thenReturn(new PageImpl<>(List.of(item), PageRequest.of(0, 10), 1));
        var mvc = MockMvcBuilders.standaloneSetup(new QuestionBankController(service))
                .setCustomArgumentResolvers(new PageableHandlerMethodArgumentResolver()).build();
        mvc.perform(get("/api/preguntas").param("sinAsignar", "true").param("texto", "Pregunta")
                        .principal(new TestingAuthenticationToken("ana@opos.es", null, "ROLE_USER"))
                        .param("etiqueta", "FACIL").param("page", "0").param("size", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].id").value(1))
                .andExpect(jsonPath("$.content[0].etiqueta").value("FACIL"))
                .andExpect(jsonPath("$.page.totalElements").value(1));
    }
}
