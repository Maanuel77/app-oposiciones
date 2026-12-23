import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { ProblemDetail } from '../models/problem-detail.model';
import { ToastService } from '../services/toast.service';

function isProblemDetail(value: unknown): value is ProblemDetail {
  if (typeof value !== 'object' || value === null) return false;
  return 'type' in value || 'title' in value || 'status' in value || 'detail' in value;
}

export const problemDetailInterceptor: HttpInterceptorFn = (request, next) => {
  const toasts = inject(ToastService);

  return next(request).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && isProblemDetail(error.error)) {
        toasts.showProblem(error.error);
      }
      return throwError(() => error);
    }),
  );
};
