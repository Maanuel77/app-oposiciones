package com.salesianostriana.dam.app_oposiciones.tests;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import com.salesianostriana.dam.app_oposiciones.attempts.RealizacionTest;
import com.salesianostriana.dam.app_oposiciones.attempts.RealizacionTestRepository;
import com.salesianostriana.dam.app_oposiciones.tags.entity.Etiqueta;
import com.salesianostriana.dam.app_oposiciones.tags.repository.TagRepository;
import com.salesianostriana.dam.app_oposiciones.users.Usuario;
import com.salesianostriana.dam.app_oposiciones.users.UsuarioRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TestManagementService {
    private final TestRepository tests;
    private final TestVersionRepository versions;
    private final TagRepository tags;
    private final UsuarioRepository users;
    private final RealizacionTestRepository attempts;
    private final TestCatalogService catalog;

    public TestManagementService(TestRepository tests, TestVersionRepository versions, TagRepository tags,
                                 UsuarioRepository users, RealizacionTestRepository attempts,
                                 TestCatalogService catalog) {
        this.tests = tests;
        this.versions = versions;
        this.tags = tags;
        this.users = users;
        this.attempts = attempts;
        this.catalog = catalog;
    }

    @Transactional
    public TestSummaryDto create(SaveTestRequestDto request, String actorEmail) {
        Usuario creator = users.findByEmail(actorEmail)
                .orElseThrow(() -> new TestForbiddenException());
        List<Etiqueta> selectedTags = findTags(request.etiquetas());
        Test test = new Test(normalizeName(request.nombre()), normalizeDescription(request.descripcion()),
                request.tiempoLimiteMinutos());
        test.setUsuario(creator);
        test.setActivo(request.activo() == null || request.activo());
        test.setEtiquetas(new java.util.LinkedHashSet<>(selectedTags));
        Test saved = tests.saveAndFlush(test);
        versions.save(new TestVersion(saved, 1, saved.getNombre(), saved.getDescripcion(),
                saved.getTiempoLimiteMinutos(), selectedTags));
        return catalog.managementSummary(saved);
    }

    @Transactional
    public TestSummaryDto update(Long id, SaveTestRequestDto request, String actorEmail, boolean admin) {
        Test test = tests.findForManagementById(id).orElseThrow(() -> new TestNotFoundException(id));
        authorize(test, actorEmail, admin);
        List<Etiqueta> selectedTags = findTags(request.etiquetas());

        int previousVersionNumber = test.getVersionActual();
        TestVersion previousVersion = versions.findByTest_IdAndNumero(test.getId(), previousVersionNumber)
                .orElseGet(() -> versions.saveAndFlush(snapshot(test, previousVersionNumber)));
        if (attempts.existsByTest_Id(id)) {
            // Intents created before version snapshots were introduced retain the last known metadata.
            for (RealizacionTest attempt : attempts.findAllByTest_IdAndVersionIsNull(id)) {
                attempt.setVersion(previousVersion);
            }
        }

        test.setNombre(normalizeName(request.nombre()));
        test.setDescripcion(normalizeDescription(request.descripcion()));
        test.setTiempoLimiteMinutos(request.tiempoLimiteMinutos());
        test.setEtiquetas(new java.util.LinkedHashSet<>(selectedTags));
        if (request.activo() != null) test.setActivo(request.activo());
        test.setVersionActual(previousVersionNumber + 1);
        versions.save(new TestVersion(test, test.getVersionActual(), test.getNombre(),
                test.getDescripcion(), test.getTiempoLimiteMinutos(), selectedTags));
        return catalog.managementSummary(test);
    }

    @Transactional(readOnly = true)
    public TestSummaryDto summary(Long id, String actorEmail, boolean admin) {
        Test test = tests.findForManagementById(id).orElseThrow(() -> new TestNotFoundException(id));
        authorize(test, actorEmail, admin);
        return catalog.managementSummary(test);
    }

    @Transactional(readOnly = true)
    public TestManagementInfoDto managementInfo(Long id, String actorEmail, boolean admin) {
        Test test = tests.findForManagementById(id).orElseThrow(() -> new TestNotFoundException(id));
        authorize(test, actorEmail, admin);
        var points = tests.sumActiveQuestionPoints(id);
        return new TestManagementInfoDto(tests.countAttempts(id),
                points == null ? java.math.BigDecimal.ZERO : points, test.getFechaCreacion());
    }

    @Transactional(readOnly = true)
    public ManagedTestSummaryDto managedView(Long id, String actorEmail, boolean admin) {
        Test test = tests.findForManagementById(id).orElseThrow(() -> new TestNotFoundException(id));
        authorize(test, actorEmail, admin);
        var points = tests.sumActiveQuestionPoints(id);
        var info = new TestManagementInfoDto(tests.countAttempts(id),
                points == null ? java.math.BigDecimal.ZERO : points, test.getFechaCreacion());
        return ManagedTestSummaryDto.from(catalog.managementSummary(test), info);
    }

    @Transactional
    public void delete(Long id, String actorEmail, boolean admin) {
        Test test = tests.findForManagementById(id).orElseThrow(() -> new TestNotFoundException(id));
        authorize(test, actorEmail, admin);
        if (attempts.existsByTest_Id(id)) {
            test.setActivo(false);
            return;
        }
        // Test.questions cascades removal; Pregunta.answers already cascades to its responses.
        tests.delete(test);
    }

    private void authorize(Test test, String actorEmail, boolean admin) {
        if (admin) return;
        if (test.getUsuario() == null || !test.getUsuario().getEmail().equalsIgnoreCase(actorEmail)) {
            throw new TestForbiddenException();
        }
    }

    private List<Etiqueta> findTags(List<Long> requestedIds) {
        Map<Long, Etiqueta> found = new LinkedHashMap<>();
        tags.findAllById(requestedIds).forEach(tag -> found.put(tag.getId(), tag));
        List<Long> missing = requestedIds.stream().distinct().filter(id -> !found.containsKey(id)).toList();
        if (!missing.isEmpty()) throw new TestTagsNotFoundException(missing);
        return requestedIds.stream().distinct().map(found::get).toList();
    }

    private TestVersion snapshot(Test test, int number) {
        return new TestVersion(test, number, test.getNombre(), test.getDescripcion(),
                test.getTiempoLimiteMinutos(), new ArrayList<>(test.getEtiquetas()));
    }

    private String normalizeName(String nombre) {
        return nombre.trim();
    }

    private String normalizeDescription(String descripcion) {
        return descripcion == null || descripcion.isBlank() ? null : descripcion.trim();
    }
}
