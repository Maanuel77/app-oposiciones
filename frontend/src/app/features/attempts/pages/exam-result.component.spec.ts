import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AttemptResultDetail } from '../models/attempt.model';
import { ExamResultComponent } from './exam-result.component';

const result: AttemptResultDetail = {
  id: 1, testId: 7, testNombre: 'Constitución', fechaRealizacion: '2026-12-18T10:00:00Z',
  tiempoEmpleadoSegundos: 125, puntuacionObtenida: 1, puntuacionMaxima: 3, notaSobreDiez: 3.33,
  preguntas: [
    { preguntaId: 1, enunciado: 'Correcta', explicacion: null, puntuacion: 1, acertada: true, puntosObtenidos: 1,
      respuestas: [{ id: 1, texto: 'A', esCorrecta: true, seleccionada: true }] },
    { preguntaId: 2, enunciado: 'Incorrecta', explicacion: 'Detalle', puntuacion: 1, acertada: false, puntosObtenidos: 0,
      respuestas: [{ id: 2, texto: 'B', esCorrecta: false, seleccionada: true }] },
    { preguntaId: 3, enunciado: 'Sin contestar', explicacion: null, puntuacion: 1, acertada: false, puntosObtenidos: 0,
      respuestas: [{ id: 3, texto: 'C', esCorrecta: true, seleccionada: false }] },
  ],
};

describe('ExamResultComponent', () => {
  it('resume y filtra aciertos, fallos y preguntas en blanco', () => {
    TestBed.configureTestingModule({ imports: [ExamResultComponent], providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(ExamResultComponent);
    fixture.componentRef.setInput('result', result);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    expect(root.querySelectorAll('.question-card').length).toBe(3);
    expect(root.textContent).toContain('02:05');
    fixture.componentInstance.filter.set('blank');
    fixture.detectChanges();
    expect(root.querySelectorAll('.question-card').length).toBe(1);
    expect(root.querySelector('.question-card')?.textContent).toContain('Sin contestar');
  });
});
