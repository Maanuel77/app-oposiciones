package com.salesianostriana.dam.app_oposiciones.tags.service;

import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.salesianostriana.dam.app_oposiciones.tags.dto.SaveTagRequestDto;
import com.salesianostriana.dam.app_oposiciones.tags.dto.TagDto;
import com.salesianostriana.dam.app_oposiciones.tags.dto.TagUsageDto;
import com.salesianostriana.dam.app_oposiciones.tags.entity.Etiqueta;
import com.salesianostriana.dam.app_oposiciones.tags.error.DuplicateTagNameException;
import com.salesianostriana.dam.app_oposiciones.tags.error.TagNotFoundException;
import com.salesianostriana.dam.app_oposiciones.tags.repository.TagRepository;

@Service
public class TagService {
    private final TagRepository repository;

    public TagService(TagRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<TagDto> findAll() {
        Map<Long, Long> usageByTagId = repository.countActiveTestUsageByTag().stream()
                .collect(Collectors.toMap(TagUsageDto::tagId, TagUsageDto::uso));
        return repository.findAllByOrderByNombreAsc().stream()
                .map(tag -> toDto(tag, usageByTagId.getOrDefault(tag.getId(), 0L)))
                .toList();
    }

    @Transactional
    public TagDto create(SaveTagRequestDto request) {
        String nombre = normalizeName(request.nombre());
        ensureNameAvailable(nombre, null);
        return save(new Etiqueta(nombre, normalizeColor(request.color())), nombre);
    }

    @Transactional
    public TagDto update(Long id, SaveTagRequestDto request) {
        Etiqueta tag = findEntity(id);
        String nombre = normalizeName(request.nombre());
        ensureNameAvailable(nombre, id);
        tag.setNombre(nombre);
        tag.setColor(normalizeColor(request.color()));
        return save(tag, nombre);
    }

    @Transactional
    public void delete(Long id) {
        findEntity(id);
        // La referencia solo existe en la tabla de unión; al borrar la etiqueta,
        // el test y sus intentos permanecen intactos (comportamiento del diseño Figma).
        repository.removeTagFromTests(id);
        repository.deleteById(id);
    }

    private Etiqueta findEntity(Long id) {
        return repository.findById(id).orElseThrow(() -> new TagNotFoundException(id));
    }

    private void ensureNameAvailable(String nombre, Long currentId) {
        boolean duplicate = currentId == null
                ? repository.existsByNombreIgnoreCase(nombre)
                : repository.existsByNombreIgnoreCaseAndIdNot(nombre, currentId);
        if (duplicate) {
            throw new DuplicateTagNameException(nombre);
        }
    }

    private TagDto save(Etiqueta tag, String nombre) {
        try {
            Etiqueta saved = repository.saveAndFlush(tag);
            long uso = repository.countActiveTestsByTagId(saved.getId());
            return toDto(saved, uso);
        } catch (DataIntegrityViolationException exception) {
            // Cubre una colisión de unicidad que ocurra entre la consulta y el guardado.
            throw new DuplicateTagNameException(nombre);
        }
    }

    private String normalizeName(String nombre) {
        return nombre.trim();
    }

    private String normalizeColor(String color) {
        return color.toUpperCase(Locale.ROOT);
    }

    private TagDto toDto(Etiqueta tag, long uso) {
        return new TagDto(tag.getId(), tag.getNombre(), tag.getColor(), uso);
    }
}
