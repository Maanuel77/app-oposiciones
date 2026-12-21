package com.salesianostriana.dam.app_oposiciones.attempts;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceUnitUtil;
import javax.sql.DataSource;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.init.ResourceDatabasePopulator;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * Seed del bloque 4 de data.sql (issue #4) con el perfil dev real: historial de intentos de
 * javier@opos.es sobre el test de ejemplo del bloque 3. Comprueba que carga al arrancar, que es
 * coherente con D-01 (acierto solo si lo marcado coincide exactamente con las correctas), que es
 * variado y que repetir el bloque no duplica filas.
 */
@SpringBootTest
class AttemptsSeedDevTest {

    private static final String NOMBRE_TEST = "Test de ejemplo: Constitución y Régimen Local";
    private static final String EMAIL = "javier@opos.es";
    private static final String MARCADOR_BLOQUE_4 = "-- 4. INTENTOS / REALIZACIONES (Manuel)";

    @Autowired
    private DataSource dataSource;
    @Autowired
    private JdbcTemplate jdbc;
    @Autowired
    private EntityManager em;
    @Autowired
    private PlatformTransactionManager txManager;

    private long count(String sql, Object... args) {
        return jdbc.queryForObject(sql, Long.class, args);
    }

    private List<Map<String, Object>> intentos() {
        return jdbc.queryForList(
                "select r.id, r.fecha_realizacion, r.tiempo_empleado_segundos as segundos, r.puntuacion_obtenida as obtenida, "
                        + "r.puntuacion_maxima as maxima, r.nota_sobre_diez as nota "
                        + "from realizacion_test r join users u on u.id = r.usuario_id join test t on t.id = r.test_id "
                        + "where u.email = ? and t.nombre = ? order by r.fecha_realizacion", EMAIL, NOMBRE_TEST);
    }

    @org.junit.jupiter.api.Test
    void alArrancarDev_seCarganLosIntentosDeJavierSobreElTestDeEjemplo() {
        assertEquals(8, intentos().size());
        assertEquals(8, count("select count(*) from realizacion_test"), "no debe haber intentos de otros usuarios ni tests");
        assertEquals(32, count("select count(*) from respuesta_seleccionada"), "8 intentos x 4 preguntas");
        assertEquals(43, count("select count(*) from respuesta_seleccionada_respuesta"));
        assertEquals(3, count("select count(*) from users"), "el bloque 4 no añade usuarios");
        assertEquals(1, count("select count(*) from test where nombre = ?", NOMBRE_TEST), "el test del bloque 3 existe");
        assertEquals(4, count("select count(*) from test_pregunta where test_id = (select id from test where nombre = ?)", NOMBRE_TEST));
        assertEquals(16, count("select count(*) from respuesta r join test_pregunta a on a.pregunta_id = r.pregunta_id where a.test_id = (select id from test where nombre = ?)", NOMBRE_TEST));
    }

    @org.junit.jupiter.api.Test
    void cadaIntentoEsCoherenteConD01() {
        for (Map<String, Object> intento : intentos()) {
            Long intentoId = ((Number) intento.get("id")).longValue();
            List<Map<String, Object>> selecciones = jdbc.queryForList(
                    "select rs.id, rs.pregunta_id, rs.acertada, rs.puntos_obtenidos as puntos, rs.puntuacion_maxima as puntuacion "
                            + "from respuesta_seleccionada rs join pregunta p on p.id = rs.pregunta_id "
                            + "where rs.realizacion_id = ? order by rs.id", intentoId);
            assertEquals(4, selecciones.size(), "una selección por pregunta en el intento " + intentoId);

            BigDecimal suma = BigDecimal.ZERO;
            for (Map<String, Object> s : selecciones) {
                Long preguntaId = ((Number) s.get("pregunta_id")).longValue();
                Set<Long> marcadas = new HashSet<>(jdbc.queryForList(
                        "select respuesta_id from respuesta_seleccionada_respuesta where respuesta_seleccionada_id = ?",
                        Long.class, ((Number) s.get("id")).longValue()));
                Set<Long> correctas = new HashSet<>(jdbc.queryForList(
                        "select id from respuesta where pregunta_id = ? and es_correcta = true", Long.class, preguntaId));
                long ajenas = marcadas.stream().filter(id -> count(
                        "select count(*) from respuesta where id = ? and pregunta_id = ?", id, preguntaId) == 0).count();
                assertEquals(0, ajenas, "toda opción marcada pertenece a su pregunta");

                boolean acertada = marcadas.equals(correctas);
                assertEquals(acertada, s.get("acertada"), "acertada coherente con D-01 en pregunta " + preguntaId);
                BigDecimal puntuacion = (BigDecimal) s.get("puntuacion");
                BigDecimal esperados = acertada ? puntuacion : BigDecimal.ZERO;
                assertEquals(0, esperados.compareTo((BigDecimal) s.get("puntos")), "puntos de la pregunta " + preguntaId);
                suma = suma.add(esperados);
            }

            BigDecimal maxima = jdbc.queryForObject(
                    "select sum(puntuacion) from test_pregunta where test_id = (select id from test where nombre = ?)",
                    BigDecimal.class, NOMBRE_TEST);
            assertEquals(0, suma.compareTo((BigDecimal) intento.get("obtenida")), "puntuación obtenida del intento " + intentoId);
            assertEquals(0, maxima.compareTo((BigDecimal) intento.get("maxima")), "puntuación máxima del intento " + intentoId);
            BigDecimal nota = suma.multiply(BigDecimal.TEN).divide(maxima, 2, RoundingMode.HALF_UP);
            assertEquals(0, nota.compareTo((BigDecimal) intento.get("nota")), "nota sobre 10 del intento " + intentoId);
        }
    }

    @org.junit.jupiter.api.Test
    void losIntentosSonVariadosYTienenFechasYTiemposCreibles() {
        List<Map<String, Object>> intentos = intentos();
        int limiteSegundos = jdbc.queryForObject(
                "select tiempo_limite_minutos from test where nombre = ?", Integer.class, NOMBRE_TEST) * 60;

        Set<Instant> fechas = intentos.stream()
                .map(i -> ((java.time.OffsetDateTime) i.get("fecha_realizacion")).toInstant())
                .collect(Collectors.toSet());
        assertEquals(8, fechas.size(), "fechas distintas");
        assertTrue(fechas.stream().allMatch(f -> f.isBefore(Instant.now())), "todas en el pasado");
        assertTrue(intentos.stream().allMatch(i -> ((Number) i.get("segundos")).intValue() > 0
                && ((Number) i.get("segundos")).intValue() <= limiteSegundos), "tiempos dentro del límite del test");

        Set<BigDecimal> notas = intentos.stream()
                .map(i -> ((BigDecimal) i.get("nota")).stripTrailingZeros()).collect(Collectors.toSet());
        assertTrue(notas.size() >= 6, "notas variadas: " + notas);
        assertEquals(0, BigDecimal.TEN.compareTo((BigDecimal) intentos.get(7).get("nota")), "el último intento es un 10");
        assertTrue(((BigDecimal) intentos.get(0).get("nota")).compareTo((BigDecimal) intentos.get(7).get("nota")) < 0,
                "evolución global al alza");
        boolean hayBajada = false;
        for (int i = 1; i < intentos.size(); i++) {
            hayBajada |= ((BigDecimal) intentos.get(i).get("nota")).compareTo((BigDecimal) intentos.get(i - 1).get("nota")) < 0;
        }
        assertTrue(hayBajada, "alguna nota baja respecto a la anterior");

        assertTrue(count("select count(*) from respuesta_seleccionada rs join respuesta_seleccionada_respuesta x "
                + "on x.respuesta_seleccionada_id = rs.id join pregunta p on p.id = rs.pregunta_id "
                + "where rs.acertada = true and p.enunciado like '%Selecciona todos%' ") >= 3 * 3,
                "varias multirrespuestas acertadas (3 opciones cada una)");
        assertTrue(count("select count(*) from respuesta_seleccionada rs where not exists "
                + "(select 1 from respuesta_seleccionada_respuesta x where x.respuesta_seleccionada_id = rs.id)") >= 1,
                "alguna pregunta en blanco");
        assertTrue(count("select count(*) from respuesta_seleccionada where acertada = false") >= 8, "también hay fallos");
    }

    @org.junit.jupiter.api.Test
    void repetirElBloque4_noDuplicaFilas() throws Exception {
        long intentos = count("select count(*) from realizacion_test");
        long selecciones = count("select count(*) from respuesta_seleccionada");
        long opciones = count("select count(*) from respuesta_seleccionada_respuesta");
        long tests = count("select count(*) from test");
        long maxId = count("select max(id) from realizacion_test");

        for (int i = 0; i < 2; i++) {
            String sql = new String(new ClassPathResource("data.sql").getInputStream().readAllBytes(), StandardCharsets.UTF_8);
            int inicio = sql.indexOf(MARCADOR_BLOQUE_4);
            assertTrue(inicio >= 0, "No se encuentra el bloque 4 en data.sql");
            ResourceDatabasePopulator populator = new ResourceDatabasePopulator(
                    new ByteArrayResource(sql.substring(inicio).getBytes(StandardCharsets.UTF_8)));
            populator.setSqlScriptEncoding("UTF-8");
            populator.execute(dataSource);
        }

        assertEquals(intentos, count("select count(*) from realizacion_test"));
        assertEquals(selecciones, count("select count(*) from respuesta_seleccionada"));
        assertEquals(opciones, count("select count(*) from respuesta_seleccionada_respuesta"));
        assertEquals(tests, count("select count(*) from test"), "el bloque 4 no añade tests");
        assertEquals(maxId, count("select max(id) from realizacion_test"), "no se ha insertado ni borrado ninguna fila");
    }

    @org.junit.jupiter.api.Test
    void lasEntidadesLeenElSeed_conAsociacionesLAZY() {
        Long id = jdbc.queryForObject(
                "select r.id from realizacion_test r where r.fecha_realizacion = "
                        + "(select max(fecha_realizacion) from realizacion_test)", Long.class);
        new TransactionTemplate(txManager).executeWithoutResult(status -> {
            em.clear();
            PersistenceUnitUtil util = em.getEntityManagerFactory().getPersistenceUnitUtil();

            RealizacionTest intento = em.find(RealizacionTest.class, id);
            assertFalse(util.isLoaded(intento, "usuario"));
            assertFalse(util.isLoaded(intento, "test"));
            assertFalse(util.isLoaded(intento, "respuestasSeleccionadas"));
            assertEquals(EMAIL, intento.getUsuario().getEmail());
            assertEquals(NOMBRE_TEST, intento.getTest().getNombre());
            assertEquals(4, intento.getRespuestasSeleccionadas().size());
            assertTrue(intento.getRespuestasSeleccionadas().stream().allMatch(RespuestaSeleccionada::isAcertada));
            assertEquals(List.of(1, 1, 1, 3), intento.getRespuestasSeleccionadas().stream()
                    .map(rs -> rs.getRespuestas().size()).toList(), "1+1+1+3 opciones marcadas");
            assertEquals(0, new BigDecimal("10.00").compareTo(intento.getNotaSobreDiez()));
        });
    }
}
