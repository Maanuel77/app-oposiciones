import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ScoreEvolution } from '../models/score-evolution.model';

@Injectable({ providedIn: 'root' })
export class EvolutionStatsService {
  private readonly http = inject(HttpClient);

  /** Evolución de notas del usuario autenticado: el servidor lo identifica por el JWT, no se envía ningún id. */
  getEvolution(): Observable<ScoreEvolution> {
    return this.http.get<ScoreEvolution>(`${environment.apiUrl}/stats/evolution`);
  }
}
