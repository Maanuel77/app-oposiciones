package com.salesianostriana.dam.app_oposiciones.tests;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

/** Copia inmutable del nombre y color de una etiqueta asociados a una versión del test. */
@Embeddable
public class TestVersionTag {
    @Column(name = "etiqueta_original_id")
    private Long id;

    @Column(name = "nombre_etiqueta", nullable = false)
    private String nombre;

    @Column(name = "color_etiqueta", nullable = false, length = 7)
    private String color;

    protected TestVersionTag() {
    }

    public TestVersionTag(Long id, String nombre, String color) {
        this.id = id;
        this.nombre = nombre;
        this.color = color;
    }

    public Long getId() { return id; }

    public String getNombre() {
        return nombre;
    }

    public String getColor() {
        return color;
    }
}
