package com.salesianostriana.dam.app_oposiciones.stats;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

/** Comprueba JWT, contrato agregado, reintentos y aislamiento en H2. */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class TagStatsEndpointIntegrationTest {
    private static final String URL = "/api/stats/by-tag";

    @Autowired private MockMvc mvc;
    @Autowired private JdbcTemplate jdbc;

    private long user(String email) {
        String hash = jdbc.queryForObject("select password_hash from users where email = 'javier@opos.es'", String.class);
        jdbc.update("insert into users (nombre, email, password_hash, rol, activo, fecha_registro) "
                + "values (?, ?, ?, 'USER', true, current_timestamp)", email, email, hash);
        return jdbc.queryForObject("select id from users where email = ?", Long.class, email);
    }

    private long versionForTag(long testId, long tagId, String name) {
        Integer number = jdbc.queryForObject("select coalesce(max(numero), 0) + 1 from test_version where test_id = ?",
                Integer.class, testId);
        jdbc.update("insert into test_version (test_id, numero, nombre, creada_en) "
                + "values (?, ?, 'Versión estadística', current_timestamp)", testId, number);
        long versionId = jdbc.queryForObject("select id from test_version where test_id = ? and numero = ?",
                Long.class, testId, number);
        String color = jdbc.queryForObject("select color from etiquetas where id = ?", String.class, tagId);
        jdbc.update("insert into test_version_etiquetas (version_id, etiqueta_original_id, nombre_etiqueta, color_etiqueta, orden) "
                + "values (?, ?, ?, ?, 0)", versionId, tagId, name, color);
        return versionId;
    }

    private void attempt(long userId, long testId, long versionId, String score) {
        jdbc.update("insert into realizacion_test (fecha_realizacion, tiempo_empleado_segundos, puntuacion_obtenida, "
                        + "puntuacion_maxima, nota_sobre_diez, usuario_id, test_id, test_version_id) "
                        + "values (current_timestamp, 30, 1, 10, ?, ?, ?, ?)",
                new java.math.BigDecimal(score), userId, testId, versionId);
    }

    private void legacyAttempt(long userId, long testId, String score) {
        jdbc.update("insert into realizacion_test (fecha_realizacion, tiempo_empleado_segundos, puntuacion_obtenida, "
                        + "puntuacion_maxima, nota_sobre_diez, usuario_id, test_id) "
                        + "values (current_timestamp, 30, 1, 10, ?, ?, ?)",
                new java.math.BigDecimal(score), userId, testId);
    }

    private String login(String email) throws Exception {
        String body = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"password\":\"password\"}"))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        return JsonPath.read(body, "$.token");
    }

    @Test
    void sinTokenDevuelve401ProblemDetails() throws Exception {
        mvc.perform(get(URL)).andExpect(status().isUnauthorized())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.status").value(401));
    }

    @Test
    void sinIntentosDevuelveListaVacia() throws Exception {
        String email = "tag-empty@example.test";
        user(email);
        mvc.perform(get(URL).header("Authorization", "Bearer " + login(email)))
                .andExpect(status().isOk()).andExpect(jsonPath("$", org.hamcrest.Matchers.hasSize(0)));
    }

    @Test
    void agregaReintentosPorEtiquetaYFiltraPorUsuarioAutenticado() throws Exception {
        long ana = user("tag-ana@example.test");
        long luis = user("tag-luis@example.test");
        long testId = jdbc.queryForObject("select test_id from tests_etiquetas order by test_id fetch first row only", Long.class);
        long tagId = jdbc.queryForObject("select etiqueta_id from tests_etiquetas where test_id = ? order by etiqueta_id fetch first row only",
                Long.class, testId);
        // Acota este test fixture a una etiqueta para comprobar el promedio combinado de ambas rutas.
        jdbc.update("delete from tests_etiquetas where test_id = ? and etiqueta_id <> ?", testId, tagId);
        String tagName = jdbc.queryForObject("select nombre from etiquetas where id = ?", String.class, tagId);
        long versionId = versionForTag(testId, tagId, "Nombre anterior de la etiqueta");
        // Una fila legacy sin versión y una nueva con snapshot, mismo usuario/etiqueta.
        legacyAttempt(ana, testId, "4.00");
        attempt(ana, testId, versionId, "8.00");
        attempt(luis, testId, versionId, "10.00");

        mvc.perform(get(URL).header("Authorization", "Bearer " + login("tag-ana@example.test")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", org.hamcrest.Matchers.hasSize(1)))
                .andExpect(jsonPath("$[0].etiquetaId").value(tagId))
                .andExpect(jsonPath("$[0].etiquetaNombre").value(tagName))
                .andExpect(jsonPath("$[0].notaMedia").value(6.0))
                .andExpect(jsonPath("$[0].totalIntentos").value(2));
    }
}
