// [IA MODIFICADA]
import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Usuario } from '../../core/models/usuario.model';
import { AuthResponse, LoginRequest, RegisterRequest } from '../../core/models/auth.model';


@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);

  token = signal<string | null>(localStorage.getItem(environment.tokenStorageKey));
  usuario = signal<Usuario | null>(this.readUser());

  isAuthenticated = computed(() => {
    const tokenActual = this.token();
    if (tokenActual !== null && tokenActual.trim() !== '') {
      return true;
    } else {
      return false;
    }
  });

  rol = computed<'USER' | 'ADMIN' | null>(() => {
    const usuarioActual = this.usuario();
    if (usuarioActual !== null && (usuarioActual.rol === 'USER' || usuarioActual.rol === 'ADMIN')) {
      return usuarioActual.rol;
    } else {
      return this.roleFromToken(this.token());
    }
  });

  isAdmin = computed(() => {
    if (this.isAuthenticated() && this.rol() === 'ADMIN') {
      return true;
    } else {
      return false;
    }
  });

  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${environment.apiUrl}/auth/login`, request)
      .pipe(
        tap((response) => {
          this.saveSession(response);
        }),
      );
  }

  register(request: RegisterRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${environment.apiUrl}/auth/register`, request)
      .pipe(
        tap((response) => {
          this.saveSession(response);
        }),
      );
  }

  logout(): void {
    localStorage.removeItem(environment.tokenStorageKey);
    localStorage.removeItem(environment.userStorageKey);
    this.token.set(null);
    this.usuario.set(null);
  }
  private saveSession(response: AuthResponse): void {
    localStorage.setItem(environment.tokenStorageKey, response.token);
    localStorage.setItem(environment.userStorageKey, JSON.stringify(response.usuario));
    this.token.set(response.token);
    this.usuario.set(response.usuario);
  }

  private readUser(): Usuario | null {
    const savedUser = localStorage.getItem(environment.userStorageKey);
    if (savedUser === null) {
      return null;
    }

    try {
      return JSON.parse(savedUser) as Usuario;
    } catch {
      localStorage.removeItem(environment.userStorageKey);
      return null;
    }
  }

  private roleFromToken(token: string | null): 'USER' | 'ADMIN' | null {
    if (token === null || token.trim() === '') {
      return null;
    }

    const parts = token.split('.');
    const payload = parts[1];
    if (!payload) {
      return null;
    }

    try {
      let payloadBase64 = payload.replaceAll('-', '+').replaceAll('_', '/');
      while (payloadBase64.length % 4 !== 0) {
        payloadBase64 = payloadBase64 + '=';
      }

      const claims = JSON.parse(atob(payloadBase64)) as { role?: string };
      if (claims.role === 'USER' || claims.role === 'ADMIN') {
        return claims.role;
      } else {
        return null;
      }
    } catch {
      return null;
    }
  }
}