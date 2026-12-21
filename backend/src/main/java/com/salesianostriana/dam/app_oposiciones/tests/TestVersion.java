package com.salesianostriana.dam.app_oposiciones.tests;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

import com.salesianostriana.dam.app_oposiciones.tags.entity.Etiqueta;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

/** Metadatos inmutables de un test tal como se mostraban cuando se entregó un intento. */
@Entity
@Table(name = "test_version", uniqueConstraints = @UniqueConstraint(
        name = "uk_test_version_numero", columnNames = {"test_id", "numero"}))
public class TestVersion {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "test_id", nullable = false)
    private Test test;

    @Column(nullable = false)
    private int numero;

    @Column(nullable = false, length = 255)
    private String nombre;

    @Column(length = 300)
    private String descripcion;

    private Integer tiempoLimiteMinutos;

    @Column(nullable = false, updatable = false)
    private Instant creadaEn = Instant.now();

    @ElementCollection(fetch = FetchType.LAZY)
    @CollectionTable(name = "test_version_etiquetas", joinColumns = @JoinColumn(name = "version_id"))
    @OrderColumn(name = "orden")
    private List<TestVersionTag> etiquetas = new ArrayList<>();

    protected TestVersion() {
    }

    public TestVersion(Test test, int numero, String nombre, String descripcion,
                       Integer tiempoLimiteMinutos, List<Etiqueta> etiquetas) {
        this.test = test;
        this.numero = numero;
        this.nombre = nombre;
        this.descripcion = descripcion;
        this.tiempoLimiteMinutos = tiempoLimiteMinutos;
        this.etiquetas = etiquetas.stream().map(tag -> new TestVersionTag(tag.getId(), tag.getNombre(), tag.getColor()))
                .collect(java.util.stream.Collectors.toCollection(ArrayList::new));
    }

    public Long getId() { return id; }
    public Test getTest() { return test; }
    public int getNumero() { return numero; }
    public String getNombre() { return nombre; }
    public String getDescripcion() { return descripcion; }
    public Integer getTiempoLimiteMinutos() { return tiempoLimiteMinutos; }
    public Instant getCreadaEn() { return creadaEn; }
    public List<TestVersionTag> getEtiquetas() { return etiquetas; }
}
