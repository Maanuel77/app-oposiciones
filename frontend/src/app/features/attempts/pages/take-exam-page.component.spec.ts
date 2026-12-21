import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { QuestionExam } from '../models/attempt.model';
import { TakeExamPageComponent } from './take-exam-page.component';

const QUESTIONS: QuestionExam[] = [
  { id: 1, enunciado: 'Única A', puntuacion: 0.5, multirrespuesta: false,
    respuestas: [{ id: 10, texto: 'a' }, { id: 11, texto: 'b' }, { id: 12, texto: 'c' }] },
  { id: 2, enunciado: 'Múltiple B', puntuacion: 1.5, multirrespuesta: true,
    respuestas: [{ id: 20, texto: 'x' }, { id: 21, texto: 'y' }, { id: 22, texto: 'z' }] },
];

describe('TakeExamPageComponent', () => {
  let fixture: ComponentFixture<TakeExamPageComponent>;
  let httpTesting: HttpTestingController;
  const examUrl = `${environment.apiUrl}/tests/7/questions/exam`;
  const attemptUrl = `${environment.apiUrl}/tests/7/attempts`;

  async function create(questions: QuestionExam[] = QUESTIONS) {
    TestBed.configureTestingModule({
      imports: [TakeExamPageComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ testId: '7' }) } } },
      ],
    });
    httpTesting = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(TakeExamPageComponent);
    fixture.detectChanges();
    httpTesting.expectOne(examUrl).flush(questions);
    await fixture.whenStable();
    fixture.detectChanges();
  }

  const el = () => fixture.nativeElement as HTMLElement;

  afterEach(() => httpTesting.verify());

  it('muestra radio en una pregunta de respuesta única y casillas en una multirrespuesta', async () => {
    await create();
    expect(el().querySelectorAll('input[type=radio]').length).toBe(3);
    expect(el().querySelectorAll('input[type=checkbox]').length).toBe(0);

    fixture.componentInstance.go(1);
    fixture.detectChanges();
    expect(el().querySelectorAll('input[type=checkbox]').length).toBe(3);
    expect(el().querySelectorAll('input[type=radio]').length).toBe(0);
  });

  it('tiene un botón de índice por pregunta y navega con él', async () => {
    await create();
    const buttons = el().querySelectorAll<HTMLButtonElement>('nav.index button');
    expect(buttons.length).toBe(2);
    buttons[1].click();
    fixture.detectChanges();
    expect(el().textContent).toContain('Múltiple B');
  });

  it('el cuerpo del POST solo lleva ids marcados y tiempo, sin notas', async () => {
    await create();
    const c = fixture.componentInstance;
    c.radio(0).setValue(11);
    c.checkbox(1, 0).setValue(true);
    c.checkbox(1, 2).setValue(true);

    const body = c.buildRequest();
    expect(body.selecciones).toEqual([
      { preguntaId: 1, respuestaIds: [11] },
      { preguntaId: 2, respuestaIds: [20, 22] },
    ]);
    expect(body.tiempoEmpleadoSegundos).toBeGreaterThanOrEqual(0);
    expect(Object.keys(body).sort()).toEqual(['selecciones', 'tiempoEmpleadoSegundos']);
  });

  it('una pregunta sin contestar se envía con lista vacía y la confirmación lo avisa', async () => {
    await create();
    fixture.componentInstance.radio(0).setValue(10);
    fixture.componentInstance.go(1);
    fixture.componentInstance.askConfirmation();
    fixture.detectChanges();

    expect(fixture.componentInstance.buildRequest().selecciones[1].respuestaIds).toEqual([]);
    expect(el().querySelector('.confirm')?.textContent).toContain('1 pregunta(s) sin contestar');
  });

  it('no envía nada hasta confirmar y, al confirmar, hace POST y muestra el resultado del servidor', async () => {
    await create();
    fixture.componentInstance.go(1);
    fixture.componentInstance.askConfirmation();
    fixture.detectChanges();
    httpTesting.expectNone(attemptUrl);

    fixture.componentInstance.submit();
    const req = httpTesting.expectOne(attemptUrl);
    expect(req.request.method).toBe('POST');
    req.flush({ id: 1, testId: 7, testNombre: 'T', fechaRealizacion: '2026-12-18T10:00:00Z',
      tiempoEmpleadoSegundos: 5, puntuacionObtenida: 2.25, puntuacionMaxima: 3.75, notaSobreDiez: 6, preguntas: [] });
    fixture.detectChanges();

    expect(el().textContent).toContain('6,00 / 10');
    expect(el().textContent).toContain('2,25 / 3,75');
    // Enlace a la corrección detallada del intento recién creado (#18)
    expect(el().querySelector('a.detail-link')?.getAttribute('href')).toBe('/attempts/1');
  });

  it('si el POST falla con 400 el formulario se libera y no se muestra resultado', async () => {
    await create();
    fixture.componentInstance.askConfirmation();
    fixture.componentInstance.submit();
    httpTesting.expectOne(attemptUrl).flush(
      { title: 'Test sin preguntas', status: 400 }, { status: 400, statusText: 'Bad Request' });
    fixture.detectChanges();

    expect(fixture.componentInstance.submitting()).toBe(false);
    expect(fixture.componentInstance.result()).toBeNull();
  });

  it('avisa cuando el test no tiene preguntas', async () => {
    await create([]);
    expect(el().textContent).toContain('no tiene preguntas');
  });
});
