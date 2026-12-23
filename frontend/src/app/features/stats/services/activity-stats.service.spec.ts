import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../../environments/environment';
import { ActivityStatsResponse } from '../models/activity-stats.model';
import { ActivityStatsService } from './activity-stats.service';

describe('ActivityStatsService', () => {
  let service: ActivityStatsService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(ActivityStatsService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('solicita la actividad del usuario autenticado para el periodo indicado', () => {
    const response: ActivityStatsResponse = {
      serie: [{ fecha: '2026-12-21', total: 2 }],
      racha: { dias: 1 },
    };
    let result: ActivityStatsResponse | undefined;

    service.getActivity(14).subscribe((value) => result = value);

    const request = http.expectOne(`${environment.apiUrl}/stats/activity?dias=14`);
    expect(request.request.method).toBe('GET');
    request.flush(response);
    expect(result).toEqual(response);
  });

  it('usa siete días como periodo predeterminado', () => {
    service.getActivity().subscribe();

    const request = http.expectOne(`${environment.apiUrl}/stats/activity?dias=7`);
    expect(request.request.method).toBe('GET');
    request.flush({ serie: [], racha: { dias: 0 } });
  });
});
