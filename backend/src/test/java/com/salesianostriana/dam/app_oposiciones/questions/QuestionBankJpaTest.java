package com.salesianostriana.dam.app_oposiciones.questions;

import com.salesianostriana.dam.app_oposiciones.service.Actor;
import com.salesianostriana.dam.app_oposiciones.dto.*;
import com.salesianostriana.dam.app_oposiciones.service.QuestionBankService;
import com.salesianostriana.dam.app_oposiciones.service.QuestionService;
import com.salesianostriana.dam.app_oposiciones.tests.*;
import com.salesianostriana.dam.app_oposiciones.users.Usuario;
import jakarta.persistence.EntityManager;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.domain.PageRequest;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
class QuestionBankJpaTest {
    @Autowired EntityManager em;
    @Autowired QuestionService questions;
    @Autowired QuestionBankService bank;
    @Autowired AsignacionPreguntasService assignments;

    @org.junit.jupiter.api.Test
    void crearAsignarCompartirQuitarYRecalcular() {
        Usuario owner = em.find(Usuario.class, 1L);
        var actor = new Actor(owner.getEmail(), false);
        var dto = new SaveQuestionRequestDto("Pregunta independiente", EtiquetaPregunta.FACIL, null,
                List.of(new SaveAnswerRequestDto("A", true), new SaveAnswerRequestDto("B", false)));
        var question = questions.create(dto, owner);
        assertEquals(1, bank.bank("Pregunta independiente", EtiquetaPregunta.FACIL, true, PageRequest.of(0, 10), actor).getTotalElements());
        var first = new Test("Primero banco", null, null);
        var second = new Test("Segundo banco", null, null);
        first.setUsuario(owner);
        second.setUsuario(owner);
        em.persist(first);
        em.persist(second);
        assignments.asignar(first.getId(), List.of(new AsignarPreguntaDto(question.id(), new BigDecimal("2.50"), null)), actor);
        assignments.asignar(second.getId(), List.of(new AsignarPreguntaDto(question.id(), BigDecimal.ONE, null)), actor);
        assertEquals(0, first.getCalificacionMaxima().compareTo(new BigDecimal("2.50")));
        assertEquals(0, second.getCalificacionMaxima().compareTo(BigDecimal.ONE));
        assertEquals(409, assertThrows(ResponseStatusException.class, () -> assignments.asignar(first.getId(),
                List.of(new AsignarPreguntaDto(question.id(), BigDecimal.ONE, null)), actor)).getStatusCode().value());
        assignments.editar(first.getId(), question.id(), new EditarAsignacionDto(BigDecimal.TEN, 2), actor);
        assertEquals(0, first.getCalificacionMaxima().compareTo(BigDecimal.TEN));
        assignments.quitar(first.getId(), question.id(), actor);
        assertEquals(0, first.getCalificacionMaxima().signum());
        assertEquals(1, assignments.listar(second.getId(), actor).size());
        questions.delete(question.id(), actor);
        assertTrue(assignments.listar(second.getId(), actor).isEmpty());
        assertEquals(0, second.getCalificacionMaxima().signum());
    }

    @org.junit.jupiter.api.Test
    void editarConservaVersionAnterior() {
        var owner = em.find(Usuario.class, 1L);
        var actor = new Actor(owner.getEmail(), false);
        var dto = new SaveQuestionRequestDto("Original banco", EtiquetaPregunta.MEDIO, null,
                List.of(new SaveAnswerRequestDto("A", true), new SaveAnswerRequestDto("B", false)));
        var old = questions.create(dto, owner);
        var test = new Test("Versionado", null, null);
        test.setUsuario(owner);
        em.persist(test);
        assignments.asignar(test.getId(), List.of(new AsignarPreguntaDto(old.id(), BigDecimal.ONE, null)), actor);
        var updated = questions.update(old.id(), new SaveQuestionRequestDto("Nueva banco", EtiquetaPregunta.DIFICIL,
                null, dto.respuestas()), actor);
        assertNotEquals(old.id(), updated.id());
        assertTrue(em.find(Pregunta.class, old.id()).isArchivada());
        assertEquals(updated.id(), assignments.listar(test.getId(), actor).getFirst().pregunta().id());
    }
}
