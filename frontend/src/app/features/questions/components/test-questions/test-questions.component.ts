import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, Input, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, forkJoin } from 'rxjs';
import { BankQuestion, QuestionBankPage, TestQuestion } from '../../models/question-bank.model';
import { QuestionBankService } from '../../services/question-bank.service';

@Component({
  selector: 'app-test-questions',
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <section>
      <h2>Preguntas del test</h2>
      <p *ngIf="error()" role="alert">{{ error() }}</p>
      <p>Total {{ total() | number:'1.0-2' }} puntos</p>
      <article *ngFor="let item of assigned(); let i = index">
        <strong>{{ i + 1 }}. {{ item.pregunta.enunciado }}</strong>
        <div class="actions">
          <label>Puntos <input type="number" min="0.01" step="0.01" [formControl]="points(item)"></label>
          <button type="button" [disabled]="busy()" (click)="save(item)">Guardar</button>
          <button type="button" [disabled]="busy() || i === 0" (click)="move(i, -1)">Subir</button>
          <button type="button" [disabled]="busy() || i === assigned().length - 1" (click)="move(i, 1)">Bajar</button>
          <button type="button" [disabled]="busy()" (click)="remove(item)">Quitar</button>
        </div>
      </article>
      <h3>Añadir del banco</h3>
      <label>Buscar <input type="search" [formControl]="search"></label>
      <label>Puntuación para añadir <input type="number" min="0.01" step="0.01" [formControl]="newPoints"></label>
      <article *ngFor="let q of bank()?.content">
        {{ q.enunciado }}
        <button type="button" [disabled]="busy() || contains(q)" (click)="add(q)">{{ contains(q) ? 'Asignada' : 'Añadir' }}</button>
      </article>
      <nav *ngIf="bank() as page">
        <button type="button" [disabled]="page.page.number === 0" (click)="loadBank(page.page.number - 1)">Anterior</button>
        <span>{{ page.page.number + 1 }} / {{ page.page.totalPages || 1 }}</span>
        <button type="button" [disabled]="page.page.number + 1 >= page.page.totalPages" (click)="loadBank(page.page.number + 1)">Siguiente</button>
      </nav>
    </section>
  `,
  styles: [`
    section { margin:1.2rem 0; padding:1.2rem; border:1px solid #dfe8e2; border-radius:.8rem; background:white }
    article { padding:.65rem 0; border-bottom:1px solid #e3ebe5 }
    .actions,nav { display:flex; flex-wrap:wrap; align-items:center; gap:.5rem }
    input,button { padding:.4rem; margin:.25rem; border:1px solid #aac2b5; border-radius:.35rem; background:white; color:#215540 }
    input[type=number] { width:6rem }
  `],
})
export class TestQuestionsComponent implements OnInit {
  @Input({ required: true }) testId!: number;
  private readonly service = inject(QuestionBankService);
  private readonly destroy = inject(DestroyRef);
  readonly assigned = signal<TestQuestion[]>([]);
  readonly bank = signal<QuestionBankPage | null>(null);
  readonly error = signal<string | null>(null);
  readonly busy = signal(false);
  readonly search = new FormControl('', { nonNullable: true });
  readonly newPoints = new FormControl(1, { nonNullable: true });
  private readonly values = new Map<number, FormControl<number>>();
  ngOnInit() {
    this.reload();
    this.loadBank(0);
    this.search.valueChanges.pipe(debounceTime(300), takeUntilDestroyed(this.destroy)).subscribe(() => this.loadBank(0));
  }
  loadBank(page: number) {
    this.service.bank(this.search.value, '', false, page).pipe(takeUntilDestroyed(this.destroy)).subscribe({
      next: result => this.bank.set(result), error: (e: HttpErrorResponse) => this.fail(e),
    });
  }
  reload() {
    this.service.preview(this.testId).pipe(takeUntilDestroyed(this.destroy)).subscribe({
      next: items => {
        this.assigned.set(items);
        this.values.clear();
        items.forEach(item => this.values.set(item.pregunta.id, new FormControl(item.puntuacion, { nonNullable: true })));
        this.busy.set(false);
      },
      error: (e: HttpErrorResponse) => this.fail(e),
    });
  }
  points(item: TestQuestion) { return this.values.get(item.pregunta.id)!; }
  total() { return this.assigned().reduce((sum, item) => sum + item.puntuacion, 0); }
  contains(q: BankQuestion) { return this.assigned().some(a => a.pregunta.id === q.id); }
  add(q: BankQuestion) {
    if (!this.valid(this.newPoints.value)) return;
    this.busy.set(true);
    this.service.assign(this.testId, q.id, this.newPoints.value).pipe(takeUntilDestroyed(this.destroy))
      .subscribe({ next: () => this.reload(), error: (e: HttpErrorResponse) => this.fail(e) });
  }
  save(item: TestQuestion) {
    const value = this.points(item).value;
    if (!this.valid(value)) return;
    this.busy.set(true);
    this.service.editAssignment(this.testId, item.pregunta.id, value, item.orden).pipe(takeUntilDestroyed(this.destroy))
      .subscribe({ next: () => this.reload(), error: (e: HttpErrorResponse) => this.fail(e) });
  }
  remove(item: TestQuestion) {
    this.busy.set(true);
    this.service.removeAssignment(this.testId, item.pregunta.id).pipe(takeUntilDestroyed(this.destroy))
      .subscribe({ next: () => this.reload(), error: (e: HttpErrorResponse) => this.fail(e) });
  }
  move(index: number, direction: number) {
    const list = [...this.assigned()];
    const other = index + direction;
    if (other < 0 || other >= list.length) return;
    [list[index], list[other]] = [list[other], list[index]];
    this.busy.set(true);
    forkJoin(list.map((item, orden) => this.service.editAssignment(this.testId, item.pregunta.id, item.puntuacion, orden)))
      .pipe(takeUntilDestroyed(this.destroy)).subscribe({ next: () => this.reload(), error: (e: HttpErrorResponse) => { this.fail(e); this.reload(); } });
  }
  private valid(value: number) {
    if (Number.isFinite(value) && value > 0 && value <= 9999.99) { this.error.set(null); return true; }
    this.error.set('La puntuación debe ser positiva y no superar 9999,99.');
    return false;
  }
  private fail(e: HttpErrorResponse) { this.busy.set(false); this.error.set(e.error?.detail || 'No se pudo completar la operación.'); }
}
