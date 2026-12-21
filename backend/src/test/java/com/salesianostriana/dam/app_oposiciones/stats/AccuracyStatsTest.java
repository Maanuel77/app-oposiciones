package com.salesianostriana.dam.app_oposiciones.stats;

import com.salesianostriana.dam.app_oposiciones.attempts.RealizacionTest;
import com.salesianostriana.dam.app_oposiciones.attempts.RespuestaSeleccionada;
import com.salesianostriana.dam.app_oposiciones.questions.Pregunta;
import com.salesianostriana.dam.app_oposiciones.questions.Respuesta;
import com.salesianostriana.dam.app_oposiciones.tests.Test;
import com.salesianostriana.dam.app_oposiciones.users.Rol;
import com.salesianostriana.dam.app_oposiciones.users.Usuario;
import jakarta.persistence.EntityManager;
import java.math.BigDecimal;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@Transactional
class AccuracyStatsTest {
    @Autowired EntityManager em;
    @Autowired AccuracyStatsService service;

    private Usuario user(String email) {
        Usuario u = Usuario.builder().nombre("Estudiante").email(email)
                .passwordHash("fixture").rol(Rol.USER).build();
        em.persist(u);
        return u;
    }

    private Pregunta question(Test test, int correctas) {
        Pregunta p = new Pregunta("Pregunta de prueba", com.salesianostriana.dam.app_oposiciones.questions.EtiquetaPregunta.FACIL, null, test.getUsuario());
        for (int i = 0; i < 3; i++) p.agregarRespuesta(new Respuesta("Opción " + i, i < correctas));
        em.persist(p);
        return p;
    }

    private void attempt(Usuario user, Test test, Pregunta simple, Pregunta multiple, boolean second) {
        RealizacionTest intento = new RealizacionTest(user, test, 30, BigDecimal.ZERO,
                BigDecimal.ONE, BigDecimal.ZERO);
        RespuestaSeleccionada s = new RespuestaSeleccionada(simple, !second, BigDecimal.ZERO, BigDecimal.ONE);
        s.agregarRespuesta(simple.getRespuestas().get(second ? 1 : 0));
        RespuestaSeleccionada m = new RespuestaSeleccionada(multiple, second, BigDecimal.ZERO, BigDecimal.ONE);
        if (second) {
            m.agregarRespuesta(multiple.getRespuestas().get(0));
            m.agregarRespuesta(multiple.getRespuestas().get(1));
        }
        intento.agregarRespuestaSeleccionada(s);
        intento.agregarRespuestaSeleccionada(m);
        em.persist(intento);
    }

    @org.junit.jupiter.api.Test
    void cuentaIntentosRepetidosSinDuplicarOpcionesNiMezclarUsuarios() {
        Usuario uno = user("accuracy-one@example.test");
        Usuario otro = user("accuracy-two@example.test");
        Test test = new Test("Precisión de prueba", null, null);
        test.setUsuario(uno);
        em.persist(test);
        Pregunta simple = question(test, 1);
        Pregunta multiple = question(test, 2);
        attempt(uno, test, simple, multiple, false);
        attempt(uno, test, simple, multiple, true);
        attempt(otro, test, simple, multiple, true);
        em.flush();
        var stats = service.getAccuracy(uno.getEmail());
        assertThat(stats.total()).isEqualTo(4);
        assertThat(stats.aciertos()).isEqualTo(2);
        assertThat(stats.fallos()).isEqualTo(1);
        assertThat(stats.blancos()).isEqualTo(1);
        assertThat(stats.porcentajeAciertos()).isEqualTo(50);
        assertThat(stats.porcentajeFallos()).isEqualTo(25);
        assertThat(stats.porcentajeBlancos()).isEqualTo(25);
        assertThat(stats.simples().total()).isEqualTo(2);
        assertThat(stats.simples().precision()).isEqualTo(50);
        assertThat(stats.multiples().total()).isEqualTo(2);
        assertThat(stats.multiples().precision()).isEqualTo(50);
        assertThat(service.getAccuracy(otro.getEmail()).total()).isEqualTo(2);
    }

    @org.junit.jupiter.api.Test
    void sinIntentosDevuelveCeros() {
        var stats = service.getAccuracy("accuracy-empty@example.test");
        assertThat(stats.total()).isZero();
        assertThat(stats.porcentajeAciertos()).isZero();
        assertThat(stats.multiples().precision()).isZero();
    }
}
