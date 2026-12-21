import { Component, computed, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AttemptResultDetail } from '../models/attempt.model';
import {
  AnswerState, QuestionStatus, answerState, formatDuracion, formatFechaHora, formatNota, formatPuntos,
  hasExplanation, percent, questionStatus,
} from './attempt-review.helpers';

type ReviewFilter = 'all' | QuestionStatus;

/** Preguntas que se muestran de golpe; «Ver más preguntas» añade otras tantas (como en el Figma). */
export const REVIEW_PAGE_SIZE = 10;

const STATUS_TEXT: Record<QuestionStatus, { icon: string; label: string }> = {
  correct: { icon: '✓', label: 'Acierto' },
  wrong: { icon: '✕', label: 'Fallo' },
  blank: { icon: '—', label: 'En blanco' },
};

/** Etiquetas de texto de cada opción: el estado nunca depende solo del color. */
const ANSWER_TEXT: Record<AnswerState, { marker: string; tags: string[] }> = {
  hit: { marker: '✓', tags: ['Tu respuesta', 'Correcta'] },
  miss: { marker: '✕', tags: ['Tu respuesta', 'Incorrecta'] },
  missed: { marker: '✓', tags: ['No marcada', 'Correcta'] },
  plain: { marker: '', tags: [] },
};

@Component({
  selector: 'app-attempt-review-page',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './attempt-review-page.component.html',
  styleUrl: './attempt-review-page.component.css',
})
export class AttemptReviewPageComponent {
  /**
   * Intento ya corregido (AttemptResultDetailDto). Es un componente de presentación: lo carga
   * AttemptDetailPageComponent con GET /api/attempts/{id}; las pruebas le pasan datos simulados.
   */
  readonly result = input.required<AttemptResultDetail>();

  readonly filter = signal<ReviewFilter>('all');
  private readonly shown = signal(REVIEW_PAGE_SIZE);

  readonly questions = computed(() =>
    this.result().preguntas.map((question, index) => {
      const status = questionStatus(question);
      return {
        number: index + 1,
        id: question.preguntaId,
        enunciado: question.enunciado,
        status,
        statusIcon: STATUS_TEXT[status].icon,
        statusLabel: STATUS_TEXT[status].label,
        points: `${status === 'correct' ? '+' : ''}${formatPuntos(question.puntosObtenidos)} / ${formatPuntos(question.puntuacion)} ${question.puntuacion === 1 ? 'pt' : 'pts'}`,
        explanation: hasExplanation(question) ? question.explicacion!.trim() : null,
        answers: question.respuestas.map((answer, i) => {
          const state = answerState(answer);
          return {
            id: answer.id,
            letter: String.fromCharCode(65 + (i % 26)),
            text: answer.texto,
            state,
            marker: ANSWER_TEXT[state].marker,
            tags: ANSWER_TEXT[state].tags,
          };
        }),
      };
    }),
  );

  readonly counts = computed(() => {
    const all = this.questions();
    const count = (status: QuestionStatus) => all.filter((q) => q.status === status).length;
    return { all: all.length, correct: count('correct'), wrong: count('wrong'), blank: count('blank') };
  });

  readonly filters = computed(() => [
    { key: 'all' as const, label: 'Todas', count: this.counts().all },
    { key: 'correct' as const, label: 'Aciertos', count: this.counts().correct },
    { key: 'wrong' as const, label: 'Fallos', count: this.counts().wrong },
    { key: 'blank' as const, label: 'En blanco', count: this.counts().blank },
  ]);

  readonly filtered = computed(() => {
    const active = this.filter();
    return this.questions().filter((q) => active === 'all' || q.status === active);
  });
  readonly visible = computed(() => this.filtered().slice(0, this.shown()));

  readonly nota = computed(() => formatNota(this.result().notaSobreDiez));
  readonly points = computed(() => `${formatPuntos(this.result().puntuacionObtenida)} / ${formatPuntos(this.result().puntuacionMaxima)}`);
  readonly pointsPercent = computed(() => Math.round(percent(this.result().puntuacionObtenida, this.result().puntuacionMaxima)));
  readonly time = computed(() => formatDuracion(this.result().tiempoEmpleadoSegundos));
  readonly submittedAt = computed(() => formatFechaHora(this.result().fechaRealizacion));
  readonly barWidths = computed(() => {
    const { all, correct, wrong, blank } = this.counts();
    return { correct: percent(correct, all), wrong: percent(wrong, all), blank: percent(blank, all) };
  });

  /** Destino de «Repetir test»: la ruta de examen de la #17, la misma que usa el catálogo. */
  readonly retakeLink = computed(() => ['/tests', this.result().testId, 'attempt']);

  setFilter(next: ReviewFilter): void {
    this.filter.set(next);
    this.shown.set(REVIEW_PAGE_SIZE);
  }

  showMore(): void {
    this.shown.update((n) => n + REVIEW_PAGE_SIZE);
  }
}
