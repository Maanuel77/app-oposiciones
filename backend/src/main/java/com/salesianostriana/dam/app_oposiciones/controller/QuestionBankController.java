package com.salesianostriana.dam.app_oposiciones.controller;

import com.salesianostriana.dam.app_oposiciones.dto.QuestionBankItemDto;
import com.salesianostriana.dam.app_oposiciones.questions.QuestionType;
import com.salesianostriana.dam.app_oposiciones.service.QuestionBankService;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PagedModel;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class QuestionBankController {
    private final QuestionBankService bank;

    public QuestionBankController(QuestionBankService bank) {
        this.bank = bank;
    }

    @GetMapping("/api/questions")
    public PagedModel<QuestionBankItemDto> list(
            @RequestParam(required = false) Long testId,
            @RequestParam(required = false) String texto,
            @RequestParam(required = false) QuestionType tipo,
            Pageable pageable) {
        return new PagedModel<>(bank.bank(testId, texto, tipo, pageable).map(QuestionBankItemDto::from));
    }
}
