package com.salesianostriana.dam.app_oposiciones.controller;
import com.salesianostriana.dam.app_oposiciones.service.Actor;
import org.springframework.security.core.Authentication;
import com.salesianostriana.dam.app_oposiciones.dto.QuestionBankItemDto;
import com.salesianostriana.dam.app_oposiciones.questions.EtiquetaPregunta;
import com.salesianostriana.dam.app_oposiciones.service.QuestionBankService;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PagedModel;
import org.springframework.web.bind.annotation.*;

@RestController
public class QuestionBankController {
    private final QuestionBankService bank;
    public QuestionBankController(QuestionBankService bank) { this.bank = bank; }
    @GetMapping({"/api/preguntas", "/api/questions"})
    public PagedModel<QuestionBankItemDto> list(@RequestParam(required = false) String texto,
            @RequestParam(required = false) EtiquetaPregunta etiqueta,
            @RequestParam(defaultValue = "false") boolean sinAsignar, Pageable pageable,
            Authentication authentication) {
        return new PagedModel<>(bank.bank(texto, etiqueta, sinAsignar, pageable, Actor.de(authentication)).map(QuestionBankItemDto::from));
    }
}
