package com.salesianostriana.dam.app_oposiciones.attempts;

import com.salesianostriana.dam.app_oposiciones.tests.Test;
import com.salesianostriana.dam.app_oposiciones.tests.TestVersion;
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

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

/**
 * Un intento de un usuario sobre un test. Un mismo usuario puede repetir el mismo test
 * tantas veces como quiera: cada repetición es una fila nueva.
 *
 * <p>La puntuación y la nota las calcula el servidor (D-01); esta entidad solo las guarda.
 * Las asociaciones a uno son LAZY de forma explícita ({@code @ManyToOne} es EAGER por defecto).
 */
@Entity
@Table(name = "realizacion_test")
public class RealizacionTest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, updatable = false)
    private Instant fechaRealizacion = Instant.now();

    @Column(nullable = false)
    private int tiempoEmpleadoSegundos;

    @Column(nullable = false, precision = 8, scale = 2)
    private BigDecimal puntuacionObtenida;

    @Column(nullable = false, precision = 8, scale = 2)
    private BigDecimal puntuacionMaxima;

    @Column(nullable = false, precision = 4, scale = 2)
    private BigDecimal notaSobreDiez;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "usuario_id", nullable = false)
    private Usuario usuario;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "test_id", nullable = false)
    private Test test;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "test_version_id")
    private TestVersion version;

    @OneToMany(
            mappedBy = "realizacion",
            fetch = FetchType.LAZY,
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    @OrderBy("id ASC")
    private List<RespuestaSeleccionada> respuestasSeleccionadas = new ArrayList<>();

    protected RealizacionTest() {
        // Requerido por JPA.
    }

    public RealizacionTest(Usuario usuario,
                           Test test,
                           int tiempoEmpleadoSegundos,
                           BigDecimal puntuacionObtenida,
                           BigDecimal puntuacionMaxima,
                           BigDecimal notaSobreDiez) {
        this.usuario = usuario;
        this.test = test;
        this.tiempoEmpleadoSegundos = tiempoEmpleadoSegundos;
        this.puntuacionObtenida = puntuacionObtenida;
        this.puntuacionMaxima = puntuacionMaxima;
        this.notaSobreDiez = notaSobreDiez;
    }

    public RealizacionTest(Usuario usuario, Test test, TestVersion version, int tiempoEmpleadoSegundos,
                           BigDecimal puntuacionObtenida, BigDecimal puntuacionMaxima,
                           BigDecimal notaSobreDiez) {
        this(usuario, test, tiempoEmpleadoSegundos, puntuacionObtenida, puntuacionMaxima, notaSobreDiez);
        this.version = version;
    }

    /** Añade la respuesta a la colección y mantiene sincronizado el lado propietario. */
    public void agregarRespuestaSeleccionada(RespuestaSeleccionada seleccionada) {
        if (seleccionada == null) {
            throw new IllegalArgumentException("La respuesta seleccionada no puede ser null");
        }
        if (seleccionada.getRealizacion() != null && seleccionada.getRealizacion() != this) {
            seleccionada.getRealizacion().eliminarRespuestaSeleccionada(seleccionada);
        }
        if (!respuestasSeleccionadas.contains(seleccionada)) {
            respuestasSeleccionadas.add(seleccionada);
            seleccionada.asignarRealizacion(this);
        }
    }

    public void eliminarRespuestaSeleccionada(RespuestaSeleccionada seleccionada) {
        if (respuestasSeleccionadas.remove(seleccionada)) {
            seleccionada.asignarRealizacion(null);
        }
    }

    public Long getId() {
        return id;
    }

    public Instant getFechaRealizacion() {
        return fechaRealizacion;
    }

    public int getTiempoEmpleadoSegundos() {
        return tiempoEmpleadoSegundos;
    }

    public BigDecimal getPuntuacionObtenida() {
        return puntuacionObtenida;
    }

    public BigDecimal getPuntuacionMaxima() {
        return puntuacionMaxima;
    }

    public BigDecimal getNotaSobreDiez() {
        return notaSobreDiez;
    }

    public Usuario getUsuario() {
        return usuario;
    }

    public Test getTest() {
        return test;
    }

    public TestVersion getVersion() {
        return version;
    }

    public void setVersion(TestVersion version) {
        this.version = version;
    }

    public List<RespuestaSeleccionada> getRespuestasSeleccionadas() {
        return respuestasSeleccionadas;
    }
}
