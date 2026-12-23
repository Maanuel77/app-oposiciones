package com.salesianostriana.dam.app_oposiciones.controller;
import com.salesianostriana.dam.app_oposiciones.service.Actor;
import org.springframework.security.core.Authentication;
import com.salesianostriana.dam.app_oposiciones.dto.*;
import com.salesianostriana.dam.app_oposiciones.service.QuestionService;
import com.salesianostriana.dam.app_oposiciones.users.UsuarioRepository;
import jakarta.validation.Valid;
import java.net.URI;
import java.security.Principal;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
public class QuestionController {
    private final QuestionService service;
    private final UsuarioRepository users;
    public QuestionController(QuestionService service, UsuarioRepository users) {
        this.service = service;
        this.users = users;
    }
    @PostMapping({"/api/preguntas", "/api/questions"})
    public ResponseEntity<QuestionAdminDto> create(Principal principal, @Valid @RequestBody SaveQuestionRequestDto dto) {
        var owner = users.findByEmail(principal.getName()).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        var result = service.create(dto, owner);
        return ResponseEntity.created(URI.create("/api/preguntas/" + result.id())).body(result);
    }
    @GetMapping({"/api/preguntas/{id}", "/api/questions/{id}"})
    public QuestionAdminDto get(@PathVariable Long id, Authentication authentication) {
        return service.get(id, Actor.de(authentication));
    }
    @PutMapping({"/api/preguntas/{id}", "/api/questions/{id}"})
    public QuestionAdminDto update(@PathVariable Long id, @Valid @RequestBody SaveQuestionRequestDto dto,
            Authentication authentication) {
        return service.update(id, dto, Actor.de(authentication));
    }
    @DeleteMapping({"/api/preguntas/{id}", "/api/questions/{id}"})
    public ResponseEntity<Void> delete(@PathVariable Long id, Authentication authentication) {
        service.delete(id, Actor.de(authentication));
        return ResponseEntity.noContent().build();
    }
}
