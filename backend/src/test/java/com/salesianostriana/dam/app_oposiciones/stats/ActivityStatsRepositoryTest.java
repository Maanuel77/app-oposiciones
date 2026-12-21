package com.salesianostriana.dam.app_oposiciones.stats;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.FilterType;
import org.springframework.context.annotation.Import;
import org.springframework.core.type.classreading.MetadataReader;
import org.springframework.core.type.classreading.MetadataReaderFactory;
import org.springframework.core.type.filter.TypeFilter;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.jdbc.core.JdbcTemplate;

@DataJpaTest(properties = "spring.sql.init.mode=never")
@Import(ActivityStatsRepositoryTest.Config.class)
class ActivityStatsRepositoryTest {
    @TestConfiguration
    @EnableJpaRepositories(basePackageClasses = ActivityStatsRepository.class,
            excludeFilters = @ComponentScan.Filter(type = FilterType.CUSTOM, classes = OtherRepositories.class))
    static class Config {
    }

    static class OtherRepositories implements TypeFilter {
        @Override
        public boolean match(MetadataReader reader, MetadataReaderFactory factory) {
            return !reader.getClassMetadata().getClassName().equals(ActivityStatsRepository.class.getName());
        }
    }

    @Autowired ActivityStatsRepository repository;
    @Autowired JdbcTemplate jdbc;

    @Test
    void agrupaIntentosRepetidosPorDia() {
        jdbc.update("insert into users (nombre, email, password_hash, rol, activo, fecha_registro) "
                + "values (?, ?, ?, 'USER', true, current_timestamp)", "Actividad", "actividad@example.test", "test-only");
        Long usuario = jdbc.queryForObject("select id from users where email = ?", Long.class, "actividad@example.test");
        jdbc.update("insert into test (nombre, activo, fecha_creacion) values ('Actividad', true, current_timestamp)");
        Long test = jdbc.queryForObject("select id from test where nombre = 'Actividad'", Long.class);
        Instant ahora = Instant.now();
        for (int dias : new int[]{0, 0, 1}) {
            jdbc.update("insert into realizacion_test (fecha_realizacion, tiempo_empleado_segundos, puntuacion_obtenida, "
                    + "puntuacion_maxima, nota_sobre_diez, usuario_id, test_id) values (?, 1, 1, 10, 1, ?, ?)",
                    java.sql.Timestamp.from(ahora.minus(dias, ChronoUnit.DAYS).minusSeconds(1)), usuario, test);
        }
        assertThat(repository.findDailyCounts("actividad@example.test", ahora))
                .extracting(ActivityStatsRepository.DailyCount::total).containsExactlyInAnyOrder(1L, 2L);
        assertThat(repository.findDailyCounts("sin-datos@example.test", ahora)).isEmpty();
    }
}
