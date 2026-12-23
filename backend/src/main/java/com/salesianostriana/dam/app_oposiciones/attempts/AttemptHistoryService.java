package com.salesianostriana.dam.app_oposiciones.attempts;

import com.salesianostriana.dam.app_oposiciones.attempts.dto.AttemptHistoryAdminDto;
import com.salesianostriana.dam.app_oposiciones.attempts.dto.AttemptHistoryDto;
import com.salesianostriana.dam.app_oposiciones.users.Usuario;
import com.salesianostriana.dam.app_oposiciones.users.UsuarioRepository;
import com.salesianostriana.dam.app_oposiciones.tests.TestVersion;
import com.salesianostriana.dam.app_oposiciones.tests.TestVersionRepository;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

/** Historial paginado de intentos (issue #19): el propio (USER/ADMIN) y el global (solo ADMIN). */
@Service
public class AttemptHistoryService {

    /** Zona con la que se interpretan los días de {@code fechaDesde}/{@code fechaHasta} (zona del proyecto). */
    static final ZoneId ZONA = ZoneId.of("Europe/Madrid");
    private static final BigDecimal NOTA_MIN = BigDecimal.ZERO;
    private static final BigDecimal NOTA_MAX = BigDecimal.TEN;

    private final AttemptHistoryRepository history;
    private final UsuarioRepository usuarios;
    private final TestVersionRepository versions;
    private final int defaultPageSize;
    private final int maxPageSize;

    public AttemptHistoryService(AttemptHistoryRepository history,
                                 UsuarioRepository usuarios,
                                 TestVersionRepository versions,
                                 @Value("${app.pagination.default-page-size:10}") int defaultPageSize,
                                 @Value("${app.pagination.max-page-size:100}") int maxPageSize) {
        this.history = history;
        this.usuarios = usuarios;
        this.versions = versions;
        this.defaultPageSize = defaultPageSize;
        this.maxPageSize = maxPageSize;
    }

    /** Intentos del usuario autenticado. El usuario sale del token, nunca de un parámetro (D-02). */
    @Transactional(readOnly = true)
    public Page<AttemptHistoryDto> mine(String emailUsuario, AttemptHistoryFilter filter, Pageable requested) {
        Usuario usuario = usuarios.findByEmail(emailUsuario)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Usuario no encontrado"));
        return page(filter.withUsuarioId(usuario.getId()), requested, AttemptHistoryDto::from);
    }

    /** Intentos de todos los alumnos. La autorización (ADMIN) la exigen SecurityConfig y el controlador. */
    @Transactional(readOnly = true)
    public Page<AttemptHistoryAdminDto> all(AttemptHistoryFilter filter, Pageable requested) {
        return page(filter, requested, AttemptHistoryAdminDto::from);
    }

    private <T> Page<T> page(AttemptHistoryFilter f, Pageable requested, Function<RealizacionTest, T> mapper) {
        validate(f);
        Pageable pageable = PageRequest.of(
                requested.isPaged() ? requested.getPageNumber() : 0,
                requested.isPaged() ? Math.min(requested.getPageSize(), maxPageSize) : defaultPageSize);

        // Los días son naturales en ZONA: [desde 00:00, hasta+1 00:00). Los centinelas no se usan si la bandera es false.
        Instant desde = f.fechaDesde() == null ? Instant.EPOCH : f.fechaDesde().atStartOfDay(ZONA).toInstant();
        Instant hasta = f.fechaHasta() == null ? Instant.EPOCH : f.fechaHasta().plusDays(1).atStartOfDay(ZONA).toInstant();

        Page<Long> ids = history.findHistoryIds(
                f.usuarioId() != null, f.usuarioId() == null ? -1L : f.usuarioId(),
                f.testId() != null, f.testId() == null ? -1L : f.testId(),
                f.fechaDesde() != null, desde,
                f.fechaHasta() != null, hasta,
                f.notaMinima() != null, f.notaMinima() == null ? NOTA_MIN : f.notaMinima(),
                f.notaMaxima() != null, f.notaMaxima() == null ? NOTA_MAX : f.notaMaxima(),
                pageable);
        if (ids.isEmpty()) {
            return new PageImpl<>(List.of(), pageable, ids.getTotalElements());
        }

        // Segunda consulta: solo las filas de la página, con test, etiquetas y alumno en un único SELECT.
        Map<Long, RealizacionTest> porId = history.findHistoryWithRelations(ids.getContent()).stream()
                .collect(Collectors.toMap(RealizacionTest::getId, Function.identity()));
        var versionIds = porId.values().stream().map(RealizacionTest::getVersion).filter(Objects::nonNull)
                .map(TestVersion::getId).distinct().toList();
        if (!versionIds.isEmpty()) versions.findAllByIdIn(versionIds);
        List<T> content = ids.getContent().stream()
                .map(porId::get)
                .filter(Objects::nonNull)
                .map(mapper)
                .toList();
        return new PageImpl<>(content, pageable, ids.getTotalElements());
    }

    /** Rangos incoherentes: 400 Problem Details. Un filtro inválido no se corrige ni se ignora en silencio. */
    private static void validate(AttemptHistoryFilter f) {
        if (f.fechaDesde() != null && f.fechaHasta() != null && f.fechaDesde().isAfter(f.fechaHasta())) {
            throw badRequest("fechaDesde no puede ser posterior a fechaHasta.");
        }
        checkNota("notaMinima", f.notaMinima());
        checkNota("notaMaxima", f.notaMaxima());
        if (f.notaMinima() != null && f.notaMaxima() != null && f.notaMinima().compareTo(f.notaMaxima()) > 0) {
            throw badRequest("notaMinima no puede ser mayor que notaMaxima.");
        }
    }

    private static void checkNota(String nombre, BigDecimal nota) {
        if (nota != null && (nota.compareTo(NOTA_MIN) < 0 || nota.compareTo(NOTA_MAX) > 0)) {
            throw badRequest(nombre + " debe estar entre 0 y 10.");
        }
    }

    private static ResponseStatusException badRequest(String detail) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, detail);
    }
}
