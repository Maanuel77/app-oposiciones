package com.salesianostriana.dam.app_oposiciones.controller;
import com.salesianostriana.dam.app_oposiciones.service.Actor;
import org.springframework.security.core.Authentication;
import com.salesianostriana.dam.app_oposiciones.dto.*;
import com.salesianostriana.dam.app_oposiciones.tests.AsignacionPreguntasService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.server.ResponseStatusException;
import com.salesianostriana.dam.app_oposiciones.tests.TestNotFoundException;
import com.salesianostriana.dam.app_oposiciones.questions.error.QuestionNotFoundException;
import org.springframework.web.bind.annotation.*;

@RestController
public class TestQuestionController {
    private final AsignacionPreguntasService service;
    public TestQuestionController(AsignacionPreguntasService service) { this.service = service; }
    @GetMapping({"/api/tests/{testId}/preguntas", "/api/tests/{testId}/questions/admin"})
    public List<TestPreguntaDto> listar(@PathVariable Long testId, Authentication authentication) {
        return service.listar(testId, Actor.de(authentication));
    }
    @GetMapping("/api/tests/{testId}/questions/exam")
    public List<QuestionExamDto> exam(@PathVariable Long testId) { return service.examen(testId); }
    @PostMapping("/api/tests/{testId}/preguntas")
    public List<TestPreguntaDto> asignar(@PathVariable Long testId, @Valid @RequestBody AsignarPreguntaDto dto,
            Authentication authentication) {
        return service.asignar(testId, List.of(dto), Actor.de(authentication));
    }
    @PostMapping(value="/api/tests/{testId}/preguntas/lote")
    public List<TestPreguntaDto> lote(@PathVariable Long testId, @Valid @RequestBody
            @NotEmpty List<@NotNull @Valid AsignarPreguntaDto> dto, Authentication authentication) {
        return service.asignar(testId, dto, Actor.de(authentication));
    }
    @PutMapping("/api/tests/{testId}/preguntas/{preguntaId}")
    public TestPreguntaDto editar(@PathVariable Long testId, @PathVariable Long preguntaId,
            @Valid @RequestBody EditarAsignacionDto dto, Authentication authentication) {
        return service.editar(testId, preguntaId, dto, Actor.de(authentication));
    }
    @DeleteMapping("/api/tests/{testId}/preguntas/{preguntaId}")
    public ResponseEntity<Void> quitar(@PathVariable Long testId, @PathVariable Long preguntaId,
            Authentication authentication) {
        service.quitar(testId, preguntaId, Actor.de(authentication));
        return ResponseEntity.noContent().build();
    }
    @ExceptionHandler({TestNotFoundException.class, QuestionNotFoundException.class})
    public ProblemDetail missing(RuntimeException exception) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, exception.getMessage());
    }
    @ExceptionHandler(ResponseStatusException.class)
    public ProblemDetail status(ResponseStatusException exception) {
        return ProblemDetail.forStatusAndDetail(exception.getStatusCode(), exception.getReason());
    }
}
