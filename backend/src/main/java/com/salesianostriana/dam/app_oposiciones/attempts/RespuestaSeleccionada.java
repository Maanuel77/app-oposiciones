package com.salesianostriana.dam.app_oposiciones.attempts;

import com.salesianostriana.dam.app_oposiciones.questions.Pregunta;
import com.salesianostriana.dam.app_oposiciones.questions.Respuesta;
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
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

import java.math.BigDecimal;
import java.util.LinkedHashSet;
import java.util.Objects;
import java.util.Set;

/**
 * Lo que el usuario marcó en una pregunta dentro de un intento. Admite una o varias opciones
 * ({@code @ManyToMany}) y puede quedar vacía si la pregunta se dejó en blanco.
 *
 * <p>Hay como máximo una fila por pregunta y por intento.
 */
@Entity
@Table(
        name = "respuesta_seleccionada",
        uniqueConstraints = @UniqueConstraint(
                name = "uk_respuesta_seleccionada_realizacion_pregunta",
                columnNames = {"realizacion_id", "pregunta_id"})
)
public class RespuestaSeleccionada {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "realizacion_id", nullable = false)
    private RealizacionTest realizacion;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "pregunta_id", nullable = false)
    private Pregunta pregunta;

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
            name = "respuesta_seleccionada_respuesta",
            joinColumns = @JoinColumn(name = "respuesta_seleccionada_id"),
            inverseJoinColumns = @JoinColumn(name = "respuesta_id"))
    private Set<Respuesta> respuestas = new LinkedHashSet<>();

    @Column(nullable = false)
    private boolean acertada;

    @Column(nullable = false, precision = 6, scale = 2)
    private BigDecimal puntosObtenidos;

    @Column(name = "puntuacion_maxima", nullable = false, precision = 6, scale = 2,
            columnDefinition = "numeric(6,2) default 0")
    private BigDecimal puntuacionMaxima;

    protected RespuestaSeleccionada() {
        // Requerido por JPA.
    }

    public RespuestaSeleccionada(Pregunta pregunta, boolean acertada, BigDecimal puntosObtenidos, BigDecimal puntuacionMaxima) {
        this.pregunta = pregunta;
        this.acertada = acertada;
        this.puntosObtenidos = puntosObtenidos;
        this.puntuacionMaxima = puntuacionMaxima;
    }

    /** Marca una opción. Debe pertenecer a la pregunta de esta selección. */
    public void agregarRespuesta(Respuesta respuesta) {
        if (respuesta == null) {
            throw new IllegalArgumentException("La respuesta no puede ser null");
        }
        if (!perteneceAPregunta(respuesta)) {
            throw new IllegalArgumentException("La respuesta no pertenece a la pregunta de esta selección");
        }
        respuestas.add(respuesta);
    }

    private boolean perteneceAPregunta(Respuesta respuesta) {
        Pregunta propietaria = respuesta.getPregunta();
        if (propietaria == null || pregunta == null) {
            return false;
        }
        if (propietaria == pregunta) {
            return true;
        }
        // getId() no inicializa un proxy LAZY.
        return propietaria.getId() != null && Objects.equals(propietaria.getId(), pregunta.getId());
    }

    void asignarRealizacion(RealizacionTest realizacion) {
        this.realizacion = realizacion;
    }

    public Long getId() {
        return id;
    }

    public RealizacionTest getRealizacion() {
        return realizacion;
    }

    public Pregunta getPregunta() {
        return pregunta;
    }

    public Set<Respuesta> getRespuestas() {
        return respuestas;
    }

    public boolean isAcertada() {
        return acertada;
    }

    public BigDecimal getPuntuacionMaxima() { return puntuacionMaxima; }

    public BigDecimal getPuntosObtenidos() {
        return puntosObtenidos;
    }
}
