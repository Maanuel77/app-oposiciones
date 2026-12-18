package com.salesianostriana.dam.app_oposiciones.attempts;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.core.env.Environment;
import org.springframework.jdbc.core.JdbcTemplate;

/**
 * Con el perfil prod no se ejecuta data.sql (spring.sql.init.mode=never), así que el seed de
 * intentos (#4) no se carga. La base es una H2 aislada en memoria que solo sustituye a PostgreSQL
 * para poder arrancar el perfil sin servicios externos. No toca ninguna base real.
 */
@SpringBootTest(properties = {
        "spring.profiles.active=prod",
        "spring.datasource.url=jdbc:h2:mem:prodsinintentos;DB_CLOSE_DELAY=-1;DB_CLOSE_ON_EXIT=FALSE;MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE",
        "spring.datasource.driver-class-name=org.h2.Driver",
        "spring.datasource.username=sa",
        "spring.datasource.password=",
        "spring.jpa.database-platform=org.hibernate.dialect.H2Dialect",
        "spring.jpa.hibernate.ddl-auto=create-drop",
        "app.security.jwt.secret=valor-solo-para-este-test-valor-solo-para-este-test-0123456789"
})
class AttemptsSeedProdTest {

    @Autowired
    private Environment environment;
    @Autowired
    private JdbcTemplate jdbc;

    @org.junit.jupiter.api.Test
    void conPerfilProd_noSeCargaNingunIntentoDePrueba() {
        assertArrayEquals(new String[] {"prod"}, environment.getActiveProfiles());
        assertEquals("never", environment.getProperty("spring.sql.init.mode"));
        for (String tabla : new String[] {"realizacion_test", "respuesta_seleccionada", "respuesta_seleccionada_respuesta"}) {
            assertEquals(0L, jdbc.queryForObject("select count(*) from " + tabla, Long.class), tabla);
        }
    }
}
