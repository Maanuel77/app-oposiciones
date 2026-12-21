import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { jwtInterceptor } from '../../../core/auth/jwt.interceptor';
import { AuthService } from '../../auth/auth.service';
import { QuestionExam } from '../models/attempt.model';
import { TestCatalogService } from '../../tests/test-catalog.service';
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
  const testUrl = (testId: number, suffix = '') => `${environment.apiUrl}/tests/${testId}${suffix}`;
  const attemptUrl = testUrl(7, '/attempts');

  async function create(
    questions: QuestionExam[] = QUESTIONS,
    timeLimit: number | null = 30,
    options: { testId?: number; role?: 'USER' | 'ADMIN'; testName?: string; createdByAdmin?: boolean } = {},
  ) {
    const role = options.createdByAdmin ? 'ADMIN' : options.role ?? 'USER';
    const roleToken = role === 'ADMIN' ? 'timer-admin-token' : 'timer-user-token';
    const testId = options.createdByAdmin ? 42 : options.testId ?? 7;
    const testName = options.testName ?? (options.createdByAdmin ? 'Test creado por ADMIN' : 'Test de prueba');
    localStorage.setItem(environment.tokenStorageKey, roleToken);
    TestBed.configureTestingModule({
      imports: [TakeExamPageComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([jwtInterceptor])),
        provideHttpClientTesting(),
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ testId: String(testId) }) } } },
      ],
    });
    httpTesting = TestBed.inject(HttpTestingController);

    if (options.createdByAdmin) {
      let createdTestId = 0;
      TestBed.inject(TestCatalogService).create({
        nombre: testName, descripcion: null, tiempoLimiteMinutos: timeLimit, etiquetas: [], activo: true,
      }).subscribe((created) => (createdTestId = created.id));
      const createRequest = httpTesting.expectOne(`${environment.apiUrl}/tests`);
      expect(createRequest.request.method).toBe('POST');
      expect(createRequest.request.headers.get('Authorization')).toBe('Bearer timer-admin-token');
      createRequest.flush({
        id: testId, nombre: testName, descripcion: null, tiempoLimiteMinutos: timeLimit,
        etiquetas: [], numeroPreguntas: questions.length, creadorId: 9, creadorNombre: 'Admin', activo: true,
      });
      expect(createdTestId).toBe(testId);
      localStorage.setItem(environment.tokenStorageKey, 'timer-user-token');
      TestBed.inject(AuthService).token.set('timer-user-token');
    }

    fixture = TestBed.createComponent(TakeExamPageComponent);
    fixture.detectChanges();
    const questionsRequest = httpTesting.expectOne(testUrl(testId, '/questions/exam'));
    expect(questionsRequest.request.headers.get('Authorization')).toBe(`Bearer ${options.createdByAdmin ? 'timer-user-token' : roleToken}`);
    questionsRequest.flush(questions);
    const summaryRequest = httpTesting.expectOne(testUrl(testId));
    expect(summaryRequest.request.headers.get('Authorization')).toBe(`Bearer ${options.createdByAdmin ? 'timer-user-token' : roleToken}`);
    summaryRequest.flush({
      id: testId, nombre: testName, descripcion: null, tiempoLimiteMinutos: timeLimit,
      etiquetas: [], numeroPreguntas: questions.length, creadorId: 1, creadorNombre: 'Admin', activo: true,
    });
    await fixture.whenStable();
    fixture.detectChanges();
  }

  const el = () => fixture.nativeElement as HTMLElement;

  afterEach(() => {
    httpTesting.verify();
    localStorage.removeItem(environment.tokenStorageKey);
    localStorage.removeItem(environment.userStorageKey);
  });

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
    expect(el().querySelector('[role="alertdialog"]')?.textContent).toContain('Has respondido 1 de 2 preguntas');
    expect(el().querySelector('[role="alertdialog"]')?.textContent).toContain('1 pregunta en blanco');
    expect(el().querySelector('.modal-backdrop')).not.toBeNull();
    expect(el().querySelector('[role="alertdialog"]')?.textContent).toContain('Seguir revisando');
  });

  it('el modal confirma que todas las preguntas están contestadas', async () => {
    await create();
    const component = fixture.componentInstance;
    component.radio(0).setValue(10);
    component.checkbox(1, 0).setValue(true);
    component.go(1);
    component.askConfirmation();
    fixture.detectChanges();
    expect(el().querySelector('#confirm-description')?.textContent).toContain('Has respondido todas las preguntas');
  });

  it('el modal se abre desde el botón único de entrega y permite continuar o finalizar', async () => {
    await create();
    const component = fixture.componentInstance;
    expect(el().querySelector('.exam-topbar .deliver-button')).toBeNull();
    expect(el().querySelectorAll('button[type="submit"]').length).toBe(0);
    component.go(1);
    fixture.detectChanges();
    expect(el().querySelectorAll('button[type="submit"]').length).toBe(1);
    el().querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    fixture.detectChanges();
    expect(el().querySelector('[role="alertdialog"]')).not.toBeNull();
    const buttons = Array.from(el().querySelectorAll<HTMLButtonElement>('.confirm-actions button'));
    expect(buttons.map((button) => button.textContent?.trim())).toEqual(['Seguir revisando', 'Entregar y corregir']);
    expect(getComputedStyle(el().querySelector<HTMLElement>('.confirm-actions')!).justifyContent).toBe('flex-start');
    el().querySelector<HTMLButtonElement>('.review-button')!.click();
    fixture.detectChanges();
    expect(el().querySelector('.modal-backdrop')).toBeNull();

    el().querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    fixture.detectChanges();
    el().querySelector<HTMLButtonElement>('.confirm-actions .primary')!.click();
    const request = httpTesting.expectOne(attemptUrl);
    expect(request.request.method).toBe('POST');
    request.flush({ id: 1, testId: 7, testNombre: 'Test de prueba', fechaRealizacion: '2026-12-18T10:00:00Z',
      tiempoEmpleadoSegundos: 5, puntuacionObtenida: 0, puntuacionMaxima: 2, notaSobreDiez: 0, preguntas: [] });
    fixture.detectChanges();
    expect(component.result()?.id).toBe(1);
  });

  it('muestra la cuenta atrás del límite configurado', async () => {
    await create(QUESTIONS, 2);
    expect(el().querySelector('[role="timer"]')?.textContent).toContain('02:00');
    expect(el().querySelector('h1')?.textContent).toContain('Test de prueba');
  });

  it('un USER puede cargar el tiempo de un test existente', async () => {
    await create(QUESTIONS, 10, { role: 'USER', testId: 7, testName: 'Test existente de Constitución' });
    expect(el().querySelector('[role="timer"]')?.textContent).toContain('10:00');
    expect(el().querySelector('h1')?.textContent).toContain('Test existente de Constitución');
  });

  it('un ADMIN puede cargar el tiempo de un test existente', async () => {
    await create(QUESTIONS, 2, { role: 'ADMIN', testId: 8, testName: 'Test existente de administración' });
    expect(el().querySelector('[role="timer"]')?.textContent).toContain('02:00');
    expect(el().querySelector('h1')?.textContent).toContain('Test existente de administración');
  });

  it('un test creado por ADMIN entrega el tiempo al USER y se autoentrega al llegar a cero', async () => {
    await create(QUESTIONS, 1, { createdByAdmin: true });
    const component = fixture.componentInstance;
    expect(el().querySelector('[role="timer"]')?.textContent).toContain('01:00');
    expect(el().querySelector('h1')?.textContent).toContain('Test creado por ADMIN');
    component.radio(0).setValue(11);
    const startedAt = Date.now();
    vi.spyOn(Date, 'now').mockReturnValue(startedAt + 60_000);

    (component as unknown as { refreshTimer: () => void }).refreshTimer();

    const request = httpTesting.expectOne(testUrl(42, '/attempts'));
    expect(request.request.headers.get('Authorization')).toBe('Bearer timer-user-token');
    expect(request.request.body.selecciones[0].respuestaIds).toEqual([11]);
    expect(component.remainingSeconds()).toBe(0);
    request.flush({ id: 4, testId: 42, testNombre: 'Test creado por ADMIN', fechaRealizacion: '2026-12-21T11:00:00Z',
      tiempoEmpleadoSegundos: 60, puntuacionObtenida: 0, puntuacionMaxima: 2, notaSobreDiez: 0, preguntas: [] });
    vi.restoreAllMocks();
  });

  it('no muestra temporizador si el test no tiene límite', async () => {
    await create(QUESTIONS, null);
    expect(el().querySelector('[role="timer"]')).toBeNull();
  });

  it('al agotarse el tiempo entrega exactamente las respuestas seleccionadas en ese momento', async () => {
    await create(QUESTIONS, 1);
    const component = fixture.componentInstance;
    component.radio(0).setValue(11);
    component.checkbox(1, 0).setValue(true);
    component.checkbox(1, 2).setValue(true);
    const startedAt = Date.now();
    vi.spyOn(Date, 'now').mockReturnValue(startedAt + 60_000);

    (component as unknown as { refreshTimer: () => void }).refreshTimer();

    const request = httpTesting.expectOne(attemptUrl);
    expect(request.request.body.selecciones).toEqual([
      { preguntaId: 1, respuestaIds: [11] },
      { preguntaId: 2, respuestaIds: [20, 22] },
    ]);
    expect(component.remainingSeconds()).toBe(0);
    expect(component.timeExpired()).toBe(true);
    (component as unknown as { refreshTimer: () => void }).refreshTimer();
    httpTesting.expectNone(attemptUrl);
    request.flush({ id: 2, testId: 7, testNombre: 'Test de prueba', fechaRealizacion: '2026-12-18T10:00:00Z',
      tiempoEmpleadoSegundos: 60, puntuacionObtenida: 1, puntuacionMaxima: 2, notaSobreDiez: 5, preguntas: [] });
    vi.restoreAllMocks();
  });

  it('si falla la entrega automática, bloquea las respuestas y deja reintentar sin cambiar el envío', async () => {
    await create(QUESTIONS, 1);
    const component = fixture.componentInstance;
    component.radio(0).setValue(12);
    const startedAt = Date.now();
    vi.spyOn(Date, 'now').mockReturnValue(startedAt + 60_000);
    (component as unknown as { refreshTimer: () => void }).refreshTimer();
    httpTesting.expectOne(attemptUrl).flush(
      { title: 'Error temporal' }, { status: 500, statusText: 'Server Error' });
    fixture.detectChanges();

    expect(component.timeExpired()).toBe(true);
    expect(el().querySelector('fieldset')?.hasAttribute('disabled')).toBe(true);
    expect(el().querySelector('#confirm-description')?.textContent).toContain('El tiempo se agotó');
    (component as unknown as { refreshTimer: () => void }).refreshTimer();
    httpTesting.expectNone(attemptUrl);
    el().querySelector<HTMLButtonElement>('.confirm-actions .primary')!.click();
    const retry = httpTesting.expectOne(attemptUrl);
    expect(retry.request.body.selecciones[0].respuestaIds).toEqual([12]);
    retry.flush({ id: 3, testId: 7, testNombre: 'Test de prueba', fechaRealizacion: '2026-12-18T10:00:00Z',
      tiempoEmpleadoSegundos: 60, puntuacionObtenida: 0, puntuacionMaxima: 2, notaSobreDiez: 0, preguntas: [] });
    vi.restoreAllMocks();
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
    expect(el().querySelector('button[type="submit"]')).toBeNull();
  });
});
