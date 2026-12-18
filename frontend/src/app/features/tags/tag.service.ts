import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { SaveTagRequestDto, TagDto } from './tag.model';

@Injectable({ providedIn: 'root' })
export class TagService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = `${environment.apiUrl}/tags`;

  findAll(): Observable<TagDto[]> {
    return this.http.get<TagDto[]>(this.endpoint);
  }

  create(request: SaveTagRequestDto): Observable<TagDto> {
    return this.http.post<TagDto>(this.endpoint, request);
  }

  update(id: number, request: SaveTagRequestDto): Observable<TagDto> {
    return this.http.put<TagDto>(`${this.endpoint}/${id}`, request);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.endpoint}/${id}`);
  }
}
