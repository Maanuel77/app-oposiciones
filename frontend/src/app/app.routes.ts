import { Routes } from '@angular/router';
import { MainLayoutComponent } from './core/layout/main-layout.component';
import { LoginPageComponent } from './features/auth/login-page/login-page.component';
import { RegisterPageComponent } from './features/auth/register-page/register-page.component';
import { authGuard } from './core/auth/auth.guard';
import { TestCatalogPageComponent } from './features/tests/test-catalog-page.component';

// Angular fija ngDevMode a false en los builds de producción y el compilador elimina el código muerto.
declare const ngDevMode: boolean | object;

export const routes: Routes = [
  // Javier — auth
  // [PROPIA]
  { path: 'login', component: LoginPageComponent },
  { path: 'register', component: RegisterPageComponent },

  {
    path: '',
    component: MainLayoutComponent,
    // [PROPIA]
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'tests' },
      // Javier — auth, usuarios y actividad.

      // Daniel — tests, etiquetas y rendimiento por etiqueta.
      { path: 'tests', component: TestCatalogPageComponent },

      // Miguel Ángel — preguntas y precisión.

      // Manuel — intentos, corrección, historial y evolución.
      // Vista previa con datos simulados de la pantalla de corrección (#18, fase 1). Solo en desarrollo:
      // no debe llegar al bundle de producción (se comprueba en el build).
      ...(ngDevMode
        ? [
            {
              path: 'dev/attempt-review',
              loadComponent: () =>
                import('./features/attempts/dev/attempt-review-preview.component').then(
                  (m) => m.AttemptReviewPreviewComponent,
                ),
            },
          ]
        : []),
    ],
  },
];