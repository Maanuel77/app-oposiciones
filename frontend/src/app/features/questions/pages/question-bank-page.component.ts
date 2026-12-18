import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { debounceTime, distinctUntilChanged, expand, EMPTY, reduce, Subscription } from 'rxjs';
import { ProblemDetail } from '../../../core/models/problem-detail.model';
import { TestCatalogService } from '../../tests/test-catalog.service';
import { TestCatalogItem } from '../../tests/test-catalog.model';
import { QuestionBuilderComponent } from '../components/question-builder/question-builder.component';
import { AdminQuestion, BankQuestion, QuestionBankPage, QuestionType } from '../models/question-bank.model';
import { QuestionDraft } from '../models/question.model';
import { QuestionBankService } from '../services/question-bank.service';

@Component({
  selector: 'app-question-bank-page',
  imports: [CommonModule, ReactiveFormsModule, RouterLink, QuestionBuilderComponent],
  template: `
    <section class="bank">
      <header class="bank-heading" *ngIf="!editorOpen()">
        <div><h1>Banco de preguntas</h1><p>Todas las preguntas de todos los tests.</p></div>
        <button class="primary" type="button" (click)="newQuestion()">＋ Nueva pregunta</button>
      </header>
      <ng-container *ngIf="!editorOpen(); else editorView">
      <div class="filters">
        <label class="search"><span class="visually-hidden">Buscar por enunciado</span>
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg>
          <input type="search" placeholder="Buscar por enunciado..." [formControl]="search" /></label>
        <label class="test-select"><span class="visually-hidden">Filtrar por test</span><select [formControl]="test">
          <option [ngValue]="null">Todos los tests</option>
          <option *ngFor="let item of tests()" [ngValue]="item.id">{{ item.nombre }}</option>
        </select></label>
        <div class="type-filter" role="group" aria-label="Tipo de pregunta"><span>Tipo</span>
          <button *ngFor="let option of types" type="button" class="chip" [class.selected]="type.value === option.value"
            [attr.aria-pressed]="type.value === option.value" (click)="type.setValue(option.value)">{{ option.label }}</button>
        </div>
      </div>
      <p *ngIf="loading()" role="status">Cargando preguntas…</p>
      <p *ngIf="error()" class="error" role="alert">{{ error() }}</p>
      <p *ngIf="!loading() && !error() && page()?.content?.length === 0">No hay preguntas con estos filtros.</p>
      <div class="table-wrap" *ngIf="!loading() && page() as result">
        <table *ngIf="result.content.length">
          <thead><tr><th>Enunciado</th><th>Test</th><th>Tipo</th><th>Puntos</th><th>Acciones</th></tr></thead>
          <tbody><tr *ngFor="let q of result.content">
            <td>{{ q.enunciado }}</td><td><a [routerLink]="['/questions/preview', q.testId]">{{ testName(q.testId) }}</a></td>
            <td><span class="badge" [class.multiple]="q.multirrespuesta">{{ q.multirrespuesta ? '□ Multirrespuesta' : '○ Respuesta única' }}</span></td>
            <td>{{ q.puntuacion | number:'1.0-2' }}</td>
            <td class="actions"><button type="button" class="icon" [attr.aria-label]="'Editar ' + q.enunciado" title="Editar" (click)="edit(q)">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 20 4-1 12-12-3-3L5 16z M14 7l3 3"/></svg></button>
              <button type="button" class="icon" [attr.aria-label]="'Eliminar ' + q.enunciado" title="Eliminar" (click)="deleting.set(q)">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14 M9 7V4h6v3 M7 7l1 13h8l1-13"/></svg></button></td>
          </tr></tbody>
        </table>
        <nav *ngIf="result.page.totalPages > 0" aria-label="Paginación">
          <span>Mostrando {{ result.page.number * result.page.size + 1 }}–{{ result.page.number * result.page.size + result.content.length }} de {{ result.page.totalElements }} preguntas</span>
          <div class="pages">
            <button type="button" aria-label="Página anterior" [disabled]="result.page.number === 0" (click)="load(result.page.number - 1)">‹</button>
            <button *ngFor="let index of visiblePages(result.page.number, result.page.totalPages)" type="button"
              [class.current]="index === result.page.number" [attr.aria-current]="index === result.page.number ? 'page' : null"
              (click)="load(index)">{{ index + 1 }}</button>
            <button type="button" aria-label="Página siguiente" [disabled]="result.page.number + 1 >= result.page.totalPages" (click)="load(result.page.number + 1)">›</button>
          </div>
        </nav>
      </div>
      <section *ngIf="deleting() as q" class="editor" role="dialog" aria-label="Confirmar eliminación">
        <p>¿Eliminar la pregunta «{{ q.enunciado }}»?</p>
        <button type="button" (click)="remove(q.id)">Confirmar</button>
        <button type="button" (click)="deleting.set(null)">Cancelar</button>
      </section>
      </ng-container>
      <ng-template #editorView>
        <div class="editor-heading">
          <div><button type="button" class="back" (click)="closeEditor()">‹ Banco de preguntas</button>
            <h2>{{ editing() ? 'Editar pregunta' : 'Nueva pregunta' }}</h2>
            <p *ngIf="editorTestId() as id">{{ testName(id) }}</p></div>
          <div class="editor-tools">
            <span class="points" *ngIf="editorTestId()">Test · {{ editorQuestions().length }} preguntas</span>
            <a *ngIf="editorTestId() as id" class="preview-link" [routerLink]="['/questions/preview', id]">◉ Vista previa</a>
          </div>
        </div>
        <div class="editor-layout">
          <aside class="editor-side">
            <label>Test <select [formControl]="editorTest">
              <option [ngValue]="null">Selecciona un test</option>
              <option *ngFor="let item of tests()" [ngValue]="item.id">{{ item.nombre }}</option>
            </select></label>
            <h3>Preguntas</h3>
            <button *ngFor="let item of editorQuestions(); let i = index" type="button" class="side-item"
              [class.selected]="editing()?.id === item.id" (click)="edit(item)">
              {{ i + 1 }} · {{ item.enunciado }}
            </button>
            <span class="side-item selected" *ngIf="creating()">Nueva pregunta · Borrador</span>
          </aside>
          <div>
            <p *ngIf="error()" class="error" role="alert">{{ error() }}</p>
            <app-question-builder *ngIf="editing() || editorTest.value !== null"
              [question]="editingDraft()"
              [otherQuestionPoints]="otherPoints()"
              (saved)="saveEditor($event)" (cancelled)="closeEditor()" />
            <p *ngIf="!editing() && editorTest.value === null">Selecciona un test para crear la pregunta.</p>
          </div>
        </div>
      </ng-template>
    </section>
  `,
  styleUrl: './question-bank-page.component.css',
})
export class QuestionBankPageComponent {
  private readonly service = inject(QuestionBankService);
  private readonly catalog = inject(TestCatalogService);
  private readonly destroy = inject(DestroyRef);
  private readonly route = inject(ActivatedRoute);
  private request?: Subscription;
  readonly search = new FormControl('', { nonNullable: true });
  readonly test = new FormControl<number | null>(null);
  readonly type = new FormControl<QuestionType | ''>('', { nonNullable: true });
  readonly types: { value: QuestionType | ''; label: string }[] = [
    { value: '', label: 'Todas' }, { value: 'UNICA', label: 'Única' }, { value: 'MULTIPLE', label: 'Múltiple' },
  ];
  readonly editorTest = new FormControl<number | null>(null);
  readonly editorQuestions = signal<AdminQuestion[]>([]);
  readonly editingDraft = signal<QuestionDraft | null>(null);
  readonly creating = signal(false);
  readonly editorOpen = signal(false);
  readonly page = signal<QuestionBankPage | null>(null);
  readonly tests = signal<TestCatalogItem[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly editing = signal<AdminQuestion | null>(null);
  readonly deleting = signal<BankQuestion | null>(null);

  constructor() {
    const initialTest = Number(this.route.snapshot.queryParamMap.get('testId'));
    if (Number.isSafeInteger(initialTest) && initialTest > 0) this.test.setValue(initialTest, { emitEvent: false });
    this.search.valueChanges.pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroy))
      .subscribe(() => this.load(0));
    this.test.valueChanges.pipe(takeUntilDestroyed(this.destroy)).subscribe(() => this.load(0));
    this.type.valueChanges.pipe(takeUntilDestroyed(this.destroy)).subscribe(() => this.load(0));
    this.editorTest.valueChanges.pipe(takeUntilDestroyed(this.destroy)).subscribe(id => this.loadEditorQuestions(id));
    this.catalog.catalog('', [], 0, 100).pipe(
      expand(p => p.page.number + 1 < p.page.totalPages ? this.catalog.catalog('', [], p.page.number + 1, 100) : EMPTY),
      reduce((items, p) => [...items, ...p.content], [] as TestCatalogItem[]), takeUntilDestroyed(this.destroy),
    ).subscribe({ next: items => this.tests.set(items), error: () => this.error.set('No se pudieron cargar los tests.') });
    this.load(0);
  }

  load(index: number): void {
    this.request?.unsubscribe();
    this.loading.set(true);
    this.error.set(null);
    this.request = this.service.bank(this.search.value, this.test.value, this.type.value, index)
      .pipe(takeUntilDestroyed(this.destroy)).subscribe({
        next: result => { this.page.set(result); this.loading.set(false); },
        error: (e: HttpErrorResponse) => { this.page.set(null); this.loading.set(false); this.error.set(this.message(e)); },
      });
  }

  testName(id: number): string { return this.tests().find(t => t.id === id)?.nombre ?? 'Test ' + id; }
  visiblePages(current: number, total: number): number[] {
    const start = Math.max(0, Math.min(current - 2, total - 5));
    return Array.from({ length: Math.min(5, total) }, (_, index) => start + index);
  }
  editorTestId(): number | null { return this.editorTest.value; }
  otherPoints(): number[] {
    const currentId = this.editing()?.id;
    return this.editorQuestions().filter(q => q.id !== currentId).map(q => q.puntuacion);
  }
  newQuestion(): void {
    this.editing.set(null);
    this.editingDraft.set(null);
    this.creating.set(true);
    this.editorOpen.set(true);
    this.error.set(null);
    this.editorTest.enable({ emitEvent: false });
    this.editorTest.setValue(this.test.value);
  }
  closeEditor(): void {
    this.editorOpen.set(false);
    this.creating.set(false);
    this.editing.set(null);
    this.editingDraft.set(null);
    this.editorQuestions.set([]);
    this.error.set(null);
    this.load(this.page()?.page.number ?? 0);
  }
  private loadEditorQuestions(id: number | null): void {
    this.editorQuestions.set([]);
    if (id === null) return;
    this.service.preview(id).pipe(takeUntilDestroyed(this.destroy)).subscribe({
      next: questions => { if (this.editorTest.value === id) this.editorQuestions.set(questions); },
      error: (e: HttpErrorResponse) => this.error.set(this.message(e)),
    });
  }
  edit(q: BankQuestion): void {
    this.deleting.set(null);
    this.error.set(null);
    this.service.preview(q.testId).pipe(takeUntilDestroyed(this.destroy)).subscribe({
      next: questions => {
        const selected = questions.find(item => item.id === q.id);
        if (selected) {
          this.editing.set(selected);
          this.editingDraft.set(this.draft(selected));
          this.creating.set(false);
          this.editorOpen.set(true);
          this.editorTest.setValue(q.testId, { emitEvent: false });
          this.editorTest.disable({ emitEvent: false });
          this.loadEditorQuestions(q.testId);
        }
        else this.error.set('La pregunta ya no está disponible.');
      },
      error: (e: HttpErrorResponse) => this.error.set(this.message(e)),
    });
  }
  draft(q: AdminQuestion): QuestionDraft {
    return { enunciado: q.enunciado, puntuacion: q.puntuacion, explicacion: q.explicacion ?? '', respuestas: q.respuestas };
  }
  saveEditor(draft: QuestionDraft): void {
    const existing = this.editing();
    const testId = this.editorTest.value;
    if (!existing && testId === null) return;
    const request = existing ? this.service.update(existing.id, draft) : this.service.create(testId!, draft);
    request.pipe(takeUntilDestroyed(this.destroy)).subscribe({
      next: () => this.closeEditor(),
      error: (e: HttpErrorResponse) => this.error.set(this.message(e)),
    });
  }
  remove(id: number): void {
    this.service.remove(id).pipe(takeUntilDestroyed(this.destroy)).subscribe({
      next: () => { this.deleting.set(null); this.load(0); },
      error: (e: HttpErrorResponse) => this.error.set(this.message(e)),
    });
  }
  private message(e: HttpErrorResponse): string {
    const problem = e.error as ProblemDetail | null;
    return problem?.detail || problem?.title || 'No se pudo completar la operación.';
  }
}
