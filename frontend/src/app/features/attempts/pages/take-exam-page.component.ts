import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { FormArray, FormBuilder, FormControl, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { forkJoin, interval } from 'rxjs';
import { AttemptResultDetail, QuestionExam, SubmitAttemptRequest } from '../models/attempt.model';
import { AttemptService } from '../services/attempt.service';
import { ExamViewState } from '../services/exam-view-state';
import { TestCatalogService } from '../../tests/test-catalog.service';
import { TestSummary } from '../../tests/test-catalog.model';
import { ExamResultComponent } from './exam-result.component';
import { formatPuntos } from './attempt-review.helpers';

/**
 * Realización de un examen (issue #17). Formulario reactivo dinámico: una entrada por pregunta,
 * un FormControl<number|null> (radio) si es de respuesta única o un FormArray<FormControl<boolean>>
 * (casillas) si es multirrespuesta. Los errores HTTP (Problem Details) los muestra el interceptor compartido.
 */
@Component({
  selector: 'app-take-exam-page',
  standalone: true,
  imports: [ReactiveFormsModule, ExamResultComponent],
  template: `
    @if (!result()) {
      <header class="exam-topbar">
        <div class="topbar-inner">
          <button type="button" class="exit-button" (click)="exit()" [disabled]="submitting()">← Salir</button>
          <h1>{{ testSummary()?.nombre ?? 'Examen' }}</h1>
          @if (hasTimeLimit()) {
            <p class="timer" [class.timer-warning]="remainingSeconds() <= 60" role="timer" aria-live="off">
              <span class="timer-label">Tiempo restante</span>
              <strong>@if (remainingSeconds() <= 60) {<span aria-hidden="true">⚠ </span>}{{ formattedTime() }}</strong>
            </p>
          }
        </div>
      </header>
    }
    @if (loading()) {
      <p class="state" role="status">Cargando examen…</p>
    } @else if (loadError()) {
      <p class="state error" role="alert">No se pudo cargar el examen. Inténtalo de nuevo más tarde.</p>
    } @else if (questions().length === 0) {
      <p class="state" role="status">Este test no tiene preguntas.</p>
    } @else if (result(); as r) {
      <app-exam-result [result]="r" (repeat)="restart()" />
    } @else {
      <form [formGroup]="form" (ngSubmit)="askConfirmation()" class="exam">
        <aside class="panel" aria-labelledby="panel-title">
          <h2 id="panel-title">Preguntas</h2>
          <p class="progress-text">{{ answeredCount() }} de {{ questions().length }} respondidas</p>
          <progress [max]="questions().length" [value]="answeredCount()" aria-label="Preguntas respondidas"></progress>
          <nav class="index" aria-label="Índice de preguntas">
            @for (q of questions(); track q.id; let i = $index) {
              <button type="button" [class.current]="i === current()" [class.answered]="isAnswered(i)"
                [attr.aria-current]="i === current() ? 'step' : null"
                [attr.aria-label]="'Pregunta ' + (i + 1) + (isAnswered(i) ? ', respondida' : ', pendiente')"
                (click)="go(i)">{{ i + 1 }}@if (isAnswered(i)) {<span class="check" aria-hidden="true">✓</span>}</button>
            }
          </nav>
          <ul class="legend">
            <li><span class="key key-current" aria-hidden="true"></span>Actual</li>
            <li><span class="key key-answered" aria-hidden="true">✓</span>Respondida</li>
            <li><span class="key" aria-hidden="true"></span>Pendiente</li>
          </ul>
        </aside>

        @let q = currentQuestion();
        <div class="question-box">
          <fieldset class="question" [disabled]="submitting() || timeExpired()">
            <legend>
              <span class="meta">
                <span class="count">Pregunta {{ current() + 1 }} de {{ questions().length }}</span>
                <span class="chip">{{ q.multirrespuesta ? 'Varias respuestas' : 'Una respuesta' }} · {{ pointsLabel(q.puntuacion) }}</span>
              </span>
              <span class="statement">{{ q.enunciado }}</span>
            </legend>
            <p class="instruction">
              {{ q.multirrespuesta ? 'Marca todas las correctas. Solo puntúa si aciertas todas.' : 'Elige una única respuesta.' }}
            </p>

            @if (q.multirrespuesta) {
              @for (a of q.respuestas; track a.id; let j = $index) {
                <label class="option" [class.selected]="checkbox(current(), j).value">
                  <input type="checkbox" [formControl]="checkbox(current(), j)" />
                  <span class="letter" aria-hidden="true">{{ letter(j) }}</span>
                  <span class="text">{{ a.texto }}</span>
                </label>
              }
            } @else {
              @for (a of q.respuestas; track a.id; let j = $index) {
                <label class="option" [class.selected]="radio(current()).value === a.id">
                  <input type="radio" [value]="a.id" [formControl]="radio(current())" />
                  <span class="letter" aria-hidden="true">{{ letter(j) }}</span>
                  <span class="text">{{ a.texto }}</span>
                </label>
              }
              @if (radio(current()).value !== null) {
                <button type="button" class="link" (click)="radio(current()).setValue(null)">Borrar mi respuesta</button>
              }
            }
          </fieldset>

          <div class="actions">
            <button type="button" class="previous" (click)="go(current() - 1)" [disabled]="current() === 0 || submitting()">← Anterior</button>
            @if (current() === questions().length - 1) {
              <button type="submit" class="primary" [disabled]="submitting()">Entregar test</button>
            } @else {
              <button type="button" class="primary" (click)="go(current() + 1)" [disabled]="submitting()">Siguiente →</button>
            }
          </div>
        </div>
      </form>
    }
    @if (confirming() && !result()) {
      <div class="modal-backdrop" role="presentation">
        <section class="confirm" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-description">
          <h2 id="confirm-title">¿Entregar el test?</h2>
          <p id="confirm-description">
            @if (timeExpired()) {
              El tiempo se agotó y el envío no se completó. Las respuestas han quedado bloqueadas; puedes volver a intentar la entrega.
            } @else if (unanswered() > 0) {
              Has respondido {{ answeredCount() }} de {{ questions().length }} preguntas. Todavía tienes {{ unanswered() }} {{ unanswered() === 1 ? 'pregunta en blanco' : 'preguntas en blanco' }}.
            } @else {
              Has respondido todas las preguntas. No podrás modificar tus respuestas después de entregar.
            }
          </p>
          <div class="confirm-actions">
            <button type="button" class="review-button" (click)="continueReview()" [disabled]="submitting() || timeExpired()">Seguir revisando</button>
            <button type="button" class="primary" (click)="submit()" [disabled]="submitting()">
              {{ submitting() ? 'Entregando…' : timeExpired() ? 'Reintentar entrega' : 'Entregar y corregir' }}
            </button>
          </div>
        </section>
      </div>
    }
  `,
  styleUrl: './take-exam-page.component.css',
})
export class TakeExamPageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly attempts = inject(AttemptService);
  private readonly tests = inject(TestCatalogService);
  private readonly router = inject(Router);
  private readonly examView = inject(ExamViewState);
  private readonly destroyRef = inject(DestroyRef);

  private testId = 0;
  private startedAt = Date.now();
  private deadlineAt: number | null = null;
  private timerExpired = false;

  readonly loading = signal(true);
  readonly loadError = signal(false);
  readonly submitting = signal(false);
  readonly confirming = signal(false);
  readonly testSummary = signal<TestSummary | null>(null);
  readonly remainingSeconds = signal(0);
  readonly timeExpired = signal(false);
  readonly questions = signal<QuestionExam[]>([]);
  readonly current = signal(0);
  readonly result = signal<AttemptResultDetail | null>(null);
  readonly currentQuestion = computed(() => this.questions()[this.current()]);

  /** Un control por pregunta: FormControl<number|null> (única) o FormArray<FormControl<boolean>> (múltiple). */
  readonly answers = this.fb.array<FormControl<number | null> | FormArray<FormControl<boolean>>>([]);
  readonly form = this.fb.group({ answers: this.answers });

  /** Se recalcula tras cada cambio del formulario para reflejar el índice y la confirmación. */
  readonly answeredCount = signal(0);
  readonly unanswered = computed(() => this.questions().length - this.answeredCount());
  readonly hasTimeLimit = computed(() => (this.testSummary()?.tiempoLimiteMinutos ?? 0) > 0);
  readonly formattedTime = computed(() => {
    const remaining = this.remainingSeconds();
    return `${Math.floor(remaining / 60).toString().padStart(2, '0')}:${(remaining % 60).toString().padStart(2, '0')}`;
  });

  ngOnInit(): void {
    this.testId = Number(this.route.snapshot.paramMap.get('testId'));
    if (!Number.isInteger(this.testId) || this.testId <= 0) {
      this.loading.set(false);
      this.loadError.set(true);
      return;
    }
    forkJoin({
      questions: this.attempts.getExamQuestions(this.testId),
      summary: this.tests.summary(this.testId),
    }).subscribe({
      next: ({ questions, summary }) => {
        this.buildForm(questions);
        this.questions.set(questions);
        this.testSummary.set(summary);
        this.startedAt = Date.now();
        this.loading.set(false);
        this.startTimer();
      },
      error: () => {
        this.loading.set(false);
        this.loadError.set(true);
      },
    });
  }

  /** Letra que acompaña a cada opción (A, B, C…). */
  letter(index: number): string {
    return String.fromCharCode(65 + (index % 26));
  }

  /** «0,5 pts», «1 pt»: con coma decimal, como en la corrección. */
  pointsLabel(points: number): string {
    return `${formatPuntos(points)} ${points === 1 ? 'pt' : 'pts'}`;
  }

  radio(index: number): FormControl<number | null> {
    return this.answers.at(index) as FormControl<number | null>;
  }

  checkbox(question: number, option: number): FormControl<boolean> {
    return (this.answers.at(question) as FormArray<FormControl<boolean>>).at(option);
  }

  isAnswered(index: number): boolean {
    return this.selectedIds(index).length > 0;
  }

  go(index: number): void {
    if (index >= 0 && index < this.questions().length) {
      this.current.set(index);
      this.confirming.set(false);
    }
  }

  exit(): void {
    if (this.answeredCount() && !window.confirm('¿Salir del examen? Se perderán las respuestas sin entregar.')) return;
    void this.router.navigate(['/tests']);
  }

  restart(): void {
    this.examView.completed.set(false);
    this.result.set(null);
    this.current.set(0);
    this.confirming.set(false);
    this.startedAt = Date.now();
    this.resetDeadline();
    this.form.reset();
    this.refreshAnswered();
  }

  askConfirmation(): void {
    this.refreshAnswered();
    this.confirming.set(true);
  }

  continueReview(): void {
    this.confirming.set(false);
  }

  submit(): void {
    if (this.submitting()) return;
    this.submitting.set(true);
    this.attempts.submit(this.testId, this.buildRequest()).subscribe({
      next: (result) => {
        this.result.set(result);
        this.examView.completed.set(true);
        this.submitting.set(false);
      },
      // El interceptor compartido ya muestra el Problem Details; aquí solo se libera el formulario.
      error: () => {
        this.submitting.set(false);
        // Si falló el envío al agotarse el tiempo, conserva el diálogo para permitir reintentar.
        this.confirming.set(this.timerExpired);
      },
    });
  }

  /** Cuerpo del POST: solo IDs marcados y tiempo. Sin notas: las calcula el servidor. */
  buildRequest(): SubmitAttemptRequest {
    return {
      tiempoEmpleadoSegundos: Math.max(0, Math.round((Date.now() - this.startedAt) / 1000)),
      selecciones: this.questions().map((q, i) => ({ preguntaId: q.id, respuestaIds: this.selectedIds(i) })),
    };
  }

  private selectedIds(index: number): number[] {
    const q = this.questions()[index];
    if (!q) return [];
    if (q.multirrespuesta) {
      const boxes = this.answers.at(index) as FormArray<FormControl<boolean>>;
      return q.respuestas.filter((_, j) => boxes.at(j).value).map((a) => a.id);
    }
    const value = (this.answers.at(index) as FormControl<number | null>).value;
    return value === null ? [] : [value];
  }

  private buildForm(questions: QuestionExam[]): void {
    this.answers.clear();
    for (const q of questions) {
      this.answers.push(
        q.multirrespuesta
          ? this.fb.array(q.respuestas.map(() => this.fb.nonNullable.control(false)))
          : this.fb.control<number | null>(null),
      );
    }
    this.form.valueChanges.subscribe(() => this.refreshAnswered());
  }

  private refreshAnswered(): void {
    this.answeredCount.set(this.questions().filter((_, i) => this.isAnswered(i)).length);
  }

  private startTimer(): void {
    this.resetDeadline();
    if (!this.hasTimeLimit()) return;
    interval(250).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.refreshTimer());
  }

  private resetDeadline(): void {
    const minutes = this.testSummary()?.tiempoLimiteMinutos ?? 0;
    this.deadlineAt = minutes > 0 ? this.startedAt + minutes * 60_000 : null;
    this.timerExpired = false;
    this.timeExpired.set(false);
    this.remainingSeconds.set(minutes > 0 ? minutes * 60 : 0);
  }

  private refreshTimer(): void {
    if (this.deadlineAt === null || this.timerExpired || this.result()) return;
    const seconds = Math.max(0, Math.ceil((this.deadlineAt - Date.now()) / 1000));
    this.remainingSeconds.set(seconds);
    if (seconds === 0) {
      this.timerExpired = true;
      this.timeExpired.set(true);
      this.confirming.set(false);
      this.submit();
    }
  }
}
