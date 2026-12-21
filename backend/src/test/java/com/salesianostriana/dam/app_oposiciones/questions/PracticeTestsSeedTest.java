package com.salesianostriana.dam.app_oposiciones.questions;

import javax.sql.DataSource;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.init.ResourceDatabasePopulator;
import org.springframework.transaction.annotation.Transactional;
import static org.junit.jupiter.api.Assertions.assertEquals;

@SpringBootTest
@Transactional
class PracticeTestsSeedTest {
    @Autowired JdbcTemplate jdbc;
    @Autowired DataSource dataSource;

    @Test
    void cincoTestsConDiezPreguntasYSemillaRepetible() {
        var counts = jdbc.queryForList("""
                select t.nombre, count(a.id) as preguntas, t.calificacion_maxima
                from test t left join test_pregunta a on a.test_id = t.id
                where t.nombre like 'Práctica · %'
                group by t.id, t.nombre, t.calificacion_maxima
                """);
        assertEquals(5, counts.size());
        counts.forEach(row -> {
            assertEquals(10, ((Number) row.get("preguntas")).intValue());
            assertEquals(13.0, ((Number) row.get("calificacion_maxima")).doubleValue());
        });
        assertEquals(50, jdbc.queryForObject("""
                select count(*) from (
                  select p.id from pregunta p join respuesta r on r.pregunta_id = p.id
                  join test_pregunta a on a.pregunta_id = p.id join test t on t.id = a.test_id
                  where t.nombre like 'Práctica · %'
                  group by p.id having count(r.id) = 4 and sum(case when r.es_correcta then 1 else 0 end) = 1
                ) completas
                """, Integer.class));
        int questions = jdbc.queryForObject("select count(*) from pregunta", Integer.class);
        int answers = jdbc.queryForObject("select count(*) from respuesta", Integer.class);
        var seed = new ResourceDatabasePopulator(new ClassPathResource("data-practica.sql"));
        seed.setSqlScriptEncoding("UTF-8");
        seed.execute(dataSource);
        assertEquals(questions, jdbc.queryForObject("select count(*) from pregunta", Integer.class));
        assertEquals(answers, jdbc.queryForObject("select count(*) from respuesta", Integer.class));
    }
}
