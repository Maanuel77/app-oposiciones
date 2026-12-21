import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ActivityStatsResponse } from '../models/activity-stats.model';

@Injectable({ providedIn: 'root' })
export class ActivityStatsService {
  private readonly http = inject(HttpClient);

  getActivity(dias = 7): Observable<ActivityStatsResponse> {
    return this.http.get<ActivityStatsResponse>(`${environment.apiUrl}/stats/activity`, {
      params: { dias: dias.toString() },
    });
  }
}
