import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  importProvidersFrom,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { routes } from './app.routes';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
// [IA]
import { jwtInterceptor } from './core/auth/jwt.interceptor';
import { problemDetailInterceptor } from './core/interceptors/problem-detail.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    // [IA MODIFICADA]
    provideHttpClient(withInterceptors([jwtInterceptor, problemDetailInterceptor])),
    importProvidersFrom(NgbModule),
  ],
};