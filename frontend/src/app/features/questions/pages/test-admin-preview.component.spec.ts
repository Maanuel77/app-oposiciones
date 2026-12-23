import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { TestCatalogService } from '../../tests/test-catalog.service';
import { QuestionBankService } from '../services/question-bank.service';
import { TestAdminPreviewComponent } from './test-admin-preview.component';

describe('TestAdminPreviewComponent', () => {
  it('shows correct answers and sums question points', async () => {
    await TestBed.configureTestingModule({
      imports: [TestAdminPreviewComponent],
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { paramMap: of(convertToParamMap({ testId: '4' })) } },
        { provide: TestCatalogService, useValue: { summary: () => of({ nombre: 'Test de ejemplo' }) } },
        { provide: QuestionBankService, useValue: { preview: () => of([
          { pregunta: { id: 1, enunciado: 'Primera', multirrespuesta: false,
            respuestas: [{ id: 1, texto: 'A', esCorrecta: true }] }, puntuacion: 1.5, orden: 0 },
          { pregunta: { id: 2, enunciado: 'Segunda', multirrespuesta: true, respuestas: [] }, puntuacion: 2, orden: 1 },
        ]) } },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(TestAdminPreviewComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance.totalPoints()).toBe(3.5);
    expect(fixture.nativeElement.textContent).toContain('Correcta');
    expect(fixture.nativeElement.textContent).toContain('Test de ejemplo');
  });
});
