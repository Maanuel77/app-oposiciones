package com.salesianostriana.dam.app_oposiciones.tests;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.math.BigDecimal;
import java.util.List;
import java.util.Set;

import com.salesianostriana.dam.app_oposiciones.questions.Pregunta;
import com.salesianostriana.dam.app_oposiciones.tags.entity.Etiqueta;
import com.salesianostriana.dam.app_oposiciones.users.Usuario;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
class TestCatalogJpaTest {
    @Autowired private EntityManager entityManager;
    @Autowired private TestCatalogService service;

    @Test
    @Transactional
    void catalogFiltersAndPagesWithoutLosingTagsOrQuestionCounts() {
        Usuario creator = entityManager.find(Usuario.class, 1L);
        Etiqueta law = new Etiqueta("Catalogo-JPA", "#336699");
        Etiqueta practice = new Etiqueta("Catalogo-practica", "#663399");
        entityManager.persist(law);
        entityManager.persist(practice);

        com.salesianostriana.dam.app_oposiciones.tests.Test first =
                new com.salesianostriana.dam.app_oposiciones.tests.Test("Catalogo test uno", "Texto administrativo", 15);
        first.setUsuario(creator);
        first.setEtiquetas(Set.of(law, practice));
        entityManager.persist(first);
        entityManager.persist(new Pregunta("Pregunta uno", BigDecimal.ONE, null, first));
        entityManager.persist(new Pregunta("Pregunta dos", BigDecimal.ONE, null, first));

        com.salesianostriana.dam.app_oposiciones.tests.Test second =
                new com.salesianostriana.dam.app_oposiciones.tests.Test("Catalogo test dos", "Texto administrativo también", 20);
        second.setUsuario(creator);
        second.setEtiquetas(Set.of(law));
        entityManager.persist(second);
        entityManager.persist(new Pregunta("Pregunta tres", BigDecimal.ONE, null, second));

        com.salesianostriana.dam.app_oposiciones.tests.Test third =
                new com.salesianostriana.dam.app_oposiciones.tests.Test("Catalogo ajeno", "No coincide", null);
        third.setUsuario(creator);
        third.setEtiquetas(Set.of(practice));
        entityManager.persist(third);
        entityManager.flush();
        Long lawId = law.getId();
        entityManager.clear();

        Page<TestCatalogDto> firstPage = service.catalog("administrativo", List.of(lawId), PageRequest.of(0, 1));
        Page<TestCatalogDto> secondPage = service.catalog("administrativo", List.of(lawId), PageRequest.of(1, 1));
        Page<TestCatalogDto> anySelectedTag = service.catalog("", List.of(lawId, practice.getId()), PageRequest.of(0, 10));
        TestSummaryDto summary = service.summary(first.getId());

        assertEquals(2, firstPage.getTotalElements());
        assertEquals(2, firstPage.getTotalPages());
        assertEquals(1, firstPage.getContent().size());
        assertEquals(1, firstPage.getContent().getFirst().numeroPreguntas());
        assertEquals(1, firstPage.getContent().getFirst().etiquetas().size());
        assertEquals(1, secondPage.getContent().size());
        assertEquals(2, secondPage.getContent().getFirst().numeroPreguntas());
        assertEquals(2, secondPage.getContent().getFirst().etiquetas().size());
        assertEquals(3, anySelectedTag.getTotalElements());
        assertEquals(3, anySelectedTag.getContent().size());
        assertEquals(2, summary.numeroPreguntas());
    }

    @Test
    void missingSummaryThrowsDomainException() {
        assertThrows(TestNotFoundException.class, () -> service.summary(Long.MAX_VALUE));
    }

    @Test
    @Transactional
    void countsOnlyCurrentQuestionsAndSortsByName() {
        var first = new com.salesianostriana.dam.app_oposiciones.tests.Test("Orden JPA A", null, null);
        var second = new com.salesianostriana.dam.app_oposiciones.tests.Test("Orden JPA B", null, null);
        entityManager.persist(first);
        entityManager.persist(second);
        var old = new Pregunta("Archivada", BigDecimal.TEN, null, first);
        old.archivar();
        entityManager.persist(old);
        entityManager.persist(new Pregunta("Actual", BigDecimal.ONE, null, first));
        entityManager.flush();
        entityManager.clear();

        var page = service.catalog("Orden JPA", List.of(), PageRequest.of(0, 10,
                org.springframework.data.domain.Sort.by("nombre").ascending()));
        assertEquals("Orden JPA A", page.getContent().getFirst().nombre());
        assertEquals(1, page.getContent().getFirst().numeroPreguntas());
        assertEquals(1, service.summary(first.getId()).numeroPreguntas());
    }
}
