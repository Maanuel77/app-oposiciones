import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Observable, catchError, map, of, switchMap, tap } from 'rxjs';
import { AttemptResultDetail } from '../models/attempt.model';
import { AttemptService } from '../services/attempt.service';
import { AttemptReviewPageComponent } from './attempt-review-page.component';

/** Por qué no se pudo mostrar el intento. El 401 no llega aquí: el interceptor JWT cierra la sesión y va al login. */
export type AttemptLoadError = 'invalid' | 'forbidden' | 'notFound' | 'generic';

const ERROR_TEXT: Record<AttemptLoadError, { title: string; message: string }> = {
  invalid: { title: 'Enlace no válido', message: 'El identificador del intento no es válido.' },
  forbidden: { title: 'Sin permiso', message: 'Este intento pertenece a otro usuario. Solo puede verlo su dueño.' },
  notFound: { title: 'Intento no encontrado', message: 'No existe ningún intento con ese identificador.' },
  generic: { title: 'No se pudo cargar la corrección', message: 'Ha ocurrido un error al consultar el intento. Inténtalo de nuevo.' },
};

/**
 * Corrección de un intento ya entregado (issue #18): `/attempts/:id`. Carga GET /api/attempts/{id} y se lo pasa
 * a la pantalla de presentación. La API decide quién puede verlo (su dueño o un ADMIN); aquí solo se muestra el
 * resultado. Los Problem Details los notifica además el interceptor compartido.
 */
@Component({
  selector: 'app-attempt-detail-page',
  standalone: true,
  imports: [AttemptReviewPageComponent, RouterLink],
  template: `
    @if (loading()) {
      <p class="state" role="status">Cargando la corrección…</p>
    } @else if (error(); as reason) {
      <section class="state error" role="alert">
        <h1>{{ errorText(reason).title }}</h1>
        <p>{{ errorText(reason).message }}</p>
        <p class="actions">
          @if (reason === 'generic') {
            <button type="button" (click)="reload()">Reintentar</button>
          }
          <a routerLink="/tests">Ir al catálogo de tests</a>
        </p>
      </section>
    } @else if (result(); as r) {
      <app-attempt-review-page [result]="r" />
    }
  `,
  styles: `
    :host { display: block; }
    .state { max-width: 36rem; margin: 3rem auto; padding: 0 1rem; text-align: center; color: #59677a; }
    .state.error h1 { font-size: 1.35rem; color: #b02a37; }
    .actions { display: flex; gap: 1rem; justify-content: center; align-items: center; }
    .actions button { padding: .45rem 1rem; border: 1px solid #285d98; border-radius: .5rem; background: #285d98; color: #fff; }
    .actions a { color: #285d98; }
  `,
})
export class AttemptDetailPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly attempts = inject(AttemptService);
  private readonly destroyRef = inject(DestroyRef);

  readonly loading = signal(true);
  readonly error = signal<AttemptLoadError | null>(null);
  readonly result = signal<AttemptResultDetail | null>(null);

  /** Id actual de la ruta, para «Reintentar». */
  private attemptId = 0;

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        map((params) => Number(params.get('id'))),
        tap((id) => {
          this.attemptId = id;
          this.loading.set(true);
          this.error.set(null);
          this.result.set(null);
        }),
        switchMap((id) => this.load(id)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((outcome) => this.show(outcome));
  }

  errorText(reason: AttemptLoadError): { title: string; message: string } {
    return ERROR_TEXT[reason];
  }

  reload(): void {
    this.loading.set(true);
    this.error.set(null);
    this.load(this.attemptId).pipe(takeUntilDestroyed(this.destroyRef)).subscribe((outcome) => this.show(outcome));
  }

  private show(outcome: { result: AttemptResultDetail } | { error: AttemptLoadError }): void {
    this.loading.set(false);
    if ('error' in outcome) this.error.set(outcome.error);
    else this.result.set(outcome.result);
  }

  private load(id: number): Observable<{ result: AttemptResultDetail } | { error: AttemptLoadError }> {
    if (!Number.isInteger(id) || id <= 0) return of({ error: 'invalid' });
    return this.attempts.getById(id).pipe(
      map((result) => ({ result })),
      catchError((response: unknown) => of({ error: this.classify(response) })),
    );
  }

  private classify(response: unknown): AttemptLoadError {
    const status = response instanceof HttpErrorResponse ? response.status : 0;
    if (status === 403) return 'forbidden';
    if (status === 404) return 'notFound';
    return 'generic';
  }
}
