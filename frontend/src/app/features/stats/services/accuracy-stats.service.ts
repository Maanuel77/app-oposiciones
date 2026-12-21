import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { AccuracyBreakdown } from '../models/accuracy-stats.model';

@Injectable({ providedIn: 'root' })
export class AccuracyStatsService {
  private readonly http = inject(HttpClient);

  getAccuracy(): Observable<AccuracyBreakdown> {
    return this.http.get<AccuracyBreakdown>(`${environment.apiUrl}/stats/accuracy`);
  }
}
