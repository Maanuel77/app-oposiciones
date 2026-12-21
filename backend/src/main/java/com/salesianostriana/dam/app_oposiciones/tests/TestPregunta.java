package com.salesianostriana.dam.app_oposiciones.tests;

import com.salesianostriana.dam.app_oposiciones.questions.Pregunta;
import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "test_pregunta", uniqueConstraints = @UniqueConstraint(
        name = "uk_test_pregunta", columnNames = {"test_id", "pregunta_id"}))
public class TestPregunta {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "test_id", nullable = false)
    private Test test;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "pregunta_id", nullable = false)
    private Pregunta pregunta;
    @Column(nullable = false, precision = 6, scale = 2)
    private BigDecimal puntuacion;
    @Column(nullable = false)
    private int orden;

    protected TestPregunta() {}
    public TestPregunta(Test test, Pregunta pregunta, BigDecimal puntuacion, int orden) {
        this.test = test;
        this.pregunta = pregunta;
        actualizar(puntuacion, orden);
    }
    public void actualizar(BigDecimal puntuacion, int orden) {
        if (puntuacion == null || puntuacion.signum() <= 0 || orden < 0)
            throw new IllegalArgumentException("La puntuación debe ser positiva y el orden no negativo");
        this.puntuacion = puntuacion;
        this.orden = orden;
    }
    public void sustituirPregunta(Pregunta pregunta) { this.pregunta = pregunta; }
    public Long getId() { return id; }
    public Test getTest() { return test; }
    public Pregunta getPregunta() { return pregunta; }
    public BigDecimal getPuntuacion() { return puntuacion; }
    public int getOrden() { return orden; }
}
