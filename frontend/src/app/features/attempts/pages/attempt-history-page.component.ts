import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { EMPTY, Subject, catchError, debounceTime, map, switchMap, tap } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ProblemDetail } from '../../../core/models/problem-detail.model';
import { AuthService } from '../../auth/auth.service';
import { TestCatalogService } from '../../tests/test-catalog.service';
import { attemptDetailLink } from '../attempt-routes';
import {
  AttemptHistoryAdminItem,
  AttemptHistoryItem,
  AttemptHistoryPage,
  AttemptHistoryQuery,
  AttemptHistoryScope,
  EMPTY_HISTORY_QUERY,
} from '../models/attempt-history.model';
import { AttemptHistoryService } from '../services/attempt-history.service';
import { HISTORY_FILTER_ERRORS, historyFiltersValidator } from '../validators/history-filters.validator';
import { esAprobado, formatDuracion, formatFechaHora, formatNota, formatPuntos } from './attempt-review.helpers';

/** Tests que se ofrecen en el desplegable: es el máximo que sirve GET /api/tests (max-page-size del backend). */
export const TEST_SELECTOR_SIZE = 100;

/**
 * Historial paginado de intentos (issue #19). Una sola pantalla con dos vistas según `data.scope` de la ruta:
 * `me` (historial propio) o `admin` (global, con la columna Alumno). La API autoriza de nuevo: si un USER
 * llegase a `admin`, el servidor respondería 403 y aquí se mostraría como error, pero además la pantalla
 * degrada a `me` para no pedir lo que no puede ver.
 */
@Component({
  selector: 'app-attempt-history-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './attempt-history-page.component.html',
  styleUrl: './attempt-history-page.component.css',
})
export class AttemptHistoryPageComponent {
  private readonly history = inject(AttemptHistoryService);
  private readonly testCatalog = inject(TestCatalogService);
  private readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  readonly errors = HISTORY_FILTER_ERRORS;
  readonly detailLink = attemptDetailLink;
  readonly formatNota = formatNota;
  readonly formatPuntos = formatPuntos;
  readonly esAprobado = esAprobado;
  readonly formatDuracion = formatDuracion;
  readonly formatFecha = (iso: string) => formatFechaHora(iso);

  /** `admin` solo si la ruta lo pide Y la sesión es ADMIN; en cualquier otro caso, el historial propio. */
  readonly scope: AttemptHistoryScope =
    this.route.snapshot.data['scope'] === 'admin' && this.auth.isAdmin() ? 'admin' : 'me';
  readonly isAdminView = this.scope === 'admin';

  readonly filters = new FormGroup(
    {
      testId: new FormControl<number | null>(null),
      fechaDesde: new FormControl<string | null>(null),
      fechaHasta: new FormControl<string | null>(null),
      notaMinima: new FormControl<number | null>(null, [Validators.min(0), Validators.max(10)]),
      notaMaxima: new FormControl<number | null>(null, [Validators.min(0), Validators.max(10)]),
    },
    { validators: historyFiltersValidator },
  );

  readonly rows = signal<(AttemptHistoryItem | AttemptHistoryAdminItem)[]>([]);
  readonly pageInfo = signal<AttemptHistoryPage['page'] | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly tests = signal<{ id: number; nombre: string }[]>([]);
  readonly testsError = signal(false);
  /** Consulta aplicada en la última petición; decide entre «sin intentos» y «sin resultados con estos filtros». */
  private readonly applied = signal<AttemptHistoryQuery>(EMPTY_HISTORY_QUERY);
  readonly hasActiveFilters = computed(() => Object.values(this.applied()).some((v) => v !== null));

  readonly visiblePages = computed(() => {
    const info = this.pageInfo();
    if (!info) return [];
    const start = Math.max(0, Math.min(info.number - 2, info.totalPages - 5));
    return Array.from({ length: Math.min(5, info.totalPages) }, (_, i) => start + i);
  });
  readonly range = computed(() => {
    const info = this.pageInfo();
    if (!info || !this.rows().length) return null;
    const from = info.number * info.size + 1;
    return { from, to: from + this.rows().length - 1, total: info.totalElements };
  });

  /** Cada orden de carga lleva el número de página pedido; `switchMap` descarta respuestas ya obsoletas. */
  private readonly load$ = new Subject<number>();

  constructor() {
    this.loadTests();

    this.load$
      .pipe(
        tap(() => {
          this.loading.set(true);
          this.error.set(null);
        }),
        switchMap((page) => {
          const query = this.currentQuery();
          this.applied.set(query);
          return this.history.list(this.scope, query, page, environment.defaultPageSize).pipe(
            catchError((response: HttpErrorResponse) => {
              this.error.set(problemMessage(response));
              this.loading.set(false);
              return EMPTY;
            }),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((result) => {
        this.rows.set(result.content);
        this.pageInfo.set(result.page);
        this.loading.set(false);
      });

    // Filtros reactivos: cualquier cambio válido recarga desde la primera página; uno inválido no llama a la API.
    this.filters.valueChanges
      .pipe(
        debounceTime(300),
        map(() => this.filters.valid),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((valid) => {
        if (valid) this.load$.next(0);
      });

    this.load$.next(0);
  }

  goToPage(index: number): void {
    const info = this.pageInfo();
    if (!info || index < 0 || index >= info.totalPages || index === info.number) return;
    this.load$.next(index);
  }

  retry(): void {
    this.load$.next(this.pageInfo()?.number ?? 0);
  }

  clearFilters(): void {
    this.filters.reset({ testId: null, fechaDesde: null, fechaHasta: null, notaMinima: null, notaMaxima: null },
      { emitEvent: false });
    this.load$.next(0);
  }

  /** Alumno solo existe en la vista ADMIN; el tipo base no lo tiene. */
  alumno(row: AttemptHistoryItem | AttemptHistoryAdminItem): AttemptHistoryAdminItem | null {
    return 'usuarioNombre' in row ? row : null;
  }

  tagNames(row: AttemptHistoryItem): string {
    return row.etiquetas.map((tag) => tag.nombre).join(' · ');
  }

  /** Normaliza el formulario: cadenas vacías y NaN → null; nada que el servidor pudiera ignorar. */
  private currentQuery(): AttemptHistoryQuery {
    const v = this.filters.getRawValue();
    const num = (x: unknown): number | null => (x === null || x === '' || x === undefined || Number.isNaN(Number(x)) ? null : Number(x));
    return {
      testId: num(v.testId),
      fechaDesde: v.fechaDesde || null,
      fechaHasta: v.fechaHasta || null,
      notaMinima: num(v.notaMinima),
      notaMaxima: num(v.notaMaxima),
    };
  }

  private loadTests(): void {
    this.testCatalog
      .catalog('', [], 0, TEST_SELECTOR_SIZE)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (page) => this.tests.set(page.content.map((t) => ({ id: t.id, nombre: t.nombre }))),
        // El historial sigue funcionando sin el desplegable: solo se avisa de que no hay opciones.
        error: () => this.testsError.set(true),
      });
  }
}

function problemMessage(response: HttpErrorResponse): string {
  const problem = response.error as ProblemDetail | null;
  if (response.status === 403) return 'No tienes permiso para ver este historial.';
  return problem?.detail || problem?.title || 'No se pudo cargar el historial. Inténtalo de nuevo.';
}
