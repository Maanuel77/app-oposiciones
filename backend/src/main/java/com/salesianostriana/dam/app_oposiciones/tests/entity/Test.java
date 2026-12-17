package com.salesianostriana.dam.app_oposiciones.tests.entity;

import java.time.Instant;
import java.util.LinkedHashSet;
import java.util.Set;

import com.salesianostriana.dam.app_oposiciones.questions.entity.Pregunta;
import com.salesianostriana.dam.app_oposiciones.tags.entity.Etiqueta;
import com.salesianostriana.dam.app_oposiciones.users.entity.Usuario;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;

/**
 * Metadatos de un test. Las relaciones con Usuario (issue #1) y Pregunta
 * (issue #3) se completan cuando sus entidades y paquetes estén integrados.
 */
@Entity
@Table(name = "tests")
public class Test {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nombre;

    @Column(columnDefinition = "TEXT")
    private String descripcion;

    private Integer tiempoLimiteMinutos;

    @Column(nullable = false)
    private boolean activo = true;

    @Column(nullable = false, updatable = false)
    private Instant fechaCreacion = Instant.now();

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "creador_id")
    private Usuario creador;

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
            name = "tests_etiquetas",
            joinColumns = @JoinColumn(name = "test_id"),
            inverseJoinColumns = @JoinColumn(name = "etiqueta_id"))
    private Set<Etiqueta> etiquetas = new LinkedHashSet<>();

    @OneToMany(fetch = FetchType.LAZY, mappedBy = "test")
    private Set<Pregunta> preguntas = new LinkedHashSet<>();

    protected Test() {
    }

    public Test(String nombre, String descripcion, Integer tiempoLimiteMinutos) {
        this.nombre = nombre;
        this.descripcion = descripcion;
        this.tiempoLimiteMinutos = tiempoLimiteMinutos;
    }

    public Long getId() {
        return id;
    }

    public String getNombre() {
        return nombre;
    }

    public void setNombre(String nombre) {
        this.nombre = nombre;
    }

    public String getDescripcion() {
        return descripcion;
    }

    public void setDescripcion(String descripcion) {
        this.descripcion = descripcion;
    }

    public Integer getTiempoLimiteMinutos() {
        return tiempoLimiteMinutos;
    }

    public void setTiempoLimiteMinutos(Integer tiempoLimiteMinutos) {
        this.tiempoLimiteMinutos = tiempoLimiteMinutos;
    }

    public boolean isActivo() {
        return activo;
    }

    public void setActivo(boolean activo) {
        this.activo = activo;
    }

    public Instant getFechaCreacion() {
        return fechaCreacion;
    }

    public Usuario getCreador() {
        return creador;
    }

    public void setCreador(Usuario creador) {
        this.creador = creador;
    }

    public Set<Etiqueta> getEtiquetas() {
        return etiquetas;
    }

    public void setEtiquetas(Set<Etiqueta> etiquetas) {
        this.etiquetas = etiquetas == null ? new LinkedHashSet<>() : new LinkedHashSet<>(etiquetas);
    }

    public Set<Pregunta> getPreguntas() {
        return preguntas;
    }

    public void setPreguntas(Set<Pregunta> preguntas) {
        this.preguntas = preguntas == null ? new LinkedHashSet<>() : new LinkedHashSet<>(preguntas);
    }
}
