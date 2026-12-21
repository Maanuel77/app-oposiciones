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

/**
 * Flujo real de GET /api/stats/evolution (#20): contexto completo, JWT real, SecurityConfig, controlador,
 * servicio, JPQL y H2. Cada prueba crea sus propios usuarios e intentos (no depende del seed de #4) y se
 * revierte al terminar.
 */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class EvolutionStatsEndpointIntegrationTest {

    private static final String URL = "/api/stats/evolution";

    @Autowired
    private MockMvc mvc;
    @Autowired
    private JdbcTemplate jdbc;

    /** Crea un usuario con la misma contraseña que los sembrados («password») y devuelve su id. */
    private long usuario(String email, String rol) {
        String hash = jdbc.queryForObject("select password_hash from users where email = 'javier@opos.es'", String.class);
        jdbc.update("insert into users (nombre, email, password_hash, rol, activo, fecha_registro) "
                + "values (?, ?, ?, ?, true, current_timestamp)", email, email, hash, rol);
        return jdbc.queryForObject("select id from users where email = ?", Long.class, email);
    }

    private long unTestCualquiera() {
        return jdbc.queryForList("select id from test order by id", Long.class).get(0);
    }

    /** Segundo test creado por la prueba: el seed solo trae uno. */
    private long otroTest() {
        jdbc.update("insert into test (nombre, activo, fecha_creacion) values ('Otro test de stats', true, current_timestamp)");
        return jdbc.queryForObject("select id from test where nombre = 'Otro test de stats'", Long.class);
    }

    private void intento(long usuarioId, long testId, String fechaIso, String nota) {
        jdbc.update("insert into realizacion_test (fecha_realizacion, tiempo_empleado_segundos, puntuacion_obtenida, "
                        + "puntuacion_maxima, nota_sobre_diez, usuario_id, test_id) "
                        + "values (cast(? as timestamp with time zone), 300, 1, 10, ?, ?, ?)",
                fechaIso, new java.math.BigDecimal(nota), usuarioId, testId);
    }

    private String login(String email) throws Exception {
        String body = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"password\":\"password\"}"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return JsonPath.read(body, "$.token");
    }

    @Test
    void sinTokenDevuelve401() throws Exception {
        // El 401 lo escribe el AuthenticationEntryPoint de SecurityConfig como Problem Details (RFC 9457).
        mvc.perform(get(URL))
                .andExpect(status().isUnauthorized())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.status").value(401));
    }

    @Test
    void conTokenInvalidoDevuelve401() throws Exception {
        mvc.perform(get(URL).header("Authorization", "Bearer no-es-un-jwt"))
                .andExpect(status().isUnauthorized())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.status").value(401));
    }

    @Test
    void usuarioSinIntentosRecibeEstadoVacioNoUnError() throws Exception {
        usuario("vacio@stats.es", "USER");

        mvc.perform(get(URL).header("Authorization", "Bearer " + login("vacio@stats.es")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.serie.length()").value(0))
                .andExpect(jsonPath("$.totalTestsCompletados").value(0))
                // Presentes y a null (no omitidos): el contrato lo documenta así y Angular distingue null de «falta».
                .andExpect(jsonPath("$.notaMedia").hasJsonPath())
                .andExpect(jsonPath("$.notaMedia").value(org.hamcrest.Matchers.nullValue()))
                .andExpect(jsonPath("$.mejorNota").hasJsonPath())
                .andExpect(jsonPath("$.mejorNota").value(org.hamcrest.Matchers.nullValue()));
    }

    @Test
    void laSerieSaleEnOrdenCronologicoAunqueSeInsertenDesordenados() throws Exception {
        long u = usuario("orden@stats.es", "USER");
        long t = unTestCualquiera();
        // Insertados a propósito fuera de orden: el orden del resultado no puede depender del id.
        intento(u, t, "2026-12-10 10:00:00+00", "8.00");
        intento(u, t, "2026-12-01 10:00:00+00", "2.00");
        intento(u, t, "2026-12-05 10:00:00+00", "5.00");

        mvc.perform(get(URL).header("Authorization", "Bearer " + login("orden@stats.es")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.serie.length()").value(3))
                .andExpect(jsonPath("$.serie[0].notaSobreDiez").value(2.0))
                .andExpect(jsonPath("$.serie[1].notaSobreDiez").value(5.0))
                .andExpect(jsonPath("$.serie[2].notaSobreDiez").value(8.0))
                .andExpect(jsonPath("$.serie[0].fecha").value("2026-12-01T10:00:00Z"))
                .andExpect(jsonPath("$.serie[2].fecha").value("2026-12-10T10:00:00Z"));
    }

    @Test
    void dosIntentosConLaMismaFechaSeDesempatanPorId() throws Exception {
        long u = usuario("empate@stats.es", "USER");
        long t = unTestCualquiera();
        intento(u, t, "2026-12-01 10:00:00+00", "3.00");
        intento(u, t, "2026-12-01 10:00:00+00", "9.00");

        mvc.perform(get(URL).header("Authorization", "Bearer " + login("empate@stats.es")))
                .andExpect(jsonPath("$.serie[0].notaSobreDiez").value(3.0))
                .andExpect(jsonPath("$.serie[1].notaSobreDiez").value(9.0));
    }

    @Test
    void calculaMediaMejorNotaYCuentaLosReintentosComoIntentos() throws Exception {
        long u = usuario("calculo@stats.es", "USER");
        long t1 = unTestCualquiera();
        long t2 = otroTest();
        // Mismo test tres veces + otro test una vez: 4 intentos, 2 tests distintos.
        intento(u, t1, "2026-12-01 10:00:00+00", "4.00");
        intento(u, t1, "2026-12-02 10:00:00+00", "6.00");
        intento(u, t1, "2026-12-03 10:00:00+00", "7.00");
        intento(u, t2, "2026-12-04 10:00:00+00", "9.00");

        mvc.perform(get(URL).header("Authorization", "Bearer " + login("calculo@stats.es")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalTestsCompletados").value(4))
                .andExpect(jsonPath("$.notaMedia").value(6.5))
                .andExpect(jsonPath("$.mejorNota").value(9.0))
                .andExpect(jsonPath("$.serie[3].testId").value(t2))
                .andExpect(jsonPath("$.serie[0].testNombre").isNotEmpty())
                .andExpect(jsonPath("$.serie[0].intentoId").isNumber());
    }

    @Test
    void unUsuarioNuncaVeIntentosDeOtroNiSiquieraUnAdmin() throws Exception {
        long ana = usuario("ana@stats.es", "USER");
        long luis = usuario("luis@stats.es", "USER");
        long admin = usuario("admin2@stats.es", "ADMIN");
        long t = unTestCualquiera();
        intento(ana, t, "2026-12-01 10:00:00+00", "1.00");
        intento(ana, t, "2026-12-02 10:00:00+00", "2.00");
        intento(luis, t, "2026-12-03 10:00:00+00", "10.00");
        intento(admin, t, "2026-12-04 10:00:00+00", "5.00");

        mvc.perform(get(URL).header("Authorization", "Bearer " + login("ana@stats.es")))
                .andExpect(jsonPath("$.totalTestsCompletados").value(2))
                .andExpect(jsonPath("$.mejorNota").value(2.0))
                .andExpect(jsonPath("$.notaMedia").value(1.5));
        mvc.perform(get(URL).header("Authorization", "Bearer " + login("luis@stats.es")))
                .andExpect(jsonPath("$.totalTestsCompletados").value(1))
                .andExpect(jsonPath("$.mejorNota").value(10.0));
        // ADMIN accede (rol permitido) pero solo ve lo suyo.
        mvc.perform(get(URL).header("Authorization", "Bearer " + login("admin2@stats.es")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalTestsCompletados").value(1))
                .andExpect(jsonPath("$.mejorNota").value(5.0));
    }

    @Test
    void elClienteNoPuedeElegirOtroUsuarioPorParametro() throws Exception {
        long ana = usuario("param-ana@stats.es", "USER");
        long luis = usuario("param-luis@stats.es", "USER");
        intento(ana, unTestCualquiera(), "2026-12-01 10:00:00+00", "1.00");
        intento(luis, unTestCualquiera(), "2026-12-01 11:00:00+00", "10.00");

        mvc.perform(get(URL).param("email", "param-ana@stats.es").param("usuarioId", String.valueOf(ana))
                        .header("Authorization", "Bearer " + login("param-luis@stats.es")))
                .andExpect(jsonPath("$.totalTestsCompletados").value(1))
                .andExpect(jsonPath("$.mejorNota").value(10.0));
    }
}
