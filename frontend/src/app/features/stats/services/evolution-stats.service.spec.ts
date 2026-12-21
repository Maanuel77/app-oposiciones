import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../../environments/environment';
import { ScoreEvolution } from '../models/score-evolution.model';
import { EvolutionStatsService } from './evolution-stats.service';

describe('EvolutionStatsService', () => {
  it('pide GET /stats/evolution sin ningún identificador de usuario', () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    const http = TestBed.inject(HttpTestingController);
    const body: ScoreEvolution = { serie: [], notaMedia: null, totalTestsCompletados: 0, mejorNota: null };

    let received: ScoreEvolution | undefined;
    TestBed.inject(EvolutionStatsService).getEvolution().subscribe((r) => (received = r));

    const req = http.expectOne(`${environment.apiUrl}/stats/evolution`);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.keys()).toEqual([]);
    req.flush(body);
    expect(received).toEqual(body);
    http.verify();
  });
});
