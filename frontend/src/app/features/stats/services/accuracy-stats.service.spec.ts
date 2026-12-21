import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../../environments/environment';
import { AccuracyBreakdown } from '../models/accuracy-stats.model';
import { AccuracyStatsService } from './accuracy-stats.service';

describe('AccuracyStatsService', () => {
  it('solicita la precisión a la API', () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    const service = TestBed.inject(AccuracyStatsService);
    const http = TestBed.inject(HttpTestingController);
    const data: AccuracyBreakdown = {
      total: 0, aciertos: 0, fallos: 0, blancos: 0,
      porcentajeAciertos: 0, porcentajeFallos: 0, porcentajeBlancos: 0,
      simples: { total: 0, aciertos: 0, precision: 0 },
      multiples: { total: 0, aciertos: 0, precision: 0 },
    };
    let result: AccuracyBreakdown | undefined;
    service.getAccuracy().subscribe(value => result = value);
    const request = http.expectOne(`${environment.apiUrl}/stats/accuracy`);
    expect(request.request.method).toBe('GET');
    request.flush(data);
    expect(result).toEqual(data);
    http.verify();
  });
});
