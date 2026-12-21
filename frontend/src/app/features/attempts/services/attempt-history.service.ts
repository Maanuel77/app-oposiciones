import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  AttemptHistoryAdminItem,
  AttemptHistoryItem,
  AttemptHistoryPage,
  AttemptHistoryQuery,
  AttemptHistoryScope,
} from '../models/attempt-history.model';

/**
 * Cliente del historial paginado (issue #19). Servicio propio para no mezclarlo con `AttemptService`
 * (examen y entrega, #17) ni con el detalle que añadirá la #18.
 *
 * - `me`   → GET  {apiUrl}/attempts/me       (USER y ADMIN: solo sus intentos)
 * - `admin`→ GET  {apiUrl}/admin/attempts    (solo ADMIN: todos los alumnos)
 */
@Injectable({ providedIn: 'root' })
export class AttemptHistoryService {
  private readonly http = inject(HttpClient);

  mine(query: AttemptHistoryQuery, page: number, size = environment.defaultPageSize) {
    return this.http.get<AttemptHistoryPage<AttemptHistoryItem>>(`${environment.apiUrl}/attempts/me`, {
      params: toParams(query, page, size),
    });
  }

  all(query: AttemptHistoryQuery, page: number, size = environment.defaultPageSize) {
    return this.http.get<AttemptHistoryPage<AttemptHistoryAdminItem>>(`${environment.apiUrl}/admin/attempts`, {
      params: toParams(query, page, size),
    });
  }

  /** Elige el endpoint según la vista; la API vuelve a autorizar, así que el cliente no concede nada. */
  list(
    scope: AttemptHistoryScope,
    query: AttemptHistoryQuery,
    page: number,
    size = environment.defaultPageSize,
  ): Observable<AttemptHistoryPage<AttemptHistoryItem | AttemptHistoryAdminItem>> {
    return scope === 'admin' ? this.all(query, page, size) : this.mine(query, page, size);
  }
}

/** Solo viajan los filtros con valor, y TODOS los que tienen valor: ninguno se descarta en silencio. */
export function toParams(query: AttemptHistoryQuery, page: number, size: number): HttpParams {
  let params = new HttpParams().set('page', page).set('size', size);
  if (query.testId !== null) params = params.set('testId', query.testId);
  if (query.fechaDesde) params = params.set('fechaDesde', query.fechaDesde);
  if (query.fechaHasta) params = params.set('fechaHasta', query.fechaHasta);
  if (query.notaMinima !== null) params = params.set('notaMinima', query.notaMinima);
  if (query.notaMaxima !== null) params = params.set('notaMaxima', query.notaMaxima);
  return params;
}
