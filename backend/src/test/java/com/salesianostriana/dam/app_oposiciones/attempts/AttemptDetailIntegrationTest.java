package com.salesianostriana.dam.app_oposiciones.attempts;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;

import jakarta.persistence.EntityManager;
import jakarta.persistence.EntityManagerFactory;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

import org.hibernate.SessionFactory;
import org.hibernate.stat.Statistics;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

/**
 * GET /api/attempts/{id} (#18) con el contexto completo: JWT real, SecurityConfig, controlador, servicio,
 * consulta con @EntityGraph, H2 y el seed dev (los intentos de javier@opos.es de la #4). Sin mocks. Cada prueba
 * se revierte (@Transactional).
 *
 * Test demo: 4 preguntas (0,50 / 0,75 / 1,00 / 1,50 puntos); la cuarta es multirrespuesta con tres correctas.
 */
@SpringBootTest(properties = "spring.jpa.properties.hibernate.generate_statistics=true")
@AutoConfigureMockMvc
@Transactional
class AttemptDetailIntegrationTest {

    private static final String NOMBRE_TEST = "Test de ejemplo: Constitución y Régimen Local";

    @Autowired
    private MockMvc mvc;
    @Autowired
    private JdbcTemplate jdbc;
    @Autowired
    private EntityManager em;
    @Autowired
    private EntityManagerFactory emf;

    private Long testId() {
        return jdbc.queryForObject("select id from test where nombre = ?", Long.class, NOMBRE_TEST);
    }

    private String login(String email) throws Exception {
        String body = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"password\":\"password\"}"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return JsonPath.read(body, "$.token");
    }

    private List<Long> preguntaIds() {
        return jdbc.queryForList("select p.id from pregunta p join test_pregunta a on a.pregunta_id = p.id where a.test_id = ? and p.archivada = false order by a.orden, a.id",
                Long.class, testId());
    }

    private List<Long> correctasDe(Long preguntaId) {
        return jdbc.queryForList(
                "select id from respuesta where pregunta_id = ? and es_correcta = true order by id", Long.class, preguntaId);
    }

    /** Cuerpo del POST: la primera pregunta con una opción incorrecta y el resto con las correctas. */
    private String cuerpoConPrimeraFallada() {
        List<Long> preguntas = preguntaIds();
        Long incorrecta = jdbc.queryForObject(
                "select id from respuesta where pregunta_id = ? and es_correcta = false order by id limit 1",
                Long.class, preguntas.get(0));
        List<String> selecciones = new ArrayList<>();
        for (int i = 0; i < preguntas.size(); i++) {
            List<Long> ids = i == 0 ? List.of(incorrecta) : correctasDe(preguntas.get(i));
            selecciones.add("{\"preguntaId\":" + preguntas.get(i) + ",\"respuestaIds\":["
                    + ids.stream().map(String::valueOf).collect(Collectors.joining(",")) + "]}");
        }
        return "{\"tiempoEmpleadoSegundos\":42,\"selecciones\":[" + String.join(",", selecciones) + "]}";
    }

    /** Entrega un intento como javier y devuelve la respuesta JSON del POST (la corrección al entregar). */
    private String entregarComoJavier() throws Exception {
        return mvc.perform(post("/api/tests/" + testId() + "/attempts")
                        .header("Authorization", "Bearer " + login("javier@opos.es"))
                        .contentType(MediaType.APPLICATION_JSON).content(cuerpoConPrimeraFallada()))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
    }

    private String consultar(long id, String token) throws Exception {
        return mvc.perform(get("/api/attempts/" + id).header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andReturn().getResponse().getContentAsString();
    }

    /**
     * El POST de la #17 devuelve la nota tal como la calcula (8,666…) y la base la guarda con escala 2 (8,67): es la
     * limitación P-04 documentada en AttemptService. La fecha también pierde nanosegundos al guardarse. Por eso, al
     * comparar la corrección entregada con la consultada se compara todo lo demás y la nota con tolerancia.
     */
    private void assertMismaCorreccion(String consultado, String entregado) {
        assertThat(JsonPath.<Number>read(consultado, "$.notaSobreDiez").doubleValue())
                .isCloseTo(JsonPath.<Number>read(entregado, "$.notaSobreDiez").doubleValue(),
                        org.assertj.core.data.Offset.offset(0.005));
        assertThat(JsonPath.<String>read(consultado, "$.fechaRealizacion")).isNotBlank();
        assertThat(sinNotaNiFecha(consultado)).isEqualTo(sinNotaNiFecha(entregado));
    }

    private Object sinNotaNiFecha(String json) {
        java.util.Map<String, Object> mapa = new java.util.LinkedHashMap<>(JsonPath.<java.util.Map<String, Object>>read(json, "$"));
        mapa.remove("notaSobreDiez");
        mapa.remove("fechaRealizacion");
        return normalizar(mapa);
    }

    /** Los BigDecimal de la base tienen escala fija (0,00) y los del POST no (0): se comparan por valor. */
    private Object normalizar(Object valor) {
        if (valor instanceof java.util.Map<?, ?> mapa) {
            java.util.Map<Object, Object> copia = new java.util.LinkedHashMap<>();
            mapa.forEach((k, v) -> copia.put(k, normalizar(v)));
            return copia;
        }
        if (valor instanceof List<?> lista) {
            return lista.stream().map(this::normalizar).toList();
        }
        if (valor instanceof Number n) {
            return new java.math.BigDecimal(n.toString()).stripTrailingZeros();
        }
        return valor;
    }

    private long idDe(String json) {
        return ((Number) JsonPath.read(json, "$.id")).longValue();
    }

    // ---------- Contrato y propiedad ----------

    @Test
    void elDuenoConsultaSuIntentoNuevo_yElDetalleCoincideConLaRespuestaDelPost() throws Exception {
        String entregado = entregarComoJavier();
        em.flush();
        em.clear();

        String consultado = consultar(idDe(entregado), login("javier@opos.es"));

        // Mismo contrato AttemptResultDetailDto: el GET devuelve lo mismo que devolvió el POST
        assertMismaCorreccion(consultado, entregado);
        assertThat(JsonPath.<Number>read(consultado, "$.notaSobreDiez").doubleValue()).isGreaterThan(0).isLessThan(10);
        assertThat(JsonPath.<Boolean>read(consultado, "$.preguntas[0].acertada")).isFalse();
        assertThat(JsonPath.<Boolean>read(consultado, "$.preguntas[1].acertada")).isTrue();
        assertThat(JsonPath.<Integer>read(consultado, "$.preguntas.length()")).isEqualTo(4);
    }

    @Test
    void elDuenoReabreUnIntentoAntiguoDelSeed_conTodasSusPreguntasYSuSeleccion() throws Exception {
        // Intento 4 del seed (12/11): P1, P2 y P3 acertadas y P4 en blanco (selección sin opciones)
        long id = jdbc.queryForObject("select r.id from realizacion_test r join users u on u.id = r.usuario_id "
                + "where u.email = 'javier@opos.es' and r.tiempo_empleado_segundos = 545", Long.class);

        String json = consultar(id, login("javier@opos.es"));

        assertThat(JsonPath.<Integer>read(json, "$.preguntas.length()")).isEqualTo(4);
        assertThat(JsonPath.<String>read(json, "$.testNombre")).isEqualTo(NOMBRE_TEST);
        assertThat(JsonPath.<Number>read(json, "$.notaSobreDiez").doubleValue()).isEqualTo(6.0);
        assertThat(JsonPath.<Number>read(json, "$.puntuacionObtenida").doubleValue()).isEqualTo(2.25);
        assertThat(JsonPath.<Number>read(json, "$.puntuacionMaxima").doubleValue()).isEqualTo(3.75);
        assertThat(JsonPath.<Boolean>read(json, "$.preguntas[3].acertada")).isFalse();
        // P4 en blanco: se muestran las cuatro opciones y ninguna aparece marcada
        assertThat(JsonPath.<List<Boolean>>read(json, "$.preguntas[3].respuestas[*].seleccionada"))
                .hasSize(4).containsOnly(false);
        // Cada pregunta trae todas sus opciones, con la marca de cuáles eran correctas
        assertThat(JsonPath.<List<Boolean>>read(json, "$.preguntas[3].respuestas[?(@.esCorrecta==true)].esCorrecta"))
                .hasSize(3);
    }

    @Test
    void unAdminConsultaElIntentoDeOtroUsuario() throws Exception {
        long id = idDe(entregarComoJavier());
        em.flush();
        em.clear();

        String json = consultar(id, login("admin@opos.es"));
        assertThat(idDe(json)).isEqualTo(id);
    }

    @Test
    void otroUsuarioNoAdmin_recibe403ProblemDetail_ySinDatosDelIntento() throws Exception {
        long id = idDe(entregarComoJavier());
        em.flush();
        em.clear();

        String respuesta = mvc.perform(get("/api/attempts/" + id).header("Authorization", "Bearer " + login("laura@opos.es")))
                .andExpect(status().isForbidden())
                .andExpect(content().contentTypeCompatibleWith("application/problem+json"))
                .andExpect(jsonPath("$.status").value(403))
                .andExpect(jsonPath("$.title").value("Acceso denegado al intento"))
                .andReturn().getResponse().getContentAsString();
        assertThat(respuesta).doesNotContain("esCorrecta").doesNotContain("enunciado").doesNotContain("notaSobreDiez");
    }

    @Test
    void intentoInexistente_devuelve404ProblemDetail() throws Exception {
        mvc.perform(get("/api/attempts/9999999").header("Authorization", "Bearer " + login("javier@opos.es")))
                .andExpect(status().isNotFound())
                .andExpect(content().contentTypeCompatibleWith("application/problem+json"))
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.title").value("Intento no encontrado"));
    }

    @Test
    void inexistenteTambienEs404ParaUnAdmin() throws Exception {
        mvc.perform(get("/api/attempts/9999999").header("Authorization", "Bearer " + login("admin@opos.es")))
                .andExpect(status().isNotFound());
    }

    @Test
    void sinToken_devuelve401ProblemDetail() throws Exception {
        long id = idDe(entregarComoJavier());
        mvc.perform(get("/api/attempts/" + id))
                .andExpect(status().isUnauthorized())
                .andExpect(content().contentTypeCompatibleWith("application/problem+json"));
    }

    @Test
    void conTokenInvalido_devuelve401() throws Exception {
        mvc.perform(get("/api/attempts/1").header("Authorization", "Bearer no-es-un-jwt"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void idNoNumerico_devuelve400() throws Exception {
        mvc.perform(get("/api/attempts/abc").header("Authorization", "Bearer " + login("javier@opos.es")))
                .andExpect(status().isBadRequest());
    }

    // ---------- La corrección de un intento antiguo no se recalcula (D-09, D-10) ----------

    @Test
    void siSeEditanOBorranPreguntasDespues_elIntentoAntiguoConservaSuCorreccionOriginal() throws Exception {
        String entregado = entregarComoJavier();
        long id = idDe(entregado);
        List<Long> preguntas = preguntaIds();
        String admin = login("admin@opos.es");
        em.flush();
        em.clear();
        String antes = consultar(id, login("javier@opos.es"));

        // Se edita la pregunta 2 (sube la puntuación, otro enunciado, otras opciones y otra correcta)
        // y se borra la pregunta 3: ambas cosas pasan por la API real de preguntas (#13).
        mvc.perform(put("/api/questions/" + preguntas.get(1)).header("Authorization", "Bearer " + admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"enunciado":"Enunciado EDITADO después del intento","etiqueta":"MEDIO",
                                 "explicacion":"Explicación EDITADA",
                                 "respuestas":[{"texto":"Opción nueva A","esCorrecta":false},
                                               {"texto":"Opción nueva B","esCorrecta":true}]}"""))
                .andExpect(status().isOk());
        mvc.perform(delete("/api/questions/" + preguntas.get(2)).header("Authorization", "Bearer " + admin))
                .andExpect(status().isNoContent());
        em.flush();
        em.clear();

        // El examen vigente ya es otro...
        assertThat(preguntaIds()).hasSize(3).doesNotContain(preguntas.get(1), preguntas.get(2));

        // ...pero el intento antiguo se ve exactamente como se entregó, con las 4 preguntas y sus 4 versiones originales
        String consultado = consultar(id, login("javier@opos.es"));
        assertThat(JsonPath.<Object>read(consultado, "$")).isEqualTo(JsonPath.<Object>read(antes, "$"));
        assertMismaCorreccion(consultado, entregado);
        assertThat(consultado).doesNotContain("EDITADO").doesNotContain("Opción nueva");
        assertThat(JsonPath.<List<Number>>read(consultado, "$.preguntas[*].preguntaId"))
                .extracting(Number::longValue).containsExactlyElementsOf(preguntas);
        assertThat(JsonPath.<Number>read(consultado, "$.preguntas[1].puntuacion").doubleValue()).isEqualTo(0.75);
    }

    // ---------- Consultas ----------

    @Test
    void elDetalleNoHaceUnaConsultaPorPregunta() throws Exception {
        long id = idDe(entregarComoJavier());
        String token = login("javier@opos.es");
        em.flush();
        em.clear();

        Statistics stats = emf.unwrap(SessionFactory.class).getStatistics();
        stats.clear();
        consultar(id, token);

        // Usuario del token + intento con su grafo + opciones de las preguntas + opciones marcadas: 4, no N+1.
        // (Cargarlas pregunta a pregunta sumaría 8 consultas más con las 4 preguntas del test.)
        assertThat(stats.getPrepareStatementCount()).isEqualTo(4);
    }
}
