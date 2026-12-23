package com.salesianostriana.dam.app_oposiciones.tags;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.UUID;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.jdbc.core.JdbcTemplate;

import com.salesianostriana.dam.app_oposiciones.tags.entity.Etiqueta;
import com.salesianostriana.dam.app_oposiciones.tags.repository.TagRepository;
import com.salesianostriana.dam.app_oposiciones.tests.TestRepository;

@SpringBootTest
@AutoConfigureMockMvc
class TagControllerWebTest {
    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private TagRepository tagRepository;

    @Autowired
    private TestRepository testRepository;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Test
    void unauthenticatedRequestIsUnauthorized() throws Exception {
        mockMvc.perform(get("/api/tags"))
                .andExpect(status().isUnauthorized())
                .andExpect(content().contentTypeCompatibleWith("application/problem+json"));
    }

    @Test
    @WithMockUser
    void authenticatedUserCanListTags() throws Exception {
        mockMvc.perform(get("/api/tags"))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$").isArray());
    }

    @Test
    @WithMockUser
    void userCannotMutateTags() throws Exception {
        mockMvc.perform(post("/api/tags")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"No autorizado\",\"color\":\"#123456\"}"))
                .andExpect(status().isForbidden())
                .andExpect(content().contentTypeCompatibleWith("application/problem+json"));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void adminCanCreateAndUpdateTag() throws Exception {
        String nombre = "Tag " + UUID.randomUUID();
        String created = mockMvc.perform(post("/api/tags")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"" + nombre + "\",\"color\":\"#a1B2c3\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.nombre").value(nombre))
                .andExpect(jsonPath("$.color").value("#A1B2C3"))
                .andExpect(jsonPath("$.uso").value(0))
                .andReturn().getResponse().getContentAsString();
        Number createdId = com.jayway.jsonpath.JsonPath.read(created, "$.id");
        long id = createdId.longValue();

        mockMvc.perform(put("/api/tags/{id}", id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"Editada " + nombre.substring(4) + "\",\"color\":\"#010203\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nombre").value("Editada " + nombre.substring(4)))
                .andExpect(jsonPath("$.color").value("#010203"))
                .andExpect(jsonPath("$.uso").value(0));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void invalidRequestReturnsProblemDetailsAndDuplicateNameReturnsConflict() throws Exception {
        mockMvc.perform(post("/api/tags")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\" \",\"color\":\"green\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith("application/problem+json"))
                .andExpect(jsonPath("$.title").value("Error de validación"))
                .andExpect(jsonPath("$.errors.nombre").exists())
                .andExpect(jsonPath("$.errors.color").exists());

        String nombre = "Duplicada " + UUID.randomUUID();
        mockMvc.perform(post("/api/tags")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"" + nombre + "\",\"color\":\"#123456\"}"))
                .andExpect(status().isCreated());
        mockMvc.perform(post("/api/tags")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\" " + nombre.toLowerCase() + " \",\"color\":\"#123456\"}"))
                .andExpect(status().isConflict())
                .andExpect(content().contentTypeCompatibleWith("application/problem+json"))
                .andExpect(jsonPath("$.title").value("Nombre de etiqueta duplicado"));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void missingTagReturns404AndExistingTagCanBeDeleted() throws Exception {
        mockMvc.perform(put("/api/tags/{id}", Long.MAX_VALUE)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"No existe\",\"color\":\"#123456\"}"))
                .andExpect(status().isNotFound())
                .andExpect(content().contentTypeCompatibleWith("application/problem+json"))
                .andExpect(jsonPath("$.status").value(404));
        mockMvc.perform(delete("/api/tags/{id}", Long.MAX_VALUE))
                .andExpect(status().isNotFound());

        String response = mockMvc.perform(post("/api/tags")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"Borrable " + UUID.randomUUID() + "\",\"color\":\"#123456\"}"))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        Number createdId = com.jayway.jsonpath.JsonPath.read(response, "$.id");
        long id = createdId.longValue();
        mockMvc.perform(delete("/api/tags/{id}", id)).andExpect(status().isNoContent());
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void deletingTagUnlinksItFromTestsWithoutDeletingTheTest() throws Exception {
        Etiqueta tag = tagRepository.saveAndFlush(new Etiqueta("Asociada " + UUID.randomUUID(), "#123456"));
        com.salesianostriana.dam.app_oposiciones.tests.Test test =
                new com.salesianostriana.dam.app_oposiciones.tests.Test("Test asociado " + UUID.randomUUID(), null, 10);
        test.getEtiquetas().add(tag);
        test = testRepository.saveAndFlush(test);

        mockMvc.perform(get("/api/tags"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.id == " + tag.getId() + ")].uso")
                        .value(org.hamcrest.Matchers.contains(1)));

        mockMvc.perform(delete("/api/tags/{id}", tag.getId())).andExpect(status().isNoContent());

        Integer remainingLinks = jdbcTemplate.queryForObject(
                "select count(*) from tests_etiquetas where etiqueta_id = ?", Integer.class, tag.getId());
        assertEquals(0, remainingLinks);
        assertTrue(testRepository.existsById(test.getId()));
        assertFalse(tagRepository.existsById(tag.getId()));
        testRepository.deleteById(test.getId());
    }
}
