import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { TestCatalogPage, TestSummary } from './test-catalog.model';

@Injectable({ providedIn: 'root' })
export class TestCatalogService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = `${environment.apiUrl}/tests`;

  catalog(text: string, tagIds: number[], page: number, size = environment.defaultPageSize): Observable<TestCatalogPage> {
    let params = new HttpParams().set('page', page).set('size', size);
    const normalizedText = text.trim();
    if (normalizedText) params = params.set('texto', normalizedText);
    for (const id of tagIds) params = params.append('etiqueta', id);
    return this.http.get<TestCatalogPage>(this.endpoint, { params });
  }

  summary(id: number): Observable<TestSummary> {
    return this.http.get<TestSummary>(`${this.endpoint}/${id}`);
  }
}
