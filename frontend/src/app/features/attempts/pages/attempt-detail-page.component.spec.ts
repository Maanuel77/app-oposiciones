import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { MOCK_ATTEMPT } from '../testing/attempt-review.mock';
import { AttemptDetailPageComponent } from './attempt-detail-page.component';

// El HTTP está simulado con HttpTestingController (no hay backend); los DATOS son el fixture compartido de la
// pantalla de presentación. La integración real con la API se comprueba en el backend y en el navegador.
describe('AttemptDetailPageComponent', () => {
  let fixture: ComponentFixture<AttemptDetailPageComponent>;
  let http: HttpTestingController;
  let params: BehaviorSubject<ReturnType<typeof convertToParamMap>>;
  const url = (id: number | string) => `${environment.apiUrl}/attempts/${id}`;

  function create(id: string): void {
    params = new BehaviorSubject(convertToParamMap({ id }));
    TestBed.configureTestingModule({
      imports: [AttemptDetailPageComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ActivatedRoute, useValue: { paramMap: params.asObservable() } },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(AttemptDetailPageComponent);
    fixture.detectChanges();
  }

  const root = () => fixture.nativeElement as HTMLElement;
  const text = (selector: string) => root().querySelector(selector)?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
  const status = (code: number, statusText: string) => ({ status: code, statusText });

  afterEach(() => http.verify());

  it('muestra «Cargando» y llama a GET /api/attempts/{id}', () => {
    create('501');
    expect(text('.state')).toBe('Cargando la corrección…');
    const req = http.expectOne(url(501));
    expect(req.request.method).toBe('GET');
    req.flush(MOCK_ATTEMPT);
  });

  it('al recibir el intento muestra la corrección con los datos de la API y el botón «Repetir test»', () => {
    create('501');
    http.expectOne(url(501)).flush({ ...MOCK_ATTEMPT, testId: 42, testNombre: 'Test devuelto por la API' });
    fixture.detectChanges();

    expect(root().querySelector('.state')).toBeNull();
    expect(text('.score-test')).toBe('Test devuelto por la API');
    expect(text('.score')).toBe('5,63 / 10');
    expect(root().querySelectorAll('.question').length).toBe(6);
    const retake = root().querySelector<HTMLAnchorElement>('a.retake')!;
    expect(retake.textContent).toContain('Repetir test');
    expect(retake.getAttribute('href')).toBe('/tests/42/attempt');
  });

  it('una explicación omitida por el backend (no serializa null) no rompe la pantalla', () => {
    create('501');
    const { explicacion, ...sinExplicacion } = MOCK_ATTEMPT.preguntas[0];
    http.expectOne(url(501)).flush({ ...MOCK_ATTEMPT, preguntas: [sinExplicacion, ...MOCK_ATTEMPT.preguntas.slice(1)] });
    fixture.detectChanges();
    expect(explicacion).toBeTruthy();
    expect(root().querySelectorAll('.question')[0].querySelector('.explanation')).toBeNull();
  });

  it('403: explica que el intento es de otro usuario y no ofrece reintentar', () => {
    create('9');
    http.expectOne(url(9)).flush({ status: 403, title: 'Acceso denegado al intento' }, status(403, 'Forbidden'));
    fixture.detectChanges();
    expect(root().querySelector('[role=alert]')).not.toBeNull();
    expect(text('h1')).toBe('Sin permiso');
    expect(text('[role=alert]')).toContain('pertenece a otro usuario');
    expect(root().querySelector('button')).toBeNull();
    expect(root().querySelector('.score')).toBeNull();
  });

  it('404: intento no encontrado', () => {
    create('9999');
    http.expectOne(url(9999)).flush({ status: 404, title: 'Intento no encontrado' }, status(404, 'Not Found'));
    fixture.detectChanges();
    expect(text('h1')).toBe('Intento no encontrado');
    expect(root().querySelector('button')).toBeNull();
  });

  it('error de red o 500: muestra el error y «Reintentar» vuelve a pedirlo', () => {
    create('501');
    http.expectOne(url(501)).flush({ status: 500 }, status(500, 'Server Error'));
    fixture.detectChanges();
    expect(text('h1')).toBe('No se pudo cargar la corrección');

    root().querySelector<HTMLButtonElement>('button')!.click();
    fixture.detectChanges();
    expect(text('.state')).toBe('Cargando la corrección…');
    http.expectOne(url(501)).flush(MOCK_ATTEMPT);
    fixture.detectChanges();
    expect(text('.score')).toBe('5,63 / 10');
    expect(root().querySelector('[role=alert]')).toBeNull();
  });

  it('un id no numérico o no positivo no llama a la API', () => {
    create('abc');
    http.expectNone(url('abc'));
    expect(text('h1')).toBe('Enlace no válido');
    params.next(convertToParamMap({ id: '0' }));
    fixture.detectChanges();
    http.expectNone(url(0));
    expect(text('h1')).toBe('Enlace no válido');
  });

  it('al cambiar de intento en la misma ruta carga el nuevo y descarta el anterior', () => {
    create('501');
    http.expectOne(url(501)).flush(MOCK_ATTEMPT);
    params.next(convertToParamMap({ id: '502' }));
    fixture.detectChanges();
    expect(text('.state')).toBe('Cargando la corrección…');
    http.expectOne(url(502)).flush({ ...MOCK_ATTEMPT, id: 502, testNombre: 'Otro intento' });
    fixture.detectChanges();
    expect(text('.score-test')).toBe('Otro intento');
  });
});
