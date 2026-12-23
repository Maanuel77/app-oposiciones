package com.salesianostriana.dam.app_oposiciones.tests;

import java.time.Instant;
import java.util.LinkedHashSet;
import java.util.Set;

import java.math.BigDecimal;
import com.salesianostriana.dam.app_oposiciones.tags.entity.Etiqueta;
import com.salesianostriana.dam.app_oposiciones.users.Usuario;
import jakarta.persistence.Column;
import jakarta.persistence.CascadeType;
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
 * Metadatos de un test y sus asociaciones con las entidades de #1 y #3.
 */
@Entity
@Table(name = "test")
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

    @Column(name = "version_actual", nullable = false, columnDefinition = "integer default 1")
    private int versionActual = 1;

    @Column(nullable = false, updatable = false)
    private Instant fechaCreacion = Instant.now();

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "usuario_id")
    private Usuario usuario;

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
            name = "tests_etiquetas",
            joinColumns = @JoinColumn(name = "test_id"),
            inverseJoinColumns = @JoinColumn(name = "etiqueta_id"))
    private Set<Etiqueta> etiquetas = new LinkedHashSet<>();

    @Column(name = "calificacion_maxima", nullable = false, precision = 10, scale = 2, columnDefinition = "numeric(10,2) default 0")
    private BigDecimal calificacionMaxima = BigDecimal.ZERO;

    @OneToMany(fetch = FetchType.LAZY, mappedBy = "test", cascade = CascadeType.REMOVE)
    private Set<TestPregunta> preguntas = new LinkedHashSet<>();

    @OneToMany(fetch = FetchType.LAZY, mappedBy = "test", cascade = CascadeType.ALL, orphanRemoval = true)
    private Set<TestVersion> versiones = new LinkedHashSet<>();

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

    public int getVersionActual() {
        return versionActual;
    }

    public void setVersionActual(int versionActual) {
        this.versionActual = versionActual;
    }

    public Set<TestVersion> getVersiones() {
        return versiones;
    }

    public void setActivo(boolean activo) {
        this.activo = activo;
    }

    public Instant getFechaCreacion() {
        return fechaCreacion;
    }

    public Usuario getUsuario() {
        return usuario;
    }

    public void setUsuario(Usuario usuario) {
        this.usuario = usuario;
    }

    public Set<Etiqueta> getEtiquetas() {
        return etiquetas;
    }

    public void setEtiquetas(Set<Etiqueta> etiquetas) {
        this.etiquetas = etiquetas == null ? new LinkedHashSet<>() : new LinkedHashSet<>(etiquetas);
    }

    public BigDecimal getCalificacionMaxima() { return calificacionMaxima; }
    public void setCalificacionMaxima(BigDecimal valor) { this.calificacionMaxima = valor; }
}
