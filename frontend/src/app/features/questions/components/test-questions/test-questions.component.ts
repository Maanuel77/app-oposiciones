import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, Input, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, forkJoin, Subscription } from 'rxjs';
import { BankQuestion, QuestionBankPage, TestQuestion } from '../../models/question-bank.model';
import { EtiquetaPregunta } from '../../models/question.model';
import { QuestionBankService } from '../../services/question-bank.service';

@Component({
  selector: 'app-test-questions',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './test-questions.component.html',
  styleUrl: './test-questions.component.css',
})
export class TestQuestionsComponent implements OnInit {
  @Input({ required: true }) testId!: number;
  private readonly service = inject(QuestionBankService);
  private readonly destroy = inject(DestroyRef);
  private bankRequest?: Subscription;
  readonly assigned = signal<TestQuestion[]>([]);
  readonly bank = signal<QuestionBankPage | null>(null);
  readonly error = signal<string | null>(null);
  readonly bankError = signal<string | null>(null);
  readonly notice = signal<string | null>(null);
  readonly busy = signal(false);
  readonly bankLoading = signal(false);
  readonly search = new FormControl('', { nonNullable: true });
  readonly tag = new FormControl<EtiquetaPregunta | ''>('', { nonNullable: true });
  readonly newPoints = new FormControl(1, { nonNullable: true });
  readonly tags: { value: EtiquetaPregunta | ''; label: string }[] = [
    { value: '', label: 'Todas' }, { value: 'FACIL', label: 'Fácil' },
    { value: 'MEDIO', label: 'Medio' }, { value: 'DIFICIL', label: 'Difícil' },
    { value: 'SIMULACRO', label: 'Simulacro' },
  ];
  private readonly values = new Map<number, FormControl<number>>();

  ngOnInit() {
    this.reload();
    this.loadBank(0);
    this.search.valueChanges.pipe(debounceTime(300), takeUntilDestroyed(this.destroy)).subscribe(() => this.loadBank(0));
    this.tag.valueChanges.pipe(takeUntilDestroyed(this.destroy)).subscribe(() => this.loadBank(0));
  }
  loadBank(page: number) {
    this.bankRequest?.unsubscribe();
    this.bankLoading.set(true);
    this.bankError.set(null);
    this.bankRequest = this.service.bank(this.search.value, this.tag.value, false, page)
      .pipe(takeUntilDestroyed(this.destroy)).subscribe({
        next: result => { this.bank.set(result); this.bankLoading.set(false); },
        error: (e: HttpErrorResponse) => {
          this.bankLoading.set(false);
          this.bankError.set(e.error?.detail || 'No se pudo cargar el banco.');
        },
      });
  }
  clearFilters() { this.search.setValue('', { emitEvent: false }); this.tag.setValue('', { emitEvent: false }); this.loadBank(0); }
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
  tagLabel(value: EtiquetaPregunta) { return this.tags.find(tag => tag.value === value)?.label ?? value; }
  add(q: BankQuestion) {
    if (this.busy() || this.contains(q) || !this.valid(this.newPoints.value)) return;
    this.busy.set(true);
    this.service.assign(this.testId, q.id, this.newPoints.value).pipe(takeUntilDestroyed(this.destroy))
      .subscribe({ next: () => { this.notice.set('Pregunta añadida al test.'); this.reload(); }, error: (e: HttpErrorResponse) => this.fail(e) });
  }
  save(item: TestQuestion) {
    const value = this.points(item).value;
    if (this.busy() || !this.valid(value)) return;
    this.busy.set(true);
    this.service.editAssignment(this.testId, item.pregunta.id, value, item.orden).pipe(takeUntilDestroyed(this.destroy))
      .subscribe({ next: () => { this.notice.set('Puntuación guardada.'); this.reload(); }, error: (e: HttpErrorResponse) => this.fail(e) });
  }
  remove(item: TestQuestion) {
    if (this.busy()) return;
    this.busy.set(true);
    this.service.removeAssignment(this.testId, item.pregunta.id).pipe(takeUntilDestroyed(this.destroy))
      .subscribe({ next: () => { this.notice.set('Pregunta retirada del test.'); this.reload(); }, error: (e: HttpErrorResponse) => this.fail(e) });
  }
  move(index: number, direction: number) {
    const list = [...this.assigned()];
    const other = index + direction;
    if (this.busy() || other < 0 || other >= list.length) return;
    [list[index], list[other]] = [list[other], list[index]];
    this.busy.set(true);
    forkJoin(list.map((item, orden) => this.service.editAssignment(this.testId, item.pregunta.id, item.puntuacion, orden)))
      .pipe(takeUntilDestroyed(this.destroy)).subscribe({
        next: () => { this.notice.set('Orden actualizado.'); this.reload(); },
        error: (e: HttpErrorResponse) => { this.fail(e); this.reload(); },
      });
  }
  private valid(value: number) {
    if (Number.isFinite(value) && value > 0 && value <= 9999.99 && Math.abs(value * 100 - Math.round(value * 100)) < 0.000001) {
      this.error.set(null);
      this.notice.set(null);
      return true;
    }
    this.notice.set(null);
    this.error.set('Introduce una puntuación positiva de hasta 9999,99 y dos decimales.');
    return false;
  }
  private fail(e: HttpErrorResponse) {
    this.busy.set(false);
    this.notice.set(null);
    this.error.set(e.error?.detail || 'No se pudo completar la operación.');
  }
}
