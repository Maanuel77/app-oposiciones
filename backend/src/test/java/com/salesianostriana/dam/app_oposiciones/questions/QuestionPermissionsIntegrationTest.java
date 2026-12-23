package com.salesianostriana.dam.app_oposiciones.questions;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.transaction.annotation.Transactional;

/**
 * Permisos de preguntas y asignaciones (#51, D-13) con JWT real y la semilla dev: el test demo y sus preguntas son del
 * ADMIN. Un USER no ve soluciones ni gestiona lo ajeno; sí lo propio.
 */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class QuestionPermissionsIntegrationTest {

    private static final String PREGUNTA = """
            {"enunciado":"Pregunta de permisos","etiqueta":"FACIL",
             "respuestas":[{"texto":"A","esCorrecta":true},{"texto":"B","esCorrecta":false}]}""";

    @Autowired
    private MockMvc mvc;
    @Autowired
    private JdbcTemplate jdbc;

    private Long testAjeno;
    private Long preguntaAjena;
    private String user;
    private String admin;

    @BeforeEach
    void preparar() throws Exception {
        testAjeno = jdbc.queryForObject("select id from test where nombre = ?", Long.class,
                "Test de ejemplo: Constitución y Régimen Local");
        preguntaAjena = jdbc.queryForObject("select min(pregunta_id) from test_pregunta where test_id = ?",
                Long.class, testAjeno);
        user = login("laura@opos.es");
        admin = login("admin@opos.es");
    }

    @Test
    void userNoVeSolucionesAjenas() throws Exception {
        prohibido(get("/api/tests/" + testAjeno + "/preguntas"));
        prohibido(get("/api/tests/" + testAjeno + "/questions/admin"));
        prohibido(get("/api/preguntas/" + preguntaAjena));
    }

    @Test
    void userNoModificaPreguntasNiAsignacionesAjenas() throws Exception {
        prohibido(json(put("/api/preguntas/" + preguntaAjena), PREGUNTA));
        prohibido(delete("/api/preguntas/" + preguntaAjena));
        prohibido(json(put("/api/tests/" + testAjeno + "/preguntas/" + preguntaAjena), "{\"puntuacion\":9}"));
        prohibido(delete("/api/tests/" + testAjeno + "/preguntas/" + preguntaAjena));
        Long propia = crearPregunta(user);
        prohibido(json(post("/api/tests/" + testAjeno + "/preguntas"), asignacion(propia)));
    }

    @Test
    void userNoAsignaPreguntaAjenaASuTestParaVerLaSolucion() throws Exception {
        Long propio = crearTest(user);
        prohibido(json(post("/api/tests/" + propio + "/preguntas"), asignacion(preguntaAjena)));
        prohibido(json(post("/api/tests/" + propio + "/preguntas/lote"), "[" + asignacion(preguntaAjena) + "]"));
    }

    @Test
    void userGestionaLoPropio() throws Exception {
        Long test = crearTest(user);
        Long pregunta = crearPregunta(user);
        enviar(user, get("/api/preguntas/" + pregunta)).andExpect(status().isOk());
        enviar(user, json(post("/api/tests/" + test + "/preguntas"), asignacion(pregunta))).andExpect(status().isOk());
        enviar(user, get("/api/tests/" + test + "/preguntas")).andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));
        enviar(user, json(put("/api/tests/" + test + "/preguntas/" + pregunta), "{\"puntuacion\":2}"))
                .andExpect(status().isOk());
        enviar(user, delete("/api/tests/" + test + "/preguntas/" + pregunta)).andExpect(status().isNoContent());
        enviar(user, delete("/api/preguntas/" + pregunta)).andExpect(status().isNoContent());
    }

    @Test
    void elBancoMuestraLoPropioAlUserYTodoAlAdmin() throws Exception {
        enviar(user, get("/api/preguntas")).andExpect(jsonPath("$.page.totalElements").value(0));
        Long pregunta = crearPregunta(user);
        enviar(user, get("/api/preguntas")).andExpect(jsonPath("$.page.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].id").value(pregunta));
        Integer activas = jdbc.queryForObject("select count(*) from pregunta where archivada = false", Integer.class);
        enviar(admin, get("/api/preguntas")).andExpect(jsonPath("$.page.totalElements").value(activas));
    }

    @Test
    void adminGestionaLoAjeno() throws Exception {
        Long deLaura = crearPregunta(user);
        enviar(admin, get("/api/preguntas/" + deLaura)).andExpect(status().isOk());
        enviar(admin, json(post("/api/tests/" + testAjeno + "/preguntas"), asignacion(deLaura)))
                .andExpect(status().isOk());
        enviar(admin, delete("/api/preguntas/" + deLaura)).andExpect(status().isNoContent());
    }

    @Test
    void userSiguePudiendoHacerElExamenSinSoluciones() throws Exception {
        enviar(user, get("/api/tests/" + testAjeno + "/questions/exam")).andExpect(status().isOk())
                .andExpect(content().string(not(containsString("esCorrecta"))));
    }

    private void prohibido(MockHttpServletRequestBuilder peticion) throws Exception {
        enviar(user, peticion).andExpect(status().isForbidden())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(content().string(not(containsString("esCorrecta"))));
    }

    private ResultActions enviar(String token, MockHttpServletRequestBuilder peticion) throws Exception {
        return mvc.perform(peticion.header("Authorization", "Bearer " + token));
    }

    private static MockHttpServletRequestBuilder json(MockHttpServletRequestBuilder peticion, String cuerpo) {
        return peticion.contentType(MediaType.APPLICATION_JSON).content(cuerpo);
    }

    private static String asignacion(Long preguntaId) {
        return "{\"preguntaId\":" + preguntaId + ",\"puntuacion\":1}";
    }

    private Long crearPregunta(String token) throws Exception {
        return idDe(enviar(token, json(post("/api/preguntas"), PREGUNTA)).andExpect(status().isCreated()));
    }

    private Long crearTest(String token) throws Exception {
        return idDe(enviar(token, json(post("/api/tests"), "{\"nombre\":\"Test propio\",\"etiquetas\":[]}"))
                .andExpect(status().isCreated()));
    }

    private static Long idDe(ResultActions resultado) throws Exception {
        Number id = JsonPath.read(resultado.andReturn().getResponse().getContentAsString(), "$.id");
        return id.longValue();
    }

    private String login(String email) throws Exception {
        String cuerpo = mvc.perform(json(post("/api/auth/login"),
                        "{\"email\":\"" + email + "\",\"password\":\"password\"}"))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        return JsonPath.read(cuerpo, "$.token");
    }
}
