import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormArray, FormBuilder, FormControl, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AttemptResultDetail, QuestionExam, SubmitAttemptRequest } from '../models/attempt.model';
import { AttemptService } from '../services/attempt.service';
import { ExamViewState } from '../services/exam-view-state';
import { ExamResultComponent } from './exam-result.component';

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
      <header class="exam-topbar"><button type="button" class="exit-button" (click)="exit()">← Salir</button><h1>Examen</h1></header>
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
        <nav class="index" aria-label="Índice de preguntas">
          @for (q of questions(); track q.id; let i = $index) {
            <button type="button" [class.current]="i === current()" [class.answered]="isAnswered(i)"
              [attr.aria-current]="i === current() ? 'step' : null" (click)="go(i)">{{ i + 1 }}</button>
          }
        </nav>

        @let q = currentQuestion();
        <fieldset class="question">
          <legend>
            <span class="count">Pregunta {{ current() + 1 }} de {{ questions().length }}</span>
            {{ q.enunciado }}
            <small>({{ q.puntuacion }} pt · {{ q.multirrespuesta ? 'marca todas las correctas' : 'una sola respuesta' }})</small>
          </legend>

          @if (q.multirrespuesta) {
            @for (a of q.respuestas; track a.id; let j = $index) {
              <label class="option">
                <input type="checkbox" [formControl]="checkbox(current(), j)" /> {{ a.texto }}
              </label>
            }
          } @else {
            @for (a of q.respuestas; track a.id) {
              <label class="option">
                <input type="radio" [value]="a.id" [formControl]="radio(current())" /> {{ a.texto }}
              </label>
            }
            @if (radio(current()).value !== null) {
              <button type="button" class="link" (click)="radio(current()).setValue(null)">Borrar mi respuesta</button>
            }
          }
        </fieldset>

        <div class="actions">
          <button type="button" class="previous" (click)="go(current() - 1)" [disabled]="current() === 0">← Anterior</button>
          @if (current() === questions().length - 1) {
            <button type="submit" class="primary" [disabled]="submitting()">Entregar examen</button>
          } @else {
            <button type="button" class="primary" (click)="go(current() + 1)">Siguiente →</button>
          }
        </div>

        @if (confirming()) {
          <div class="confirm" role="alertdialog" aria-labelledby="confirm-title">
            <p id="confirm-title">
              @if (unanswered() > 0) {
                Te quedan {{ unanswered() }} pregunta(s) sin contestar. ¿Entregar de todos modos?
              } @else {
                ¿Entregar el examen? No podrás modificar tus respuestas.
              }
            </p>
            <button type="button" class="primary" (click)="submit()" [disabled]="submitting()">
              {{ submitting() ? 'Entregando…' : 'Sí, entregar' }}
            </button>
            <button type="button" (click)="confirming.set(false)" [disabled]="submitting()">Seguir revisando</button>
          </div>
        }
      </form>
    }
  `,
  styles: `
    :host { display: block; max-width: 48rem; margin: 0 auto; padding: 1.5rem 1rem; }
    .exam-topbar { display:flex; align-items:center; gap:1rem; margin-bottom:1.5rem; color:#123d32; }
    .exam-topbar h1 { margin:0; font-size:1.4rem; }
    .exit-button,.actions button { padding:.7rem 1rem; border:1px solid #cbdad2; border-radius:.65rem; background:white; color:#315d4d; font-weight:650; }
    .actions button.primary { color:white; background:#006142; border-color:#006142; }
    .state { text-align: center; color: #59677a; } .state.error { color: #b02a37; }
    .index { display: flex; flex-wrap: wrap; gap: .4rem; margin-bottom: 1.25rem; }
    .index button { width: 2.4rem; height: 2.4rem; border: 1px solid #c9d2de; border-radius: .5rem; background: #fff; }
    .index button.answered { background: #e6f1fb; border-color: #285d98; }
    .index button.current { outline: 2px solid #285d98; font-weight: 700; }
    .question { border: 0; padding: 0; } legend { font-size: 1.15rem; margin-bottom: .75rem; }
    .count { display: block; color: #59677a; font-size: .85rem; } small { color: #59677a; }
    .option { display: block; padding: .6rem .8rem; margin-bottom: .4rem; border: 1px solid #e1e6ed; border-radius: .5rem; cursor: pointer; }
    .actions { display: flex; gap: .5rem; margin-top: 1.25rem; } .actions .primary { margin-left: auto; }
    .confirm { margin-top: 1rem; padding: 1rem; border: 1px solid #285d98; border-radius: .5rem; background: #f4f8fc; }
    button.link { border: 0; background: none; color: #285d98; text-decoration: underline; padding: 0; }
    .grade { font-size: 2.5rem; font-weight: 750; }
  `,
})
export class TakeExamPageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly attempts = inject(AttemptService);
  private readonly router = inject(Router);
  private readonly examView = inject(ExamViewState);

  private testId = 0;
  private startedAt = Date.now();

  readonly loading = signal(true);
  readonly loadError = signal(false);
  readonly submitting = signal(false);
  readonly confirming = signal(false);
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

  ngOnInit(): void {
    this.testId = Number(this.route.snapshot.paramMap.get('testId'));
    if (!Number.isInteger(this.testId) || this.testId <= 0) {
      this.loading.set(false);
      this.loadError.set(true);
      return;
    }
    this.attempts.getExamQuestions(this.testId).subscribe({
      next: (questions) => {
        this.buildForm(questions);
        this.questions.set(questions);
        this.startedAt = Date.now();
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.loadError.set(true);
      },
    });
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
    this.form.reset();
    this.refreshAnswered();
  }

  askConfirmation(): void {
    if (this.current() !== this.questions().length - 1) return;
    this.refreshAnswered();
    this.confirming.set(true);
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
        this.confirming.set(false);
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
}
