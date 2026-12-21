package com.salesianostriana.dam.app_oposiciones.attempts;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;

import jakarta.persistence.EntityManager;
import jakarta.persistence.EntityManagerFactory;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import org.hibernate.SessionFactory;
import org.hibernate.stat.Statistics;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;

import com.salesianostriana.dam.app_oposiciones.attempts.dto.AttemptHistoryAdminDto;
import com.salesianostriana.dam.app_oposiciones.attempts.dto.AttemptHistoryDto;

/**
 * Historial paginado de la #19 con el flujo REAL: contexto completo (perfil dev, H2, data.sql), JWT obtenido en
 * POST /api/auth/login, SecurityConfig, controladores, servicio y JPA. Sin mocks. Cada prueba se revierte.
 *
 * <p>Datos propios, para no depender del seed de intentos de #4: laura@opos.es tiene 14 intentos
 * (12 en el test A con TRES etiquetas, 2 en el test B con una) y javier@opos.es uno en el test A.
 * Con tres etiquetas por test, un fetch de colección paginado multiplicaría filas: es lo que D-12 evita.
 */
@SpringBootTest(properties = "spring.jpa.properties.hibernate.generate_statistics=true")
@AutoConfigureMockMvc
@Transactional
class AttemptHistoryEndpointIntegrationTest {

    private static final Instant BASE = Instant.parse("2026-11-01T12:00:00Z");

    @Autowired
    private MockMvc mvc;
    @Autowired
    private JdbcTemplate jdbc;
    @Autowired
    private EntityManager em;
    @Autowired
    private EntityManagerFactory emf;
    @Autowired
    private AttemptHistoryService service;

    private long testA;
    private long testB;
    private long laura;
    private long javier;

    @BeforeEach
    void datos() {
        laura = userId("laura@opos.es");
        javier = userId("javier@opos.es");
        testA = insertTest("Historial #19 A");
        testB = insertTest("Historial #19 B");
        tag(testA, "Zeta", "#111111");
        tag(testA, "alfa", "#222222");
        tag(testA, "Beta", "#333333");
        tag(testB, "Única", "#444444");

        // 12 intentos de laura en A: un día de diferencia y nota 0,00 / 0,80 / … / 8,80
        for (int i = 0; i < 12; i++) {
            intento(laura, testA, BASE.plusSeconds(i * 86_400L), new BigDecimal("0.80").multiply(BigDecimal.valueOf(i)));
        }
        intento(laura, testB, Instant.parse("2026-12-20T09:00:00Z"), new BigDecimal("9.50"));
        intento(laura, testB, Instant.parse("2026-12-21T09:00:00Z"), new BigDecimal("5.00"));
        intento(javier, testA, Instant.parse("2026-11-15T12:00:00Z"), new BigDecimal("7.00"));
        em.flush();
        em.clear();
    }

    // ---------------------------------------------------------------- permisos

    @Test
    void sinSesionAmbosEndpointsDevuelven401() throws Exception {
        mvc.perform(get("/api/attempts/me")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/admin/attempts")).andExpect(status().isUnauthorized());
    }

    @Test
    void unUsuarioNormalNoPuedeVerElHistorialGlobal() throws Exception {
        mvc.perform(get("/api/admin/attempts").header("Authorization", bearer("laura@opos.es")))
                .andExpect(status().isForbidden())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));
    }

    @Test
    void elHistorialPropioSoloContieneLosIntentosDelUsuarioDelToken() throws Exception {
        // laura no puede ver el intento de javier aunque pida su test; y un usuarioId en la URL no cambia nada
        ResultActions r = mvc.perform(get("/api/attempts/me").param("size", "50").param("usuarioId", String.valueOf(javier))
                .header("Authorization", bearer("laura@opos.es"))).andExpect(status().isOk());
        r.andExpect(jsonPath("$.page.totalElements").value(14));
        String body = r.andReturn().getResponse().getContentAsString();
        assertThat(JsonPath.<List<Integer>>read(body, "$.content[*].id")).hasSize(14).doesNotHaveDuplicates();
        assertThat(JsonPath.<List<String>>read(body, "$.content[*].usuarioEmail")).isEmpty();
    }

    @Test
    void unAdminTambienTieneSuHistorialPropioAparte() throws Exception {
        mvc.perform(get("/api/attempts/me").header("Authorization", bearer("admin@opos.es")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.page.totalElements").value(0))
                .andExpect(jsonPath("$.content").isEmpty());
    }

    // ---------------------------------------------------------------- paginación y SQL

    @Test
    void paginaConVariasEtiquetasSinDuplicarNiPerderFilas() throws Exception {
        Set<Integer> vistos = new HashSet<>();
        int[] esperado = {5, 5, 4};
        for (int p = 0; p < 3; p++) {
            ResultActions r = mvc.perform(get("/api/attempts/me").param("size", "5").param("page", String.valueOf(p))
                            .header("Authorization", bearer("laura@opos.es")))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.page.totalElements").value(14))
                    .andExpect(jsonPath("$.page.totalPages").value(3))
                    .andExpect(jsonPath("$.page.size").value(5))
                    .andExpect(jsonPath("$.page.number").value(p));
            List<Integer> ids = JsonPath.read(r.andReturn().getResponse().getContentAsString(), "$.content[*].id");
            assertThat(ids).hasSize(esperado[p]);
            assertThat(vistos.addAll(ids)).as("ninguna fila repetida entre páginas").isTrue();
        }
        assertThat(vistos).hasSize(14);
    }

    @Test
    void ordenaPorFechaDescendenteYElClienteNoElige() throws Exception {
        ResultActions r = mvc.perform(get("/api/attempts/me").param("size", "50").param("sort", "notaSobreDiez,asc")
                .header("Authorization", bearer("laura@opos.es"))).andExpect(status().isOk());
        List<String> fechas = JsonPath.read(r.andReturn().getResponse().getContentAsString(), "$.content[*].fechaRealizacion");
        assertThat(fechas).hasSize(14).isSortedAccordingTo(java.util.Comparator.reverseOrder());
    }

    @Test
    void elTamanoDePaginaTieneUnMaximo() throws Exception {
        mvc.perform(get("/api/attempts/me").param("size", "100000").header("Authorization", bearer("laura@opos.es")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.page.size").value(100));
    }

    @Test
    void unaPaginaConTresEtiquetasPorFilaSeCargaConCuatroSentenciasSinNMasUno() {
        Statistics stats = emf.unwrap(SessionFactory.class).getStatistics();
        stats.clear();

        Page<AttemptHistoryDto> page = service.mine("laura@opos.es",
                new AttemptHistoryFilter(null, testA, null, null, null, null), PageRequest.of(0, 5));

        // usuario por email + página de ids + total + filas con test, etiquetas y alumno
        assertThat(stats.getPrepareStatementCount()).isEqualTo(4);
        assertThat(page.getContent()).hasSize(5);
        assertThat(page.getContent()).allSatisfy(a -> assertThat(a.etiquetas()).extracting("nombre")
                .containsExactly("alfa", "Beta", "Zeta"));
        assertThat(page.getTotalElements()).isEqualTo(12);
    }

    @Test
    void elHistorialGlobalTambienCargaAlumnoYEtiquetasSinNMasUno() {
        Statistics stats = emf.unwrap(SessionFactory.class).getStatistics();
        stats.clear();

        Page<AttemptHistoryAdminDto> page = service.all(
                new AttemptHistoryFilter(null, testA, null, null, null, null), PageRequest.of(0, 5));

        // Página de 5 sobre 13 filas: hay que contar el total. (Con una primera página incompleta Spring Data
        // se ahorra el COUNT y serían 2 sentencias.)
        assertThat(stats.getPrepareStatementCount()).isEqualTo(3); // ids + total + filas con grafo
        assertThat(page.getContent()).hasSize(5);
        assertThat(page.getTotalElements()).isEqualTo(13); // 12 de laura + 1 de javier
        assertThat(page.getContent()).extracting(AttemptHistoryAdminDto::usuarioEmail)
                .contains("laura@opos.es", "javier@opos.es");
    }

    // ---------------------------------------------------------------- filtros

    @Test
    void filtraPorTest() throws Exception {
        mvc.perform(get("/api/attempts/me").param("testId", String.valueOf(testB)).header("Authorization", bearer("laura@opos.es")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.page.totalElements").value(2))
                .andExpect(jsonPath("$.content[0].testNombre").value("Historial #19 B"))
                .andExpect(jsonPath("$.content[0].etiquetas.length()").value(1));
    }

    @Test
    void filtraPorRangoDeFechasConAmbosExtremosIncluidos() throws Exception {
        // intentos de A: 1-nov … 12-nov (a las 12:00 UTC). Del 3 al 5 de noviembre: 3 días
        mvc.perform(get("/api/attempts/me").param("testId", String.valueOf(testA))
                        .param("fechaDesde", "2026-11-03").param("fechaHasta", "2026-11-05")
                        .header("Authorization", bearer("laura@opos.es")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.page.totalElements").value(3));
        // solo desde / solo hasta
        mvc.perform(get("/api/attempts/me").param("fechaDesde", "2026-12-21").header("Authorization", bearer("laura@opos.es")))
                .andExpect(jsonPath("$.page.totalElements").value(1));
        mvc.perform(get("/api/attempts/me").param("fechaHasta", "2026-11-01").header("Authorization", bearer("laura@opos.es")))
                .andExpect(jsonPath("$.page.totalElements").value(1));
    }

    @Test
    void losDiasSeInterpretanEnHoraDeMadridNoEnUtc() throws Exception {
        // 31/12 23:30 UTC = 1/1 00:30 en Madrid (UTC+1): cuenta para el 1 de enero, no para el 31 de diciembre
        intento(laura, testB, Instant.parse("2026-12-31T23:30:00Z"), new BigDecimal("6.00"));
        em.flush();
        mvc.perform(get("/api/attempts/me").param("fechaDesde", "2027-01-01").param("fechaHasta", "2027-01-01")
                        .header("Authorization", bearer("laura@opos.es")))
                .andExpect(jsonPath("$.page.totalElements").value(1));
        mvc.perform(get("/api/attempts/me").param("fechaDesde", "2026-12-31").param("fechaHasta", "2026-12-31")
                        .header("Authorization", bearer("laura@opos.es")))
                .andExpect(jsonPath("$.page.totalElements").value(0));
    }

    @Test
    void filtraPorNotaMinimaMaximaYAmbas() throws Exception {
        // notas de A: 0,00 0,80 1,60 2,40 3,20 4,00 4,80 5,60 6,40 7,20 8,00 8,80 · notas de B: 9,50 y 5,00
        mvc.perform(get("/api/attempts/me").param("notaMinima", "8").header("Authorization", bearer("laura@opos.es")))
                .andExpect(jsonPath("$.page.totalElements").value(3)); // 8,00 · 8,80 · 9,50
        mvc.perform(get("/api/attempts/me").param("notaMaxima", "1.6").header("Authorization", bearer("laura@opos.es")))
                .andExpect(jsonPath("$.page.totalElements").value(3)); // 0,00 · 0,80 · 1,60 (extremo incluido)
        mvc.perform(get("/api/attempts/me").param("notaMinima", "5").param("notaMaxima", "6")
                        .header("Authorization", bearer("laura@opos.es")))
                .andExpect(jsonPath("$.page.totalElements").value(2)); // 5,00 · 5,60
        mvc.perform(get("/api/attempts/me").param("notaMinima", "10").header("Authorization", bearer("laura@opos.es")))
                .andExpect(jsonPath("$.page.totalElements").value(0));
    }

    @Test
    void combinaTodosLosFiltrosYElTotalSeAjustaAlFiltro() throws Exception {
        mvc.perform(get("/api/attempts/me").param("testId", String.valueOf(testA))
                        .param("fechaDesde", "2026-11-05").param("fechaHasta", "2026-11-10")
                        .param("notaMinima", "4").param("notaMaxima", "7").param("size", "2")
                        .header("Authorization", bearer("laura@opos.es")))
                .andExpect(status().isOk())
                // 5-nov (3,20) no; 6-nov 4,00 · 7-nov 4,80 · 8-nov 5,60 · 9-nov 6,40 sí; 10-nov 7,20 no
                .andExpect(jsonPath("$.page.totalElements").value(4))
                .andExpect(jsonPath("$.page.totalPages").value(2))
                .andExpect(jsonPath("$.content.length()").value(2));
    }

    @Test
    void sinResultadosDevuelveUnaPaginaVaciaConTotalCero() throws Exception {
        mvc.perform(get("/api/attempts/me").param("testId", "999999").header("Authorization", bearer("laura@opos.es")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").isEmpty())
                .andExpect(jsonPath("$.page.totalElements").value(0))
                .andExpect(jsonPath("$.page.totalPages").value(0));
    }

    // ---------------------------------------------------------------- datos inválidos (Problem Details)

    @Test
    void rechazaFiltrosIncoherentesConProblemDetails400() throws Exception {
        for (String[] par : new String[][] {
                {"fechaDesde", "2026-12-02", "fechaHasta", "2026-12-01"},
                {"notaMinima", "7", "notaMaxima", "3"},
                {"notaMinima", "-1"},
                {"notaMaxima", "10.5"},
                {"fechaDesde", "no-es-una-fecha"},
                {"notaMinima", "abc"},
        }) {
            var req = get("/api/attempts/me").header("Authorization", bearer("laura@opos.es"));
            for (int i = 0; i < par.length; i += 2) req = req.param(par[i], par[i + 1]);
            mvc.perform(req)
                    .andExpect(status().isBadRequest())
                    .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));
        }
    }

    @Test
    void elEndpointAdminValidaIgualQueElPropio() throws Exception {
        mvc.perform(get("/api/admin/attempts").param("notaMinima", "9").param("notaMaxima", "2")
                        .header("Authorization", bearer("admin@opos.es")))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));
    }

    // ---------------------------------------------------------------- vista ADMIN

    @Test
    void elAdminVeTodosLosAlumnosConSusDatosYSinSecretos() throws Exception {
        ResultActions r = mvc.perform(get("/api/admin/attempts").param("testId", String.valueOf(testA)).param("size", "50")
                        .header("Authorization", bearer("admin@opos.es")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.page.totalElements").value(13));
        String body = r.andReturn().getResponse().getContentAsString();
        assertThat(JsonPath.<List<String>>read(body, "$.content[*].usuarioEmail")).contains("laura@opos.es", "javier@opos.es");
        assertThat(JsonPath.<List<String>>read(body, "$.content[*].usuarioNombre")).contains("Laura Alumna", "Javier Opositor");
        assertThat(body).doesNotContain("password").doesNotContain("\"rol\"");
    }

    @Test
    void elAdminPuedeFiltrarPorAlumno() throws Exception {
        mvc.perform(get("/api/admin/attempts").param("usuarioId", String.valueOf(javier)).param("testId", String.valueOf(testA))
                        .header("Authorization", bearer("admin@opos.es")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.page.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].usuarioEmail").value("javier@opos.es"));
    }

    @Test
    void elResumenNoRevelaSolucionesNiPreguntas() throws Exception {
        String body = mvc.perform(get("/api/attempts/me").header("Authorization", bearer("laura@opos.es")))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        assertThat(body).doesNotContain("esCorrecta").doesNotContain("preguntas").doesNotContain("respuestas");
    }

    // ---------------------------------------------------------------- ayudas

    private String bearer(String email) throws Exception {
        String body = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"password\":\"password\"}"))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        return "Bearer " + JsonPath.<String>read(body, "$.token");
    }

    private long userId(String email) {
        return jdbc.queryForObject("select id from users where email = ?", Long.class, email);
    }

    private long insertTest(String nombre) {
        jdbc.update("insert into test (nombre, activo, fecha_creacion) values (?, true, ?)", nombre,
                OffsetDateTime.ofInstant(BASE, ZoneOffset.UTC));
        return jdbc.queryForObject("select id from test where nombre = ?", Long.class, nombre);
    }

    private void tag(long testId, String nombre, String color) {
        jdbc.update("insert into etiquetas (nombre, color) values (?, ?)", nombre, color);
        long id = jdbc.queryForObject("select id from etiquetas where nombre = ?", Long.class, nombre);
        jdbc.update("insert into tests_etiquetas (test_id, etiqueta_id) values (?, ?)", testId, id);
    }

    private void intento(long usuarioId, long testId, Instant fecha, BigDecimal nota) {
        jdbc.update("""
                insert into realizacion_test (fecha_realizacion, tiempo_empleado_segundos, puntuacion_obtenida,
                                              puntuacion_maxima, nota_sobre_diez, usuario_id, test_id)
                values (?, 600, ?, 10.00, ?, ?, ?)""",
                OffsetDateTime.ofInstant(fecha, ZoneOffset.UTC), nota, nota, usuarioId, testId);
    }
}
