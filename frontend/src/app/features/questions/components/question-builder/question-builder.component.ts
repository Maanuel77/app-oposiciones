import { ChangeDetectorRef, Component, DestroyRef, EventEmitter, inject, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DecimalPipe } from '@angular/common';
import {
  AbstractControl, FormArray, FormControl, FormGroup, ReactiveFormsModule, Validators,
} from '@angular/forms';
import { AnswerDraft, QuestionDraft } from '../../models/question.model';
import { answersValidator } from '../../validators/answers.validator';

type AnswerForm = FormGroup<{
  texto: FormControl<string>;
  esCorrecta: FormControl<boolean>;
}>;

function nonBlank(control: AbstractControl<string>) {
  return control.value.trim().length ? null : { blank: true };
}

@Component({
  selector: 'app-question-builder',
  imports: [ReactiveFormsModule, DecimalPipe],
  templateUrl: './question-builder.component.html',
  styleUrl: './question-builder.component.css',
})
export class QuestionBuilderComponent implements OnChanges {
  @Input() question: QuestionDraft | null = null;
  // Include only the other questions when editing the current one.
  @Input() otherQuestionPoints: number[] = [];
  @Output() readonly saved = new EventEmitter<QuestionDraft>();
  @Output() readonly cancelled = new EventEmitter<void>();

  readonly form = new FormGroup({
    enunciado: new FormControl('', { nonNullable: true, validators: [nonBlank, Validators.maxLength(2000)] }),
    puntuacion: new FormControl<number | null>(1, [Validators.required, Validators.min(0.1)]),
    explicacion: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(2000)] }),
    respuestas: new FormArray<AnswerForm>([this.createAnswer(), this.createAnswer()], answersValidator),
  });

  constructor() {
    const changeDetector = inject(ChangeDetectorRef);
    this.form.valueChanges.pipe(takeUntilDestroyed(inject(DestroyRef)))
      .subscribe(() => changeDetector.markForCheck());
  }

  get answers(): FormArray<AnswerForm> {
    return this.form.controls.respuestas;
  }

  get correctCount(): number {
    return this.answers.controls.filter(answer => answer.controls.esCorrecta.value).length;
  }

  get totalPoints(): number {
    return this.otherQuestionPoints.reduce((total, points) => total + points, 0)
      + (this.form.controls.puntuacion.value ?? 0);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!changes['question']) return;
    const question = this.question;
    this.form.controls.enunciado.reset(question?.enunciado ?? '');
    this.form.controls.puntuacion.reset(question?.puntuacion ?? 1);
    this.form.controls.explicacion.reset(question?.explicacion ?? '');
    this.answers.clear();
    const answers = question?.respuestas ?? [{ texto: '', esCorrecta: false }, { texto: '', esCorrecta: false }];
    answers.forEach(answer => this.answers.push(this.createAnswer(answer)));
    this.form.markAsPristine();
    this.form.markAsUntouched();
  }

  addAnswer(): void {
    this.answers.push(this.createAnswer());
    this.answers.markAsDirty();
  }

  removeAnswer(index: number): void {
    if (index < 0 || index >= this.answers.length) return;
    this.answers.removeAt(index);
    this.answers.markAsDirty();
  }

  moveAnswer(index: number, destination: number): void {
    if (index < 0 || index >= this.answers.length || destination < 0 || destination >= this.answers.length
      || index === destination) return;
    const answer = this.answers.at(index);
    this.answers.removeAt(index);
    this.answers.insert(destination, answer);
    this.answers.markAsDirty();
  }

  save(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    const value = this.form.getRawValue();
    if (value.puntuacion === null) return;
    this.saved.emit({
      enunciado: value.enunciado.trim(),
      puntuacion: value.puntuacion,
      explicacion: value.explicacion.trim(),
      respuestas: value.respuestas.map(answer => ({ ...answer, texto: answer.texto.trim() })),
    });
  }

  private createAnswer(answer: AnswerDraft = { texto: '', esCorrecta: false }): AnswerForm {
    return new FormGroup({
      texto: new FormControl(answer.texto, {
        nonNullable: true, validators: [nonBlank, Validators.maxLength(1000)],
      }),
      esCorrecta: new FormControl(answer.esCorrecta, { nonNullable: true }),
    });
  }
}
