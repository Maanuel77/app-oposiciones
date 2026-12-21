import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ChangePasswordRequestDto,
  PageResponse,
  UpdateUserRoleDto,
  UserProfileDto,
  UserSummaryDto,
  UsuarioFiltro,
} from './users.models';

@Injectable({
  providedIn: 'root',
})
export class UsersService {
  private readonly http = inject(HttpClient);
  private readonly usersUrl = `${environment.apiUrl}/users`;
  private readonly adminUsersUrl = `${environment.apiUrl}/admin/users`;

  getProfile(): Observable<UserProfileDto> {
    return this.http.get<UserProfileDto>(`${this.usersUrl}/me`);
  }

  changePassword(dto: ChangePasswordRequestDto): Observable<void> {
    return this.http.put<void>(`${this.usersUrl}/me/password`, dto);
  }

  getAdminUsers(
    filtro: UsuarioFiltro,
    page: number,
    size: number,
  ): Observable<PageResponse<UserSummaryDto>> {
    let params = new HttpParams()
      .set('page', String(page))
      .set('size', String(size));

    const nombre = filtro.nombre.trim();
    if (nombre.length > 0) {
      params = params.set('nombre', nombre);
    }

    const email = filtro.email.trim();
    if (email.length > 0) {
      params = params.set('email', email);
    }

    if (filtro.rol === 'USER' || filtro.rol === 'ADMIN') {
      params = params.set('rol', filtro.rol);
    }

    return this.http.get<PageResponse<UserSummaryDto>>(this.adminUsersUrl, { params });
  }

  updateRoleOrStatus(id: number, dto: UpdateUserRoleDto): Observable<UserSummaryDto> {
    return this.http.patch<UserSummaryDto>(`${this.adminUsersUrl}/${id}/role`, dto);
  }
}
