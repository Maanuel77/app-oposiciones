package com.salesianostriana.dam.app_oposiciones.tests;

import static org.junit.jupiter.api.Assertions.assertFalse;

import java.math.BigDecimal;
import java.util.Set;

import com.salesianostriana.dam.app_oposiciones.questions.Pregunta;
import com.salesianostriana.dam.app_oposiciones.tags.entity.Etiqueta;
import com.salesianostriana.dam.app_oposiciones.users.Usuario;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceUnitUtil;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
class TestAssociationJpaTest {

    @Autowired
    private EntityManager entityManager;

    @org.junit.jupiter.api.Test
    @Transactional
    void testAssociationsRemainLazyAfterReload() {
        Usuario usuario = entityManager.find(Usuario.class, 1L);
        Etiqueta etiqueta = new Etiqueta("Persistencia", "#336699");
        entityManager.persist(etiqueta);

        Test test = new Test("JPA LAZY", "Comprobación de asociaciones", 20);
        test.setUsuario(usuario);
        test.setEtiquetas(Set.of(etiqueta));
        entityManager.persist(test);

        Pregunta pregunta = new Pregunta("Pregunta de prueba", BigDecimal.ONE, null, test);
        entityManager.persist(pregunta);
        entityManager.flush();
        Long testId = test.getId();
        entityManager.clear();

        Test reloaded = entityManager.find(Test.class, testId);
        PersistenceUnitUtil persistence = entityManager.getEntityManagerFactory().getPersistenceUnitUtil();
        assertFalse(persistence.isLoaded(reloaded, "usuario"));
        assertFalse(persistence.isLoaded(reloaded, "etiquetas"));
        assertFalse(persistence.isLoaded(reloaded, "preguntas"));
    }
}
