import { Routes } from '@angular/router';
import { MainLayoutComponent } from './core/layout/main-layout.component';
import { LoginPageComponent } from './features/auth/login-page/login-page.component';
import { RegisterPageComponent } from './features/auth/register-page/register-page.component';
import { authGuard } from './core/auth/auth.guard';
import { TestCatalogPageComponent } from './features/tests/test-catalog-page.component';
import { roleGuard } from './core/auth/role.guard';
import { TagManagementPageComponent } from './features/tags/tag-management-page.component';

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
      { path: 'tags', component: TagManagementPageComponent, canActivate: [roleGuard], data: { roles: ['ADMIN'] } },

      // Miguel Ángel — preguntas y precisión.

      // Manuel — intentos, corrección, historial y evolución.
      {
        // Mismo enlace que ya usa el botón «Realizar test» del catálogo (#9): /tests/:id/attempt
        path: 'tests/:testId/attempt',
        loadComponent: () =>
          import('./features/attempts/pages/take-exam-page.component').then((m) => m.TakeExamPageComponent),
      },
    ],
  },
];
