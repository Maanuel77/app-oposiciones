import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { TagPerformance } from '../models/tag-performance.model';

@Injectable({ providedIn: 'root' })
export class TagStatsService {
  private readonly http = inject(HttpClient);

  /** El servidor deriva al usuario de su JWT; la petición no acepta un usuario objetivo. */
  getByTag(): Observable<TagPerformance[]> {
    return this.http.get<TagPerformance[]>(`${environment.apiUrl}/stats/by-tag`);
  }
}
