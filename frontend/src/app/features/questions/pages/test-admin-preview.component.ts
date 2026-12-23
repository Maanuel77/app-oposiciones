import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin, Subscription } from 'rxjs';
import { ProblemDetail } from '../../../core/models/problem-detail.model';
import { TestSummary } from '../../tests/test-catalog.model';
import { TestCatalogService } from '../../tests/test-catalog.service';
import { TestQuestion } from '../models/question-bank.model';
import { QuestionBankService } from '../services/question-bank.service';

@Component({
  selector: 'app-test-admin-preview',
  imports: [CommonModule, RouterLink],
  template: `
    <section class="preview">
      <p *ngIf="loading()" role="status">Cargando vista previa…</p>
      <p *ngIf="error()" role="alert">{{ error() }}</p>
      <ng-container *ngIf="test() as current">
        <header><div>
          <a class="back" [routerLink]="['/tests', current.id, 'edit']">‹ Preguntas del test</a>
          <p class="eyebrow">Vista de administrador</p>
          <h1>{{ current.nombre }}</h1>
          <p>{{ questions().length }} preguntas · {{ totalPoints() | number:'1.0-2' }} puntos
            <ng-container *ngIf="current.tiempoLimiteMinutos"> · {{ current.tiempoLimiteMinutos }} min</ng-container>
          </p></div>
          <a class="edit-link" [routerLink]="['/tests', current.id, 'edit']">✎ Editar preguntas</a>
        </header>
        <div class="notice"><span aria-hidden="true">ⓘ</span><div><strong>Vista de administrador: las soluciones están visibles</strong>
          <p>El opositor no ve las respuestas correctas hasta entregar el test.</p></div></div>
        <p *ngIf="!questions().length">Este test no tiene preguntas.</p>
        <article *ngFor="let q of questions(); let i = index">
          <div class="meta"><div>Pregunta {{ i + 1 }} <span class="badge" [class.multiple]="q.pregunta.multirrespuesta">
            {{ q.pregunta.multirrespuesta ? '□ Multirrespuesta' : '○ Respuesta única' }}</span></div>
            <strong>{{ q.puntuacion | number:'1.0-2' }} pts</strong></div>
          <h2>{{ q.pregunta.enunciado }}</h2>
          <ul><li *ngFor="let answer of q.pregunta.respuestas" [class.correct]="answer.esCorrecta">
            <i class="marker" [class.square]="q.pregunta.multirrespuesta" [class.checked]="answer.esCorrecta" aria-hidden="true"></i>
            {{ answer.texto }} <span *ngIf="answer.esCorrecta">✓ Correcta</span>
          </li></ul>
          <p *ngIf="q.pregunta.explicacion" class="explanation">{{ q.pregunta.explicacion }}</p>
        </article>
      </ng-container>
    </section>
  `,
  styleUrl: './test-admin-preview.component.css',
})
export class TestAdminPreviewComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly catalog = inject(TestCatalogService);
  private readonly bank = inject(QuestionBankService);
  private readonly destroy = inject(DestroyRef);
  private request?: Subscription;
  readonly test = signal<TestSummary | null>(null);
  readonly questions = signal<TestQuestion[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroy)).subscribe(params => {
      this.request?.unsubscribe();
      this.test.set(null);
      this.questions.set([]);
      this.error.set(null);
      const id = Number(params.get('testId'));
      if (!Number.isSafeInteger(id) || id < 1) {
        this.loading.set(false);
        this.error.set('Identificador de test inválido.');
        return;
      }
      this.loading.set(true);
      this.request = forkJoin({ test: this.catalog.summary(id), questions: this.bank.preview(id) })
        .pipe(takeUntilDestroyed(this.destroy)).subscribe({
          next: result => { this.test.set(result.test); this.questions.set(result.questions); this.loading.set(false); },
          error: (e: HttpErrorResponse) => {
            const problem = e.error as ProblemDetail | null;
            this.error.set(problem?.detail || problem?.title || 'No se pudo cargar la vista previa.');
            this.loading.set(false);
          },
        });
    });
  }

  totalPoints(): number { return this.questions().reduce((sum, q) => sum + q.puntuacion, 0); }
}
