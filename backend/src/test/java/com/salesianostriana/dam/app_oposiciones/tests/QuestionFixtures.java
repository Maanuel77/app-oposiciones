package com.salesianostriana.dam.app_oposiciones.tests;
import com.salesianostriana.dam.app_oposiciones.questions.*;
import com.salesianostriana.dam.app_oposiciones.users.Usuario;
import jakarta.persistence.EntityManager;
import java.math.BigDecimal;

public class QuestionFixtures {
    public static Pregunta asignar(EntityManager em, Test test, String texto, BigDecimal puntos) {
        Usuario owner = test.getUsuario() != null ? test.getUsuario() : em.find(Usuario.class, 1L);
        Pregunta p = new Pregunta(texto, EtiquetaPregunta.FACIL, null, owner);
        em.persist(p);
        em.persist(new TestPregunta(test, p, puntos, 0));
        return p;
    }
}
