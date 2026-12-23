import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../../environments/environment';
import { EMPTY_HISTORY_QUERY } from '../models/attempt-history.model';
import { AttemptHistoryService } from './attempt-history.service';
import { historyPage } from '../testing/attempt-history.fixtures';

describe('AttemptHistoryService', () => {
  let service: AttemptHistoryService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(AttemptHistoryService);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it('el historial propio llama a GET /attempts/me con página y tamaño y sin filtros vacíos', () => {
    service.mine(EMPTY_HISTORY_QUERY, 2, 25).subscribe();
    const req = http.expectOne((r) => r.url === `${environment.apiUrl}/attempts/me`);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.keys().sort()).toEqual(['page', 'size']);
    expect(req.request.params.get('page')).toBe('2');
    expect(req.request.params.get('size')).toBe('25');
    req.flush(historyPage([]));
  });

  it('usa el tamaño de página del environment por defecto', () => {
    service.mine(EMPTY_HISTORY_QUERY, 0).subscribe();
    const req = http.expectOne((r) => r.url.endsWith('/attempts/me'));
    expect(req.request.params.get('size')).toBe(String(environment.defaultPageSize));
    req.flush(historyPage([]));
  });

  it('envía TODOS los filtros con valor, incluida la nota máxima: ninguno se descarta en silencio', () => {
    service
      .mine({ testId: 8, fechaDesde: '2026-10-01', fechaHasta: '2026-12-18', notaMinima: 5, notaMaxima: 9.5 }, 0)
      .subscribe();
    const req = http.expectOne((r) => r.url.endsWith('/attempts/me'));
    expect(req.request.params.get('testId')).toBe('8');
    expect(req.request.params.get('fechaDesde')).toBe('2026-10-01');
    expect(req.request.params.get('fechaHasta')).toBe('2026-12-18');
    expect(req.request.params.get('notaMinima')).toBe('5');
    expect(req.request.params.get('notaMaxima')).toBe('9.5');
    req.flush(historyPage([]));
  });

  it('conserva el 0 como filtro válido (nota mínima 0 y máxima 0 no son «vacío»)', () => {
    service.mine({ ...EMPTY_HISTORY_QUERY, notaMinima: 0, notaMaxima: 0 }, 0).subscribe();
    const req = http.expectOne((r) => r.url.endsWith('/attempts/me'));
    expect(req.request.params.get('notaMinima')).toBe('0');
    expect(req.request.params.get('notaMaxima')).toBe('0');
    req.flush(historyPage([]));
  });

  it('el historial global llama a GET /admin/attempts', () => {
    service.all({ ...EMPTY_HISTORY_QUERY, testId: 3 }, 1, 10).subscribe();
    const req = http.expectOne((r) => r.url === `${environment.apiUrl}/admin/attempts`);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('testId')).toBe('3');
    req.flush(historyPage([]));
  });

  it('list() elige el endpoint según la vista', () => {
    service.list('me', EMPTY_HISTORY_QUERY, 0).subscribe();
    http.expectOne((r) => r.url.endsWith('/attempts/me')).flush(historyPage([]));
    service.list('admin', EMPTY_HISTORY_QUERY, 0).subscribe();
    http.expectOne((r) => r.url.endsWith('/admin/attempts')).flush(historyPage([]));
  });
});
