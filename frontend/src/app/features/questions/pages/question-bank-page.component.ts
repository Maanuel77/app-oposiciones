import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged, Subscription } from 'rxjs';
import { finalize } from 'rxjs';
import { QuestionBuilderComponent } from '../components/question-builder/question-builder.component';
import { AdminQuestion, QuestionBankPage } from '../models/question-bank.model';
import { EtiquetaPregunta, QuestionDraft } from '../models/question.model';
import { QuestionBankService } from '../services/question-bank.service';

@Component({
  selector: 'app-question-bank-page',
  imports: [CommonModule, ReactiveFormsModule, QuestionBuilderComponent],
  template: `
    <section class="bank">
      <header *ngIf="!editor()" class="bank-heading"><div><p class="eyebrow">Gestión de preguntas</p><h1>Banco de preguntas</h1>
        <p>Consulta, filtra y edita las preguntas disponibles.</p></div>
        <button class="primary" type="button" (click)="newQuestion()">Nueva pregunta</button>
      </header>
      <p *ngIf="error() && deleting() === null" class="error" role="alert">{{ error() }}</p>
      <ng-container *ngIf="!editor(); else editView">
        <div class="filters">
          <label class="filter-field">Buscar <input type="search" placeholder="Buscar por enunciado" [formControl]="search"></label>
          <label class="filter-field">Etiqueta <select [formControl]="tag"><option value="">Todas</option>
            <option *ngFor="let value of tags" [value]="value">{{ value }}</option></select></label>
          <label class="check-filter"><input type="checkbox" [formControl]="unassigned"> Sin asignar</label>
        </div>
        <p *ngIf="loading()" role="status">Cargando preguntas…</p>
        <ng-container *ngIf="page() as result">
          <p *ngIf="!result.content.length && !loading()" class="empty">No hay preguntas para estos filtros.</p>
          <div class="table-wrap" *ngIf="result.content.length">
          <table *ngIf="result.content.length">
            <thead><tr><th>Enunciado</th><th>Etiqueta</th><th>Acciones</th></tr></thead>
            <tbody><tr *ngFor="let q of result.content">
              <td>{{ q.enunciado }}</td><td><span class="badge">{{ q.etiqueta }}</span></td>
              <td class="actions">
                <button class="icon-action" type="button" aria-label="Editar pregunta" title="Editar pregunta" (click)="edit(q.id)">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5 4 4M4 20l4.5-1 12-12a2.1 2.1 0 0 0-3-3l-12 12L4 20Z" /></svg>
                </button>
                <button class="icon-action danger" type="button" aria-label="Eliminar pregunta" title="Eliminar pregunta" (click)="error.set(null); deleting.set(q.id)">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3m-9 0 1 13h10l1-13M10 10v7m4-7v7" /></svg>
                </button>
              </td>
            </tr></tbody>
          </table>
          </div>
          <nav *ngIf="result.page.totalPages" aria-label="Paginación">
            <button type="button" [disabled]="result.page.number === 0" (click)="load(result.page.number - 1)">Anterior</button>
            <span>Página {{ result.page.number + 1 }} de {{ result.page.totalPages }}</span>
            <button type="button" [disabled]="result.page.number + 1 >= result.page.totalPages"
              (click)="load(result.page.number + 1)">Siguiente</button>
          </nav>
        </ng-container>
        <div *ngIf="deleting() !== null" class="modal-backdrop" (click)="cancelDelete()">
          <section class="summary-dialog" role="alertdialog" aria-modal="true" aria-labelledby="delete-title"
            aria-describedby="delete-description" (click)="$event.stopPropagation()" (keydown.escape)="cancelDelete()">
            <p class="eyebrow">Eliminar pregunta</p>
            <h2 id="delete-title">¿Seguro que quieres borrarla?</h2>
            <p id="delete-description">La pregunta se archivará y se quitará de los tests activos. Los intentos anteriores conservarán la versión utilizada.</p>
            <p *ngIf="error()" class="error" role="alert">{{ error() }}</p>
            <div class="dialog-actions">
              <button type="button" autofocus [disabled]="removing()" (click)="cancelDelete()">Cancelar</button>
              <button class="confirm-delete" type="button" [disabled]="removing()" (click)="remove()">{{ removing() ? 'Eliminando…' : 'Confirmar' }}</button>
            </div>
          </section>
        </div>
      </ng-container>
      <ng-template #editView>
        <app-question-builder [question]="draft()" [saving]="saving()" (saved)="save($event)" (cancelled)="close()" />
      </ng-template>
    </section>
  `,
  styleUrl: './question-bank-page.component.css',
})
export class QuestionBankPageComponent {
  private readonly service = inject(QuestionBankService);
  private readonly destroy = inject(DestroyRef);
  private request?: Subscription;
  readonly search = new FormControl('', { nonNullable: true });
  readonly tag = new FormControl<EtiquetaPregunta | ''>('', { nonNullable: true });
  readonly unassigned = new FormControl(false, { nonNullable: true });
  readonly tags: EtiquetaPregunta[] = ['FACIL', 'MEDIO', 'DIFICIL', 'SIMULACRO'];
  readonly page = signal<QuestionBankPage | null>(null);
  readonly editor = signal(false);
  readonly draft = signal<QuestionDraft | null>(null);
  readonly editingId = signal<number | null>(null);
  readonly deleting = signal<number | null>(null);
  readonly removing = signal(false);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);

  constructor() {
    this.search.valueChanges.pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroy)).subscribe(() => this.load(0));
    this.tag.valueChanges.pipe(takeUntilDestroyed(this.destroy)).subscribe(() => this.load(0));
    this.unassigned.valueChanges.pipe(takeUntilDestroyed(this.destroy)).subscribe(() => this.load(0));
    this.load(0);
  }
  load(index: number) {
    this.request?.unsubscribe();
    this.loading.set(true);
    this.error.set(null);
    this.request = this.service.bank(this.search.value, this.tag.value, this.unassigned.value, index)
      .pipe(takeUntilDestroyed(this.destroy)).subscribe({
        next: page => { this.page.set(page); this.loading.set(false); },
        error: (e: HttpErrorResponse) => { this.loading.set(false); this.error.set(this.message(e)); },
      });
  }
  newQuestion() { this.editingId.set(null); this.draft.set(null); this.error.set(null); this.editor.set(true); }
  edit(id: number) {
    this.service.get(id).pipe(takeUntilDestroyed(this.destroy)).subscribe({
      next: (q: AdminQuestion) => {
        this.editingId.set(q.id);
        this.draft.set({ enunciado: q.enunciado, etiqueta: q.etiqueta, explicacion: q.explicacion ?? '', respuestas: q.respuestas });
        this.error.set(null); this.editor.set(true);
      },
      error: (e: HttpErrorResponse) => this.error.set(this.message(e)),
    });
  }
  close() { this.editor.set(false); this.load(this.page()?.page.number ?? 0); }
  save(draft: QuestionDraft) {
    if (this.saving()) return;
    this.error.set(null);
    this.saving.set(true);
    const id = this.editingId();
    (id === null ? this.service.create(draft) : this.service.update(id, draft))
      .pipe(takeUntilDestroyed(this.destroy), finalize(() => this.saving.set(false))).subscribe({
        next: () => this.close(), error: (e: HttpErrorResponse) => this.error.set(this.message(e)),
      });
  }
  cancelDelete() {
    if (this.removing()) return;
    this.deleting.set(null);
    this.error.set(null);
  }
  remove() {
    const id = this.deleting();
    if (id === null || this.removing()) return;
    this.removing.set(true);
    this.service.remove(id).pipe(takeUntilDestroyed(this.destroy), finalize(() => this.removing.set(false))).subscribe({
      next: () => { this.deleting.set(null); this.load(0); },
      error: (e: HttpErrorResponse) => this.error.set(this.message(e)),
    });
  }
  private message(e: HttpErrorResponse) { return e.error?.detail || e.error?.title || 'No se pudo completar la operación.'; }
}
