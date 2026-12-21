import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ManagedTestSummary, SaveTestRequestDto, TestCatalogPage, TestManagementInfo, TestSummary } from './test-catalog.model';

@Injectable({ providedIn: 'root' })
export class TestCatalogService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = `${environment.apiUrl}/tests`;

  catalog(text: string, tagIds: number[], page: number, size = environment.defaultPageSize, sort = 'recent'): Observable<TestCatalogPage> {
    return this.list(this.endpoint, text, tagIds, page, size, sort);
  }

  managedCatalog(text: string, tagIds: number[], page: number, size = environment.defaultPageSize, sort = 'recent'): Observable<TestCatalogPage> {
    return this.list(`${this.endpoint}/gestion`, text, tagIds, page, size, sort);
  }

  private list(url: string, text: string, tagIds: number[], page: number, size: number, sort: string): Observable<TestCatalogPage> {
    let params = new HttpParams().set('page', page).set('size', size);
    if (sort === 'name') params = params.set('sort', 'nombre,asc');
    const normalizedText = text.trim();
    if (normalizedText) params = params.set('texto', normalizedText);
    for (const id of tagIds) params = params.append('etiqueta', id);
    return this.http.get<TestCatalogPage>(url, { params });
  }

  summary(id: number): Observable<TestSummary> {
    return this.http.get<TestSummary>(`${this.endpoint}/${id}`);
  }

  managedSummary(id: number): Observable<ManagedTestSummary> {
    return this.http.get<ManagedTestSummary>(`${this.endpoint}/gestion/${id}`);
  }

  managementInfo(id: number): Observable<TestManagementInfo> {
    return this.http.get<TestManagementInfo>(`${this.endpoint}/gestion/${id}/resumen`);
  }

  create(request: SaveTestRequestDto): Observable<TestSummary> {
    return this.http.post<TestSummary>(this.endpoint, request);
  }

  update(id: number, request: SaveTestRequestDto): Observable<TestSummary> {
    return this.http.put<TestSummary>(`${this.endpoint}/${id}`, request);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.endpoint}/${id}`);
  }
}
