// [IA MODIFICADA]
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../features/auth/auth.service';


export const jwtInterceptor: HttpInterceptorFn = (request, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const partesUrl = request.url.split('?');
  let urlSinQuery = request.url;
  if (partesUrl[0]) {
    urlSinQuery = partesUrl[0];
  }

  const isApi =
    urlSinQuery === environment.apiUrl || urlSinQuery.startsWith(`${environment.apiUrl}/`);
  const isLogin = urlSinQuery === `${environment.apiUrl}/auth/login`;
  const isRegister = urlSinQuery === `${environment.apiUrl}/auth/register`;
  const isAuth = isLogin || isRegister;

  const token = authService.token();

  if (isApi && !isAuth && token !== null && token.trim() !== '') {
    request = request.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  return next(request).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status === 401 && isApi && !isAuth) {
        authService.logout();
        router.navigate(['/login']);
      }

      return throwError(() => error);
    }),
  );
};