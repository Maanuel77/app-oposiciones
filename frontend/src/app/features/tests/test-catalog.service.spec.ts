import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { TestCatalogPage } from './test-catalog.model';
import { TestCatalogService } from './test-catalog.service';

describe('TestCatalogService', () => {
  let service: TestCatalogService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(TestCatalogService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('sends search, repeated tag filters, and pagination to the API contract', () => {
    let response: TestCatalogPage | undefined;
    service.catalog('  constitución  ', [2, 5], 1, 10).subscribe((page) => response = page);

    const request = http.expectOne((candidate) => candidate.url === `${environment.apiUrl}/tests`);
    expect(request.request.method).toBe('GET');
    expect(request.request.params.get('texto')).toBe('constitución');
    expect(request.request.params.getAll('etiqueta')).toEqual(['2', '5']);
    expect(request.request.params.get('page')).toBe('1');
    expect(request.request.params.get('size')).toBe('10');

    request.flush({ content: [], page: { totalElements: 0, totalPages: 0, number: 1, size: 10 } });
    expect(response?.page.totalElements).toBe(0);
  });

  it('loads one test summary by its id', () => {
    service.summary(17).subscribe();
    const request = http.expectOne(`${environment.apiUrl}/tests/17`);
    expect(request.request.method).toBe('GET');
    request.flush({ id: 17, nombre: 'Resumen', etiquetas: [], numeroPreguntas: 0 });
  });
});
