package com.salesianostriana.dam.app_oposiciones.attempts;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;

import jakarta.persistence.EntityManager;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

/**
 * Flujo REAL de la #17: contexto completo (perfil dev, H2, data.sql con el test demo), JWT real obtenido en
 * POST /api/auth/login con el usuario sembrado, SecurityConfig, controlador, servicio, calculadora y
 * persistencia. Sin mocks. Cada prueba se revierte (@Transactional), no deja datos.
 *
 * Test demo: 4 preguntas de 0,50 / 0,75 / 1,00 / 1,50 puntos (3,75 en total); la cuarta es multirrespuesta
 * con tres correctas.
 */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class AttemptEndpointIntegrationTest {

    private static final String NOMBRE_TEST = "Test de ejemplo: Constitución y Régimen Local";

    @Autowired
    private MockMvc mvc;
    @Autowired
    private JdbcTemplate jdbc;
    @Autowired
    private EntityManager em;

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

    /** Ids de las opciones correctas del test demo, por pregunta, en el orden de las preguntas. */
    private List<List<Long>> correctasPorPregunta() {
        List<Long> preguntas = jdbc.queryForList(
                "select p.id from pregunta p join test_pregunta a on a.pregunta_id = p.id where a.test_id = ? order by a.orden, a.id", Long.class, testId());
        List<List<Long>> resultado = new ArrayList<>();
        for (Long p : preguntas) {
            resultado.add(jdbc.queryForList(
                    "select id from respuesta where pregunta_id = ? and es_correcta = true order by id", Long.class, p));
        }
        return resultado;
    }

    private List<Long> preguntaIds() {
        return jdbc.queryForList("select p.id from pregunta p join test_pregunta a on a.pregunta_id = p.id where a.test_id = ? order by a.orden, a.id", Long.class, testId());
    }

    private String body(int tiempo, List<List<Long>> marcadasPorPregunta) {
        List<Long> preguntas = preguntaIds();
        String selecciones = new ArrayList<>(preguntas.stream().map(id -> {
            int i = preguntas.indexOf(id);
            String ids = marcadasPorPregunta.get(i).stream().map(String::valueOf).collect(Collectors.joining(","));
            return "{\"preguntaId\":" + id + ",\"respuestaIds\":[" + ids + "]}";
        }).toList()).stream().collect(Collectors.joining(","));
        return "{\"tiempoEmpleadoSegundos\":" + tiempo + ",\"selecciones\":[" + selecciones + "]}";
    }

    private long contar(String tabla) {
        em.flush();
        return jdbc.queryForObject("select count(*) from " + tabla, Long.class);
    }

    /**
     * Estado de los intentos en la base. Las pruebas comparan el antes y el después en lugar de esperar
     * tablas vacías, para que no dependan de si el seed dev (#4) ha cargado intentos de demostración.
     */
    private record Foto(List<Long> intentos, long selecciones, long opciones) {
    }

    private Foto foto() {
        em.flush();
        return new Foto(
                jdbc.queryForList("select id from realizacion_test order by id", Long.class),
                jdbc.queryForObject("select count(*) from respuesta_seleccionada", Long.class),
                jdbc.queryForObject("select count(*) from respuesta_seleccionada_respuesta", Long.class));
    }

    /** Ids de los intentos de ese usuario sobre el test demo, en orden de creación. */
    private List<Long> idsIntentos(String email) {
        em.flush();
        return jdbc.queryForList(
                "select r.id from realizacion_test r join users u on u.id = r.usuario_id "
                        + "where u.email = ? and r.test_id = ? order by r.id", Long.class, email, testId());
    }

    /** Filas completas de los intentos de ese usuario sobre el test demo, en orden de creación. */
    private List<Map<String, Object>> filasIntentos(String email) {
        em.flush();
        return jdbc.queryForList(
                "select r.* from realizacion_test r join users u on u.id = r.usuario_id "
                        + "where u.email = ? and r.test_id = ? order by r.id", email, testId());
    }

    private Map<String, Object> fila(long intentoId) {
        em.flush();
        return jdbc.queryForMap("select * from realizacion_test where id = ?", intentoId);
    }

    private long contarDelIntento(String tabla, long intentoId) {
        em.flush();
        String sql = tabla.equals("respuesta_seleccionada")
                ? "select count(*) from respuesta_seleccionada where realizacion_id = ?"
                : "select count(*) from respuesta_seleccionada_respuesta x join respuesta_seleccionada rs "
                        + "on rs.id = x.respuesta_seleccionada_id where rs.realizacion_id = ?";
        return jdbc.queryForObject(sql, Long.class, intentoId);
    }

    private long idDevuelto(String json) {
        return ((Number) JsonPath.read(json, "$.id")).longValue();
    }

    @Test
    void todoCorrecto_da10_guardaElIntentoDelUsuarioAutenticado_yDevuelveElDetalle() throws Exception {
        String token = login("javier@opos.es");
        List<Long> intentosAntes = idsIntentos("javier@opos.es");
        long selTotalesAntes = contar("respuesta_seleccionada");
        String json = mvc.perform(post("/api/tests/" + testId() + "/attempts").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body(95, correctasPorPregunta())))
                .andExpect(status().isCreated())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.testId").value(testId()))
                .andExpect(jsonPath("$.testNombre").value(NOMBRE_TEST))
                .andExpect(jsonPath("$.fechaRealizacion").isString())
                .andExpect(jsonPath("$.notaSobreDiez").value(10))
                .andExpect(jsonPath("$.puntuacionObtenida").value(3.75))
                .andExpect(jsonPath("$.puntuacionMaxima").value(3.75))
                .andExpect(jsonPath("$.tiempoEmpleadoSegundos").value(95))
                .andExpect(jsonPath("$.preguntas.length()").value(4))
                .andExpect(jsonPath("$.preguntas[*].acertada").value(org.hamcrest.Matchers.everyItem(org.hamcrest.Matchers.is(true))))
                .andReturn().getResponse().getContentAsString();

        // Guardado: exactamente un intento nuevo, el devuelto, del usuario autenticado y sobre este test;
        // los que ya tuviera siguen ahí. Una selección por pregunta y 1+1+1+3 opciones marcadas.
        long nuevo = idDevuelto(json);
        List<Long> esperados = new ArrayList<>(intentosAntes);
        esperados.add(nuevo);
        assertThat(idsIntentos("javier@opos.es")).isEqualTo(esperados);
        assertThat(intentosAntes).doesNotContain(nuevo);
        Map<String, Object> guardado = fila(nuevo);
        assertThat(((Number) guardado.get("tiempo_empleado_segundos")).intValue()).isEqualTo(95);
        assertThat((java.math.BigDecimal) guardado.get("nota_sobre_diez")).isEqualByComparingTo("10");
        assertThat(contarDelIntento("respuesta_seleccionada", nuevo)).isEqualTo(4);
        assertThat(contarDelIntento("respuesta_seleccionada_respuesta", nuevo)).isEqualTo(6);
        assertThat(contar("respuesta_seleccionada")).isEqualTo(selTotalesAntes + 4);
    }

    @Test
    void tresPrimerasBienYFaltaUnaCorrectaEnLaUltima_da6() throws Exception {
        List<List<Long>> marcadas = new ArrayList<>(correctasPorPregunta());
        List<Long> ultima = marcadas.get(3);
        marcadas.set(3, ultima.subList(0, ultima.size() - 1)); // 2 de las 3 correctas: sin aciertos parciales

        String token = login("javier@opos.es");
        mvc.perform(post("/api/tests/" + testId() + "/attempts").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON).content(body(10, marcadas)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.notaSobreDiez").value(6))
                .andExpect(jsonPath("$.puntuacionObtenida").value(2.25))
                .andExpect(jsonPath("$.puntuacionMaxima").value(3.75))
                .andExpect(jsonPath("$.preguntas[3].acertada").value(false))
                .andExpect(jsonPath("$.preguntas[3].puntosObtenidos").value(0.0));
    }

    @Test
    void laNotaQueEnviaElClienteSeIgnora_seCalculaEnElServidor() throws Exception {
        List<List<Long>> ningunaMarcada = List.of(List.of(), List.of(), List.of(), List.of());
        String conNotaFalsa = body(5, ningunaMarcada).replaceFirst("\\{", "{\"notaSobreDiez\":10,\"puntuacionObtenida\":99,");

        String token = login("javier@opos.es");
        mvc.perform(post("/api/tests/" + testId() + "/attempts").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON).content(conNotaFalsa))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.notaSobreDiez").value(0))
                .andExpect(jsonPath("$.puntuacionObtenida").value(0));
    }

    @Test
    void opcionDeOtraPregunta_seRechazaConProblemDetail400_yNoSeGuardaNada() throws Exception {
        List<List<Long>> correctas = new ArrayList<>(correctasPorPregunta());
        correctas.set(0, List.of(correctas.get(1).get(0))); // la opción correcta de la pregunta 2 marcada en la 1

        String token = login("javier@opos.es");
        Foto antes = foto();
        mvc.perform(post("/api/tests/" + testId() + "/attempts").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON).content(body(5, correctas)))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith("application/problem+json"))
                .andExpect(jsonPath("$.title").value("Respuesta no válida para la pregunta"));

        assertThat(foto()).isEqualTo(antes);
    }

    @Test
    void preguntaQueNoEsDelTest_seRechazaConProblemDetail400() throws Exception {
        String token = login("javier@opos.es");
        Foto antes = foto();
        mvc.perform(post("/api/tests/" + testId() + "/attempts").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"tiempoEmpleadoSegundos\":1,\"selecciones\":[{\"preguntaId\":999999,\"respuestaIds\":[1]}]}"))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith("application/problem+json"))
                .andExpect(jsonPath("$.title").value("Respuesta no válida para la pregunta"));
        assertThat(foto()).isEqualTo(antes);
    }

    @Test
    void testSinPreguntas_devuelveProblemDetail400() throws Exception {
        jdbc.update("insert into test (nombre, activo, fecha_creacion) values ('Test vacío de prueba', true, CURRENT_TIMESTAMP)");
        Long vacio = jdbc.queryForObject("select id from test where nombre = 'Test vacío de prueba'", Long.class);

        String token = login("javier@opos.es");
        Foto antes = foto();
        mvc.perform(post("/api/tests/" + vacio + "/attempts").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"tiempoEmpleadoSegundos\":1,\"selecciones\":[]}"))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith("application/problem+json"))
                .andExpect(jsonPath("$.title").value("Test sin preguntas"));
        assertThat(foto()).isEqualTo(antes);
    }

    @Test
    void testInexistente_devuelve404() throws Exception {
        String token = login("javier@opos.es");
        Foto antes = foto();
        mvc.perform(post("/api/tests/999999/attempts").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"tiempoEmpleadoSegundos\":1,\"selecciones\":[]}"))
                .andExpect(status().isNotFound());
        assertThat(foto()).isEqualTo(antes);
    }

    @Test
    void datosInvalidos_devuelven400ConErroresPorCampo() throws Exception {
        String token = login("javier@opos.es");
        Foto antes = foto();
        mvc.perform(post("/api/tests/" + testId() + "/attempts").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"tiempoEmpleadoSegundos\":-5,\"selecciones\":[]}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.tiempoEmpleadoSegundos").exists());
        mvc.perform(post("/api/tests/" + testId() + "/attempts").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isBadRequest());
        assertThat(foto()).isEqualTo(antes);
    }

    @Test
    void sinToken_devuelve401ProblemDetail_yNoSeGuarda() throws Exception {
        Foto antes = foto();
        mvc.perform(post("/api/tests/" + testId() + "/attempts").contentType(MediaType.APPLICATION_JSON)
                        .content(body(5, correctasPorPregunta())))
                .andExpect(status().isUnauthorized())
                .andExpect(content().contentTypeCompatibleWith("application/problem+json"));
        assertThat(foto()).isEqualTo(antes);
    }

    @Test
    void repetirElTest_creaOtroIntento_yConservaElPrimero_cadaUnoDeSuUsuario() throws Exception {
        String javier = login("javier@opos.es");
        String laura = login("laura@opos.es");
        List<Long> javierAntes = idsIntentos("javier@opos.es");
        List<Long> lauraAntes = idsIntentos("laura@opos.es");
        List<Map<String, Object>> filasJavierAntes = filasIntentos("javier@opos.es");
        List<Map<String, Object>> filasLauraAntes = filasIntentos("laura@opos.es");

        long primero = crearIntento(javier);
        Map<String, Object> primeroGuardado = fila(primero);
        long segundo = crearIntento(javier);
        long deLaura = crearIntento(laura);

        // Tres intentos nuevos y distintos, cada uno de su usuario; se suman a los que ya hubiera
        assertThat(List.of(primero, segundo, deLaura)).doesNotHaveDuplicates();
        List<Long> javierEsperados = new ArrayList<>(javierAntes);
        javierEsperados.addAll(List.of(primero, segundo));
        List<Long> lauraEsperados = new ArrayList<>(lauraAntes);
        lauraEsperados.add(deLaura);
        assertThat(idsIntentos("javier@opos.es")).isEqualTo(javierEsperados);
        assertThat(idsIntentos("laura@opos.es")).isEqualTo(lauraEsperados);

        // El primer intento no cambia al crear el segundo, y los anteriores tampoco
        assertThat(fila(primero)).isEqualTo(primeroGuardado);
        assertThat(contarDelIntento("respuesta_seleccionada", primero)).isEqualTo(4);
        assertThat(contarDelIntento("respuesta_seleccionada_respuesta", primero)).isEqualTo(6);
        assertThat(filasIntentos("javier@opos.es").subList(0, javierAntes.size())).isEqualTo(filasJavierAntes);
        assertThat(filasIntentos("laura@opos.es").subList(0, lauraAntes.size())).isEqualTo(filasLauraAntes);
    }

    /** Envía un intento con todo correcto y devuelve el id que informa la API. */
    private long crearIntento(String token) throws Exception {
        String json = mvc.perform(post("/api/tests/" + testId() + "/attempts").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON).content(body(5, correctasPorPregunta())))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return idDevuelto(json);
    }

    @Test
    void elExamenQueRecibeElAlumnoNoTraeLasSoluciones() throws Exception {
        String token = login("javier@opos.es");
        String json = mvc.perform(get("/api/tests/" + testId() + "/questions/exam").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(4))
                // Contrato que consume TakeExamPageComponent (QuestionExamDto de la #13)
                .andExpect(jsonPath("$[0].id").isNumber())
                .andExpect(jsonPath("$[0].enunciado").isString())
                .andExpect(jsonPath("$[0].puntuacion").isNumber())
                .andExpect(jsonPath("$[0].multirrespuesta").value(false))
                .andExpect(jsonPath("$[3].multirrespuesta").value(true))
                .andExpect(jsonPath("$[0].respuestas.length()").value(4))
                .andExpect(jsonPath("$[0].respuestas[0].id").isNumber())
                .andExpect(jsonPath("$[0].respuestas[0].texto").isString())
                .andReturn().getResponse().getContentAsString();
        assertThat(json).doesNotContain("esCorrecta").doesNotContain("explicacion");
    }
}
