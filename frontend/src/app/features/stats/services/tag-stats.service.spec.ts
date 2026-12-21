import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../../environments/environment';
import { TagPerformance } from '../models/tag-performance.model';
import { TagStatsService } from './tag-stats.service';

describe('TagStatsService', () => {
  let service: TagStatsService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(TagStatsService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('solicita al endpoint la estadística del usuario autenticado', () => {
    const result: TagPerformance[] = [{ etiquetaId: 2, etiquetaNombre: 'Constitución', notaMedia: 7.5, totalIntentos: 2 }];
    let response: TagPerformance[] | undefined;
    service.getByTag().subscribe((value) => response = value);
    const request = http.expectOne(`${environment.apiUrl}/stats/by-tag`);
    expect(request.request.method).toBe('GET');
    request.flush(result);
    expect(response).toEqual(result);
  });
});
