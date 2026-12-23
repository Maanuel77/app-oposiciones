package com.salesianostriana.dam.app_oposiciones.tests;
import com.salesianostriana.dam.app_oposiciones.service.Actor;
import com.salesianostriana.dam.app_oposiciones.questions.error.QuestionForbiddenException;
import com.salesianostriana.dam.app_oposiciones.dto.*;
import com.salesianostriana.dam.app_oposiciones.questions.error.QuestionNotFoundException;
import com.salesianostriana.dam.app_oposiciones.repository.PreguntaRepository;
import com.salesianostriana.dam.app_oposiciones.service.QuestionService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import java.util.List;
import java.math.BigDecimal;

@Service
@Transactional
public class AsignacionPreguntasService {
    private final TestRepository tests;
    private final TestPreguntaRepository enlaces;
    private final PreguntaRepository preguntas;
    private final QuestionService mapper;
    public AsignacionPreguntasService(TestRepository tests, TestPreguntaRepository enlaces,
            PreguntaRepository preguntas, QuestionService mapper) {
        this.tests = tests; this.enlaces = enlaces; this.preguntas = preguntas; this.mapper = mapper;
    }
    private Test test(Long id, Actor actor) {
        Test t = tests.findById(id).orElseThrow(() -> new TestNotFoundException(id));
        if (!actor.puedeGestionar(t.getUsuario())) throw QuestionForbiddenException.test(id);
        return t;
    }
    @Transactional(readOnly = true)
    public List<TestPreguntaDto> listar(Long id, Actor actor) {
        test(id, actor);
        return enlaces.findByTestIdOrderByOrdenAscIdAsc(id).stream().map(mapper::asignacion).toList();
    }
    @Transactional(readOnly = true)
    public List<QuestionExamDto> examen(Long id) {
        tests.findByIdAndActivoTrue(id).orElseThrow(() -> new TestNotFoundException(id));
        return mapper.exam(enlaces.findByTestIdOrderByOrdenAscIdAsc(id));
    }
    public List<TestPreguntaDto> asignar(Long id, List<AsignarPreguntaDto> solicitudes, Actor actor) {
        Test t = test(id, actor);
        List<TestPregunta> actuales = enlaces.findByTestIdOrderByOrdenAscIdAsc(id);
        int siguiente = actuales.stream().mapToInt(TestPregunta::getOrden).max().orElse(-1) + 1;
        var ids = new java.util.HashSet<Long>();
        actuales.forEach(a -> ids.add(a.getPregunta().getId()));
        for (var dto : solicitudes) {
            if (!ids.add(dto.preguntaId())) throw new ResponseStatusException(HttpStatus.CONFLICT, "Pregunta ya asignada");
            var p = preguntas.findActive(dto.preguntaId()).orElseThrow(() -> new QuestionNotFoundException(dto.preguntaId()));
            // Asignarla a un test propio mostraría sus soluciones: solo el propietario o ADMIN
            if (!actor.puedeGestionar(p.getPropietario())) throw QuestionForbiddenException.pregunta(p.getId());
            enlaces.save(new TestPregunta(t, p, dto.puntuacion(), dto.orden() == null ? siguiente++ : dto.orden()));
        }
        recalcular(t);
        return listar(id, actor);
    }
    public TestPreguntaDto editar(Long id, Long preguntaId, EditarAsignacionDto dto, Actor actor) {
        Test t = test(id, actor);
        TestPregunta a = enlace(id, preguntaId);
        if (dto.puntuacion() == null && dto.orden() == null)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Indica puntuación u orden");
        a.actualizar(dto.puntuacion() == null ? a.getPuntuacion() : dto.puntuacion(),
                dto.orden() == null ? a.getOrden() : dto.orden());
        recalcular(t);
        return mapper.asignacion(a);
    }
    public void quitar(Long id, Long preguntaId, Actor actor) {
        Test t = test(id, actor);
        enlaces.delete(enlace(id, preguntaId));
        recalcular(t);
    }
    private TestPregunta enlace(Long id, Long preguntaId) {
        return enlaces.findByTestIdAndPreguntaId(id, preguntaId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Asignación no encontrada"));
    }
    private void recalcular(Test t) {
        enlaces.flush();
        BigDecimal suma = tests.sumActiveQuestionPoints(t.getId());
        t.setCalificacionMaxima(suma == null ? BigDecimal.ZERO : suma);
    }
}
