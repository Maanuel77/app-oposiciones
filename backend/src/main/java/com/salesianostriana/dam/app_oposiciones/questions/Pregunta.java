package com.salesianostriana.dam.app_oposiciones.questions;

import com.salesianostriana.dam.app_oposiciones.users.Usuario;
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

    @jakarta.persistence.Enumerated(jakarta.persistence.EnumType.STRING)
    @Column(nullable = false, length = 20)
    private EtiquetaPregunta etiqueta;

    @Column(length = 2000)
    private String explicacion;

    // Las preguntas archivadas siguen disponibles para las realizaciones anteriores.
    @Column(nullable = false, columnDefinition = "boolean default false")
    private boolean archivada;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "propietario_id", nullable = false)
    private Usuario propietario;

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

    public Pregunta(String enunciado, EtiquetaPregunta etiqueta, String explicacion, Usuario propietario) {
        this.enunciado = enunciado;
        this.etiqueta = etiqueta;
        this.explicacion = explicacion;
        this.propietario = propietario;
    }

    public EtiquetaPregunta getEtiqueta() { return etiqueta; }
    public Usuario getPropietario() { return propietario; }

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

    public String getExplicacion() {
        return explicacion;
    }

    public void setExplicacion(String explicacion) {
        this.explicacion = explicacion;
    }

    public List<Respuesta> getRespuestas() {
        return respuestas;
    }
}
