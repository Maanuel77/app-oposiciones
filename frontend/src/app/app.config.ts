import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  importProvidersFrom,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { routes } from './app.routes';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { problemDetailInterceptor } from './core/interceptors/problem-detail.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    // Compose future shared interceptors (including JWT from issue #6) here.
    provideHttpClient(withInterceptors([problemDetailInterceptor])),
    importProvidersFrom(NgbModule),
  ],
};
