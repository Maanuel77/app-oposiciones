package com.salesianostriana.dam.app_oposiciones.service;

import java.util.List;

import com.salesianostriana.dam.app_oposiciones.dto.AnswerAdminDto;
import com.salesianostriana.dam.app_oposiciones.dto.AnswerExamDto;
import com.salesianostriana.dam.app_oposiciones.dto.QuestionAdminDto;
import com.salesianostriana.dam.app_oposiciones.dto.QuestionExamDto;
import com.salesianostriana.dam.app_oposiciones.questions.Pregunta;
import com.salesianostriana.dam.app_oposiciones.questions.Respuesta;
import com.salesianostriana.dam.app_oposiciones.dto.SaveQuestionRequestDto;
import com.salesianostriana.dam.app_oposiciones.repository.PreguntaRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import com.salesianostriana.dam.app_oposiciones.tests.Test;
import com.salesianostriana.dam.app_oposiciones.tests.TestRepository;

@Service
@Transactional
public class QuestionService {
 private final PreguntaRepository questions; private final TestRepository tests;
 public QuestionService(PreguntaRepository questions, TestRepository tests) { this.questions=questions; this.tests=tests; }
 @Transactional(readOnly=true) public List<QuestionExamDto> exam(Long testId) { return questions.findByTestIdOrderById(testId).stream().map(q -> new QuestionExamDto(q.getId(),q.getEnunciado(),q.getPuntuacion(),q.getRespuestas().stream().filter(Respuesta::isEsCorrecta).count()>1,q.getRespuestas().stream().map(a->new AnswerExamDto(a.getId(),a.getTexto())).toList())).toList(); }
 @Transactional(readOnly=true) public List<QuestionAdminDto> admin(Long testId) { return questions.findByTestIdOrderById(testId).stream().map(this::adminDto).toList(); }
 public QuestionAdminDto create(Long testId, SaveQuestionRequestDto dto) { Test test=tests.findById(testId).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Test no encontrado")); Pregunta q=new Pregunta(dto.enunciado(),dto.puntuacion(),dto.explicacion(),test); apply(q,dto); return adminDto(questions.save(q)); }
 public QuestionAdminDto update(Long id, SaveQuestionRequestDto dto) { Pregunta q=questions.findWithRespuestasById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Pregunta no encontrada")); q.getRespuestas().clear(); apply(q,dto); return adminDto(q); }
 public void delete(Long id) { if(!questions.existsById(id)) throw new ResponseStatusException(HttpStatus.NOT_FOUND,"Pregunta no encontrada"); questions.deleteById(id); }
 private void apply(Pregunta q, SaveQuestionRequestDto d) { q.setEnunciado(d.enunciado()); q.setPuntuacion(d.puntuacion()); q.setExplicacion(d.explicacion()); d.respuestas().forEach(a->q.agregarRespuesta(new Respuesta(a.texto(),a.esCorrecta()))); }
 private QuestionAdminDto adminDto(Pregunta q) { return new QuestionAdminDto(q.getId(),q.getTest().getId(),q.getEnunciado(),q.getPuntuacion(),q.getExplicacion(),q.getRespuestas().stream().filter(Respuesta::isEsCorrecta).count()>1,q.getRespuestas().stream().map(a->new AnswerAdminDto(a.getId(),a.getTexto(),a.isEsCorrecta())).toList()); }
}
