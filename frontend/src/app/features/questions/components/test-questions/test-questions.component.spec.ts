import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { QuestionBankService } from '../../services/question-bank.service';
import { TestQuestionsComponent } from './test-questions.component';

describe('TestQuestionsComponent', () => {
  it('assigns a bank question with its test score and refreshes the list', async () => {
    const pregunta = { id: 4, enunciado: 'Pregunta', etiqueta: 'FACIL' as const, multirrespuesta: false };
    const service = {
      preview: vi.fn().mockReturnValue(of([])),
      bank: vi.fn().mockReturnValue(of({ content: [pregunta], page: { number: 0, totalPages: 1 } })),
      assign: vi.fn().mockReturnValue(of([])),
    };
    await TestBed.configureTestingModule({
      imports: [TestQuestionsComponent],
      providers: [{ provide: QuestionBankService, useValue: service }],
    }).compileComponents();
    const fixture = TestBed.createComponent(TestQuestionsComponent);
    fixture.componentRef.setInput('testId', 7);
    fixture.detectChanges();
    fixture.componentInstance.newPoints.setValue(2.5);
    fixture.componentInstance.add(pregunta);
    expect(service.assign).toHaveBeenCalledWith(7, 4, 2.5);
    expect(service.preview).toHaveBeenCalledTimes(2);
  });
});
