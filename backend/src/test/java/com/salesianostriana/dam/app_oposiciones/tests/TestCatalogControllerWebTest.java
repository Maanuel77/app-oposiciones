package com.salesianostriana.dam.app_oposiciones.tests;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class TestCatalogControllerWebTest {
    @Autowired private MockMvc mockMvc;

    @Test
    @WithMockUser
    void catalogReturnsPagedDtoResponse() throws Exception {
        mockMvc.perform(get("/api/tests").param("page", "0").param("size", "5")
                        .param("texto", "Test de ejemplo: Constitución y Régimen Local"))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.content").isArray())
                .andExpect(jsonPath("$.content[0].nombre").value("Test de ejemplo: Constitución y Régimen Local"))
                .andExpect(jsonPath("$.content[0].numeroPreguntas").value(4))
                .andExpect(jsonPath("$.page.totalElements").isNumber())
                .andExpect(jsonPath("$.page.totalPages").isNumber());
    }

    @Test
    @WithMockUser
    void missingTestReturnsProblemDetails404() throws Exception {
        mockMvc.perform(get("/api/tests/9223372036854775807"))
                .andExpect(status().isNotFound())
                .andExpect(content().contentTypeCompatibleWith("application/problem+json"))
                .andExpect(jsonPath("$.title").value("Test no encontrado"))
                .andExpect(jsonPath("$.status").value(404));
    }
}
