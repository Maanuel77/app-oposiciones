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
      <header><h1>Banco de preguntas</h1>
        <button *ngIf="!editor()" type="button" (click)="newQuestion()">Nueva pregunta</button>
      </header>
      <p *ngIf="error()" role="alert">{{ error() }}</p>
      <ng-container *ngIf="!editor(); else editView">
        <div class="filters">
          <label>Buscar <input type="search" [formControl]="search"></label>
          <label>Etiqueta <select [formControl]="tag"><option value="">Todas</option>
            <option *ngFor="let value of tags" [value]="value">{{ value }}</option></select></label>
          <label><input type="checkbox" [formControl]="unassigned"> Sin asignar</label>
        </div>
        <p *ngIf="loading()" role="status">Cargando preguntas…</p>
        <ng-container *ngIf="page() as result">
          <p *ngIf="!result.content.length && !loading()">No hay preguntas.</p>
          <table *ngIf="result.content.length">
            <thead><tr><th>Enunciado</th><th>Etiqueta</th><th>Acciones</th></tr></thead>
            <tbody><tr *ngFor="let q of result.content">
              <td>{{ q.enunciado }}</td><td>{{ q.etiqueta }}</td>
              <td><button type="button" (click)="edit(q.id)">Editar</button>
                <button type="button" (click)="deleting.set(q.id)">Borrar</button></td>
            </tr></tbody>
          </table>
          <nav *ngIf="result.page.totalPages" aria-label="Paginación">
            <button type="button" [disabled]="result.page.number === 0" (click)="load(result.page.number - 1)">Anterior</button>
            <span>Página {{ result.page.number + 1 }} de {{ result.page.totalPages }}</span>
            <button type="button" [disabled]="result.page.number + 1 >= result.page.totalPages"
              (click)="load(result.page.number + 1)">Siguiente</button>
          </nav>
        </ng-container>
        <section *ngIf="deleting() !== null" role="dialog" aria-label="Confirmar borrado">
          <p>La pregunta se archivará y se quitará de los tests activos.</p>
          <button type="button" (click)="remove()">Confirmar</button>
          <button type="button" (click)="deleting.set(null)">Cancelar</button>
        </section>
      </ng-container>
      <ng-template #editView>
        <app-question-builder [question]="draft()" [saving]="saving()" (saved)="save($event)" (cancelled)="close()" />
      </ng-template>
    </section>
  `,
  styleUrl: './question-bank-page.component.css',
  styles: [`
    header, .filters, nav { display:flex; align-items:center; gap:1rem; flex-wrap:wrap; margin-bottom:1rem }
    header { justify-content:space-between } table { width:100%; margin-bottom:1rem }
    th,td { padding:.65rem; border-bottom:1px solid #dfe8e2; text-align:left }
    button { margin:.2rem; padding:.45rem .7rem; border:1px solid #aac2b5; border-radius:.4rem; background:white; color:#215540 }
    input,select { padding:.45rem; border:1px solid #aac2b5; border-radius:.4rem }
  `],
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
  remove() {
    const id = this.deleting();
    if (id === null) return;
    this.service.remove(id).pipe(takeUntilDestroyed(this.destroy)).subscribe({
      next: () => { this.deleting.set(null); this.load(0); },
      error: (e: HttpErrorResponse) => this.error.set(this.message(e)),
    });
  }
  private message(e: HttpErrorResponse) { return e.error?.detail || e.error?.title || 'No se pudo completar la operación.'; }
}
