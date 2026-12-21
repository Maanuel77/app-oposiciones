package com.salesianostriana.dam.app_oposiciones.questions;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;

import java.math.BigDecimal;

import com.salesianostriana.dam.app_oposiciones.service.QuestionBankService;
import com.salesianostriana.dam.app_oposiciones.tests.Test;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.TestInstance;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.domain.PageRequest;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@TestInstance(TestInstance.Lifecycle.PER_METHOD)
class QuestionBankJpaTest {
    @Autowired private EntityManager em;
    @Autowired private QuestionBankService bank;

    @org.junit.jupiter.api.Test
    @Transactional
    void filtersAndPagesActiveQuestionsWithAllAnswers() {
        Test test = new Test("Banco de prueba", null, null);
        em.persist(test);
        for (int i = 0; i < 3; i++) {
            Pregunta question = new Pregunta("Banco de prueba " + i, BigDecimal.ONE, null, test);
            question.agregarRespuesta(new Respuesta("A", true));
            question.agregarRespuesta(new Respuesta("B", i == 2));
            em.persist(question);
        }
        Pregunta archived = new Pregunta("Banco de prueba archivada", BigDecimal.ONE, null, test);
        archived.archivar();
        em.persist(archived);
        em.flush();
        em.clear();

        var first = bank.bank(test.getId(), "Banco de prueba", null, PageRequest.of(0, 2));
        var second = bank.bank(test.getId(), "Banco de prueba", null, PageRequest.of(1, 2));
        var multiple = bank.bank(test.getId(), "", QuestionType.MULTIPLE, PageRequest.of(0, 10));
        var single = bank.bank(test.getId(), "", QuestionType.UNICA, PageRequest.of(0, 10));
        assertEquals(3, first.getTotalElements());
        assertEquals(2, first.getTotalPages());
        assertEquals(1, second.getContent().size());
        assertFalse(first.getContent().stream().anyMatch(q -> q.id().equals(second.getContent().getFirst().id())));
        assertEquals(1, multiple.getTotalElements());
        assertEquals(2, single.getTotalElements());
        assertEquals(2, multiple.getContent().getFirst().respuestas().size());
        assertEquals(0, bank.bank(test.getId(), "inexistente", null, PageRequest.of(0, 2)).getTotalElements());
    }
}
