package com.salesianostriana.dam.app_oposiciones.service;

import java.util.List;
import java.math.BigDecimal;

import com.salesianostriana.dam.app_oposiciones.dto.AnswerAdminDto;
import com.salesianostriana.dam.app_oposiciones.dto.AnswerExamDto;
import com.salesianostriana.dam.app_oposiciones.dto.QuestionAdminDto;
import com.salesianostriana.dam.app_oposiciones.dto.QuestionExamDto;
import com.salesianostriana.dam.app_oposiciones.questions.Pregunta;
import com.salesianostriana.dam.app_oposiciones.questions.Respuesta;
import com.salesianostriana.dam.app_oposiciones.questions.error.InvalidQuestionConfigurationException;
import com.salesianostriana.dam.app_oposiciones.questions.error.QuestionNotFoundException;
import com.salesianostriana.dam.app_oposiciones.questions.error.TestNotFoundException;
import com.salesianostriana.dam.app_oposiciones.dto.SaveQuestionRequestDto;
import com.salesianostriana.dam.app_oposiciones.repository.PreguntaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.salesianostriana.dam.app_oposiciones.tests.Test;
import com.salesianostriana.dam.app_oposiciones.tests.TestRepository;

@Service
@Transactional
public class QuestionService {
        private final PreguntaRepository questions;
        private final TestRepository tests;

        public QuestionService(PreguntaRepository questions, TestRepository tests) {
                this.questions = questions;
                this.tests = tests;
        }

        @Transactional(readOnly = true)
        public List<QuestionExamDto> exam(Long testId) {
                tests.findByIdAndActivoTrue(testId).orElseThrow(() -> new TestNotFoundException(testId));
                return questions.findByTestIdAndArchivadaFalseOrderById(testId).stream().map(q -> new QuestionExamDto(
                                q.getId(),
                                q.getEnunciado(),
                                q.getPuntuacion(),
                                q.getRespuestas().stream().filter(Respuesta::isEsCorrecta).count() > 1,
                                q.getRespuestas().stream().map(a -> new AnswerExamDto(a.getId(), a.getTexto()))
                                                .toList()))
                                .toList();
        }

        @Transactional(readOnly = true)
        public List<QuestionAdminDto> admin(Long testId) {
                requireTest(testId);
                return questions.findByTestIdAndArchivadaFalseOrderById(testId).stream().map(this::adminDto).toList();
        }

        public QuestionAdminDto create(Long testId, SaveQuestionRequestDto dto) {
                Test test = requireTest(testId);
                validateConfiguration(dto);
                Pregunta q = new Pregunta(dto.enunciado(), dto.puntuacion(), dto.explicacion(), test);
                apply(q, dto);
                questions.saveAndFlush(q);
                return adminDto(q);
        }

        public QuestionAdminDto update(Long id, SaveQuestionRequestDto dto) {
                Pregunta anterior = questions.findByIdAndArchivadaFalse(id).orElseThrow(
                                () -> new QuestionNotFoundException(id));
                validateConfiguration(dto);
                anterior.archivar();
                Pregunta actual = new Pregunta(dto.enunciado(), dto.puntuacion(), dto.explicacion(), anterior.getTest());
                apply(actual, dto);
                questions.saveAndFlush(actual);
                return adminDto(actual);
        }

        public void delete(Long id) {
                Pregunta pregunta = questions.findByIdAndArchivadaFalse(id)
                                .orElseThrow(() -> new QuestionNotFoundException(id));
                pregunta.archivar();
        }

        private Test requireTest(Long id) {
                return tests.findById(id).orElseThrow(() -> new TestNotFoundException(id));
        }

        private void validateConfiguration(SaveQuestionRequestDto dto) {
                if (dto == null || dto.puntuacion() == null
                                || dto.puntuacion().compareTo(new BigDecimal("0.1")) < 0
                                || dto.respuestas() == null || dto.respuestas().size() < 2
                                || dto.respuestas().stream().anyMatch(a -> a == null)
                                || dto.respuestas().stream().noneMatch(a -> a.esCorrecta())) {
                        throw new InvalidQuestionConfigurationException(
                                        "La pregunta requiere una puntuación mínima de 0,1, dos opciones y al menos una correcta.");
                }
        }

        private void apply(Pregunta q, SaveQuestionRequestDto d) {
                q.setEnunciado(d.enunciado());
                q.setPuntuacion(d.puntuacion());
                q.setExplicacion(d.explicacion());
                d.respuestas().forEach(a -> q.agregarRespuesta(new Respuesta(a.texto(), a.esCorrecta())));
        }

        private QuestionAdminDto adminDto(Pregunta q) {
                return new QuestionAdminDto(q.getId(), q.getTest().getId(), q.getEnunciado(), q.getPuntuacion(),
                                q.getExplicacion(),
                                q.getRespuestas().stream().filter(Respuesta::isEsCorrecta).count() > 1,
                                q.getRespuestas().stream()
                                                .map(a -> new AnswerAdminDto(a.getId(), a.getTexto(), a.isEsCorrecta()))
                                                .toList());
        }
}
