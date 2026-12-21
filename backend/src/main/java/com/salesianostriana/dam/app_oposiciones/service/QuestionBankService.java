package com.salesianostriana.dam.app_oposiciones.service;

import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import com.salesianostriana.dam.app_oposiciones.dto.AnswerAdminDto;
import com.salesianostriana.dam.app_oposiciones.dto.QuestionAdminDto;
import com.salesianostriana.dam.app_oposiciones.questions.Pregunta;
import com.salesianostriana.dam.app_oposiciones.questions.Respuesta;
import com.salesianostriana.dam.app_oposiciones.questions.QuestionType;
import com.salesianostriana.dam.app_oposiciones.repository.PreguntaRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class QuestionBankService {
    private final PreguntaRepository questions;
    private final int defaultSize;
    private final int maxSize;

    public QuestionBankService(PreguntaRepository questions,
            @Value("${app.pagination.default-page-size:10}") int defaultSize,
            @Value("${app.pagination.max-page-size:100}") int maxSize) {
        this.questions = questions;
        this.defaultSize = defaultSize;
        this.maxSize = maxSize;
    }

    @Transactional(readOnly = true)
    public Page<QuestionAdminDto> bank(Long testId, String text, QuestionType type, Pageable requested) {
        int size = requested.isPaged() ? Math.min(requested.getPageSize(), maxSize) : defaultSize;
        Pageable page = PageRequest.of(requested.isPaged() ? requested.getPageNumber() : 0,
                size, Sort.by(Sort.Direction.DESC, "id"));
        Page<Long> ids = questions.findBankIds(testId, text == null ? "" : text.trim(),
                type == null ? "" : type.name(), page);
        if (ids.isEmpty()) return new PageImpl<>(List.of(), page, ids.getTotalElements());

        Map<Long, Pregunta> entries = questions.findBankEntries(ids.getContent()).stream()
                .collect(Collectors.toMap(Pregunta::getId, Function.identity()));
        List<QuestionAdminDto> content = ids.getContent().stream().map(entries::get)
                .filter(java.util.Objects::nonNull).map(this::toDto).toList();
        return new PageImpl<>(content, page, ids.getTotalElements());
    }

    private QuestionAdminDto toDto(Pregunta q) {
        return new QuestionAdminDto(q.getId(), q.getTest().getId(), q.getEnunciado(), q.getPuntuacion(),
                q.getExplicacion(), q.getRespuestas().stream().filter(Respuesta::isEsCorrecta).count() > 1,
                q.getRespuestas().stream().map(a -> new AnswerAdminDto(a.getId(), a.getTexto(), a.isEsCorrecta()))
                        .toList());
    }
}
