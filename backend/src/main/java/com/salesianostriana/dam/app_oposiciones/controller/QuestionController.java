package com.salesianostriana.dam.app_oposiciones.controller;

import java.net.URI;
import java.util.List;

import com.salesianostriana.dam.app_oposiciones.dto.QuestionAdminDto;
import com.salesianostriana.dam.app_oposiciones.dto.QuestionExamDto;
import com.salesianostriana.dam.app_oposiciones.service.QuestionService;
import com.salesianostriana.dam.app_oposiciones.dto.SaveQuestionRequestDto;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
public class QuestionController {
    private final QuestionService service;

    public QuestionController(QuestionService service) {
        this.service = service;
    }

    @GetMapping("/api/tests/{testId}/questions/exam")
    public List<QuestionExamDto> exam(@PathVariable Long testId) {
        return service.exam(testId);
    }

    @GetMapping("/api/tests/{testId}/questions/admin")
    public List<QuestionAdminDto> admin(@PathVariable Long testId) {
        return service.admin(testId);
    }

    @PostMapping("/api/tests/{testId}/questions")
    public ResponseEntity<QuestionAdminDto> create(@PathVariable Long testId,
            @Valid @RequestBody SaveQuestionRequestDto dto) {
        var result = service.create(testId, dto);
        return ResponseEntity.created(URI.create("/api/questions/" + result.id())).body(result);
    }

    @PutMapping("/api/questions/{id}")
    public QuestionAdminDto update(@PathVariable Long id, @Valid @RequestBody SaveQuestionRequestDto dto) {
        return service.update(id, dto);
    }

    @DeleteMapping("/api/questions/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
