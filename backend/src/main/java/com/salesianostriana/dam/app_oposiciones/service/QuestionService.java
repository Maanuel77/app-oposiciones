package com.salesianostriana.dam.app_oposiciones.service;

import com.salesianostriana.dam.app_oposiciones.questions.error.QuestionForbiddenException;
import com.salesianostriana.dam.app_oposiciones.dto.*;
import com.salesianostriana.dam.app_oposiciones.questions.*;
import com.salesianostriana.dam.app_oposiciones.questions.error.QuestionNotFoundException;
import com.salesianostriana.dam.app_oposiciones.repository.PreguntaRepository;
import com.salesianostriana.dam.app_oposiciones.tests.*;
import com.salesianostriana.dam.app_oposiciones.users.Usuario;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@Transactional
public class QuestionService {
    private final PreguntaRepository questions;
    private final TestPreguntaRepository assignments;
    public QuestionService(PreguntaRepository questions, TestPreguntaRepository assignments) {
        this.questions = questions;
        this.assignments = assignments;
    }
    @Transactional(readOnly = true)
    public QuestionAdminDto get(Long id, Actor actor) {
        return adminDto(autorizar(questions.findActive(id)
                .orElseThrow(() -> new QuestionNotFoundException(id)), actor));
    }
    public QuestionAdminDto create(SaveQuestionRequestDto dto, Usuario propietario) {
        Pregunta q = nueva(dto, propietario);
        questions.saveAndFlush(q);
        return adminDto(q);
    }
    public QuestionAdminDto update(Long id, SaveQuestionRequestDto dto, Actor actor) {
        Pregunta anterior = questions.findByIdAndArchivadaFalse(id).orElseThrow(() -> new QuestionNotFoundException(id));
        autorizar(anterior, actor);
        Pregunta actual = nueva(dto, anterior.getPropietario());
        questions.saveAndFlush(actual);
        anterior.archivar();
        for (TestPregunta enlace : assignments.findByPreguntaId(id)) enlace.sustituirPregunta(actual);
        return adminDto(actual);
    }
    public void delete(Long id, Actor actor) {
        Pregunta q = questions.findByIdAndArchivadaFalse(id).orElseThrow(() -> new QuestionNotFoundException(id));
        autorizar(q, actor);
        for (TestPregunta enlace : assignments.findByPreguntaId(id)) {
            Test test = enlace.getTest();
            assignments.delete(enlace);
            test.setCalificacionMaxima(test.getCalificacionMaxima().subtract(enlace.getPuntuacion()));
        }
        q.archivar();
    }
    private Pregunta autorizar(Pregunta pregunta, Actor actor) {
        if (!actor.puedeGestionar(pregunta.getPropietario())) {
            throw QuestionForbiddenException.pregunta(pregunta.getId());
        }
        return pregunta;
    }
    private Pregunta nueva(SaveQuestionRequestDto dto, Usuario propietario) {
        Pregunta q = new Pregunta(dto.enunciado(), dto.etiqueta(), dto.explicacion(), propietario);
        dto.respuestas().forEach(a -> q.agregarRespuesta(new Respuesta(a.texto(), a.esCorrecta())));
        return q;
    }
    public static QuestionAdminDto adminDto(Pregunta q) {
        return new QuestionAdminDto(q.getId(), q.getEnunciado(), q.getEtiqueta(), q.getExplicacion(),
                q.getRespuestas().stream().filter(Respuesta::isEsCorrecta).count() > 1,
                q.getRespuestas().stream().map(a -> new AnswerAdminDto(a.getId(), a.getTexto(), a.isEsCorrecta())).toList());
    }
    @Transactional(readOnly = true)
    public List<QuestionExamDto> exam(List<TestPregunta> enlaces) {
        return enlaces.stream().map(a -> {
            Pregunta q = a.getPregunta();
            return new QuestionExamDto(q.getId(), q.getEnunciado(), a.getPuntuacion(),
                    q.getRespuestas().stream().filter(Respuesta::isEsCorrecta).count() > 1,
                    q.getRespuestas().stream().map(r -> new AnswerExamDto(r.getId(), r.getTexto())).toList());
        }).toList();
    }
    public TestPreguntaDto asignacion(TestPregunta a) {
        return new TestPreguntaDto(adminDto(a.getPregunta()), a.getPuntuacion(), a.getOrden());
    }
}
