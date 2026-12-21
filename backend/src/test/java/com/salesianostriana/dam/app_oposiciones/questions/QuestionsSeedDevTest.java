package com.salesianostriana.dam.app_oposiciones.questions;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import com.salesianostriana.dam.app_oposiciones.tests.Test;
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
 * Seed del bloque 3 de data.sql (issue #3) con el perfil dev real: un test de
 * demostración con 4 preguntas y 16 opciones, enlazadas explícitamente a él.
 */
@SpringBootTest
class QuestionsSeedDevTest {

    private static final String NOMBRE_TEST = "Test de ejemplo: Constitución y Régimen Local";
    private static final String MARCADOR_BLOQUE_3 = "-- 3. PREGUNTAS Y RESPUESTAS (Miguel Angel)";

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

    private Long testId() {
        return jdbc.queryForObject("select id from test where nombre = ?", Long.class, NOMBRE_TEST);
    }

    @org.junit.jupiter.api.Test
    void alArrancarDev_existeUnTestConSusCuatroPreguntasYDieciseisOpciones() {
        assertEquals(1, count("select count(*) from test where nombre = ?", NOMBRE_TEST));
        Long testId = testId();

        assertEquals(4, count("select count(*) from test_pregunta where test_id = ?", testId));
        assertEquals(4, count("select count(*) from pregunta"), "no debe haber preguntas fuera del test de ejemplo");
        assertEquals(16, count("select count(*) from respuesta"));

        List<Map<String, Object>> filas = jdbc.queryForList(
                "select a.puntuacion as puntuacion, "
                        + "(select count(*) from respuesta r where r.pregunta_id = p.id) as total, "
                        + "(select count(*) from respuesta r where r.pregunta_id = p.id and r.es_correcta) as correctas "
                        + "from pregunta p join test_pregunta a on a.pregunta_id = p.id where a.test_id = ? order by a.orden", testId);
        assertTrue(filas.stream().allMatch(f -> ((Number) f.get("total")).intValue() == 4));
        assertEquals(3, filas.stream().filter(f -> ((Number) f.get("correctas")).intValue() == 1).count(),
                "tres preguntas de respuesta única");
        assertEquals(1, filas.stream().filter(f -> ((Number) f.get("correctas")).intValue() >= 2).count(),
                "una pregunta multirrespuesta");
        Set<BigDecimal> puntuaciones = filas.stream()
                .map(f -> ((BigDecimal) f.get("puntuacion")).stripTrailingZeros())
                .collect(Collectors.toSet());
        assertEquals(4, puntuaciones.size(), "puntuaciones distintas: " + puntuaciones);
    }

    @org.junit.jupiter.api.Test
    void elTestDeLa3NoTieneEtiquetas() {
        assertEquals(3, count("select count(*) from users"), "solo los usuarios del bloque 1");
        assertEquals(0, count("select count(*) from tests_etiquetas te join test t on t.id = te.test_id where t.nombre = ?", NOMBRE_TEST));
    }

    @org.junit.jupiter.api.Test
    void repetirElBloque3_noDuplicaFilas() throws Exception {
        long tests = count("select count(*) from test");
        long preguntas = count("select count(*) from pregunta");
        long respuestas = count("select count(*) from respuesta");
        long etiquetas = count("select count(*) from etiquetas");
        long enlaces = count("select count(*) from tests_etiquetas");

        for (int i = 0; i < 2; i++) {
            String sql = new String(new ClassPathResource("data.sql").getInputStream().readAllBytes(), StandardCharsets.UTF_8);
            int inicio = sql.indexOf(MARCADOR_BLOQUE_3);
            assertTrue(inicio >= 0, "No se encuentra el bloque 3 en data.sql");
            ResourceDatabasePopulator populator = new ResourceDatabasePopulator(
                    new ByteArrayResource(sql.substring(inicio).getBytes(StandardCharsets.UTF_8)));
            populator.setSqlScriptEncoding("UTF-8");
            populator.execute(dataSource);
        }

        assertEquals(tests, count("select count(*) from test"));
        assertEquals(preguntas, count("select count(*) from pregunta"));
        assertEquals(respuestas, count("select count(*) from respuesta"));
        assertEquals(etiquetas, count("select count(*) from etiquetas"));
        assertEquals(enlaces, count("select count(*) from tests_etiquetas"));
    }

    @org.junit.jupiter.api.Test
    void lasAsociacionesSeCargan_LAZY_yLasPreguntasPertenecenAlTestDeEjemplo() {
        Long testId = testId();
        new TransactionTemplate(txManager).executeWithoutResult(status -> {
            em.clear();
            PersistenceUnitUtil util = em.getEntityManagerFactory().getPersistenceUnitUtil();

            Test test = em.find(Test.class, testId);

            assertFalse(util.isLoaded(test, "usuario"));
            var enlaces = em.createQuery("select a from TestPregunta a where a.test.id = :id",
                    com.salesianostriana.dam.app_oposiciones.tests.TestPregunta.class).setParameter("id", testId).getResultList();
            assertEquals(4, enlaces.size());
            assertEquals("admin@opos.es", test.getUsuario().getEmail());

            Pregunta multi = enlaces.stream().map(a -> a.getPregunta())
                    .filter(p -> p.getRespuestas().stream().filter(Respuesta::isEsCorrecta).count() == 3)
                    .findFirst().orElseThrow();
            assertEquals(4, multi.getRespuestas().size());
            assertEquals(test.getUsuario().getId(), multi.getPropietario().getId());
        });
    }
}
