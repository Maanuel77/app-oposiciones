import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, TestRequest, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, provideRouter } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { AuthService } from '../../auth/auth.service';
import { attemptDetailLink } from '../attempt-routes';
import { AttemptHistoryScope } from '../models/attempt-history.model';
import { adminItem, historyItem, historyPage } from '../testing/attempt-history.fixtures';
import { AttemptHistoryPageComponent } from './attempt-history-page.component';

const ME = `${environment.apiUrl}/attempts/me`;
const ADMIN = `${environment.apiUrl}/admin/attempts`;
const TESTS = `${environment.apiUrl}/tests`;

const TEST_CATALOG = {
  content: [
    { id: 8, nombre: 'Constitución y Régimen Local' },
    { id: 9, nombre: 'Ley 39/2015' },
  ],
  page: { number: 0, size: 100, totalElements: 2, totalPages: 1 },
};

describe('AttemptHistoryPageComponent', () => {
  let fixture: ComponentFixture<AttemptHistoryPageComponent>;
  let http: HttpTestingController;

  const el = () => fixture.nativeElement as HTMLElement;
  const q = <T extends Element = HTMLElement>(testId: string) => el().querySelector<T>(`[data-testid="${testId}"]`);

  /** Crea la pantalla y atiende la petición del desplegable de tests (no es lo que se prueba aquí). */
  function create(opts: { scope?: AttemptHistoryScope | undefined; isAdmin?: boolean; catalogFails?: boolean } = {}) {
    TestBed.configureTestingModule({
      imports: [AttemptHistoryPageComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        { provide: AuthService, useValue: { isAdmin: signal(opts.isAdmin ?? false) } },
        { provide: ActivatedRoute, useValue: { snapshot: { data: opts.scope ? { scope: opts.scope } : {} } } },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(AttemptHistoryPageComponent);
    fixture.detectChanges();
    const catalog = http.expectOne((r) => r.url === TESTS);
    if (opts.catalogFails) catalog.flush({ title: 'x' }, { status: 500, statusText: 'Server Error' });
    else catalog.flush(TEST_CATALOG);
  }

  /** La única petición de historial pendiente (falla si hay 0 o más de 1). */
  const pending = (url = ME): TestRequest => http.expectOne((r) => r.url === url);

  /** Pinta lo recibido. No usa whenStable(): con temporizadores simulados no resuelve, y aquí todo es síncrono. */
  async function settle(): Promise<void> {
    fixture.detectChanges();
  }

  /** Cambia el formulario y deja pasar el debounce de 300 ms. */
  function edit(patch: Record<string, unknown>): void {
    fixture.componentInstance.filters.patchValue(patch as never);
    vi.advanceTimersByTime(300);
    fixture.detectChanges();
  }

  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    http.verify();
    vi.useRealTimers();
  });

  // ------------------------------------------------------------------ vista USER

  describe('vista USER (historial propio)', () => {
    it('pide la primera página con el tamaño del environment y pinta la tabla sin columna Alumno', async () => {
      create();
      const req = pending();
      expect(req.request.params.get('page')).toBe('0');
      expect(req.request.params.get('size')).toBe(String(environment.defaultPageSize));
      expect(req.request.params.keys().sort()).toEqual(['page', 'size']); // sin filtros: no se envía ninguno
      req.flush(historyPage([historyItem(501), historyItem(502, { testNombre: 'Ley 39/2015', notaSobreDiez: 4.5 })]));
      await settle();

      expect(el().querySelector('h1')?.textContent).toContain('Mis intentos');
      expect(el().querySelectorAll('[data-testid="row"]').length).toBe(2);
      expect(q('col-alumno')).toBeNull();
      expect(q('alumno')).toBeNull();
      const first = el().querySelector('[data-testid="row"]')!;
      expect(first.textContent).toContain('Constitución y Régimen Local');
      expect(first.textContent).toContain('Derecho · Local');
      expect(first.textContent).toContain('7,33'); // nota con coma y dos decimales
      expect(first.textContent).toContain('16,5 / 22,5');
      expect(first.textContent).toContain('24:18');
      expect(q('loading')).toBeNull();
    });

    it('aunque la ruta pida la vista admin, un USER se queda con su historial propio', async () => {
      create({ scope: 'admin', isAdmin: false });
      pending(ME).flush(historyPage([historyItem(1)]));
      await settle();
      expect(q('col-alumno')).toBeNull();
    });
  });

  // ------------------------------------------------------------------ vista ADMIN

  describe('vista ADMIN (historial global)', () => {
    it('consulta /admin/attempts y muestra la columna Alumno con nombre y email', async () => {
      create({ scope: 'admin', isAdmin: true });
      pending(ADMIN).flush(historyPage([adminItem(1, 'Lucía Romero'), adminItem(2, 'Pablo Ortega')]));
      await settle();

      expect(el().querySelector('h1')?.textContent).toContain('Historial de intentos');
      expect(q('col-alumno')?.textContent).toContain('Alumno');
      const alumnos = Array.from(el().querySelectorAll('[data-testid="alumno"]')).map((c) => c.textContent);
      expect(alumnos[0]).toContain('Lucía Romero');
      expect(alumnos[0]).toContain('lucía@opos.es');
      expect(alumnos[1]).toContain('Pablo Ortega');
    });

    it('un ADMIN en la ruta de historial propio no ve la columna Alumno y usa /attempts/me', async () => {
      create({ scope: 'me', isAdmin: true });
      pending(ME).flush(historyPage([historyItem(1)]));
      await settle();
      expect(q('col-alumno')).toBeNull();
    });
  });

  // ------------------------------------------------------------------ enlace «Ver corrección»

  describe('enlace «Ver corrección»', () => {
    it('reutiliza attemptDetailLink(id) como destino del routerLink', async () => {
      create();
      pending().flush(historyPage([historyItem(501), historyItem(777)]));
      await settle();

      const router = TestBed.inject(Router);
      const links = Array.from(el().querySelectorAll<HTMLAnchorElement>('a.view-link'));
      expect(links.map((a) => a.textContent?.trim())).toEqual(['Ver corrección', 'Ver corrección']);
      expect(links.map((a) => a.getAttribute('href'))).toEqual(
        [501, 777].map((id) => router.serializeUrl(router.createUrlTree(attemptDetailLink(id)))),
      );
      expect(links[0].getAttribute('href')).toBe('/attempts/501');
      expect(links[0].getAttribute('aria-label')).toContain('Constitución y Régimen Local');
    });

    it('en la vista ADMIN también enlaza al detalle del intento', async () => {
      create({ scope: 'admin', isAdmin: true });
      pending(ADMIN).flush(historyPage([adminItem(31, 'Elena Navarro')]));
      await settle();
      expect(el().querySelector<HTMLAnchorElement>('a.view-link')?.getAttribute('href')).toBe('/attempts/31');
    });
  });

  // ------------------------------------------------------------------ filtros reactivos

  describe('filtros reactivos', () => {
    it('ofrece los tests del catálogo en el desplegable', async () => {
      create();
      pending().flush(historyPage([]));
      await settle();
      const options = Array.from(el().querySelectorAll('[data-testid="filter-test"] option')).map((o) => o.textContent?.trim());
      expect(options).toEqual(['Todos los tests', 'Constitución y Régimen Local', 'Ley 39/2015']);
    });

    it('si falla el catálogo avisa pero el historial sigue funcionando', async () => {
      create({ catalogFails: true });
      pending().flush(historyPage([historyItem(1)]));
      await settle();
      expect(el().textContent).toContain('No se pudo cargar la lista de tests.');
      expect(el().querySelectorAll('[data-testid="row"]').length).toBe(1);
    });

    it('al cambiar el test espera el debounce y pide la página 0 con testId', async () => {
      create();
      pending().flush(historyPage([historyItem(1)]));
      await settle();

      fixture.componentInstance.filters.patchValue({ testId: 9 });
      vi.advanceTimersByTime(299);
      http.expectNone((r) => r.url === ME); // aún no: debounce de 300 ms
      vi.advanceTimersByTime(1);
      const req = pending();
      expect(req.request.params.get('testId')).toBe('9');
      expect(req.request.params.get('page')).toBe('0');
      req.flush(historyPage([]));
    });

    it('envía los cinco filtros juntos al servidor, nota máxima incluida', async () => {
      create();
      pending().flush(historyPage([]));
      await settle();

      edit({ testId: 8, fechaDesde: '2026-10-01', fechaHasta: '2026-12-18', notaMinima: 5, notaMaxima: 9 });
      const req = pending();
      expect(req.request.params.get('testId')).toBe('8');
      expect(req.request.params.get('fechaDesde')).toBe('2026-10-01');
      expect(req.request.params.get('fechaHasta')).toBe('2026-12-18');
      expect(req.request.params.get('notaMinima')).toBe('5');
      expect(req.request.params.get('notaMaxima')).toBe('9');
      req.flush(historyPage([]));
    });

    it('escribir en un campo de la plantilla dispara la consulta (no solo patchValue)', async () => {
      create();
      pending().flush(historyPage([]));
      await settle();

      const input = q<HTMLInputElement>('filter-nota-min')!;
      input.value = '6';
      input.dispatchEvent(new Event('input'));
      vi.advanceTimersByTime(300);
      const req = pending();
      expect(req.request.params.get('notaMinima')).toBe('6');
      req.flush(historyPage([]));
    });

    it('varios cambios seguidos solo producen una petición (debounce)', async () => {
      create();
      pending().flush(historyPage([]));
      await settle();

      fixture.componentInstance.filters.patchValue({ notaMinima: 1 });
      vi.advanceTimersByTime(100);
      fixture.componentInstance.filters.patchValue({ notaMinima: 12 - 4 });
      vi.advanceTimersByTime(300);
      const req = pending();
      expect(req.request.params.get('notaMinima')).toBe('8');
      req.flush(historyPage([]));
    });

    it('un cambio de filtro vuelve a la primera página', async () => {
      create();
      pending().flush(historyPage([historyItem(1)], { number: 0, size: 10, totalElements: 25, totalPages: 3 }));
      await settle();
      el().querySelector<HTMLButtonElement>('[aria-label="Página siguiente"]')!.click();
      pending().flush(historyPage([historyItem(11)], { number: 1, size: 10, totalElements: 25, totalPages: 3 }));
      await settle();

      edit({ notaMinima: 5 });
      const req = pending();
      expect(req.request.params.get('page')).toBe('0');
      expect(req.request.params.get('notaMinima')).toBe('5');
      req.flush(historyPage([]));
    });

    it('la paginación conserva los filtros activos', async () => {
      create();
      pending().flush(historyPage([]));
      await settle();
      edit({ testId: 8, notaMinima: 5 });
      pending().flush(historyPage([historyItem(1)], { number: 0, size: 10, totalElements: 25, totalPages: 3 }));
      await settle();

      el().querySelector<HTMLButtonElement>('[aria-label="Página siguiente"]')!.click();
      const req = pending();
      expect(req.request.params.get('page')).toBe('1');
      expect(req.request.params.get('testId')).toBe('8');
      expect(req.request.params.get('notaMinima')).toBe('5');
      req.flush(historyPage([]));
    });

    it('la respuesta de una consulta anterior no pisa a la más reciente', async () => {
      create();
      pending().flush(historyPage([]));
      await settle();

      edit({ testId: 8 });
      const stale = pending();
      edit({ testId: 9 });
      expect(stale.cancelled).toBe(true); // switchMap cancela la petición obsoleta
      pending().flush(historyPage([historyItem(90, { testId: 9, testNombre: 'Ley 39/2015' })]));
      await settle();
      expect(el().querySelector('[data-testid="row"]')?.textContent).toContain('Ley 39/2015');
    });

    it('Limpiar vuelve a pedir el historial sin filtros', async () => {
      create();
      pending().flush(historyPage([]));
      await settle();
      edit({ testId: 8, notaMaxima: 3 });
      pending().flush(historyPage([]));
      await settle();

      el().querySelector<HTMLButtonElement>('button.clear')!.click();
      const req = pending();
      expect(req.request.params.keys().sort()).toEqual(['page', 'size']);
      expect(fixture.componentInstance.filters.getRawValue()).toEqual({
        testId: null, fechaDesde: null, fechaHasta: null, notaMinima: null, notaMaxima: null,
      });
      req.flush(historyPage([]));
    });
  });

  // ------------------------------------------------------------------ validación cruzada

  describe('validación cruzada', () => {
    it('fechaDesde posterior a fechaHasta muestra el error y NO consulta la API', async () => {
      create();
      pending().flush(historyPage([historyItem(1)]));
      await settle();

      edit({ fechaDesde: '2026-12-10', fechaHasta: '2026-12-01' });
      http.expectNone((r) => r.url === ME);
      expect(q('error-fechas')?.textContent).toContain('«Desde» no puede ser posterior');
      expect(fixture.componentInstance.filters.valid).toBe(false);
    });

    it('notaMinima mayor que notaMaxima muestra el error y NO consulta la API', async () => {
      create();
      pending().flush(historyPage([]));
      await settle();

      edit({ notaMinima: 8, notaMaxima: 3 });
      http.expectNone((r) => r.url === ME);
      expect(q('error-notas')?.textContent).toContain('nota mínima no puede ser mayor');
    });

    it('una nota fuera de 0–10 se rechaza en el formulario', async () => {
      create();
      pending().flush(historyPage([]));
      await settle();

      edit({ notaMaxima: 11 });
      http.expectNone((r) => r.url === ME);
      expect(q('error-rango-nota')?.textContent).toContain('entre 0 y 10');
      edit({ notaMaxima: 10, notaMinima: -1 });
      http.expectNone((r) => r.url === ME);
    });

    it('al corregir el rango desaparece el error y se consulta', async () => {
      create();
      pending().flush(historyPage([]));
      await settle();
      edit({ fechaDesde: '2026-12-10', fechaHasta: '2026-12-01' });
      http.expectNone((r) => r.url === ME);

      edit({ fechaHasta: '2026-12-20' });
      expect(q('error-fechas')).toBeNull();
      const req = pending();
      expect(req.request.params.get('fechaHasta')).toBe('2026-12-20');
      req.flush(historyPage([]));
    });

    it('extremos iguales son válidos', async () => {
      create();
      pending().flush(historyPage([]));
      await settle();
      edit({ fechaDesde: '2026-12-10', fechaHasta: '2026-12-10', notaMinima: 5, notaMaxima: 5 });
      expect(fixture.componentInstance.filters.valid).toBe(true);
      pending().flush(historyPage([]));
    });
  });

  // ------------------------------------------------------------------ paginación

  describe('paginación', () => {
    const page25 = (n: number, content = [historyItem(n)]) =>
      historyPage(content, { number: n, size: 10, totalElements: 25, totalPages: 3 });

    it('muestra el rango y el total, y los botones de página', async () => {
      create();
      pending().flush(page25(0, Array.from({ length: 10 }, (_, i) => historyItem(i + 1))));
      await settle();
      expect(q('range')?.textContent).toContain('Mostrando 1–10 de 25 intentos');
      const buttons = Array.from(el().querySelectorAll('.pagination nav button')).map((b) => b.textContent?.trim());
      expect(buttons).toEqual(['←', '1', '2', '3', '→']);
      expect(el().querySelector('.pagination button.current')?.textContent?.trim()).toBe('1');
      expect(el().querySelector<HTMLButtonElement>('[aria-label="Página anterior"]')!.disabled).toBe(true);
    });

    it('«siguiente», «anterior» y un número de página piden la página correcta', async () => {
      create();
      pending().flush(page25(0));
      await settle();

      el().querySelector<HTMLButtonElement>('[aria-label="Página siguiente"]')!.click();
      const toSecond = pending();
      expect(toSecond.request.params.get('page')).toBe('1');
      toSecond.flush(page25(1));
      await settle();
      expect(el().querySelector('.pagination button.current')?.textContent?.trim()).toBe('2');

      el().querySelector<HTMLButtonElement>('[aria-label="Página anterior"]')!.click();
      const toFirst = pending();
      expect(toFirst.request.params.get('page')).toBe('0');
      toFirst.flush(page25(0));
      await settle();

      Array.from(el().querySelectorAll<HTMLButtonElement>('.pagination nav button')).find((b) => b.textContent?.trim() === '3')!.click();
      const toThird = pending();
      expect(toThird.request.params.get('page')).toBe('2');
      toThird.flush(page25(2));
      await settle();
      expect(q('range')?.textContent).toContain('Mostrando 21–21 de 25 intentos');
      expect(el().querySelector<HTMLButtonElement>('[aria-label="Página siguiente"]')!.disabled).toBe(true);
    });

    it('no pide páginas fuera de rango ni repite la actual', async () => {
      create();
      pending().flush(page25(0));
      await settle();
      const cmp = fixture.componentInstance;
      cmp.goToPage(-1);
      cmp.goToPage(3);
      cmp.goToPage(0);
      http.expectNone((r) => r.url === ME);
    });

    it('con una sola página no se muestran los controles', async () => {
      create();
      pending().flush(historyPage([historyItem(1), historyItem(2)]));
      await settle();
      expect(el().querySelector('.pagination nav')).toBeNull();
      expect(q('range')?.textContent).toContain('Mostrando 1–2 de 2 intentos');
    });
  });

  // ------------------------------------------------------------------ estados

  describe('estados de carga, vacío y error', () => {
    it('muestra «Cargando» mientras espera y lo quita al recibir datos', async () => {
      create();
      expect(q('loading')?.textContent).toContain('Cargando historial');
      expect(q('table')).toBeNull();
      pending().flush(historyPage([historyItem(1)]));
      await settle();
      expect(q('loading')).toBeNull();
      expect(q('table')).not.toBeNull();
    });

    it('sin intentos y sin filtros: mensaje propio y enlace al catálogo', async () => {
      create();
      pending().flush(historyPage([]));
      await settle();
      expect(q('empty')?.textContent).toContain('Aún no has hecho ningún test');
      expect(q('empty')?.querySelector('a')?.getAttribute('href')).toBe('/tests');
      expect(q('table')).toBeNull();
    });

    it('sin intentos en la vista ADMIN no ofrece ir al catálogo', async () => {
      create({ scope: 'admin', isAdmin: true });
      pending(ADMIN).flush(historyPage([]));
      await settle();
      expect(q('empty')?.textContent).toContain('Todavía no hay intentos');
      expect(q('empty')?.querySelector('a')).toBeNull();
    });

    it('sin resultados CON filtros: lo dice y permite limpiarlos', async () => {
      create();
      pending().flush(historyPage([historyItem(1)]));
      await settle();
      edit({ notaMinima: 9.9 });
      pending().flush(historyPage([]));
      await settle();
      expect(q('empty')?.textContent).toContain('No hay intentos con esos filtros');

      q('empty')!.querySelector<HTMLButtonElement>('button.clear')!.click();
      const req = pending();
      expect(req.request.params.has('notaMinima')).toBe(false);
      req.flush(historyPage([historyItem(1)]));
      await settle();
      expect(q('table')).not.toBeNull();
    });

    it('error del servidor: muestra el detalle de Problem Details y permite reintentar', async () => {
      create();
      pending().flush({ title: 'Error interno', detail: 'La base de datos no responde.' }, { status: 500, statusText: 'Server Error' });
      await settle();
      expect(q('error')?.textContent).toContain('La base de datos no responde.');
      expect(q('table')).toBeNull();
      expect(q('loading')).toBeNull();

      q('error')!.querySelector<HTMLButtonElement>('button')!.click();
      fixture.detectChanges();
      expect(q('loading')).not.toBeNull();
      pending().flush(historyPage([historyItem(1)]));
      await settle();
      expect(q('error')).toBeNull();
      expect(q('table')).not.toBeNull();
    });

    it('un 400 por filtros incoherentes del servidor se muestra con su mensaje', async () => {
      create();
      pending().flush(historyPage([]));
      await settle();
      edit({ notaMinima: 2 });
      pending().flush({ title: 'Bad Request', detail: 'notaMinima no puede ser mayor que notaMaxima.' }, { status: 400, statusText: 'Bad Request' });
      await settle();
      expect(q('error')?.textContent).toContain('notaMinima no puede ser mayor que notaMaxima.');
    });

    it('403 se muestra como falta de permiso, y un fallo sin cuerpo da un mensaje genérico', async () => {
      create();
      pending().flush({ detail: 'No tienes permisos para acceder a este recurso.' }, { status: 403, statusText: 'Forbidden' });
      await settle();
      expect(q('error')?.textContent).toContain('No tienes permiso para ver este historial.');

      q('error')!.querySelector<HTMLButtonElement>('button')!.click();
      fixture.detectChanges();
      pending().error(new ProgressEvent('error'), { status: 0 });
      await settle();
      expect(q('error')?.textContent).toContain('No se pudo cargar el historial');
    });
  });
});
