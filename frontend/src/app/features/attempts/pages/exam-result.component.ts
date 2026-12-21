import { Component, computed, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AttemptResultDetail, QuestionResult } from '../models/attempt.model';
import { attemptDetailLink } from '../attempt-routes';

type ReviewFilter = 'all' | 'correct' | 'incorrect' | 'blank';

@Component({
  selector: 'app-exam-result',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './exam-result.component.html',
  styleUrl: './exam-result.component.css',
})
export class ExamResultComponent {
  readonly result = input.required<AttemptResultDetail>();
  readonly repeat = output<void>();
  readonly filter = signal<ReviewFilter>('all');
  readonly detailLink = attemptDetailLink;
  readonly counts = computed(() => {
    const questions = this.result().preguntas;
    return {
      all: questions.length,
      correct: questions.filter(q => this.status(q) === 'correct').length,
      incorrect: questions.filter(q => this.status(q) === 'incorrect').length,
      blank: questions.filter(q => this.status(q) === 'blank').length,
    };
  });
  readonly filters: { id: ReviewFilter; label: string }[] = [
    { id: 'all', label: 'Todas' }, { id: 'correct', label: 'Aciertos' },
    { id: 'incorrect', label: 'Fallos' }, { id: 'blank', label: 'En blanco' },
  ];
  readonly visibleQuestions = computed(() => this.result().preguntas
    .map((question, index) => ({ question, number: index + 1 }))
    .filter(({ question }) => this.filter() === 'all' || this.status(question) === this.filter()));
  readonly percentage = computed(() => {
    const r = this.result();
    return r.puntuacionMaxima > 0 ? Math.max(0, Math.min(100, r.puntuacionObtenida / r.puntuacionMaxima * 100)) : 0;
  });

  status(question: QuestionResult): Exclude<ReviewFilter, 'all'> {
    if (!question.respuestas.some(a => a.seleccionada)) return 'blank';
    return question.acertada ? 'correct' : 'incorrect';
  }

  number(value: number, decimals = 2): string {
    return new Intl.NumberFormat('es-ES', { maximumFractionDigits: decimals }).format(value);
  }

  grade(value: number): string {
    return new Intl.NumberFormat('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
  }

  duration(seconds: number): string {
    const minutes = Math.floor(seconds / 60);
    return `${minutes.toString().padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`;
  }

  date(value: string): string {
    return new Intl.DateTimeFormat('es-ES', {
      day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
    }).format(new Date(value));
  }
}
