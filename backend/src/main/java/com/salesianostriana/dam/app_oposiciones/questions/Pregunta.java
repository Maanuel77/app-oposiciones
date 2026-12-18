package com.salesianostriana.dam.app_oposiciones.questions;

import com.salesianostriana.dam.app_oposiciones.tests.Test;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "pregunta")
public class Pregunta {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 2000)
    private String enunciado;

    @Column(nullable = false, precision = 6, scale = 2)
    private BigDecimal puntuacion;

    @Column(length = 2000)
    private String explicacion;

    // Las preguntas archivadas siguen disponibles para las realizaciones anteriores.
    @Column(nullable = false, columnDefinition = "boolean default false")
    private boolean archivada;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "test_id", nullable = false)
    private Test test;

    @OneToMany(
            mappedBy = "pregunta",
            fetch = FetchType.LAZY,
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    @OrderBy("id ASC")
    private List<Respuesta> respuestas = new ArrayList<>();

    protected Pregunta() {
        // Requerido por JPA.
    }

    public Pregunta(String enunciado, BigDecimal puntuacion, String explicacion, Test test) {
        this.enunciado = enunciado;
        this.puntuacion = puntuacion;
        this.explicacion = explicacion;
        this.test = test;
    }

    public void agregarRespuesta(Respuesta respuesta) {
        if (respuesta == null) {
            throw new IllegalArgumentException("La respuesta no puede ser null");
        }
        if (respuesta.getPregunta() != null && respuesta.getPregunta() != this) {
            respuesta.getPregunta().eliminarRespuesta(respuesta);
        }
        if (!respuestas.contains(respuesta)) {
            respuestas.add(respuesta);
            respuesta.asignarPregunta(this);
        }
    }

    public void eliminarRespuesta(Respuesta respuesta) {
        if (respuestas.remove(respuesta)) {
            respuesta.asignarPregunta(null);
        }
    }

    public Long getId() {
        return id;
    }

    public void archivar() {
        this.archivada = true;
    }

    public boolean isArchivada() {
        return archivada;
    }

    public String getEnunciado() {
        return enunciado;
    }

    public void setEnunciado(String enunciado) {
        this.enunciado = enunciado;
    }

    public BigDecimal getPuntuacion() {
        return puntuacion;
    }

    public void setPuntuacion(BigDecimal puntuacion) {
        this.puntuacion = puntuacion;
    }

    public String getExplicacion() {
        return explicacion;
    }

    public void setExplicacion(String explicacion) {
        this.explicacion = explicacion;
    }

    public Test getTest() {
        return test;
    }

    public void setTest(Test test) {
        this.test = test;
    }

    public List<Respuesta> getRespuestas() {
        return respuestas;
    }
}
