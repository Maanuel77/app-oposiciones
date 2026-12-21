package com.salesianostriana.dam.app_oposiciones.tests;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.math.BigDecimal;
import java.util.UUID;

import com.salesianostriana.dam.app_oposiciones.attempts.RealizacionTest;
import com.salesianostriana.dam.app_oposiciones.attempts.RealizacionTestRepository;
import com.salesianostriana.dam.app_oposiciones.users.UsuarioRepository;
import com.salesianostriana.dam.app_oposiciones.tags.entity.Etiqueta;
import com.salesianostriana.dam.app_oposiciones.tags.repository.TagRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class TestManagementControllerWebTest {
    @Autowired private MockMvc mockMvc;
    @Autowired private TestManagementService management;
    @Autowired private TestRepository tests;
    @Autowired private TestVersionRepository versions;
    @Autowired private RealizacionTestRepository attempts;
    @Autowired private UsuarioRepository users;
    @Autowired private TagRepository tags;

    @Test
    @WithMockUser(username = "javier@opos.es", roles = "USER")
    void createsTestAndReturnsDto() throws Exception {
        String name = "Test CRUD " + UUID.randomUUID();
        mockMvc.perform(post("/api/tests").contentType(MediaType.APPLICATION_JSON)
                        .content(request(name, "Descripción", 30)))
                .andExpect(status().isCreated())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.nombre").value(name))
                .andExpect(jsonPath("$.creadorId").isNumber());
    }

    @Test
    @WithMockUser(username = "javier@opos.es", roles = "USER")
    void invalidNameAndLimitReturnProblemDetails() throws Exception {
        mockMvc.perform(post("/api/tests").contentType(MediaType.APPLICATION_JSON)
                        .content(request(" ", "Descripción", -1)))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith("application/problem+json"))
                .andExpect(jsonPath("$.title").value("Error de validación"))
                .andExpect(jsonPath("$.errors.nombre").exists())
                .andExpect(jsonPath("$.errors.tiempoLimiteMinutos").exists());
    }

    @Test
    @WithMockUser(username = "javier@opos.es", roles = "USER")
    void unknownTagIsRejectedAsProblemDetails() throws Exception {
        String invalidTagRequest = "{\"nombre\":\"" + UUID.randomUUID()
                + "\",\"descripcion\":null,\"tiempoLimiteMinutos\":0,\"etiquetas\":[9223372036854775807]}";
        mockMvc.perform(post("/api/tests").contentType(MediaType.APPLICATION_JSON).content(invalidTagRequest))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith("application/problem+json"))
                .andExpect(jsonPath("$.title").value("Etiquetas no válidas"));
    }

    @Test
    void unauthenticatedRequestIsUnauthorized() throws Exception {
        mockMvc.perform(post("/api/tests").contentType(MediaType.APPLICATION_JSON)
                        .content(request("Sin sesión", null, null)))
                .andExpect(status().isUnauthorized())
                .andExpect(content().contentTypeCompatibleWith("application/problem+json"));
    }

    @Test
    @WithMockUser(username = "javier@opos.es", roles = "USER")
    void updateCreatesNewMetadataVersionAndPreservesPreviousAttemptVersion() throws Exception {
        String name = "Test versionado " + UUID.randomUUID();
        var tag = tags.saveAndFlush(new Etiqueta("Histórico " + UUID.randomUUID(), "#123456"));
        TestSummaryDto created = management.create(new SaveTestRequestDto(name, "Anterior", 20, java.util.List.of(tag.getId())),
                "javier@opos.es");
        var test = tests.findById(created.id()).orElseThrow();
        var versionOne = versions.findByTest_IdAndNumero(test.getId(), 1).orElseThrow();
        RealizacionTest attempt = new RealizacionTest(users.findByEmail("javier@opos.es").orElseThrow(), test,
                versionOne, 10, BigDecimal.ZERO, BigDecimal.ONE, BigDecimal.ZERO);
        attempts.saveAndFlush(attempt);

        mockMvc.perform(put("/api/tests/{id}", test.getId()).contentType(MediaType.APPLICATION_JSON)
                        .content(request("Nombre nuevo", "Actualizado", 25)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.descripcion").value("Actualizado"));

        var persistedAttempt = attempts.findWithVersionById(attempt.getId()).orElseThrow();
        org.junit.jupiter.api.Assertions.assertEquals(1, persistedAttempt.getVersion().getNumero());
        org.junit.jupiter.api.Assertions.assertEquals("Anterior", persistedAttempt.getVersion().getDescripcion());
        mockMvc.perform(get("/api/attempts/me").param("testId", test.getId().toString()))
                .andExpect(status().isOk()).andExpect(jsonPath("$.content[0].testNombre").value(name))
                .andExpect(jsonPath("$.content[0].etiquetas[0].nombre").value(tag.getNombre()));
        mockMvc.perform(get("/api/attempts/{id}", attempt.getId()))
                .andExpect(status().isOk()).andExpect(jsonPath("$.testNombre").value(name));
    }

    @Test
    @WithMockUser(username = "laura@opos.es", roles = "USER")
    void anotherUserCannotEditTest() throws Exception {
        TestSummaryDto created = management.create(new SaveTestRequestDto(
                "Propiedad " + UUID.randomUUID(), null, null, java.util.List.of()), "javier@opos.es");

        mockMvc.perform(put("/api/tests/{id}", created.id()).contentType(MediaType.APPLICATION_JSON)
                        .content(request("Cambio no permitido", null, null)))
                .andExpect(status().isForbidden())
                .andExpect(content().contentTypeCompatibleWith("application/problem+json"))
                .andExpect(jsonPath("$.status").value(403))
                .andExpect(jsonPath("$.detail", containsString("creador")));
    }

    @Test
    @WithMockUser(username = "admin@opos.es", roles = "ADMIN")
    void adminCanEditAUsersTest() throws Exception {
        TestSummaryDto created = management.create(new SaveTestRequestDto(
                "Admin gestiona " + UUID.randomUUID(), null, null, java.util.List.of()), "javier@opos.es");
        mockMvc.perform(put("/api/tests/{id}", created.id()).contentType(MediaType.APPLICATION_JSON)
                        .content(request("Nombre editado por admin", null, null)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nombre").value("Nombre editado por admin"));
    }

    @Test
    @WithMockUser(username = "javier@opos.es", roles = "USER")
    void deleteWithAttemptDeactivatesAndKeepsHistory() throws Exception {
        TestSummaryDto created = management.create(new SaveTestRequestDto(
                "Con historial " + UUID.randomUUID(), null, null, java.util.List.of()), "javier@opos.es");
        var test = tests.findById(created.id()).orElseThrow();
        var version = versions.findByTest_IdAndNumero(test.getId(), 1).orElseThrow();
        RealizacionTest attempt = new RealizacionTest(users.findByEmail("javier@opos.es").orElseThrow(), test,
                version, 0, BigDecimal.ZERO, BigDecimal.ONE, BigDecimal.ZERO);
        attempts.saveAndFlush(attempt);

        mockMvc.perform(delete("/api/tests/{id}", test.getId()))
                .andExpect(status().isNoContent());

        org.junit.jupiter.api.Assertions.assertFalse(tests.findById(test.getId()).orElseThrow().isActivo());
        org.junit.jupiter.api.Assertions.assertTrue(attempts.existsById(attempt.getId()));
    }

    @Test
    @WithMockUser(username = "javier@opos.es", roles = "USER")
    void deleteWithoutAttemptRemovesTest() throws Exception {
        TestSummaryDto created = management.create(new SaveTestRequestDto(
                "Sin historial " + UUID.randomUUID(), null, null, java.util.List.of()), "javier@opos.es");
        mockMvc.perform(delete("/api/tests/{id}", created.id())).andExpect(status().isNoContent());
        org.junit.jupiter.api.Assertions.assertFalse(tests.existsById(created.id()));
    }

    @Test
    @WithMockUser(username = "javier@opos.es", roles = "USER")
    void inactiveTestIsHiddenFromCatalogAndCanBeReactivatedByOwner() throws Exception {
        String name = "Estado " + UUID.randomUUID();
        TestSummaryDto created = management.create(
                new SaveTestRequestDto(name, null, null, java.util.List.of(), false), "javier@opos.es");

        mockMvc.perform(get("/api/tests").param("texto", name))
                .andExpect(status().isOk()).andExpect(jsonPath("$.content").isEmpty());
        mockMvc.perform(get("/api/tests/gestion").param("texto", name))
                .andExpect(status().isOk()).andExpect(jsonPath("$.content[0].activo").value(false));
        mockMvc.perform(get("/api/tests/gestion/{id}", created.id()))
                .andExpect(status().isOk()).andExpect(jsonPath("$.activo").value(false))
                .andExpect(jsonPath("$.gestion.intentos").value(0))
                .andExpect(jsonPath("$.gestion.puntuacionTotal").value(0))
                .andExpect(jsonPath("$.gestion.fechaCreacion").exists());
        mockMvc.perform(get("/api/tests/gestion/{id}/resumen", created.id()))
                .andExpect(status().isOk()).andExpect(jsonPath("$.intentos").value(0))
                .andExpect(jsonPath("$.puntuacionTotal").value(0))
                .andExpect(jsonPath("$.fechaCreacion").exists());
        mockMvc.perform(get("/api/tests/{id}/questions/exam", created.id()))
                .andExpect(status().isNotFound());

        mockMvc.perform(put("/api/tests/{id}", created.id()).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"" + name + "\",\"etiquetas\":[],\"activo\":true}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.activo").value(true));
        mockMvc.perform(get("/api/tests").param("texto", name))
                .andExpect(status().isOk()).andExpect(jsonPath("$.content[0].id").value(created.id().intValue()));
    }

    @Test
    @WithMockUser(username = "laura@opos.es", roles = "USER")
    void otherUsersCannotManageInactiveTest() throws Exception {
        String name = "Estado privado " + UUID.randomUUID();
        TestSummaryDto created = management.create(
                new SaveTestRequestDto(name, null, null, java.util.List.of(), false), "javier@opos.es");
        mockMvc.perform(get("/api/tests/gestion").param("texto", name))
                .andExpect(status().isOk()).andExpect(jsonPath("$.content").isEmpty());
        mockMvc.perform(get("/api/tests/gestion/{id}", created.id()))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/tests/gestion/{id}/resumen", created.id()))
                .andExpect(status().isForbidden());
        mockMvc.perform(put("/api/tests/{id}", created.id()).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"Cambio\",\"etiquetas\":[],\"activo\":true}"))
                .andExpect(status().isForbidden());
    }

    private String request(String nombre, String descripcion, Integer minutes) {
        String descriptionJson = descripcion == null ? "null" : "\"" + descripcion + "\"";
        String timeJson = minutes == null ? "null" : minutes.toString();
        return "{\"nombre\":\"" + nombre + "\",\"descripcion\":" + descriptionJson
                + ",\"tiempoLimiteMinutos\":" + timeJson + ",\"etiquetas\":[]}";
    }
}
