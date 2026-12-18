import { ComponentFixture, TestBed } from '@angular/core/testing';
import { QuestionBuilderComponent } from './question-builder.component';

describe('QuestionBuilderComponent', () => {
  let fixture: ComponentFixture<QuestionBuilderComponent>;
  let component: QuestionBuilderComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [QuestionBuilderComponent] }).compileComponents();
    fixture = TestBed.createComponent(QuestionBuilderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('requires two nonblank answers and at least one correct answer', () => {
    component.form.controls.enunciado.setValue('Pregunta');
    component.answers.at(0).setValue({ texto: '  ', esCorrecta: true });
    component.answers.at(1).setValue({ texto: 'B', esCorrecta: false });
    expect(component.answers.invalid).toBe(true);
    component.answers.at(0).controls.texto.setValue('A');
    expect(component.form.valid).toBe(true);
    component.answers.at(0).controls.esCorrecta.setValue(false);
    expect(component.answers.invalid).toBe(true);
  });

  it('adds, reorders and removes answers without losing their values', () => {
    component.answers.at(0).setValue({ texto: 'A', esCorrecta: true });
    component.addAnswer();
    component.answers.at(2).setValue({ texto: 'C', esCorrecta: false });
    component.moveAnswer(2, 0);
    expect(component.answers.at(0).getRawValue().texto).toBe('C');
    expect(component.answers.at(1).getRawValue().esCorrecta).toBe(true);
    component.removeAnswer(0);
    expect(component.answers.length).toBe(2);
    expect(component.answers.at(0).getRawValue().texto).toBe('A');
  });

  it('updates the badge and total while editing', () => {
    fixture.componentRef.setInput('otherQuestionPoints', [2, 3]);
    component.form.controls.puntuacion.setValue(1.5);
    component.answers.at(0).controls.esCorrecta.setValue(true);
    fixture.detectChanges();
    expect(component.totalPoints).toBe(6.5);
    expect(fixture.nativeElement.textContent).toContain('Respuesta única');
    component.answers.at(1).controls.esCorrecta.setValue(true);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Multirrespuesta');
  });

  it('loads a question and emits only valid drafts', () => {
    const saved = vi.fn();
    component.saved.subscribe(saved);
    component.save();
    expect(saved).not.toHaveBeenCalled();
    fixture.componentRef.setInput('question', {
      enunciado: ' Pregunta ', puntuacion: 2, explicacion: '',
      respuestas: [{ texto: ' A ', esCorrecta: true }, { texto: 'B', esCorrecta: false }],
    });
    fixture.detectChanges();
    component.save();
    expect(saved).toHaveBeenCalledWith({
      enunciado: 'Pregunta', puntuacion: 2, explicacion: '',
      respuestas: [{ texto: 'A', esCorrecta: true }, { texto: 'B', esCorrecta: false }],
    });
  });

  it('rejects invalid scores and incomplete extra answers', () => {
    component.form.controls.enunciado.setValue('Pregunta');
    component.answers.at(0).setValue({ texto: 'A', esCorrecta: true });
    component.answers.at(1).setValue({ texto: 'B', esCorrecta: false });
    component.form.controls.puntuacion.setValue(0);
    expect(component.form.invalid).toBe(true);
    component.form.controls.puntuacion.setValue(1);
    component.addAnswer();
    expect(component.form.invalid).toBe(true);
  });

  it('updates the form through the displayed controls', () => {
    const root = fixture.nativeElement as HTMLElement;
    const statement = root.querySelector<HTMLTextAreaElement>('#enunciado')!;
    statement.value = 'Pregunta';
    statement.dispatchEvent(new Event('input'));
    for (const index of [0, 1]) {
      const input = root.querySelector<HTMLInputElement>('#answer-' + index)!;
      input.value = 'Opción ' + index;
      input.dispatchEvent(new Event('input'));
    }
    const correct = root.querySelector<HTMLInputElement>('input[type="checkbox"]')!;
    correct.checked = true;
    correct.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(component.form.valid).toBe(true);
    expect(root.querySelector<HTMLButtonElement>('button[type="submit"]')!.disabled).toBe(false);
  });
});
