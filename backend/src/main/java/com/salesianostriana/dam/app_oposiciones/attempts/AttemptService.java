package com.salesianostriana.dam.app_oposiciones.attempts;

import com.salesianostriana.dam.app_oposiciones.attempts.dto.AttemptResultDetailDto;
import com.salesianostriana.dam.app_oposiciones.attempts.dto.AttemptResultDetailDto.AnswerResultDto;
import com.salesianostriana.dam.app_oposiciones.attempts.dto.AttemptResultDetailDto.QuestionResultDto;
import com.salesianostriana.dam.app_oposiciones.attempts.dto.SubmitAttemptRequestDto;
import com.salesianostriana.dam.app_oposiciones.attempts.exception.AttemptAccessDeniedException;
import com.salesianostriana.dam.app_oposiciones.attempts.exception.AttemptNotFoundException;
import com.salesianostriana.dam.app_oposiciones.attempts.scoring.CalculadoraNota;
import com.salesianostriana.dam.app_oposiciones.attempts.scoring.CorreccionPregunta;
import com.salesianostriana.dam.app_oposiciones.attempts.scoring.PreguntaACorregir;
import com.salesianostriana.dam.app_oposiciones.attempts.scoring.ResultadoCorreccion;
import com.salesianostriana.dam.app_oposiciones.attempts.validation.SeleccionesValidator;
import com.salesianostriana.dam.app_oposiciones.questions.Pregunta;
import com.salesianostriana.dam.app_oposiciones.questions.Respuesta;
import com.salesianostriana.dam.app_oposiciones.repository.PreguntaRepository;
import com.salesianostriana.dam.app_oposiciones.tests.Test;
import com.salesianostriana.dam.app_oposiciones.tests.TestRepository;
import com.salesianostriana.dam.app_oposiciones.tests.TestVersion;
import com.salesianostriana.dam.app_oposiciones.tests.TestVersionRepository;
import com.salesianostriana.dam.app_oposiciones.tests.TestUnavailableException;
import com.salesianostriana.dam.app_oposiciones.users.Usuario;
import com.salesianostriana.dam.app_oposiciones.users.UsuarioRepository;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

/**
 * Entrega y corrección de un examen (issue #17). El cliente solo envía lo marcado y el tiempo: la
 * corrección y la nota se calculan aquí con {@link CalculadoraNota} (D-01). El intento pertenece al
 * usuario autenticado, nunca a uno indicado por el cliente.
 *
 * <p>Pendiente P-04: no se redondea la nota (la columna {@code nota_sobre_diez} tiene escala 2, así que
 * la base de datos redondea al guardar) ni se decide qué hacer con selecciones duplicadas.
 */
@Service
public class AttemptService {

    private final UsuarioRepository usuarios;
    private final TestRepository tests;
    private final com.salesianostriana.dam.app_oposiciones.tests.TestPreguntaRepository enlaces;
    private final RealizacionTestRepository realizaciones;
    private final TestVersionRepository versiones;

    public AttemptService(UsuarioRepository usuarios,
                          TestRepository tests,
                          com.salesianostriana.dam.app_oposiciones.tests.TestPreguntaRepository enlaces,
                          RealizacionTestRepository realizaciones,
                          TestVersionRepository versiones) {
        this.usuarios = usuarios;
        this.tests = tests;
        this.enlaces = enlaces;
        this.realizaciones = realizaciones;
        this.versiones = versiones;
    }

    @Transactional
    public AttemptResultDetailDto submit(Long testId, String emailUsuario, SubmitAttemptRequestDto request) {
        Usuario usuario = usuarios.findByEmail(emailUsuario)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Usuario no encontrado"));
        Test test = tests.findByIdAndActivoTrue(testId)
                .orElseThrow(() -> new TestUnavailableException(testId));

        // Una sola consulta: preguntas vigentes del test con sus opciones (@EntityGraph del repositorio de #13).
        // Mismas preguntas que sirve GET .../questions/exam: se corrige solo lo que el alumno pudo ver.
        var asignaciones = enlaces.findByTestIdOrderByOrdenAscIdAsc(testId).stream()
                .filter(a -> !a.getPregunta().isArchivada()).toList();
        List<Pregunta> delTest = asignaciones.stream().map(a -> a.getPregunta()).toList();
        Map<Long, java.math.BigDecimal> puntos = asignaciones.stream().collect(
                Collectors.toMap(a -> a.getPregunta().getId(), a -> a.getPuntuacion()));

        Map<Long, Set<Long>> opcionesPorPregunta = new LinkedHashMap<>();
        for (Pregunta p : delTest) {
            opcionesPorPregunta.put(p.getId(),
                    p.getRespuestas().stream().map(Respuesta::getId).collect(Collectors.toSet()));
        }
        // Lanza TestHasNoQuestionsException o InvalidAnswerForQuestionException (400) si no es coherente
        Map<Long, Set<Long>> marcadas =
                SeleccionesValidator.validar(testId, opcionesPorPregunta, request.selecciones());

        List<PreguntaACorregir> aCorregir = delTest.stream()
                .map(p -> new PreguntaACorregir(p.getId(), puntos.get(p.getId()),
                        p.getRespuestas().stream().filter(Respuesta::isEsCorrecta)
                                .map(Respuesta::getId).collect(Collectors.toSet())))
                .toList();
        ResultadoCorreccion resultado = CalculadoraNota.corregir(aCorregir, marcadas);
        Map<Long, CorreccionPregunta> porPregunta = resultado.preguntas().stream()
                .collect(Collectors.toMap(CorreccionPregunta::preguntaId, Function.identity()));

        TestVersion version = versiones.findByTest_IdAndNumero(testId, test.getVersionActual())
                .orElseGet(() -> versiones.saveAndFlush(new TestVersion(test, test.getVersionActual(),
                        test.getNombre(), test.getDescripcion(), test.getTiempoLimiteMinutos(),
                        new java.util.ArrayList<>(test.getEtiquetas()))));
        RealizacionTest intento = new RealizacionTest(usuario, test, version, request.tiempoEmpleadoSegundos(),
                resultado.puntuacionObtenida(), resultado.puntuacionMaxima(), resultado.notaSobreDiez());
        for (Pregunta p : delTest) {
            CorreccionPregunta c = porPregunta.get(p.getId());
            Set<Long> ids = marcadas.getOrDefault(p.getId(), Set.of());
            // Una fila por pregunta, también las sin contestar (selección vacía), para poder revisarlas (#18)
            RespuestaSeleccionada seleccion = new RespuestaSeleccionada(p, c.acertada(), c.puntosObtenidos(), puntos.get(p.getId()));
            p.getRespuestas().stream().filter(r -> ids.contains(r.getId())).forEach(seleccion::agregarRespuesta);
            intento.agregarRespuestaSeleccionada(seleccion);
        }
        realizaciones.save(intento);

        return toDto(intento, delTest, porPregunta, marcadas, puntos);
    }

    /**
     * Consulta de un intento ya entregado (#18). Solo su dueño o un ADMIN (D-02): 404 si no existe, 403 si existe
     * y es de otro usuario.
     *
     * <p>La corrección se reconstruye con lo guardado al entregar, sin recalcular: {@code acertada} y
     * {@code puntosObtenidos} salen de {@link RespuestaSeleccionada}, y el enunciado, la explicación, la
     * puntuación y las opciones salen de la {@link Pregunta} a la que apunta cada selección. Editar una pregunta
     * archiva la versión anterior y crea otra (D-10), y borrarla solo la archiva (D-09), así que esa fila
     * conserva su contenido original; no se consulta el test actual para saber qué preguntas tenía el intento.
     */
    @Transactional(readOnly = true)
    public AttemptResultDetailDto detalle(Long intentoId, String emailUsuario, boolean esAdmin) {
        RealizacionTest intento = realizaciones.findDetalleById(intentoId)
                .orElseThrow(() -> new AttemptNotFoundException(intentoId));
        if (!esAdmin && !intento.getUsuario().getEmail().equals(emailUsuario)) {
            throw new AttemptAccessDeniedException(intentoId);
        }
        // Pasos 2 y 3 de la consulta: opciones de cada pregunta y opciones marcadas, en la misma sesión (sin N+1)
        realizaciones.findPreguntasConOpciones(intentoId);
        realizaciones.findSeleccionesConMarcadas(intentoId);

        List<QuestionResultDto> preguntasDto = intento.getRespuestasSeleccionadas().stream().map(seleccion -> {
            Pregunta p = seleccion.getPregunta();
            Set<Long> marcadas = seleccion.getRespuestas().stream().map(Respuesta::getId).collect(Collectors.toSet());
            List<AnswerResultDto> respuestas = p.getRespuestas().stream()
                    .map(r -> new AnswerResultDto(r.getId(), r.getTexto(), r.isEsCorrecta(), marcadas.contains(r.getId())))
                    .toList();
            return new QuestionResultDto(p.getId(), p.getEnunciado(), p.getExplicacion(), seleccion.getPuntuacionMaxima(),
                    seleccion.isAcertada(), seleccion.getPuntosObtenidos(), respuestas);
        }).toList();

        return new AttemptResultDetailDto(
                intento.getId(),
                intento.getTest().getId(),
                intento.getVersion() == null ? intento.getTest().getNombre() : intento.getVersion().getNombre(),
                intento.getFechaRealizacion(),
                intento.getTiempoEmpleadoSegundos(),
                intento.getPuntuacionObtenida(),
                intento.getPuntuacionMaxima(),
                intento.getNotaSobreDiez(),
                preguntasDto);
    }

    private AttemptResultDetailDto toDto(RealizacionTest intento,
                                         List<Pregunta> delTest,
                                         Map<Long, CorreccionPregunta> porPregunta,
                                         Map<Long, Set<Long>> marcadas, Map<Long, java.math.BigDecimal> puntos) {
        List<QuestionResultDto> preguntasDto = delTest.stream().map(p -> {
            CorreccionPregunta c = porPregunta.get(p.getId());
            Set<Long> ids = marcadas.getOrDefault(p.getId(), Set.of());
            List<AnswerResultDto> respuestas = p.getRespuestas().stream()
                    .map(r -> new AnswerResultDto(r.getId(), r.getTexto(), r.isEsCorrecta(), ids.contains(r.getId())))
                    .toList();
            return new QuestionResultDto(p.getId(), p.getEnunciado(), p.getExplicacion(), puntos.get(p.getId()),
                    c.acertada(), c.puntosObtenidos(), respuestas);
        }).toList();

        return new AttemptResultDetailDto(
                intento.getId(),
                intento.getTest().getId(),
                intento.getVersion() == null ? intento.getTest().getNombre() : intento.getVersion().getNombre(),
                intento.getFechaRealizacion(),
                intento.getTiempoEmpleadoSegundos(),
                intento.getPuntuacionObtenida(),
                intento.getPuntuacionMaxima(),
                intento.getNotaSobreDiez(),
                preguntasDto);
    }
}
