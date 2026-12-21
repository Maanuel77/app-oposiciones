package com.salesianostriana.dam.app_oposiciones.attempts;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.math.BigDecimal;
import java.util.Set;
import java.util.stream.Collectors;

import com.salesianostriana.dam.app_oposiciones.questions.Pregunta;
import com.salesianostriana.dam.app_oposiciones.questions.Respuesta;
import com.salesianostriana.dam.app_oposiciones.tests.Test;
import com.salesianostriana.dam.app_oposiciones.users.Usuario;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceUnitUtil;

import org.hibernate.exception.ConstraintViolationException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

/**
 * Persistencia de los intentos (#4): relaciones, LAZY efectivo, multirrespuesta, repetición,
 * cascada y unicidad. Cada prueba se revierte al terminar, así que no deja datos.
 */
@SpringBootTest
@Transactional
class RealizacionTestJpaTest {

    @Autowired
    private EntityManager entityManager;

    private Usuario usuario() {
        return entityManager.find(Usuario.class, 1L);
    }

    private Test crearTestConPregunta(String nombre, int totalRespuestas, int correctas) {
        Test test = new Test(nombre, "Fixture de intentos", 10);
        test.setUsuario(usuario());
        entityManager.persist(test);

        Pregunta pregunta = new Pregunta("Enunciado de " + nombre, com.salesianostriana.dam.app_oposiciones.questions.EtiquetaPregunta.FACIL, null, usuario());
        for (int i = 1; i <= totalRespuestas; i++) {
            pregunta.agregarRespuesta(new Respuesta("Opción " + i, i <= correctas));
        }
        entityManager.persist(pregunta);
        entityManager.persist(new com.salesianostriana.dam.app_oposiciones.tests.TestPregunta(test, pregunta, new BigDecimal("2.00"), 0));
        return test;
    }

    private Pregunta primeraPregunta(Test test) {
        return entityManager.createQuery(
                        "select a.pregunta from TestPregunta a where a.test = :test order by a.id", Pregunta.class)
                .setParameter("test", test)
                .setMaxResults(1)
                .getSingleResult();
    }

    private PersistenceUnitUtil persistence() {
        return entityManager.getEntityManagerFactory().getPersistenceUnitUtil();
    }

    @org.junit.jupiter.api.Test
    void lasAsociacionesSiguenSiendoLazyTrasRecargar() {
        Test test = crearTestConPregunta("Lazy intentos", 3, 1);
        Pregunta pregunta = primeraPregunta(test);
        RealizacionTest realizacion = new RealizacionTest(
                usuario(), test, 90, new BigDecimal("2.00"), new BigDecimal("2.00"), new BigDecimal("10.00"));
        RespuestaSeleccionada seleccionada = new RespuestaSeleccionada(pregunta, true, new BigDecimal("2.00"), new BigDecimal("2.00"));
        seleccionada.agregarRespuesta(pregunta.getRespuestas().get(0));
        realizacion.agregarRespuestaSeleccionada(seleccionada);
        entityManager.persist(realizacion);
        entityManager.flush();
        Long realizacionId = realizacion.getId();
        Long seleccionadaId = seleccionada.getId();
        entityManager.clear();

        RealizacionTest recargada = entityManager.find(RealizacionTest.class, realizacionId);
        assertFalse(persistence().isLoaded(recargada, "usuario"));
        assertFalse(persistence().isLoaded(recargada, "test"));
        assertFalse(persistence().isLoaded(recargada, "respuestasSeleccionadas"));

        // Contexto limpio: si el intento padre siguiera cargado, "realizacion" no sería un proxy.
        entityManager.clear();
        RespuestaSeleccionada seleccionadaRecargada = entityManager.find(RespuestaSeleccionada.class, seleccionadaId);
        assertFalse(org.hibernate.Hibernate.isInitialized(seleccionadaRecargada.getRealizacion()));
        assertFalse(org.hibernate.Hibernate.isInitialized(seleccionadaRecargada.getPregunta()));
        assertFalse(org.hibernate.Hibernate.isInitialized(seleccionadaRecargada.getRespuestas()));
    }

    @org.junit.jupiter.api.Test
    void guardaMultirrespuestaYPermiteRepetirElMismoTest() {
        Test test = crearTestConPregunta("Multirrespuesta", 4, 2);
        Pregunta pregunta = primeraPregunta(test);
        Set<Long> correctas = pregunta.getRespuestas().stream()
                .filter(Respuesta::isEsCorrecta).map(Respuesta::getId).collect(Collectors.toSet());

        // Intento 1: marca las dos correctas (acertada).
        RealizacionTest primero = new RealizacionTest(
                usuario(), test, 60, new BigDecimal("2.00"), new BigDecimal("2.00"), new BigDecimal("10.00"));
        RespuestaSeleccionada acierto = new RespuestaSeleccionada(pregunta, true, new BigDecimal("2.00"), new BigDecimal("2.00"));
        pregunta.getRespuestas().stream().filter(Respuesta::isEsCorrecta).forEach(acierto::agregarRespuesta);
        primero.agregarRespuestaSeleccionada(acierto);
        entityManager.persist(primero);

        // Intento 2 del mismo usuario y test: solo una correcta (conjunto distinto, no acertada).
        RealizacionTest segundo = new RealizacionTest(
                usuario(), test, 45, new BigDecimal("0.00"), new BigDecimal("2.00"), new BigDecimal("0.00"));
        RespuestaSeleccionada fallo = new RespuestaSeleccionada(pregunta, false, BigDecimal.ZERO, new BigDecimal("2.00"));
        fallo.agregarRespuesta(pregunta.getRespuestas().get(0));
        segundo.agregarRespuestaSeleccionada(fallo);
        entityManager.persist(segundo);

        entityManager.flush();
        Long primeroId = primero.getId();
        Long segundoId = segundo.getId();
        entityManager.clear();

        assertNotEquals(primeroId, segundoId);
        RealizacionTest p = entityManager.find(RealizacionTest.class, primeroId);
        RealizacionTest s = entityManager.find(RealizacionTest.class, segundoId);
        assertEquals(1, p.getRespuestasSeleccionadas().size());
        RespuestaSeleccionada guardada = p.getRespuestasSeleccionadas().get(0);
        assertTrue(guardada.isAcertada());
        assertEquals(0, new BigDecimal("2.00").compareTo(guardada.getPuntosObtenidos()));
        assertEquals(correctas, guardada.getRespuestas().stream().map(Respuesta::getId).collect(Collectors.toSet()));
        assertEquals(1, s.getRespuestasSeleccionadas().get(0).getRespuestas().size());
        assertFalse(s.getRespuestasSeleccionadas().get(0).isAcertada());
        assertEquals(p.getTest().getId(), s.getTest().getId());
        assertEquals(p.getUsuario().getId(), s.getUsuario().getId());
    }

    @org.junit.jupiter.api.Test
    void borrarSeleccionesHuerfanasNoBorraLasRespuestasDelTest() {
        Test test = crearTestConPregunta("Huérfanas", 3, 1);
        Pregunta pregunta = primeraPregunta(test);
        RealizacionTest realizacion = new RealizacionTest(
                usuario(), test, 30, new BigDecimal("2.00"), new BigDecimal("2.00"), new BigDecimal("10.00"));
        RespuestaSeleccionada seleccionada = new RespuestaSeleccionada(pregunta, true, new BigDecimal("2.00"), new BigDecimal("2.00"));
        seleccionada.agregarRespuesta(pregunta.getRespuestas().get(0));
        realizacion.agregarRespuestaSeleccionada(seleccionada);
        entityManager.persist(realizacion);
        entityManager.flush();
        Long seleccionadaId = seleccionada.getId();
        Long preguntaId = pregunta.getId();

        realizacion.eliminarRespuestaSeleccionada(seleccionada);
        entityManager.flush();
        entityManager.clear();

        assertEquals(null, entityManager.find(RespuestaSeleccionada.class, seleccionadaId));
        Pregunta intacta = entityManager.find(Pregunta.class, preguntaId);
        assertEquals(3, intacta.getRespuestas().size());
    }

    @org.junit.jupiter.api.Test
    void borrarLaRealizacionEliminaSusSeleccionesEnCascada() {
        Test test = crearTestConPregunta("Cascada", 2, 1);
        Pregunta pregunta = primeraPregunta(test);
        RealizacionTest realizacion = new RealizacionTest(
                usuario(), test, 30, new BigDecimal("2.00"), new BigDecimal("2.00"), new BigDecimal("10.00"));
        RespuestaSeleccionada seleccionada = new RespuestaSeleccionada(pregunta, true, new BigDecimal("2.00"), new BigDecimal("2.00"));
        seleccionada.agregarRespuesta(pregunta.getRespuestas().get(0));
        realizacion.agregarRespuestaSeleccionada(seleccionada);
        entityManager.persist(realizacion);
        entityManager.flush();
        Long seleccionadaId = seleccionada.getId();

        entityManager.remove(realizacion);
        entityManager.flush();
        entityManager.clear();

        assertEquals(null, entityManager.find(RespuestaSeleccionada.class, seleccionadaId));
        assertEquals(2, entityManager.find(Pregunta.class, pregunta.getId()).getRespuestas().size());
    }

    @org.junit.jupiter.api.Test
    void rechazaUnaRespuestaQueNoEsDeLaPregunta() {
        Test test = crearTestConPregunta("Pertenencia A", 2, 1);
        Test otro = crearTestConPregunta("Pertenencia B", 2, 1);
        Pregunta pregunta = primeraPregunta(test);
        Respuesta ajena = primeraPregunta(otro).getRespuestas().get(0);

        RespuestaSeleccionada seleccionada = new RespuestaSeleccionada(pregunta, false, BigDecimal.ZERO, new BigDecimal("2.00"));
        assertThrows(IllegalArgumentException.class, () -> seleccionada.agregarRespuesta(ajena));
        assertTrue(seleccionada.getRespuestas().isEmpty());
    }

    @org.junit.jupiter.api.Test
    void soloUnaSeleccionPorPreguntaEnCadaIntento() {
        Test test = crearTestConPregunta("Unicidad", 2, 1);
        Pregunta pregunta = primeraPregunta(test);
        RealizacionTest realizacion = new RealizacionTest(
                usuario(), test, 30, new BigDecimal("0.00"), new BigDecimal("2.00"), new BigDecimal("0.00"));
        realizacion.agregarRespuestaSeleccionada(new RespuestaSeleccionada(pregunta, false, BigDecimal.ZERO, new BigDecimal("2.00")));
        realizacion.agregarRespuestaSeleccionada(new RespuestaSeleccionada(pregunta, false, BigDecimal.ZERO, new BigDecimal("2.00")));

        // Con IDENTITY el INSERT es inmediato: la violación puede saltar ya en persist.
        assertThrows(ConstraintViolationException.class, () -> {
            entityManager.persist(realizacion);
            entityManager.flush();
        });
    }
}
